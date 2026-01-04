import prisma from "../db.server";
import { authenticate } from "../shopify.server";

/* ---------------- ACTION ---------------- */
export async function action({ request, params }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  const { optionId } = params;

  if (!optionId) {
    return new Response("Option ID missing", { status: 400 });
  }

  /* 🔒 Ensure option belongs to current shop */
  const option = await prisma.option.findFirst({
    where: {
      id: optionId,
      shop,
    },
  });

  if (!option) {
    return new Response("Option not found", { status: 404 });
  }

  /* 🧨 Delete option + relations (cascade safe) */
  await prisma.option.delete({
    where: { id: optionId },
  });

  /* ✅ Redirect back to options list */
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/app/options",
    },
  });
}
