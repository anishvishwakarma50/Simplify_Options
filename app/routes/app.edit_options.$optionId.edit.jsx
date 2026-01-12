// import prisma from "../db.server";
// import { authenticate } from "../shopify.server";

// import {
//   Page,
//   LegacyCard,
//   FormLayout,
//   TextField,
//   Checkbox,
//   Button,
//   Toast,
//   AppProvider,
//   IndexTable,
//   Text,
//   InlineStack,
//   Thumbnail,
//   Badge,
// } from "@shopify/polaris";

// import {
//   Form,
//   useLoaderData,
//   useActionData,
//   useNavigation,
// } from "react-router";

// import { useEffect, useMemo, useState } from "react";

// import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
// import enTranslations from "@shopify/polaris/locales/en.json";

// /* ---------------- Polaris CSS ---------------- */
// export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

// /* ---------------- LOADER ---------------- */
// export async function loader({ request, params }) {
//   const { admin, session } = await authenticate.admin(request);
//   const shop = session.shop;
//   const { optionId } = params;

//   const option = await prisma.option.findFirst({
//     where: { id: optionId, shop },
//     include: { productOptions: true },
//   });

//   if (!option) {
//     throw new Response("Option not found", { status: 404 });
//   }

//   const QUERY = `
//     query {
//       products(first: 100) {
//         nodes {
//           id
//           title
//           status
//           featuredImage {
//             url
//           }
//         }
//       }
//     }
//   `;

//   const response = await admin.graphql(QUERY);
//   const data = await response.json();

//   const products = data.data.products.nodes.map((p) => ({
//     ...p,
//     numericId: p.id.replace("gid://shopify/Product/", ""),
//   }));

//   return Response.json({ option, products });
// }

// /* ---------------- ACTION ---------------- */
// export async function action({ request, params }) {
//   const { session } = await authenticate.admin(request);
//   const shop = session.shop;
//   const { optionId } = params;

//   const formData = await request.formData();

//   const name = formData.get("name")?.trim();
//   const required = formData.get("required") === "true";
//   const productIds = JSON.parse(formData.get("productIds") || "[]");

//   if (!name || productIds.length === 0) {
//     return Response.json(
//       { error: "Option name and at least one product are required." },
//       { status: 400 }
//     );
//   }

//   await prisma.$transaction(async (tx) => {
//     await tx.option.update({
//       where: { id: optionId },
//       data: { name, required },
//     });

//     await tx.productOption.deleteMany({
//       where: { optionId },
//     });

//     await tx.productOption.createMany({
//       data: productIds.map((productId) => ({
//         shop,
//         productId,
//         optionId,
//       })),
//     });
//   });

//   return new Response(null, {
//     status: 302,
//     headers: { Location: "/app/options" },
//   });
// }

// /* ---------------- UI ---------------- */
// export default function EditOption() {
//   const { option, products } = useLoaderData();
//   const actionData = useActionData();
//   const navigation = useNavigation();

//   const [name, setName] = useState(option.name);
//   const [required, setRequired] = useState(option.required);
//   const [selectedIds, setSelectedIds] = useState(
//     option.productOptions.map((p) => p.productId)
//   );

//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const PAGE_SIZE = 10;

//   const [toastActive, setToastActive] = useState(false);

//   useEffect(() => {
//     if (actionData?.error) setToastActive(true);
//   }, [actionData]);

//   /* 🔍 Filter */
//   const filtered = useMemo(() => {
//     return products.filter((p) =>
//       p.title.toLowerCase().includes(search.toLowerCase())
//     );
//   }, [products, search]);

//   /* 📄 Pagination */
//   const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
//   const pageItems = filtered.slice(
//     (page - 1) * PAGE_SIZE,
//     page * PAGE_SIZE
//   );

//   /* ✅ Toggle product */
//   const toggleProduct = (id) => {
//     setSelectedIds((prev) =>
//       prev.includes(id)
//         ? prev.filter((p) => p !== id)
//         : [...prev, id]
//     );
//   };

