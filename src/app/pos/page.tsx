"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { LogoutButton } from "@/components/auth/LogoutButton";

const STATUS = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const;
type OrderStatus = (typeof STATUS)[number];

interface OrderItem {
  name: string;
  qty: number;
  unitPrice?: number;
}

interface Order {
  _id: string;
  status: OrderStatus;
  orderType: "dine-in" | "takeaway";
  totals?: { total?: number; subtotal?: number };
  items: OrderItem[];
  customer?: { name?: string; email?: string; table?: string };
  payment?: { status?: string };
  createdAt: string;
}

export default function PosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showBillPreview, setShowBillPreview] = useState(false);
  const billRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        filter === "All"
          ? "/api/admin/orders"
          : `/api/admin/orders?status=${encodeURIComponent(filter)}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = (await res.json()) as { orders: Order[] };
      setOrders(data.orders ?? []);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  const updateStatus = async (orderId: string, status: OrderStatus, prepMinutes?: number) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, prepMinutes }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Update failed");
      }
      toast.success(`Order #${orderId.slice(-4)} → ${status}`);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o)),
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const printBill = (order: Order) => {
    setSelectedOrder(order);
    setShowBillPreview(true);
  };

  const handlePrint = () => {
    if (!selectedOrder) return;
    window.open(`/api/orders/${selectedOrder._id}/invoice?type=thermal`, "_blank");
    toast.success("Thermal bill generated!");
    setShowBillPreview(false);
  };

  const filteredOrders =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);

  const statusCounts = {
    All: orders.length,
    Pending: orders.filter((o) => o.status === "Pending").length,
    Preparing: orders.filter((o) => o.status === "Preparing").length,
    Ready: orders.filter((o) => o.status === "Ready").length,
    Completed: orders.filter((o) => o.status === "Completed").length,
    Cancelled: orders.filter((o) => o.status === "Cancelled").length,
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="sticky top-0 z-20 border-b border-[#2a2a2a] bg-[#0a0a0a]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl sm:text-2xl font-black">
              <span className="text-orange-500">POS</span>
              <span className="text-white"> / Counter</span>
            </h1>
            <span className="hidden sm:inline-flex px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
              🟢 Live
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LogoutButton />
            <Link href="/">
              <button className="bg-orange-500 text-black font-bold px-3 sm:px-4 py-2 rounded-lg text-sm hover:bg-orange-400 transition-colors">
                Exit POS
              </button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats Row */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6">
          {(["Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const).map((s) => (
            <div
              key={s}
              className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                filter === s
                  ? "border-orange-500 bg-orange-500/10"
                  : "border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#3a3a3a]"
              }`}
              onClick={() => setFilter(filter === s ? "All" : s)}
            >
              <div
                className={`text-2xl font-black ${
                  s === "Pending"
                    ? "text-yellow-400"
                    : s === "Preparing"
                      ? "text-orange-400"
                      : s === "Ready"
                        ? "text-green-400"
                        : s === "Completed"
                          ? "text-blue-400"
                          : "text-red-400"
                }`}
              >
                {statusCounts[s]}
              </div>
              <div className="text-[11px] text-gray-500 font-bold uppercase tracking-wider mt-1">
                {s}
              </div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {["All", ...STATUS].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-all ${
                filter === s
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20"
                  : "bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a] hover:border-orange-500/30"
              }`}
            >
              {s}
              {s === "All" && (
                <span className="ml-1.5 text-xs opacity-70">
                  ({orders.length})
                </span>
              )}
            </button>
          ))}
          <button
            className="ml-auto bg-[#1a1a1a] text-gray-400 font-bold px-4 py-2 rounded-full border border-[#2a2a2a] hover:border-orange-500/30 transition-all"
            onClick={refresh}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-gray-500 border-t-orange-400 rounded-full animate-spin" />
                Loading...
              </span>
            ) : (
              "↻ Refresh"
            )}
          </button>
        </div>

        {/* Orders Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredOrders.map((order) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-5 hover:border-orange-500/30 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-lg font-black text-white">
                    #{order._id.slice(-6).toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-400 mt-1 truncate max-w-[200px]">
                    👤 {order.customer?.name || "Customer"} 
                  </div>
                  <div className="text-[10px] text-gray-500 flex items-center gap-2">
                    {order.customer?.email}
                    {order.customer?.table && <span className="text-orange-400"> • T-{order.customer.table}</span>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      order.status === "Pending"
                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                        : order.status === "Preparing"
                          ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                          : order.status === "Ready"
                            ? "bg-green-500/20 text-green-400 border border-green-500/30"
                            : order.status === "Completed"
                              ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                    }`}
                  >
                    {order.status}
                  </span>
                  {order.payment?.status && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        order.payment.status === "paid"
                          ? "bg-green-500/10 text-green-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {order.payment.status === "paid" ? "💰 Paid" : "⏳ Unpaid"}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 mb-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-300">
                      {item.name} ×{item.qty}
                    </span>
                    <span className="text-gray-500">
                      ₹{(item.unitPrice || 0) * item.qty}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-[#2a2a2a]">
                <span className="text-xl font-black text-orange-400">
                  ₹{order.totals?.total || 0}
                </span>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    order.orderType === "dine-in"
                      ? "bg-blue-500/20 text-blue-400"
                      : "bg-purple-500/20 text-purple-400"
                  }`}
                >
                  {order.orderType === "dine-in"
                    ? "🍽️ Dine In"
                    : "🥡 Takeaway"}
                </span>
              </div>

              {/* Status Actions */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {STATUS.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      if (s === "Preparing") {
                        const mins = window.prompt("Enter estimated prep time in minutes (e.g., 15):", "15");
                        if (mins === null) return;
                        updateStatus(order._id, s, parseInt(mins) || 0);
                      } else {
                        updateStatus(order._id, s);
                      }
                    }}
                    disabled={s === order.status}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      s === order.status
                        ? "bg-orange-500 text-white cursor-default"
                        : "bg-[#2a2a2a] text-gray-400 hover:bg-[#3a3a3a] hover:text-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Print Bill Button */}
              <button
                onClick={() => printBill(order)}
                className="w-full mt-3 py-2.5 rounded-lg bg-gradient-to-r from-green-600 to-green-500 text-white font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-green-500/20 transition-all"
              >
                <span>🖨️</span> Print Bill
              </button>
            </motion.div>
          ))}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-20">
            <div className="text-7xl mb-4">📋</div>
            <p className="text-gray-500 text-lg mb-2">
              No {filter !== "All" ? filter.toLowerCase() : ""} orders found
            </p>
            <p className="text-gray-600 text-sm">
              Orders will appear here automatically when placed
            </p>
            <button
              onClick={refresh}
              className="mt-4 text-orange-400 font-bold text-sm hover:underline"
            >
              ↻ Refresh now
            </button>
          </div>
        )}
      </main>

      {/* Bill Preview Modal */}
      <AnimatePresence>
        {showBillPreview && selectedOrder && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBillPreview(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white text-black z-50 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-4 bg-gray-100 border-b flex justify-between items-center">
                <h3 className="font-bold">Bill Preview</h3>
                <button
                  onClick={() => setShowBillPreview(false)}
                  className="text-gray-500 text-2xl hover:text-black transition-colors"
                >
                  ×
                </button>
              </div>

              <div ref={billRef} className="p-6 font-mono text-sm">
                <div className="text-center mb-4">
                  <img src="/logo.jpeg" alt="SSC Logo" className="h-12 w-12 mx-auto mb-2 object-cover rounded-lg grayscale brightness-200" />
                  <h2 className="font-bold text-lg">THE SNACK SHAKES CAFE</h2>
                  <p className="text-gray-600">Taste That Makes You Go WOW!</p>
                  <div className="border-t border-b border-dashed border-gray-400 my-2 py-1">
                    <p>
                      Order #{selectedOrder._id.slice(-6).toUpperCase()}
                    </p>
                    <p>
                      {new Date(selectedOrder.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mb-2">
                  <p>
                    Customer: {selectedOrder.customer?.name || "Walk-in"}
                  </p>
                  <p>
                    Email: {selectedOrder.customer?.email || "N/A"}
                  </p>
                  <p>
                    Type:{" "}
                    {selectedOrder.orderType === "dine-in"
                      ? "Dine In"
                      : "Takeaway"}
                  </p>
                  {selectedOrder.customer?.table && (
                    <p>Table: {selectedOrder.customer.table}</p>
                  )}
                </div>

                <div className="border-t border-dashed border-gray-400 my-2" />

                <div className="space-y-1">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span>
                        {item.name} ×{item.qty}
                      </span>
                      <span>₹{(item.unitPrice || 0) * item.qty}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-gray-400 my-2" />

                <div className="flex justify-between font-bold text-lg">
                  <span>TOTAL</span>
                  <span>₹{selectedOrder.totals?.total || 0}</span>
                </div>

                <div className="text-center mt-4 text-xs text-gray-500">
                  <p>Thank you for visiting!</p>
                  <p>
                    Payment:{" "}
                    {selectedOrder.payment?.status === "paid"
                      ? "Paid (Online)"
                      : "Pending"}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-gray-100 border-t flex gap-3">
                <button
                  onClick={() => setShowBillPreview(false)}
                  className="flex-1 py-3 rounded-lg bg-gray-300 text-gray-700 font-bold hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePrint}
                  className="flex-1 py-3 rounded-lg bg-gradient-to-r from-green-600 to-green-500 text-white font-bold hover:from-green-500 hover:to-green-400 transition-all"
                >
                  🖨️ Print Now
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
