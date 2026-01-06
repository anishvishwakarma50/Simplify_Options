import fs from "fs";
import path from "path";
import crypto from "crypto";

export async function action({ request }) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return new Response(
      JSON.stringify({ error: "No file uploaded" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = path.extname(file.name);
  const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  fs.writeFileSync(filepath, buffer);

  return new Response(
    JSON.stringify({ url: `/uploads/${filename}` }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}