//   return (
//     <AppProvider i18n={enTranslations}>
//       <Page
//         title="Edit option"
//         subtitle="Update option details and assigned products."
//         backAction={{ content: "Product options", url: "/app/options" }}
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
//                 value={name}
//                 onChange={setName}
//                 name="name"
//                 requiredIndicator
//               />

//               <Checkbox
//                 label="Customer must fill this option"
//                 checked={required}
//                 onChange={setRequired}
//               />

//               <TextField
//                 label="Search products"
//                 value={search}
//                 onChange={(v) => {
//                   setSearch(v);
//                   setPage(1);
//                 }}
//                 placeholder="Search by product title"
//               />

//               <LegacyCard title="Select products" sectioned>
//                 <IndexTable
//                   resourceName={{ singular: "product", plural: "products" }}
//                   itemCount={pageItems.length}
//                   selectable={false}
//                   headings={[
//                     { title: "" },
//                     { title: "Product" },
//                     { title: "Status" },
//                   ]}
//                 >
//                   {pageItems.map((product, index) => (
//                     <IndexTable.Row
//                       id={product.id}
//                       key={product.id}
//                       position={index}
//                     >
//                       <IndexTable.Cell>
//                         <Checkbox
//                           checked={selectedIds.includes(product.numericId)}
//                           onChange={() =>
//                             toggleProduct(product.numericId)
//                           }
//                         />
//                       </IndexTable.Cell>

//                       <IndexTable.Cell>
//                         <InlineStack gap="200" align="start">
//                           <Thumbnail
//                             source={
//                               product.featuredImage?.url ??
//                               "/assets/product-placeholder.png"
//                             }
//                             alt={product.title}
//                           />
//                           <Text fontWeight="semibold">
//                             {product.title}
//                           </Text>
//                         </InlineStack>
//                       </IndexTable.Cell>

//                       <IndexTable.Cell>
//                         <Badge
//                           tone={
//                             product.status === "ACTIVE"
//                               ? "success"
//                               : "subdued"
//                           }
//                         >
//                           {product.status}
//                         </Badge>
//                       </IndexTable.Cell>
//                     </IndexTable.Row>
//                   ))}
//                 </IndexTable>

//                 {filtered.length === 0 && (
//                   <Text tone="subdued">No products found.</Text>
//                 )}

//                 {totalPages > 1 && (
//                   <InlineStack align="space-between" gap="200">
//                     <Button
//                       disabled={page === 1}
//                       onClick={() => setPage((p) => p - 1)}
//                     >
//                       Previous
//                     </Button>

//                     <Text>
//                       Page {page} of {totalPages}
//                     </Text>

//                     <Button
//                       disabled={page === totalPages}
//                       onClick={() => setPage((p) => p + 1)}
//                     >
//                       Next
//                     </Button>
//                   </InlineStack>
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
//                 value={JSON.stringify(selectedIds)}
//               />

//               <InlineStack gap="300">
//                 <Button
//                   primary
//                   submit
//                   loading={navigation.state === "submitting"}
//                 >
//                   Save changes
//                 </Button>

//                 <Button
//                   url="/app/options"
//                   disabled={navigation.state === "submitting"}
//                 >
//                   Cancel
//                 </Button>
//               </InlineStack>
//             </FormLayout>
//           </Form>
//         </LegacyCard>
//       </Page>
//     </AppProvider>
//   );
// }


// new version
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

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
  useLoaderData,
  useActionData,
  useNavigation,
} from "react-router";

import { useEffect, useMemo, useState } from "react";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

/* ---------------- Polaris CSS ---------------- */
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- LOADER ---------------- */
export async function loader({ request, params }) {
  const { admin, session } = await authenticate.admin(request);
  const shop = session.shop;
  const { optionId } = params;

  const option = await prisma.option.findFirst({
    where: { id: optionId, shop },
    include: { productOptions: true },
  });

  if (!option) {
    throw new Response("Option not found", { status: 404 });
  }

  const QUERY = `
    query {
      products(first: 100) {
        nodes {
          id
          title
          status
          featuredImage { url }
        }
      }
    }
  `;

  const response = await admin.graphql(QUERY);
  const data = await response.json();

  const products = data.data.products.nodes.map((p) => ({
    ...p,
    numericId: p.id.replace("gid://shopify/Product/", ""),
  }));

  return Response.json({ option, products });
}

