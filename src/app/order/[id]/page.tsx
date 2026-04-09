import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/server/orders";
import { OrderClient } from "./OrderClient";

export const revalidate = 0;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) return notFound();

  // Pass to client component for interactive features (Spin Wheel, etc.)
  return <OrderClient order={order} />;
}

