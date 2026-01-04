import prisma from "../db.server";

export async function loader({ request }) {
  const url = new URL(request.url);

  // ✅ TRUST SHOPIFY HEADER FIRST
  const shop =
    request.headers.get("x-shopify-shop-domain") ||
    url.searchParams.get("shop");

  const productId = url.searchParams.get("productId");

  if (!shop || !productId) {
    return Response.json([]);
  }

  const productOptions = await prisma.productOption.findMany({
    where: {
      shop,
      productId,
    },
    include: {
      option: true,
    },
  });

  return Response.json(
    productOptions.map((po) => ({
      id: po.option.id,
      name: po.option.name,
      type: po.option.type,
      required: po.option.required,
    }))
  );
}
