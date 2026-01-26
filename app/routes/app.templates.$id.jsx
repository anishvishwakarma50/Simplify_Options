import prisma from "../db.server.js";
import { authenticate } from "../shopify.server.js";
import {
  Page,
  LegacyCard,
  FormLayout,
  TextField,
  Checkbox,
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
  Badge,
  Thumbnail,
  IndexTable,
  Tabs,
  ButtonGroup,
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

import { Form, useNavigation, useLoaderData, useSubmit, useNavigate } from "react-router";
import { useState, useMemo, useEffect } from "react";

import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";

/* ---------------- Polaris CSS ---------------- */
export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

/* ---------------- LOADER ---------------- */
export async function loader({ request, params }) {
  const { admin } = await authenticate.admin(request);

  const template = await prisma.template.findUnique({
    where: { id: params.id },
    include: {
      templateOptions: {
        include: { option: { include: { optionType: true } } },
        orderBy: { position: "asc" },
      },
      productTemplates: true,
    },
  });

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

  const optionTypes = await prisma.optionType.findMany({
    orderBy: { label: "asc" },
  });

  if (!template) throw new Error("Template not found");

  return { template, optionTypes, allProducts: productData.data.products.nodes };
}

/* ---------------- ACTION ---------------- */
export async function action({ request, params }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "save_all") {
    const canvasOptions = JSON.parse(formData.get("canvasOptions") || "[]");
    
    await prisma.$transaction(async (tx) => {
      await tx.templateOption.deleteMany({ where: { templateId: params.id } });

      for (const [index, opt] of canvasOptions.entries()) {
        const option = await tx.option.upsert({
          where: { id: opt.id.includes('-') ? '00000000-0000-0000-0000-000000000000' : opt.id }, 
          update: {
            name: opt.name,
            required: opt.required,
            config: opt.config,
          },
          create: {
            shop,
            name: opt.name,
            required: opt.required,
            optionTypeId: opt.optionTypeId,
            config: opt.config,
            type: "custom",
          },
        });

        await tx.templateOption.create({
          data: { templateId: params.id, optionId: option.id, position: index },
        });
      }
    });
    return Response.json({ success: true });
  }

  if (intent === "assign_products") {
    const selected = JSON.parse(formData.get("selectedProducts") || "[]");
    const existingAssignments = await prisma.productTemplate.findMany({
        where: { templateId: params.id, shop: shop },
        select: { productId: true }
    });
    const existingIds = new Set(existingAssignments.map(a => a.productId));
    const newProductsToAssign = selected
        .map(p => ({
        id: p.id.replace("gid://shopify/Product/", ""),
        title: p.title,
        handle: p.handle
        }))
        .filter(p => !existingIds.has(p.id));

    if (newProductsToAssign.length > 0) {
        await prisma.productTemplate.createMany({
        data: newProductsToAssign.map(p => ({
            shop,
            templateId: params.id,
            productId: p.id,
            productTitle: p.title,
            productHandle: p.handle
        }))
        });
    }
    return Response.json({ success: true });
  }

  if (intent === "remove_product") {
    await prisma.productTemplate.delete({ where: { id: formData.get("ptId") } });
    return Response.json({ success: true });
  }

  return Response.json({ success: true });
}

/* ---------------- UI MAIN ---------------- */
export default function TemplateBuilder() {
  const { template, optionTypes, allProducts } = useLoaderData();
  const submit = useSubmit();
  const navigation = useNavigation();
  const navigate = useNavigate();
  
  const [selectedTab, setSelectedTab] = useState(0);
  const [canvasOptions, setCanvasOptions] = useState(
    template.templateOptions.map(to => ({
      id: to.option.id,
      name: to.option.name,
      label: to.option.optionType.label,
      optionTypeId: to.option.optionTypeId,
      config: to.option.config,
      required: to.option.required,
      optionType: to.option.optionType
    }))
  );

  const handleGlobalSave = () => {
    const formData = new FormData();
    formData.append("intent", "save_all");
    formData.append("canvasOptions", JSON.stringify(canvasOptions));
    submit(formData, { method: "post" });
  };

  const tabs = [
    { id: 'builder', content: 'Option Builder' },
    { id: 'products', content: 'Linked Products' },
  ];

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        fullWidth
        title={template.name}
        backAction={{ 
          content: "Templates",
          onAction: () => navigate("/app/templates")
        }}
        primaryAction={{ content: "Save Options", onClick: handleGlobalSave, loading: navigation.state === "submitting" }}
      >
        <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
          <Box paddingBlockStart="400">
            {selectedTab === 0 ? (
               <BuilderTab canvasOptions={canvasOptions} setCanvasOptions={setCanvasOptions} optionTypes={optionTypes} />
            ) : (
               <ProductsTab productTemplates={template.productTemplates} allProducts={allProducts} />
            )}
          </Box>
        </Tabs>
      </Page>
    </AppProvider>
  );
}

