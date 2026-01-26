import prisma from "../db.server.js";
import { authenticate } from "../shopify.server.js";

import {
  Page,
  LegacyCard,
  IndexTable,
  Badge,
  Text,
  Button,
  InlineStack,
  AppProvider,
  EmptyState,
} from "@shopify/polaris";

import { useLoaderData, useFetcher, useNavigate } from "react-router";
import { PlusIcon, DeleteIcon } from "@shopify/polaris-icons";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

/* ---------------- Polaris CSS ---------------- */
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- LOADER ---------------- */
export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const templates = await prisma.template.findMany({
    where: { shop },
    include: {
      _count: {
        select: { productTemplates: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return { templates };
}

/* ---------------- ACTION (Toggle & Delete) ---------------- */
export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");
  const id = formData.get("id");

  if (intent === "toggle_active") {
    const isActive = formData.get("isActive") === "true";
    await prisma.template.update({
      where: { id },
      data: { isActive },
    });
  }

  if (intent === "delete_template") {
    // This will delete the template and cascade delete templateOptions/productTemplates 
    // depending on your Prisma schema relations.
    await prisma.template.delete({
      where: { id },
    });
  }

  return Response.json({ success: true });
}

/* ---------------- UI ---------------- */
export default function TemplateIndex() {
  const { templates } = useLoaderData();
  const fetcher = useFetcher();
  const navigate = useNavigate();

  const resourceName = { singular: "template", plural: "templates" };

  const rowMarkup = templates.map(({ id, name, isActive, _count, createdAt }, index) => (
    <IndexTable.Row id={id} key={id} position={index}>
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold">{name}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={isActive ? "success" : "attention"}>
          {isActive ? "Active" : "Inactive"}
        </Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>{_count.productTemplates} Products</IndexTable.Cell>
      <IndexTable.Cell>{new Date(createdAt).toLocaleDateString()}</IndexTable.Cell>
      <IndexTable.Cell>
        <InlineStack gap="200" align="end">
          {/* Toggle Button */}
          <fetcher.Form method="post">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="intent" value="toggle_active" />
            <input type="hidden" name="isActive" value={(!isActive).toString()} />
            <Button size="slim" submit variant={isActive ? "secondary" : "primary"}>
              {isActive ? "Disable" : "Enable"}
            </Button>
          </fetcher.Form>

          {/* Edit Button */}
          <Button 
            size="slim" 
            onClick={() => navigate(`/app/templates/${id}`)} 
            variant="tertiary"
          >
            Edit Options
          </Button>

          {/* Delete Button */}
          <fetcher.Form method="post" onSubmit={(e) => {
            if(!confirm("Are you sure you want to delete this template?")) {
              e.preventDefault();
            }
          }}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="intent" value="delete_template" />
            <Button size="slim" submit tone="critical" variant="tertiary" icon={DeleteIcon} />
          </fetcher.Form>
        </InlineStack>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        title="Templates"
        primaryAction={{ 
          content: "Create template", 
          onAction: () => navigate("/app/templates/new") 
        }}
      >
        <LegacyCard>
          {templates.length === 0 ? (
            <EmptyState
              heading="Manage your product options with templates"
              action={{ 
                content: "Create template", 
                onAction: () => navigate("/app/templates/new") 
              }}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <p>Apply a set of options to multiple products at once.</p>
            </EmptyState>
          ) : (
            <IndexTable
              resourceName={resourceName}
              itemCount={templates.length}
              headings={[
                { title: "Template Name" },
                { title: "Status" },
                { title: "Usage" },
                { title: "Date Created" },
                { title: "Actions", alignment: "end" },
              ]}
              selectable={false}
            >
              {rowMarkup}
            </IndexTable>
          )}
        </LegacyCard>
      </Page>
    </AppProvider>
  );
}