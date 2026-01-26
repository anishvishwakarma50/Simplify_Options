import { useLoaderData, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import {
  Page,
  Layout,
  LegacyCard,
  Text,
  BlockStack,
  InlineStack,
  Box,
  Divider,
  Button,
  Icon,
  Badge,
  AppProvider,
} from "@shopify/polaris";

import {
  LayoutColumns3Icon,
  ProductIcon,
  CheckCircleIcon,
  PlusIcon,
} from "@shopify/polaris-icons";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  // Stats fetching
  const [templateCount, productCount, activeTemplates] = await Promise.all([
    prisma.template.count({ where: { shop } }),
    prisma.productTemplate.count({ where: { shop } }),
    prisma.template.count({ where: { shop, isActive: true } }),
  ]);

  // FIXED: Changed orderBy from 'updatedAt' to 'createdAt'
  const recentTemplates = await prisma.template.findMany({
    where: { shop },
    orderBy: { createdAt: "desc" }, 
    take: 5,
    include: {
      _count: {
        select: { productTemplates: true },
      },
    },
  });

  return {
    stats: {
      templateCount,
      productCount,
      activeTemplates,
    },
    recentTemplates,
  };
};

export default function Dashboard() {
  const { stats, recentTemplates } = useLoaderData();
  const navigate = useNavigate();

  return (
    <AppProvider i18n={enTranslations}>
      <Page title="Dashboard">
        <Layout>
          {/* --- STATS SECTION --- */}
          <Layout.Section>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "16px",
              marginBottom: "16px"
            }}>
              <StatCard
                title="Total Templates"
                value={stats.templateCount}
                icon={LayoutColumns3Icon}
              />
              <StatCard
                title="Products Covered"
                value={stats.productCount}
                icon={ProductIcon}
                tone="info"
              />
              <StatCard
                title="Active Templates"
                value={stats.activeTemplates}
                icon={CheckCircleIcon}
                tone="success"
              />
            </div>
          </Layout.Section>

          {/* --- MAIN CONTENT --- */}
          <Layout.Section>
            <LegacyCard title="Recent Templates" sectioned>
              {recentTemplates.length === 0 ? (
                <Box padding="1000" textAlign="center">
                  <BlockStack gap="400">
                    <Text tone="subdued">You haven't created any templates yet.</Text>
                    <Box>
                      <Button 
                        variant="primary" 
                        icon={PlusIcon}
                        onClick={() => navigate("/app/templates/new")}
                      >
                        Create your first template
                      </Button>
                    </Box>
                  </BlockStack>
                </Box>
              ) : (
                <BlockStack gap="400">
                  {recentTemplates.map((template) => (
                    <Box
                      key={template.id}
                      padding="300"
                      borderWidth="base"
                      borderColor="border"
                      borderRadius="200"
                    >
                      <InlineStack align="space-between">
                        <BlockStack gap="100">
                          <Text variant="bodyMd" fontWeight="bold">
                            {template.name}
                          </Text>
                          <Text tone="subdued">
                            Applied to {template._count.productTemplates} products
                          </Text>
                        </BlockStack>
                        <InlineStack gap="300">
                          <Badge tone={template.isActive ? "success" : "attention"}>
                            {template.isActive ? "Active" : "Draft"}
                          </Badge>
                          <Button
                            variant="tertiary"
                            onClick={() => navigate(`/app/templates/${template.id}`)}
                          >
                            Edit
                          </Button>
                        </InlineStack>
                      </InlineStack>
                    </Box>
                  ))}
                  <Divider />
                  <Button variant="plain" onClick={() => navigate("/app/templates")}>
                    View all templates
                  </Button>
                </BlockStack>
              )}
            </LegacyCard>
          </Layout.Section>

          {/* --- ASIDE --- */}
          <Layout.Section variant="oneThird">
            <BlockStack gap="400">
              <LegacyCard title="Quick Actions" sectioned>
                <BlockStack gap="200">
                  <Button 
                    fullWidth 
                    textAlign="left" 
                    icon={PlusIcon}
                    onClick={() => navigate("/app/templates/new")}
                  >
                    Create New Template
                  </Button>
                  <Button 
                    fullWidth 
                    textAlign="left" 
                    icon={ProductIcon}
                    onClick={() => navigate("/app/templates")}
                  >
                    Manage Product Links
                  </Button>
                </BlockStack>
              </LegacyCard>
              
              <LegacyCard title="Setup Guide" sectioned>
                <BlockStack gap="200">
                  <Text variant="bodySm">1. Create an Option Template.</Text>
                  <Text variant="bodySm">2. Add fields (Text, File, etc).</Text>
                  <Text variant="bodySm">3. Assign the template to products.</Text>
                  <Text variant="bodySm">4. Enable the App Block in Theme Editor.</Text>
                </BlockStack>
              </LegacyCard>
            </BlockStack>
          </Layout.Section>
        </Layout>
      </Page>
    </AppProvider>
  );
}

function StatCard({ title, value, icon, tone }) {
  return (
    <LegacyCard sectioned>
      <InlineStack gap="400" align="start" blockAlign="center">
        <Box
          padding="300"
          background={
            tone === "success" 
              ? "bg-fill-success-subdued" 
              : tone === "info" 
                ? "bg-fill-info-subdued" 
                : "bg-surface-secondary"
          }
          borderRadius="200"
        >
          <Icon source={icon} tone={tone || "base"} />
        </Box>
        <BlockStack>
          <Text variant="headingLg" as="h2">
            {value}
          </Text>
          <Text variant="bodySm" tone="subdued">
            {title}
          </Text>
        </BlockStack>
      </InlineStack>
    </LegacyCard>
  );
}