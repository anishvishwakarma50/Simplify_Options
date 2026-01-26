import prisma from "../../app/db.server.js";

export async function seedOptionTypes() {
  const types = [
    /* ================= INPUT ================= */
    {
      key: "text",
      label: "Text field",
      category: "input",
      supportsValue: false,
      configSchema: {
        placeholder: { type: "string" },
        minLength: { type: "number" },
        maxLength: { type: "number" },
      },
    },
    {
      key: "textarea",
      label: "Text area",
      category: "input",
      supportsValue: false,
      configSchema: {
        placeholder: { type: "string" },
        rows: { type: "number", default: 4 },
        maxLength: { type: "number" },
      },
    },
    {
      key: "number",
      label: "Number",
      category: "input",
      supportsValue: false,
      configSchema: {
        min: { type: "number" },
        max: { type: "number" },
        step: { type: "number", default: 1 },
      },
    },
    {
      key: "date",
      label: "Date picker",
      category: "input",
      supportsValue: false,
      configSchema: {
        minDate: { type: "string" },
        maxDate: { type: "string" },
      },
    },
    {
      key: "time",
      label: "Time picker",
      category: "input",
      supportsValue: false,
      configSchema: {
        minTime: { type: "string" },
        maxTime: { type: "string" },
      },
    },
    {
      key: "date_range",
      label: "Date range",
      category: "input",
      supportsValue: false,
      configSchema: {},
    },
    {
      key: "quantity",
      label: "Quantity",
      category: "input",
      supportsValue: false,
      configSchema: {
        min: { type: "number", default: 1 },
        max: { type: "number" },
      },
    },

    /* ================= CHOICE ================= */
    {
      key: "dropdown",
      label: "Dropdown",
      category: "choice",
      supportsValue: true,
      configSchema: {
        allowMultiple: { type: "boolean", default: false },
      },
    },
    {
      key: "radio",
      label: "Radio buttons",
      category: "choice",
      supportsValue: true,
      configSchema: {},
    },
    {
      key: "checkbox",
      label: "Checkbox",
      category: "choice",
      supportsValue: true,
      configSchema: {},
    },
    {
      key: "switch",
      label: "Switch",
      category: "choice",
      supportsValue: false,
      configSchema: {
        onLabel: { type: "string" },
        offLabel: { type: "string" },
      },
    },
    {
      key: "color_swatch",
      label: "Color swatch",
      category: "choice",
      supportsValue: true,
      configSchema: {},
    },
    {
      key: "image_swatch",
      label: "Image swatch",
      category: "choice",
      supportsValue: true,
      configSchema: {},
    },

    /* ================= ADVANCED ================= */
    {
      key: "file",
      label: "File upload",
      category: "advanced",
      supportsValue: false,
      configSchema: {
        maxSizeMB: { type: "number", default: 10 },
        allowedTypes: { type: "array", items: "string" },
      },
    },
    {
      key: "font_picker",
      label: "Font picker",
      category: "advanced",
      supportsValue: false,
      configSchema: {
        googleFonts: { type: "boolean", default: true },
      },
    },
    {
      key: "dimension",
      label: "Dimension (WxH)",
      category: "advanced",
      supportsValue: false,
      configSchema: {
        unit: { type: "string", default: "cm" },
      },
    },

    /* ================= LAYOUT / META ================= */
    {
      key: "heading",
      label: "Heading",
      category: "layout",
      supportsValue: false,
      configSchema: {
        text: { type: "string" },
        level: { type: "number", default: 3 },
      },
    },
    {
      key: "paragraph",
      label: "Paragraph",
      category: "layout",
      supportsValue: false,
      configSchema: {
        text: { type: "string" },
      },
    },
    {
      key: "divider",
      label: "Divider",
      category: "layout",
      supportsValue: false,
      configSchema: {},
    },
    {
      key: "spacer",
      label: "Spacer",
      category: "layout",
      supportsValue: false,
      configSchema: {
        height: { type: "number", default: 16 },
      },
    },
    {
      key: "button",
      label: "Button",
      category: "layout",
      supportsValue: false,
      configSchema: {
        label: { type: "string" },
        url: { type: "string" },
        style: { type: "string", default: "primary" },
      },
    },
    {
      key: "modal",
      label: "Modal (Popup)",
      category: "layout",
      supportsValue: false,
      configSchema: {
        title: { type: "string" },
        content: { type: "string" },
      },
    },
    {
      key: "option_group",
      label: "Option group",
      category: "layout",
      supportsValue: false,
      configSchema: {
        collapsible: { type: "boolean", default: false },
      },
    },
  ];

  for (const type of types) {
    await prisma.optionType.upsert({
      where: { key: type.key },
      update: {},
      create: type,
    });
  }

  console.log("✅ All OptionTypes seeded successfully");
}
