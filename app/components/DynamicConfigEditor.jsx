import { TextField, Checkbox, Select } from "@shopify/polaris";

export default function DynamicConfigEditor({ schema, value, onChange }) {
  if (!schema) return null;

  return Object.entries(schema).map(([key, def]) => {
    const fieldValue = value[key] ?? def.default ?? "";

    const update = (v) => {
      onChange({ ...value, [key]: v });
    };

    switch (def.type) {
      case "string":
        return (
          <TextField
            key={key}
            label={key}
            value={fieldValue}
            onChange={update}
            autoComplete="off"
          />
        );

      case "number":
        return (
          <TextField
            key={key}
            label={key}
            type="number"
            value={String(fieldValue)}
            onChange={(v) => update(Number(v))}
          />
        );

      case "boolean":
        return (
          <Checkbox
            key={key}
            label={key}
            checked={Boolean(fieldValue)}
            onChange={(v) => update(v)}
          />
        );

      case "array":
        return (
          <TextField
            key={key}
            label={`${key} (comma separated)`}
            value={fieldValue.join?.(", ") || ""}
            onChange={(v) =>
              update(v.split(",").map((x) => x.trim()))
            }
          />
        );

      default:
        return null;
    }
  });
}
