import prisma from "../db.server.js";

export async function loader({ request }) {
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId");

  if (!productId) {
    return Response.json([]);
  }

  const productOptions = await prisma.productOption.findMany({
    where: {
      productId, // ✅ ONLY filter by productId
    },
    include: {
      option: true,
    },
  });

  const response = productOptions.map((po) => ({
    id: po.option.id,
    name: po.option.name,
    type: po.option.type,
    required: po.option.required,
  }));

  return Response.json(response);
}
