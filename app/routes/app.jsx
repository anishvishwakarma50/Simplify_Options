// import { Outlet, useLoaderData, useRouteError } from "react-router";
// import { boundary } from "@shopify/shopify-app-react-router/server";
// import { AppProvider } from "@shopify/shopify-app-react-router/react";
// import { authenticate } from "../shopify.server";

// /* ---------------- LOADER ---------------- */
// export const loader = async ({ request }) => {
//   await authenticate.admin(request);

//   return { apiKey: process.env.SHOPIFY_API_KEY || "" };
// };

// /* ---------------- APP ---------------- */
// export default function App() {
//   const { apiKey } = useLoaderData();

//   return (
//     <AppProvider embedded apiKey={apiKey}>
//       {/* Default Shopify navigation */}
//       <s-app-nav>
//         <s-link href="/app">Home</s-link>

//         {/* ✅ Added routes only */}
//         <s-link href="/app/options">Product Options</s-link>
//         <s-link href="/app/options/new">Create Option</s-link>
//       </s-app-nav>

//       <Outlet />
//     </AppProvider>
//   );
// }

// /* ---------------- ERROR BOUNDARY ---------------- */
// export function ErrorBoundary() {
//   return boundary.error(useRouteError());
// }

// /* ---------------- HEADERS ---------------- */
// export const headers = (headersArgs) => {
//   return boundary.headers(headersArgs);
// };

import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export default function App() {
  const { apiKey } = useLoaderData();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/options">Product Options</s-link>
        <s-link href="/app/createoption/new">Create Option</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
