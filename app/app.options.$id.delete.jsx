import { redirect } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export async function action({ request, params }) {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const optionId = params.id;

  await prisma.$transaction([
    prisma.productOption.deleteMany({
      where: { optionId, shop },
    }),
    prisma.option.delete({
      where: { id: optionId },
    }),
  ]);

  return redirect("/app/options");
}
