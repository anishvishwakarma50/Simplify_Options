// import prisma from "../db.server.js";

// export async function loader({ request }) {
//   const url = new URL(request.url);
//   const productId = url.searchParams.get("productId");

//   if (!productId) {
//     return Response.json([]);
//   }

//   const productOptions = await prisma.productOption.findMany({
//     where: {
//       productId, // ✅ ONLY filter by productId
//     },
//     include: {
//       option: true,
//     },
//   });

//   const response = productOptions.map((po) => ({
//     id: po.option.id,
//     name: po.option.name,
//     type: po.option.type,
//     required: po.option.required,
//   }));

//   return Response.json(response);
// }



import prisma from "../db.server.js";

export async function loader({ request }) {
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId")?.replace("gid://shopify/Product/", "");

  if (!productId) return Response.json([]);

  try {
    // FIXED: Changed findUnique to findFirst because productId is not a unique primary key
    const productTemplate = await prisma.productTemplate.findFirst({
      where: { productId: productId },
      include: {
        template: {
          include: {
            templateOptions: {
              include: {
                option: {
                  include: { optionType: true }
                }
              },
              orderBy: { position: "asc" }
            }
          }
        }
      }
    });

    if (!productTemplate || !productTemplate.template || !productTemplate.template.isActive) {
      return Response.json([]);
    }

    const response = productTemplate.template.templateOptions.map((to) => ({
      id: to.option.id,
      name: to.option.name,
      type: to.option.optionType.key, 
      required: to.option.required,
      config: to.option.config, 
    }));

    return Response.json(response);
  } catch (error) {
    console.error("Storefront Proxy Error:", error);
    return Response.json([]);
  }
}