/* ---------------- TAB 1: BUILDER ---------------- */
function BuilderTab({ canvasOptions, setCanvasOptions, optionTypes }) {
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [editingOptionId, setEditingOptionId] = useState(null);
  const [newValText, setNewValText] = useState("");

  // Reordering logic
  const moveOption = (index, direction) => {
    const newOptions = [...canvasOptions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOptions.length) return;
    [newOptions[index], newOptions[targetIndex]] = [newOptions[targetIndex], newOptions[index]];
    setCanvasOptions(newOptions);
  };

  const addOption = (type) => {
    setCanvasOptions([...canvasOptions, {
      id: crypto.randomUUID(),
      name: `${type.label} ${canvasOptions.length + 1}`,
      label: type.label,
      optionTypeId: type.id,
      config: type.category === "choice" ? { values: [] } : {},
      required: false,
      optionType: type
    }]);
    setIsTypeModalOpen(false);
  };

  const editingOption = canvasOptions.find(o => o.id === editingOptionId);

  const updateConfig = (id, key, value) => {
    setCanvasOptions(prev => prev.map(o => 
      o.id === id ? { ...o, config: { ...o.config, [key]: value } } : o
    ));
  };

  /* -------- PREVIEW RENDERER LOGIC -------- */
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
            case "date":
            case "time":
              return <div style={{ border: '1px solid #ccc', padding: '8px', color: '#999' }}>{key === 'date' ? 'YYYY-MM-DD' : 'HH:MM'}</div>;
            default:
              return <div style={{ border: '1px solid #ccc', padding: '8px', color: '#999' }}>{placeholder}</div>;
          }
        })()}
      </BlockStack>
    );
  };

  return (
    <Grid>
      <Grid.Cell columnSpan={{ xs: 6, md: 7, lg: 8 }}>
        {editingOption ? (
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
                            <InlineStack key={idx} align="space-between">
                              <Box padding="200" background="bg-surface-secondary" borderRadius="100" width="100%">
                                <InlineStack align="space-between">
                                   <Text>{val}</Text>
                                   <Button icon={DeleteIcon} tone="critical" variant="tertiary" onClick={() => {
                                      const newVals = currentValues.filter((_, i) => i !== idx);
                                      updateConfig(editingOption.id, key, newVals);
                                   }} />
                                </InlineStack>
                              </Box>
                            </InlineStack>
                          ))}
                          <InlineStack gap="200">
                            <Box width="80%">
                              <TextField label="Add new item" labelHidden placeholder="Value..." value={newValText} onChange={setNewValText} autoComplete="off" />
                            </Box>
                            <Button onClick={() => {
                              if (newValText.trim()) {
                                updateConfig(editingOption.id, key, [...currentValues, newValText.trim()]);
                                setNewValText("");
                              }
                            }}>Add</Button>
                          </InlineStack>
                        </BlockStack>
                      </Box>
                    );
                  }

                  return (
                    <TextField 
                      key={key} 
                      label={key.charAt(0).toUpperCase() + key.slice(1)} 
                      value={editingOption.config[key] || ""} 
                      onChange={(v) => updateConfig(editingOption.id, key, v)} 
                      autoComplete="off" 
                    />
                  );
                })}
                <Box paddingBlockStart="400">
                  <Button variant="primary" onClick={() => setEditingOptionId(null)}>Done</Button>
                </Box>
              </FormLayout>
            </Box>
          </LegacyCard>
        ) : (
          <LegacyCard title="Canvas">
            <Box padding="400"><Button icon={PlusIcon} onClick={() => setIsTypeModalOpen(true)} variant="primary">Add option</Button></Box>
            <Divider />
            <Box padding="400">
              {canvasOptions.length === 0 ? (
                 <Box padding="1000" textAlign="center"><Text tone="subdued">Your canvas is empty. Add an option to get started.</Text></Box>
              ) : (
                <BlockStack gap="300">
                  {canvasOptions.map((opt, index) => (
                    <Box key={opt.id} padding="300" borderWidth="base" borderRadius="200" borderColor="border">
                      <InlineStack align="space-between">
                        <InlineStack gap="300">
                          <ButtonGroup variant="segmented">
                            <Button 
                              icon={ChevronUpIcon} 
                              onClick={() => moveOption(index, 'up')} 
                              disabled={index === 0} 
                            />
                            <Button 
                              icon={ChevronDownIcon} 
                              onClick={() => moveOption(index, 'down')} 
                              disabled={index === canvasOptions.length - 1} 
                            />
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
        )}
      </Grid.Cell>

      <Grid.Cell columnSpan={{ xs: 6, md: 5, lg: 4 }}>
        <Box position="sticky" top="0">
          <LegacyCard title="Storefront Preview" sectioned>
            <Box background="bg-surface-secondary" padding="500" borderRadius="200" style={{ border: '1px solid #ddd' }}>
              <BlockStack gap="500">
                <Box background="bg-fill-info-subdued" minHeight="40px" borderRadius="100" />
                <Divider />
                {canvasOptions.length === 0 ? (
                    <Text tone="subdued" textAlign="center">Add options to see preview</Text>
                ) : (
                    canvasOptions.map(opt => (
                        <Box key={opt.id} paddingBlockEnd="200">
                            {renderPreviewInput(opt)}
                        </Box>
                    ))
                )}
                <Button fullWidth variant="primary">ADD TO CART</Button>
              </BlockStack>
            </Box>
          </LegacyCard>
        </Box>
      </Grid.Cell>

      <Modal open={isTypeModalOpen} onClose={() => setIsTypeModalOpen(false)} title="Select field type" large>
        <Modal.Section>
          <Grid>
            {optionTypes.map(t => (
              <Grid.Cell key={t.id} columnSpan={{ xs: 6, sm: 3 }}>
                <Box padding="400" borderWidth="base" borderRadius="200" onClick={() => addOption(t)} style={{ cursor: 'pointer', textAlign: 'center' }}>
                  <Text fontWeight="bold">{t.label}</Text>
                </Box>
              </Grid.Cell>
            ))}
          </Grid>
        </Modal.Section>
      </Modal>
    </Grid>
  );
}

/* ---------------- TAB 2: PRODUCTS ---------------- */
function ProductsTab({ productTemplates, allProducts }) {
  const submit = useSubmit();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);

  const filtered = allProducts.filter(p => 
    !productTemplates.some(pt => pt.productId === p.id.replace("gid://shopify/Product/", "")) &&
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <BlockStack gap="500">
      <LegacyCard title="Add Products to Template" sectioned>
        <FormLayout>
          <TextField label="Search Products" value={search} onChange={setSearch} placeholder="Filter products..." autoComplete="off" />
          <IndexTable resourceName={{singular: 'product', plural: 'products'}} itemCount={filtered.length} headings={[{title: ''}, {title: 'Product'}]} selectable={false}>
            {filtered.slice(0, 5).map((p, i) => (
              <IndexTable.Row id={p.id} key={p.id} position={i}>
                <IndexTable.Cell>
                  <Checkbox checked={selected.some(s => s.id === p.id)} onChange={() => setSelected(prev => prev.some(s => s.id === p.id) ? prev.filter(s => s.id !== p.id) : [...prev, p])} />
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <InlineStack gap="300">
                    <Thumbnail size="small" source={p.featuredImage?.url || ""} alt={p.title} />
                    <Text fontWeight="bold">{p.title}</Text>
                  </InlineStack>
                </IndexTable.Cell>
              </IndexTable.Row>
            ))}
          </IndexTable>
          <Button variant="primary" onClick={() => {
            const fd = new FormData();
            fd.append("intent", "assign_products");
            fd.append("selectedProducts", JSON.stringify(selected));
            submit(fd, { method: "post" });
            setSelected([]);
          }} disabled={selected.length === 0}>Assign {selected.length} Product(s)</Button>
        </FormLayout>
      </LegacyCard>

      <LegacyCard title="Assigned Products">
        {productTemplates.length === 0 ? (
          <Box padding="1000" textAlign="center"><Text tone="subdued">No products assigned to this template yet.</Text></Box>
        ) : (
          <IndexTable resourceName={{singular: 'assigned product', plural: 'assigned products'}} itemCount={productTemplates.length} headings={[{title: 'Title'}, {title: 'Product ID'}, {title: 'Action', alignment: 'end'}]} selectable={false}>
            {productTemplates.map((pt, i) => (
              <IndexTable.Row id={pt.id} key={pt.id} position={i}>
                <IndexTable.Cell><Text fontWeight="bold">{pt.productTitle}</Text></IndexTable.Cell>
                <IndexTable.Cell><Text tone="subdued">{pt.productId}</Text></IndexTable.Cell>
                <IndexTable.Cell>
                  <InlineStack align="end">
                    <Button icon={DeleteIcon} tone="critical" variant="tertiary" onClick={() => {
                       const fd = new FormData();
                       fd.append("intent", "remove_product");
                       fd.append("ptId", pt.id);
                       submit(fd, { method: "post" });
                    }} />
                  </InlineStack>
                </IndexTable.Cell>
              </IndexTable.Row>
            ))}
          </IndexTable>
        )}
      </LegacyCard>
    </BlockStack>
  );
}