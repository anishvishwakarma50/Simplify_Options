import prisma from "../db.server.js";
import { authenticate } from "../shopify.server.js";
import {
  Page,
  LegacyCard,
  TextField,
  Button,
  AppProvider,
  Text,
  InlineStack,
  Box,
  Divider,
  Icon,
  Modal,
  Grid,
  BlockStack,
  Checkbox,
  Badge,
  Thumbnail,
  IndexTable,
  FormLayout,
  ButtonGroup,
  Tabs,
} from "@shopify/polaris";
import { 
  PlusIcon, 
  EditIcon, 
  DeleteIcon, 
  DragHandleIcon,
  ChevronLeftIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  SearchIcon
} from "@shopify/polaris-icons";

import { useNavigation, useLoaderData, useSubmit, useNavigate } from "react-router";
import { useState, useMemo } from "react";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- ACTION ---------------- */
export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();

  const name = formData.get("name")?.trim();
  const canvasOptions = JSON.parse(formData.get("canvasOptions") || "[]");
  const selectedProducts = JSON.parse(formData.get("selectedProducts") || "[]");

  if (!name) return Response.json({ error: "Template name is required." }, { status: 400 });
  
  try {
    await prisma.$transaction(async (tx) => {
      const template = await tx.template.create({
        data: { shop, name, isActive: true },
      });

      for (const [index, opt] of canvasOptions.entries()) {
        const createdOption = await tx.option.create({
          data: {
            shop,
            name: opt.name,
            type: "custom",
            required: opt.required,
            optionTypeId: opt.optionType.id,
            config: opt.config,
          },
        });

        await tx.templateOption.create({
          data: { templateId: template.id, optionId: createdOption.id, position: index },
        });
      }

      if (selectedProducts.length > 0) {
        await tx.productTemplate.createMany({
          data: selectedProducts.map((p) => ({
            shop,
            templateId: template.id,
            productId: p.id.replace("gid://shopify/Product/", ""),
            productTitle: p.title,
            productHandle: p.handle,
          })),
        });
      }
    });

    return new Response(null, { status: 302, headers: { Location: "/app/templates" } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to save template." }, { status: 500 });
  }
}

/* ---------------- LOADER ---------------- */
export async function loader({ request }) {
  const { admin } = await authenticate.admin(request);
  const optionTypes = await prisma.optionType.findMany({ orderBy: { label: "asc" } });
  
  const productRes = await admin.graphql(`#graphql
    query {
      products(first: 100) {
        nodes {
          id
          title
          handle
          status
          featuredImage { url }
        }
      }
    }
  `);
  const productData = await productRes.json();
  
  return { optionTypes, products: productData.data.products.nodes };
}

export default function CreateTemplateBuilder() {
  const { optionTypes, products } = useLoaderData();
  const submit = useSubmit();
  const navigate = useNavigate();
  const navigation = useNavigation();

  // --- STATE ---
  const [selectedTab, setSelectedTab] = useState(0);
  const [templateName, setTemplateName] = useState("New Option Set");
  const [canvasOptions, setCanvasOptions] = useState([]); 
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [editingOptionId, setEditingOptionId] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [newValText, setNewValText] = useState("");

  const tabs = [
    { id: 'builder', content: 'Option Builder' },
    { id: 'products', content: 'Select Products' },
  ];

  // --- HANDLERS ---
  const handleSave = () => {
    const formData = new FormData();
    formData.append("name", templateName);
    formData.append("canvasOptions", JSON.stringify(canvasOptions));
    formData.append("selectedProducts", JSON.stringify(selectedProducts));
    submit(formData, { method: "post" });
  };

  const addOptionToCanvas = (type) => {
    setCanvasOptions([...canvasOptions, {
      id: crypto.randomUUID(),
      name: `${type.label} ${canvasOptions.length + 1}`,
      label: type.label,
      config: type.category === "choice" ? { values: [] } : {},
      required: false,
      optionType: type
    }]);
    setIsTypeModalOpen(false);
  };

  const moveOption = (index, direction) => {
    const newOptions = [...canvasOptions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOptions.length) return;
    [newOptions[index], newOptions[targetIndex]] = [newOptions[targetIndex], newOptions[index]];
    setCanvasOptions(newOptions);
  };

  const updateConfig = (id, key, value) => {
    setCanvasOptions(prev => prev.map(o => 
      o.id === id ? { ...o, config: { ...o.config, [key]: value } } : o
    ));
  };

  const editingOption = canvasOptions.find(o => o.id === editingOptionId);

  const filteredProducts = products.filter(p => p.title.toLowerCase().includes(productSearch.toLowerCase()));

  /* -------- UNIFIED PREVIEW RENDERER -------- */
  const renderPreviewInput = (opt) => {
    const key = opt.optionType.key;
    const placeholder = opt.config.placeholder || `Enter ${opt.label}...`;

    if (key === "heading") return <Text variant="headingLg">{opt.name}</Text>;
    if (key === "paragraph") return <Text tone="subdued">{opt.config.text || opt.name}</Text>;
    if (key === "divider") return <Divider />;
    if (key === "spacer") return <div style={{ height: `${opt.config.height || 16}px` }} />;

    return (
      <BlockStack gap="100">
        <Text fontWeight="bold">{opt.name} {opt.required ? '*' : ''}</Text>
        {(() => {
          switch (key) {
            case "textarea":
              return <div style={{ border: '1px solid #ccc', padding: '8px', minHeight: '60px', color: '#999' }}>{placeholder}</div>;
            case "dropdown":
              return <div style={{ border: '1px solid #ccc', padding: '8px', color: '#999', display: 'flex', justifyContent: 'space-between' }}>
                {opt.config.placeholder || "Select option..."} <span>▼</span>
              </div>;
            case "radio":
            case "checkbox":
              return (opt.config.values || ["Option 1", "Option 2"]).map((v, i) => (
                <InlineStack key={i} gap="200"><div style={{ border: '1px solid #ccc', width: '16px', height: '16px', borderRadius: key === 'radio' ? '50%' : '2px' }} /> <Text>{v}</Text></InlineStack>
              ));
            case "file":
              return <div style={{ border: '1px dotted #ccc', padding: '12px', textAlign: 'center', color: '#666' }}>Choose File</div>;
            case "switch":
              return <InlineStack gap="200"><div style={{ width: '34px', height: '20px', background: '#ccc', borderRadius: '10px', position: 'relative' }}><div style={{ width: '14px', height: '14px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '3px', left: '3px' }} /></div><Text>{opt.config.onLabel || 'Yes'}</Text></InlineStack>;
            default:
              return <div style={{ border: '1px solid #ccc', padding: '8px', color: '#999' }}>{placeholder}</div>;
          }
        })()}
      </BlockStack>
    );
  };

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        fullWidth
        title={templateName}
        backAction={{ content: "Templates", onAction: () => navigate("/app/templates") }}
        primaryAction={{ content: "Save Template", onClick: handleSave, loading: navigation.state === "submitting" }}
      >
        <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
          <Box paddingBlockStart="400">
            <Grid>
              <Grid.Cell columnSpan={{ xs: 6, md: 7, lg: 8 }}>
                {selectedTab === 0 ? (
                  /* BUILDER TAB */
                  editingOption ? (
                    <LegacyCard>
                      <Box padding="400" borderBlockEndWidth="base" borderColor="border">
                        <InlineStack gap="200">
                          <Button icon={ChevronLeftIcon} variant="tertiary" onClick={() => setEditingOptionId(null)} />
                          <Text variant="headingMd">Edit: {editingOption.name}</Text>
                        </InlineStack>
                      </Box>
                      <Box padding="400">
                        <FormLayout>
                          <TextField label="Label" value={editingOption.name} onChange={(v) => setCanvasOptions(prev => prev.map(o => o.id === editingOptionId ? {...o, name: v} : o))} autoComplete="off" />
                          <Checkbox label="Required" checked={editingOption.required} onChange={(v) => setCanvasOptions(prev => prev.map(o => o.id === editingOptionId ? {...o, required: v} : o))} />
                          <Divider />
                          {Object.entries(editingOption.optionType.configSchema || {}).map(([key, schema]) => {
                            if (schema.type === "array") {
                              const currentValues = editingOption.config[key] || [];
                              return (
                                <Box key={key} paddingBlockStart="200">
                                  <BlockStack gap="200">
                                    <Text variant="bodyMd" fontWeight="bold">Manage Options</Text>
                                    {currentValues.map((val, idx) => (
                                      <Box key={idx} padding="200" background="bg-surface-secondary" borderRadius="100">
                                        <InlineStack align="space-between">
                                          <Text>{val}</Text>
                                          <Button icon={DeleteIcon} tone="critical" variant="tertiary" onClick={() => updateConfig(editingOption.id, key, currentValues.filter((_, i) => i !== idx))} />
                                        </InlineStack>
                                      </Box>
                                    ))}
                                    <InlineStack gap="200">
                                      <Box width="80%"><TextField labelHidden placeholder="New value..." value={newValText} onChange={setNewValText} autoComplete="off" /></Box>
                                      <Button onClick={() => { if(newValText.trim()){ updateConfig(editingOption.id, key, [...currentValues, newValText.trim()]); setNewValText(""); } }}>Add</Button>
                                    </InlineStack>
                                  </BlockStack>
                                </Box>
                              );
                            }
                            return <TextField key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} value={editingOption.config[key] || ""} onChange={(v) => updateConfig(editingOption.id, key, v)} autoComplete="off" />;
                          })}
                          <Button variant="primary" onClick={() => setEditingOptionId(null)}>Done</Button>
                        </FormLayout>
                      </Box>
                    </LegacyCard>
                  ) : (
                    <BlockStack gap="400">
                      <LegacyCard sectioned><TextField label="Template Name" value={templateName} onChange={setTemplateName} autoComplete="off" /></LegacyCard>
                      <LegacyCard title="Custom Options">
                        <Box padding="400"><Button icon={PlusIcon} onClick={() => setIsTypeModalOpen(true)} variant="primary">Add option</Button></Box>
                        <Divider />
                        <Box padding="400">
                          {canvasOptions.length === 0 ? <Box padding="1000" textAlign="center"><Text tone="subdued">Your canvas is empty.</Text></Box> : (
                            <BlockStack gap="300">
                              {canvasOptions.map((opt, index) => (
                                <Box key={opt.id} padding="300" borderWidth="base" borderRadius="200" borderColor="border">
                                  <InlineStack align="space-between">
                                    <InlineStack gap="300">
                                      <ButtonGroup variant="segmented">
                                        <Button icon={ChevronUpIcon} onClick={() => moveOption(index, 'up')} disabled={index === 0} />
                                        <Button icon={ChevronDownIcon} onClick={() => moveOption(index, 'down')} disabled={index === canvasOptions.length - 1} />
                                      </ButtonGroup>
                                      <Text fontWeight="bold">{opt.name}</Text>
                                    </InlineStack>
                                    <InlineStack gap="100">
                                      <Button icon={EditIcon} variant="tertiary" onClick={() => setEditingOptionId(opt.id)} />
                                      <Button icon={DeleteIcon} variant="tertiary" tone="critical" onClick={() => setCanvasOptions(canvasOptions.filter(o => o.id !== opt.id))} />
                                    </InlineStack>
                                  </InlineStack>
                                </Box>
                              ))}
                            </BlockStack>
                          )}
                        </Box>
                      </LegacyCard>
                    </BlockStack>
                  )
                ) : (
                  /* PRODUCT SELECTION TAB */
                  <LegacyCard>
                    <Box padding="400"><TextField prefix={<Icon source={SearchIcon} />} placeholder="Search products" value={productSearch} onChange={setProductSearch} autoComplete="off" /></Box>
                    <IndexTable resourceName={{singular: 'product', plural: 'products'}} itemCount={filteredProducts.length} headings={[{title: ''}, {title: 'Product'}, {title: 'Status'}]} selectable={false}>
                      {filteredProducts.map((p, i) => (
                        <IndexTable.Row id={p.id} key={p.id} position={i}>
                          <IndexTable.Cell><Checkbox checked={selectedProducts.some(sp => sp.id === p.id)} onChange={() => setSelectedProducts(prev => prev.some(sp => sp.id === p.id) ? prev.filter(sp => sp.id !== p.id) : [...prev, p])} /></IndexTable.Cell>
                          <IndexTable.Cell><InlineStack gap="300"><Thumbnail size="small" source={p.featuredImage?.url || ""} /><Text fontWeight="bold">{p.title}</Text></InlineStack></IndexTable.Cell>
                          <IndexTable.Cell><Badge tone={p.status === 'ACTIVE' ? 'success' : 'attention'}>{p.status}</Badge></IndexTable.Cell>
                        </IndexTable.Row>
                      ))}
                    </IndexTable>
                  </LegacyCard>
                )}
              </Grid.Cell>

              {/* LIVE PREVIEW PANEL (Consistent with Edit Page) */}
              <Grid.Cell columnSpan={{ xs: 6, md: 5, lg: 4 }}>
                <Box position="sticky" top="0">
                  <LegacyCard title="Storefront Preview" sectioned>
                    <Box background="bg-surface-secondary" padding="500" borderRadius="200" style={{ border: '1px solid #ddd' }}>
                      <BlockStack gap="500">
                        <Box background="bg-fill-info-subdued" minHeight="40px" borderRadius="100" />
                        <Divider />
                        {canvasOptions.length === 0 ? <Text tone="subdued" textAlign="center">Add options to see preview</Text> : 
                          canvasOptions.map(opt => <Box key={opt.id} paddingBlockEnd="200">{renderPreviewInput(opt)}</Box>)
                        }
                        <Button fullWidth variant="primary">ADD TO CART</Button>
                      </BlockStack>
                    </Box>
                  </LegacyCard>
                </Box>
              </Grid.Cell>
            </Grid>
          </Box>
        </Tabs>

        <Modal open={isTypeModalOpen} onClose={() => setIsTypeModalOpen(false)} title="Select field type" large>
          <Modal.Section>
            <Grid>
              {optionTypes.map(t => (
                <Grid.Cell key={t.id} columnSpan={{ xs: 6, sm: 3 }}>
                  <Box padding="400" borderWidth="base" borderRadius="200" onClick={() => addOptionToCanvas(t)} style={{ cursor: 'pointer', textAlign: 'center' }}>
                    <Text fontWeight="bold">{t.label}</Text>
                  </Box>
                </Grid.Cell>
              ))}
            </Grid>
          </Modal.Section>
        </Modal>
      </Page>
    </AppProvider>
  );
}