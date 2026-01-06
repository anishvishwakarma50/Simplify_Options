// import prisma from "../db.server.js";
// import { authenticate } from "../shopify.server.js";

// import {
//   Page,
//   LegacyCard,
//   FormLayout,
//   TextField,
//   Checkbox,
//   Button,
//   Toast,
//   AppProvider,
//   Spinner,
//   Text,
// } from "@shopify/polaris";

// import {
//   Form,
//   useActionData,
//   useNavigation,
//   useLoaderData,
// } from "react-router";

// import { useEffect, useState } from "react";

// import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
// import enTranslations from "@shopify/polaris/locales/en.json";

// /* ---------------- Polaris CSS ---------------- */
// export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

// /* ---------------- LOADER (fetch products) ---------------- */
// export async function loader({ request }) {
//   const { admin } = await authenticate.admin(request);

//   const PRODUCTS_QUERY = `
//     query {
//       products(first: 50) {
//         nodes {
//           id
//           title
//         }
//       }
//     }
//   `;

//   const response = await admin.graphql(PRODUCTS_QUERY);
//   const data = await response.json();

//   return {
//     products: data.data.products.nodes,
//   };
// }

// /* ---------------- ACTION ---------------- */
// export async function action({ request }) {
//   const { session } = await authenticate.admin(request);
//   const shop = session.shop;

//   const formData = await request.formData();

//   const name = formData.get("name")?.trim();
//   const required = formData.get("required") === "true";

//   const productIds = JSON.parse(formData.get("productIds") || "[]").map(
//     (id) => id.replace("gid://shopify/Product/", "")
//   );

//   if (!name || productIds.length === 0) {
//     return Response.json(
//       { error: "Option name and at least one product are required." },
//       { status: 400 }
//     );
//   }

//   // Prevent duplicate option names per shop
//   const existing = await prisma.option.findFirst({
//     where: { shop, name },
//   });

//   if (existing) {
//     return Response.json(
//       { error: "An option with this name already exists." },
//       { status: 400 }
//     );
//   }

//   await prisma.$transaction(async (tx) => {
//     const option = await tx.option.create({
//       data: {
//         shop,
//         name,
//         type: "text",
//         required,
//       },
//     });

//     await tx.productOption.createMany({
//       data: productIds.map((productId) => ({
//         shop,
//         productId,
//         optionId: option.id,
//       })),
//     });
//   });

//   return new Response(null, {
//     status: 302,
//     headers: { Location: "/app/options" },
//   });
// }

// /* ---------------- UI ---------------- */
// export default function CreateOption() {
//   const { products } = useLoaderData();
//   const actionData = useActionData();
//   const navigation = useNavigation();

//   const [name, setName] = useState("");
//   const [required, setRequired] = useState(false);
//   const [selectedProducts, setSelectedProducts] = useState([]);

//   const [toastActive, setToastActive] = useState(false);

//   useEffect(() => {
//     if (actionData?.error) {
//       setToastActive(true);
//     }
//   }, [actionData]);

//   const toggleProduct = (product) => {
//     setSelectedProducts((prev) =>
//       prev.find((p) => p.id === product.id)
//         ? prev.filter((p) => p.id !== product.id)
//         : [...prev, product]
//     );
//   };

//   return (
//     <AppProvider i18n={enTranslations}>
//       <Page
//         title="Create text option"
//         subtitle="Add a custom input field to selected products."
//       >
//         {toastActive && actionData?.error && (
//           <Toast
//             content={actionData.error}
//             error
//             onDismiss={() => setToastActive(false)}
//           />
//         )}

//         <LegacyCard sectioned>
//           <Form method="post">
//             <FormLayout>
//               <TextField
//                 label="Option name"
//                 name="name"
//                 value={name}
//                 onChange={setName}
//                 autoComplete="off"
//                 requiredIndicator
//               />

//               <Checkbox
//                 label="Customer must fill this option"
//                 checked={required}
//                 onChange={setRequired}
//               />

//               <LegacyCard title="Select products" sectioned>
//                 {products.length === 0 && <Spinner size="small" />}

//                 {products.map((product) => (
//                   <Checkbox
//                     key={product.id}
//                     label={product.title}
//                     checked={selectedProducts.some(
//                       (p) => p.id === product.id
//                     )}
//                     onChange={() => toggleProduct(product)}
//                   />
//                 ))}

//                 {selectedProducts.length === 0 && (
//                   <Text tone="subdued">
//                     Select at least one product.
//                   </Text>
//                 )}
//               </LegacyCard>

//               {/* Hidden fields */}
//               <input
//                 type="hidden"
//                 name="required"
//                 value={required ? "true" : "false"}
//               />
//               <input
//                 type="hidden"
//                 name="productIds"
//                 value={JSON.stringify(
//                   selectedProducts.map((p) => p.id)
//                 )}
//               />

//               <Button
//                 primary
//                 submit
//                 loading={navigation.state === "submitting"}
//               >
//                 Save option
//               </Button>
//             </FormLayout>
//           </Form>
//         </LegacyCard>
//       </Page>
//     </AppProvider>
//   );
// }

// **********************************************************
// NEW CODE BELOW - Version 2
// **********************************************************
import prisma from "../db.server.js";
import { authenticate } from "../shopify.server.js";

import {
  Page,
  LegacyCard,
  FormLayout,
  TextField,
  Checkbox,
  Button,
  Toast,
  AppProvider,
  IndexTable,
  Text,
  InlineStack,
  Thumbnail,
  Badge,
  Select,
} from "@shopify/polaris";

