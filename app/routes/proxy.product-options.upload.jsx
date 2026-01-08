// import { authenticate } from "../shopify.server";

// export async function action({ request }) {
//   const { admin } = await authenticate.admin(request);

//   const { filename, mimeType, size } = await request.json();

//   const response = await admin.graphql(`
//     mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
//       stagedUploadsCreate(input: $input) {
//         stagedTargets {
//           url
//           resourceUrl
//           parameters {
//             name
//             value
//           }
//         }
//         userErrors {
//           message
//         }
//       }
//     }
//   `, {
//     variables: {
//       input: [{
//         filename,
//         mimeType,
//         resource: "FILE",
//         fileSize: size,
//         httpMethod: "POST",
//       }]
//     }
//   });

//   const target = response.data.stagedUploadsCreate.stagedTargets[0];

//   return json({
//     uploadUrl: target.url,
//     resourceUrl: target.resourceUrl,
//     fields: Object.fromEntries(
//       target.parameters.map(p => [p.name, p.value])
//     ),
//   });
// }










// import { authenticate } from "../shopify.server";

// export async function action({ request }) {
//   const { admin } = await authenticate.public.appProxy(request);

//   // ✅ App proxy ALWAYS uses formData
//   const formData = await request.formData();

//   const filename = formData.get("filename");
//   const mimeType = formData.get("mimeType");
//   const size = formData.get("size");

//   if (!filename || !mimeType || !size) {
//     return Response.json(
//       { error: "Missing upload parameters" },
//       { status: 400 }
//     );
//   }

//   const response = await admin.graphql(
//     `
//     mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
//       stagedUploadsCreate(input: $input) {
//         stagedTargets {
//           url
//           resourceUrl
//           parameters {
//             name
//             value
//           }
//         }
//         userErrors {
//           field
//           message
//         }
//       }
//     }
//     `,
//     {
//       variables: {
//         input: [
//           {
//             filename,
//             mimeType,
//             resource: "FILE",
//             fileSize: size.toString(), // MUST be string
//           },
//         ],
//       },
//     }
//   );

//   const data = await response.json();
//   const target =
//     data?.data?.stagedUploadsCreate?.stagedTargets?.[0];

//   if (!target) {
//     return Response.json(
//       { error: "Staged upload failed" },
//       { status: 500 }
//     );
//   }

//   return Response.json({
//     uploadUrl: target.url,
//     fields: Object.fromEntries(
//       target.parameters.map(p => [p.name, p.value])
//     ),
//     resourceUrl: target.resourceUrl,
//   });
// }



// ChatGPT Version

// import { authenticate } from "../shopify.server";

// export async function loader() {
//   // Shopify REQUIRES loader for proxy routes
//   return new Response("OK");
// }

// export async function action({ request }) {
//   await authenticate.public.appProxy(request);

//   // 🔒 ALWAYS formData for proxy
//   const formData = await request.formData();

//   const filename = formData.get("filename");
//   const mimeType = formData.get("mimeType");
//   const size = formData.get("size");

//   if (!filename || !mimeType || !size) {
//     return Response.json(
//       { error: "Missing upload parameters" },
//       { status: 400 }
//     );
//   }

//   // Forward clean JSON to admin route
//   const res = await fetch(
//     `${process.env.SHOPIFY_APP_URL}/api/staged-upload`,
//     {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         filename,
//         mimeType,
//         size,
//       }),
//     }
//   );

//   // 🔴 IMPORTANT: proxy must return JSON, not raw Response
//   const data = await res.json();
//   return Response.json(data, { status: res.status });
// }



// final code
// import { authenticate } from "../shopify.server";

// /**
//  * Shopify requires a loader for proxy routes
//  */
// export async function loader() {
//   return new Response("OK");
// }

// export async function action({ request }) {
//   // ✅ Correct authentication for App Proxy
//   const { admin } = await authenticate.public.appProxy(request);

//   if (!admin) {
//     return Response.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   const formData = await request.formData();
//   const filename = formData.get("filename");
//   const mimeType = formData.get("mimeType");
//   const size = formData.get("size");

//   if (!filename || !mimeType || !size) {
//     return Response.json(
//       { error: "Missing upload parameters" },
//       { status: 400 }
//     );
//   }

//   const mutation = `#graphql
//     mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
//       stagedUploadsCreate(input: $input) {
//         stagedTargets {
//           url
//           resourceUrl
//           parameters { name value }
//         }
//         userErrors { field message }
//       }
//     }
//   `;

//   try {
//     const response = await admin.graphql(mutation, {
//       variables: {
//         input: [{
//           filename,
//           mimeType,
//           resource: "FILE",
//           fileSize: size.toString(),
//           httpMethod: "POST",
//         }],
//       },
//     });

//     const json = await response.json();
//     const result = json.data.stagedUploadsCreate;

//     if (result.userErrors.length) {
//       return Response.json(
//         { errors: result.userErrors },
//         { status: 400 }
//       );
//     }

//     const target = result.stagedTargets[0];

//     return Response.json({
//       uploadUrl: target.url,
//       fields: Object.fromEntries(
//         target.parameters.map(p => [p.name, p.value])
//       ),
//       resourceUrl: target.resourceUrl, // ✅ Shopify CDN
//     });
//   } catch (err) {
//     console.error("Upload proxy error:", err);
//     return Response.json(
//       { error: "Internal Server Error" },
//       { status: 500 }
//     );
//   }
// }


import { authenticate } from "../shopify.server";

export async function loader() {
  return new Response("OK");
}

export async function action({ request }) {
  const { admin } = await authenticate.public.appProxy(request);
  if (!admin) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const filename = formData.get("filename");
  const mimeType = formData.get("mimeType");
  const size = formData.get("size");

  const mutation = `#graphql
    mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
      stagedUploadsCreate(input: $input) {
        stagedTargets {
          url
          resourceUrl
          parameters { name value }
        }
        userErrors { message }
      }
    }
  `;

  const res = await admin.graphql(mutation, {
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

  const json = await res.json();
  const result = json.data.stagedUploadsCreate;

  if (result.userErrors.length) {
    return Response.json({ error: result.userErrors[0].message }, { status: 400 });
  }

  const target = result.stagedTargets[0];

  return Response.json({
    uploadUrl: target.url,
    fields: Object.fromEntries(target.parameters.map(p => [p.name, p.value])),
    resourceUrl: target.resourceUrl, // temporary Google/AWS URL
  });
}
