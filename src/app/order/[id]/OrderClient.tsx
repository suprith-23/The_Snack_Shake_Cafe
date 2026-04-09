"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { OrderLiveStatus } from "@/components/order/OrderLiveStatus";
import { SpinWheel } from "@/components/rewards/SpinWheel";

function formatPrice(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

interface OrderItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  qty: number;
}

interface Order {
  _id: string;
  orderType: "dine-in" | "takeaway";
  status: string;
  items: OrderItem[];
  notes?: string;
  customer?: {
    name?: string;
    email?: string;
    table?: string;
  } | null;
  totals: {
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
  };
  prepMinutes?: number;
  payment?: {
    status: "unpaid" | "paid" | "failed";
  } | null;
  etaAt?: Date | null;
  createdAt?: Date;
}

interface OrderClientProps {
  order: Order;
}

export function OrderClient({ order }: OrderClientProps) {
  const [showSpinWheel, setShowSpinWheel] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const isPaid = order.payment?.status === "paid";

  useEffect(() => {
    fetch(`/api/spin-reward?orderId=${order._id}`)
      .then((r) => r.json())
      .then((data) => setHasSpun(data.hasSpun))
      .catch(() => undefined);
  }, [order._id]);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="border-b border-[#2a2a2a] bg-[#0a0a0a]/90 backdrop-blur-xl sticky top-0 z-20">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <div className="text-base font-black tracking-tight text-white flex items-center gap-2">
              <span className="text-green-500">✅</span> Order confirmed
            </div>
            <div className="text-xs text-gray-500">
              Order #{order._id.slice(-6).toUpperCase()} • {order.status}
            </div>
          </div>
          <Link href="/menu" className="text-sm font-bold text-orange-400 hover:text-orange-300 transition-colors">
            Order more
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 space-y-6">
        <OrderLiveStatus
          orderId={order._id}
          initialStatus={order.status}
          initialPrepMinutes={order.prepMinutes ?? 0}
        />

        {/* Gamified Spin Banner */}
        {!hasSpun && isPaid && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-2xl text-white shadow-lg shadow-orange-500/20">
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <div className="font-black text-xl">🎉 Spin the Wheel!</div>
                  <div className="text-sm text-white/90 font-medium">
                    Win exclusive discounts & bonus points
                  </div>
                </div>
                <button
                  onClick={() => setShowSpinWheel(true)}
                  className="bg-white text-orange-600 font-bold px-6 py-2.5 rounded-xl hover:bg-orange-50 transition-all shadow-lg"
                >
                  Spin Now
                </button>
              </div>
              {/* Background accent */}
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-white/20 rounded-full blur-2xl" />
            </div>
          </motion.div>
        )}

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6">
          <div className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span>🛒</span> Items ordered
          </div>
          <div className="grid gap-3">
            {order.items.map((i) => (
              <div key={`${i.menuItemId}-${i.name}`} className="flex items-center justify-between py-2 border-b border-[#2a2a2a] last:border-0">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">{i.name}</div>
                  <div className="text-xs text-gray-400">
                    {i.qty} × {formatPrice(i.unitPrice)}
                  </div>
                </div>
                <div className="text-sm font-black text-white">
                  {formatPrice(i.qty * i.unitPrice)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Subtotal</span>
              <span className="font-bold text-white">
                {formatPrice(order.totals.subtotal)}
              </span>
            </div>
            {order.totals.discount > 0 && (
              <div className="flex items-center justify-between text-sm text-orange-400 font-bold">
                <span>Discount</span>
                <span>-{formatPrice(order.totals.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Tax</span>
              <span className="font-bold text-gray-500">Included</span>
            </div>
            <div className="pt-4 border-t border-[#2a2a2a] flex items-center justify-between">
              <span className="font-black text-white text-lg">Total Paid</span>
              <span className="text-2xl font-black text-orange-400">
                {formatPrice(order.totals.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6">
          <div className="text-sm font-bold text-white mb-4">📍 Details</div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Order ID:</span>
              <span className="text-white font-medium">#{order._id.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Type:</span>
              <span className="text-white font-medium">{order.orderType === "dine-in" ? "🍽️ Dine-in" : "🥡 Takeaway"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Payment:</span>
              <span className={`font-bold ${isPaid ? "text-green-400" : "text-yellow-400"}`}>
                {isPaid ? "PAID (Razorpay)" : "UNPAID"}
              </span>
            </div>
            {order.customer?.name && (
              <div className="flex justify-between border-t border-[#2a2a2a] pt-3 mt-3">
                 <span className="text-gray-400">Customer:</span>
                 <span className="text-white font-medium">{order.customer.name}</span>
              </div>
            )}
            {order.customer?.email && (
              <div className="flex justify-between">
                 <span className="text-gray-400">Email:</span>
                 <span className="text-white font-medium">{order.customer.email}</span>
              </div>
            )}
            {order.customer?.table && (
              <div className="flex justify-between">
                 <span className="text-gray-400">Table Number:</span>
                 <span className="text-orange-400 font-black">{order.customer.table}</span>
              </div>
            )}
          </div>
        </div>
      </main>

      {showSpinWheel && (
        <SpinWheel
          orderId={order._id}
          email={order.customer?.email || ""}
          onComplete={() => setHasSpun(true)}
          onClose={() => {
            setShowSpinWheel(false);
            setHasSpun(true);
          }}
        />
      )}
    </div>
  );
}
