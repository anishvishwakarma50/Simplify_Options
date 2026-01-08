import { authenticate } from "../shopify.server";

export async function action({ request }) {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { resourceUrl, filename } = await request.json();

  // 1. Start the file creation
  const createMutation = `#graphql
    mutation fileCreate($files: [FileCreateInput!]!) {
      fileCreate(files: $files) {
        files { id } 
        userErrors { message }
      }
    }
  `;

  const createRes = await admin.graphql(createMutation, {
    variables: { files: [{ originalSource: resourceUrl, contentType: "FILE", filename }] },
  });

  const createJson = await createRes.json();
  if (createJson.data.fileCreate.userErrors.length) {
    return Response.json({ error: createJson.data.fileCreate.userErrors[0].message }, { status: 400 });
  }

  const fileId = createJson.data.fileCreate.files[0].id;

  // 2. POLLING: Wait for the URL to be ready
  let cdnUrl = null;
  let attempts = 0;
  const maxAttempts = 5;

  while (!cdnUrl && attempts < maxAttempts) {
    // Wait 1.5 seconds between checks
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const checkRes = await admin.graphql(`#graphql
      query getFile($id: ID!) {
        node(id: $id) {
          ... on GenericFile { url }
          ... on MediaImage { image { url } }
        }
      }
    `, { variables: { id: fileId } });

    const checkJson = await checkRes.json();
    cdnUrl = checkJson.data.node?.url || checkJson.data.node?.image?.url;
    attempts++;
  }

  if (!cdnUrl) {
    return Response.json({ error: "CDN processing took too long. Try again." }, { status: 408 });
  }

  return Response.json({ cdnUrl });
}