import {
  Form,
  useActionData,
  useNavigation,
  useLoaderData,
} from "react-router";

import { useEffect, useMemo, useState } from "react";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

/* ---------------- Polaris CSS ---------------- */
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- LOADER ---------------- */
export async function loader({ request }) {
  const { admin } = await authenticate.admin(request);

  const QUERY = `
    query {
      products(first: 100) {
        nodes {
          id
          title
          status
          featuredImage {
            url
          }
        }
      }
    }
  `;

  const response = await admin.graphql(QUERY);
  const data = await response.json();

  return { products: data.data.products.nodes };
}

/* ---------------- ACTION ---------------- */
export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const formData = await request.formData();

  const name = formData.get("name")?.trim();
  const type = formData.get("type");
  const required = formData.get("required") === "true";

  const productIds = JSON.parse(formData.get("productIds") || "[]").map(
    (id) => id.replace("gid://shopify/Product/", "")
  );

  /* 🔒 Validation */
  if (!name || productIds.length === 0) {
    return Response.json(
      { error: "Option name and at least one product are required." },
      { status: 400 }
    );
  }

  if (!["text", "number", "file"].includes(type)) {
    return Response.json(
      { error: "Invalid option type." },
      { status: 400 }
    );
  }

  const existing = await prisma.option.findFirst({
    where: { shop, name },
  });

  if (existing) {
    return Response.json(
      { error: "An option with this name already exists." },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    const option = await tx.option.create({
      data: {
        shop,
        name,
        type,      // ✅ dynamic now
        required,
      },
    });

    await tx.productOption.createMany({
      data: productIds.map((productId) => ({
        shop,
        productId,
        optionId: option.id,
      })),
    });
  });

  return new Response(null, {
    status: 302,
    headers: { Location: "/app/options" },
  });
}

/* ---------------- UI ---------------- */
export default function CreateOption() {
  const { products } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();

  const [name, setName] = useState("");
  const [type, setType] = useState("text"); // ✅ NEW
  const [required, setRequired] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [toastActive, setToastActive] = useState(false);

  useEffect(() => {
    if (actionData?.error) setToastActive(true);
  }, [actionData]);

  /* 🔍 Search filter */
  const filtered = useMemo(() => {
    return products.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  /* 📄 Pagination */
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* ✅ Toggle product selection */
  const toggleProduct = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((p) => p !== id)
        : [...prev, id]
    );
  };

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        title="Create option"
        subtitle="Add a custom input field to selected products."
      >
        {toastActive && actionData?.error && (
          <Toast
            content={actionData.error}
            error
            onDismiss={() => setToastActive(false)}
          />
        )}

        <LegacyCard sectioned>
          <Form method="post">
            <FormLayout>
              <TextField
                label="Option name"
                name="name"
                value={name}
                onChange={setName}
                autoComplete="off"
                requiredIndicator
              />

              {/* ✅ INPUT TYPE */}
              <Select
                label="Input type"
                options={[
                  { label: "Text", value: "text" },
                  { label: "Number", value: "number" },
                  { label: "File upload", value: "file" },
                ]}
                value={type}
                onChange={setType}
              />

              <Checkbox
                label="Customer must fill this option"
                checked={required}
                onChange={setRequired}
              />

              {/* 🔍 Search */}
              <TextField
                label="Search products"
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search by product name"
              />

              {/* 📦 Product Picker */}
              <LegacyCard title="Select products" sectioned>
                <IndexTable
                  resourceName={{ singular: "product", plural: "products" }}
                  itemCount={pageItems.length}
                  selectable={false}
                  headings={[
                    { title: "Select" },
                    { title: "Product" },
                    { title: "Status" },
                  ]}
                >
                  {pageItems.map((product, index) => (
                    <IndexTable.Row
                      id={product.id}
                      key={product.id}
                      position={index}
                    >
                      <IndexTable.Cell>
                        <Checkbox
                          checked={selectedIds.includes(product.id)}
                          onChange={() => toggleProduct(product.id)}
                        />
                      </IndexTable.Cell>

                      <IndexTable.Cell>
                        <InlineStack gap="200">
                          <Thumbnail
                            source={
                              product.featuredImage?.url ||
                              "https://cdn.shopify.com/s/assets/admin/no-image-available.svg"
                            }
                            alt={product.title}
                          />
                          <Text>{product.title}</Text>
                        </InlineStack>
                      </IndexTable.Cell>

                      <IndexTable.Cell>
                        <Badge
                          tone={
                            product.status === "ACTIVE"
                              ? "success"
                              : product.status === "DRAFT"
                              ? "attention"
                              : "critical"
                          }
                        >
                          {product.status}
                        </Badge>
                      </IndexTable.Cell>
                    </IndexTable.Row>
                  ))}
                </IndexTable>

                {filtered.length === 0 && (
                  <Text tone="subdued">No products found.</Text>
                )}

                {totalPages > 1 && (
                  <InlineStack align="space-between" gap="200">
                    <Button
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </Button>

                    <Text>
                      Page {page} of {totalPages}
                    </Text>

                    <Button
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </InlineStack>
                )}
              </LegacyCard>

              {/* Hidden fields */}
              <input type="hidden" name="type" value={type} />
              <input
                type="hidden"
                name="required"
                value={required ? "true" : "false"}
              />
              <input
                type="hidden"
                name="productIds"
                value={JSON.stringify(selectedIds)}
              />

              <Button
                primary
                submit
                loading={navigation.state === "submitting"}
              >
                Save option
              </Button>
            </FormLayout>
          </Form>
        </LegacyCard>
      </Page>
    </AppProvider>
  );
}
