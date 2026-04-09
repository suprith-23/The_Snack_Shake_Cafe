import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/server/orders";

function formatPrice(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

export const revalidate = 0;

export default async function PrintBillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) return notFound();

  return (
    <div className="mx-auto w-[80mm] bg-white p-3 text-[12px] text-black">
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 4mm; }
          body { margin: 0; }
        }
      `}</style>
      <div className="text-center">
        <div className="text-sm font-bold">The Snack Shakes Cafe</div>
        <div>Order #{order._id.slice(-6).toUpperCase()}</div>
      </div>
      <div className="my-2 border-t border-dashed border-black" />
      {order.items.map((it) => (
        <div key={`${it.menuItemId}-${it.name}`} className="mb-1 flex justify-between gap-2">
          <div className="max-w-[48mm]">
            {it.name} x {it.qty}
          </div>
          <div>{formatPrice(it.qty * it.unitPrice)}</div>
        </div>
      ))}
      <div className="my-2 border-t border-dashed border-black" />
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{formatPrice(order.totals.subtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span>Discount</span>
        <span>-{formatPrice(order.totals.discount ?? 0)}</span>
      </div>
      <div className="flex justify-between">
        <span>Tax</span>
        <span>{formatPrice(order.totals.tax)}</span>
      </div>
      <div className="mt-1 flex justify-between text-sm font-bold">
        <span>Total</span>
        <span>{formatPrice(order.totals.total)}</span>
      </div>
      <div className="mt-2 text-center text-[10px]">
        {order.payment?.status === "paid" ? "PAID" : "UNPAID"} •{" "}
        {order.orderType === "dine-in" ? "Dine-in" : "Takeaway"}
      </div>
    </div>
  );
}

