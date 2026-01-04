// import prisma from "../db.server";
// import { authenticate } from "../shopify.server";
// import { useLoaderData, Link } from "react-router";
// import {
//   Page,
//   LegacyCard,
//   IndexTable,
//   Text,
//   Button,
//   InlineStack,
//   Badge,
//   AppProvider,
// } from "@shopify/polaris";

// import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
// import enTranslations from "@shopify/polaris/locales/en.json";

// /* ---------------- Polaris CSS ---------------- */
// export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

// /* ---------------- LOADER ---------------- */
// export async function loader({ request }) {
//   const { session } = await authenticate.admin(request);
//   const shop = session.shop;

//   const options = await prisma.option.findMany({
//     where: { shop },
//     include: {
//       productOptions: true,
//     },
//     orderBy: { createdAt: "desc" },
//   });

//   return Response.json({ options });
// }

// /* ---------------- UI ---------------- */
// export default function OptionsList() {
//   const { options } = useLoaderData();

//   const rows = options.map((option, index) => (
//     <IndexTable.Row id={option.id} key={option.id} position={index}>
//       {/* Name */}
//       <IndexTable.Cell>
//         <Text fontWeight="semibold">{option.name}</Text>
//       </IndexTable.Cell>

//       {/* Type */}
//       <IndexTable.Cell>
//         <Text>{option.type.toUpperCase()}</Text>
//       </IndexTable.Cell>

//       {/* Products count */}
//       <IndexTable.Cell>
//         <Badge>{option.productOptions.length}</Badge>
//       </IndexTable.Cell>

//       {/* Required */}
//       <IndexTable.Cell>
//         <Badge tone={option.required ? "success" : "subdued"}>
//           {option.required ? "Required" : "Optional"}
//         </Badge>
//       </IndexTable.Cell>

//       {/* Actions */}
//       <IndexTable.Cell>
//         <InlineStack gap="200">
//           <Button
//             size="slim"
//             as={Link}
//             to={`/app/options/${option.id}/edit`}
//           >
//             Edit
//           </Button>

//           <form
//             method="post"
//             action={`/app/options/${option.id}/delete`}
//           >
//             <Button size="slim" destructive submit>
//               Delete
//             </Button>
//           </form>
//         </InlineStack>
//       </IndexTable.Cell>
//     </IndexTable.Row>
//   ));

//   return (
//     <AppProvider i18n={enTranslations}>
//       <Page
//         title="Product Options"
//         subtitle="Create and manage custom product input fields."
//         primaryAction={{
//           content: "Create option",
//           url: "/app/createoption/new",
//         }}
//       >
//         <LegacyCard>
//           <IndexTable
//             resourceName={{ singular: "option", plural: "options" }}
//             itemCount={options.length}
//             selectable={false}
//             headings={[
//               { title: "Name" },
//               { title: "Type" },
//               { title: "Products" },
//               { title: "Required" },
//               { title: "Actions" },
//             ]}
//           >
//             {rows}
//           </IndexTable>

//           {options.length === 0 && (
//             <div style={{ padding: "24px", textAlign: "center" }}>
//               <Text tone="subdued">
//                 No product options created yet.
//               </Text>
//             </div>
//           )}
//         </LegacyCard>
//       </Page>
//     </AppProvider>
//   );
// }


// *********************************************************

import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import {
  useLoaderData,
  useSubmit,
  useNavigate,
} from "react-router";

import {
  Page,
  LegacyCard,
  IndexTable,
  Text,
  Button,
  InlineStack,
  Badge,
  AppProvider,
  Modal,
} from "@shopify/polaris";

import { useState } from "react";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

/* ---------------- Polaris CSS ---------------- */
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- LOADER ---------------- */
export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const options = await prisma.option.findMany({
    where: { shop },
    include: { productOptions: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ options });
}

/* ---------------- UI ---------------- */
export default function OptionsList() {
  const { options } = useLoaderData();
  const submit = useSubmit();
  const navigate = useNavigate();

  /* 🧨 Delete modal state */
  const [deleteTarget, setDeleteTarget] = useState(null);

  /* ❌ Delete handler */
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    submit(null, {
      method: "post",
      action: `/app/options/${deleteTarget.id}/delete`,
    });

    setDeleteTarget(null);
  };

  /* ✏️ Edit handler (NEW) */
  const handleEdit = (optionId) => {
    navigate(`/app/edit_options/${optionId}/edit`);
  };

  const rows = options.map((option, index) => (
    <IndexTable.Row id={option.id} key={option.id} position={index}>
      {/* Name */}
      <IndexTable.Cell>
        <Text fontWeight="semibold">{option.name}</Text>
      </IndexTable.Cell>

      {/* Type */}
      <IndexTable.Cell>
        <Text>{option.type.toUpperCase()}</Text>
      </IndexTable.Cell>

      {/* Products count */}
      <IndexTable.Cell>
        <Badge>{option.productOptions.length}</Badge>
      </IndexTable.Cell>

      {/* Required */}
      <IndexTable.Cell>
        <Badge tone={option.required ? "success" : "subdued"}>
          {option.required ? "Required" : "Optional"}
        </Badge>
      </IndexTable.Cell>

      {/* Actions */}
      <IndexTable.Cell>
        <InlineStack gap="200">
          <Button
            size="slim"
            onClick={() => handleEdit(option.id)}
          >
            Edit
          </Button>

          <Button
            size="slim"
            destructive
            onClick={() => setDeleteTarget(option)}
          >
            Delete
          </Button>
        </InlineStack>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        title="Product Options"
        subtitle="Create and manage custom product input fields."
        primaryAction={{
          content: "Create option",
          url: "/app/createoption/new",
        }}
      >
        <LegacyCard>
          <IndexTable
            resourceName={{ singular: "option", plural: "options" }}
            itemCount={options.length}
            selectable={false}
            headings={[
              { title: "Name" },
              { title: "Type" },
              { title: "Products" },
              { title: "Required" },
              { title: "Actions" },
            ]}
          >
            {rows}
          </IndexTable>

          {options.length === 0 && (
            <div style={{ padding: "24px", textAlign: "center" }}>
              <Text tone="subdued">
                No product options created yet.
              </Text>
            </div>
          )}
        </LegacyCard>

        {/* 🧨 DELETE CONFIRMATION MODAL */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete option?"
          primaryAction={{
            content: "Delete",
            destructive: true,
            onAction: handleConfirmDelete,
          }}
          secondaryActions={[
            {
              content: "Cancel",
              onAction: () => setDeleteTarget(null),
            },
          ]}
        >
          <Modal.Section>
            <Text>
              This option will be permanently removed from all products.
              This action cannot be undone.
            </Text>
          </Modal.Section>
        </Modal>
      </Page>
    </AppProvider>
  );
}
