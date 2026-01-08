import { authenticate } from "../shopify.server";

export async function action({ request }) {
  const { admin } = await authenticate.admin(request);

  const { filename, mimeType, size } = await request.json();

  if (!filename || !mimeType || !size) {
    return Response.json(
      { error: "Missing upload parameters" },
      { status: 400 }
    );
  }

  const mutation = `
    mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
      stagedUploadsCreate(input: $input) {
        stagedTargets {
          url
          resourceUrl
          parameters { name value }
        }
        userErrors { field message }
      }
    }
  `;

  const response = await admin.graphql(mutation, {
    variables: {
      input: [{
        filename,
        mimeType,
        resource: "FILE",
        fileSize: size.toString(),
        httpMethod: "POST",
      }],
    },
  });

  const json = await response.json();
  const result = json.data.stagedUploadsCreate;

  if (result.userErrors.length) {
    return Response.json(result.userErrors, { status: 400 });
  }

  const target = result.stagedTargets[0];

  return Response.json({
    uploadUrl: target.url,
    fields: Object.fromEntries(
      target.parameters.map(p => [p.name, p.value])
    ),
    resourceUrl: target.resourceUrl,
  });
}