/* ---------------- ACTION ---------------- */
export async function action({ request, params }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const { optionId } = params;

  const formData = await request.formData();

  const name = formData.get("name")?.trim();
  const type = formData.get("type");
  const required = formData.get("required") === "true";
  const productIds = JSON.parse(formData.get("productIds") || "[]");

  if (!name || !type || productIds.length === 0) {
    return Response.json(
      { error: "Name, type and at least one product are required." },
      { status: 400 }
    );
  }

  if (!["text", "number", "file"].includes(type)) {
    return Response.json(
      { error: "Invalid option type." },
      { status: 400 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.option.update({
      where: { id: optionId },
      data: { name, type, required },
    });

    await tx.productOption.deleteMany({
      where: { optionId },
    });

    await tx.productOption.createMany({
      data: productIds.map((productId) => ({
        shop,
        productId,
        optionId,
      })),
    });
  });

  return new Response(null, {
    status: 302,
    headers: { Location: "/app/options" },
  });
}

/* ---------------- UI ---------------- */
export default function EditOption() {
  const { option, products } = useLoaderData();
  const actionData = useActionData();
  const navigation = useNavigation();

  const [name, setName] = useState(option.name);
  const [type, setType] = useState(option.type);
  const [required, setRequired] = useState(option.required);

  // ✅ normalize IDs once
  const [selectedIds, setSelectedIds] = useState(
    option.productOptions.map((p) => p.productId.toString())
  );

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [toastActive, setToastActive] = useState(false);

  useEffect(() => {
    if (actionData?.error) setToastActive(true);
  }, [actionData]);

  /* 🔍 Filter */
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

  /* ✅ Toggle product */
  const toggleProduct = (numericId) => {
    setSelectedIds((prev) =>
      prev.includes(numericId)
        ? prev.filter((p) => p !== numericId)
        : [...prev, numericId]
    );
  };

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        title="Edit option"
        subtitle="Update option details and assigned products."
        backAction={{ content: "Product options", url: "/app/options" }}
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
                value={name}
                onChange={setName}
                name="name"
                requiredIndicator
              />

              <Select
                label="Input type"
                value={type}
                onChange={setType}
                options={[
                  { label: "Text", value: "text" },
                  { label: "Number", value: "number" },
                  { label: "File upload", value: "file" },
                ]}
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
                placeholder="Search by product title"
              />

              {/* 📦 Product table */}
              <LegacyCard title="Select products" sectioned>
                <IndexTable
                  resourceName={{ singular: "product", plural: "products" }}
                  itemCount={pageItems.length}
                  selectable={false}
                  headings={[
                    { title: "" },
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
                          checked={selectedIds.includes(product.numericId)}
                          onChange={() =>
                            toggleProduct(product.numericId)
                          }
                        />
                      </IndexTable.Cell>

                      <IndexTable.Cell>
                        <InlineStack gap="200">
                          <Thumbnail
                            source={
                              product.featuredImage?.url ??
                              "/assets/product-placeholder.png"
                            }
                            alt={product.title}
                          />
                          <Text fontWeight="semibold">
                            {product.title}
                          </Text>
                        </InlineStack>
                      </IndexTable.Cell>

                      <IndexTable.Cell>
                        <Badge
                          tone={
                            product.status === "ACTIVE"
                              ? "success"
                              : "subdued"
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

              <InlineStack gap="300">
                <Button
                  primary
                  submit
                  loading={navigation.state === "submitting"}
                >
                  Save changes
                </Button>

                <Button
                  url="/app/options"
                  disabled={navigation.state === "submitting"}
                >
                  Cancel
                </Button>
              </InlineStack>
            </FormLayout>
          </Form>
        </LegacyCard>
      </Page>
    </AppProvider>
  );
}
