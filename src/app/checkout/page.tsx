"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { useCustomer } from "@/components/auth/CustomerProvider";

type RazorpaySuccessResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  notes?: Record<string, string>;
  prefill?: { name?: string; email?: string; contact?: string };
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
};

type RazorpayInstance = {
  open: () => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function formatPrice(n: number) {
  return `₹${n}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { customer } = useCustomer();
  const { state, itemCount, subtotal, setQty, removeItem, setNotes, clear } = useCart();
  
  const [table, setTable] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{code: string, discountAmount: number} | null>(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const canSubmit = itemCount > 0 && !submitting && customer !== null;
  const items = useMemo(() => state.items, [state.items]);
  const finalTotal = Math.max(0, subtotal - (appliedCoupon?.discountAmount || 0));

  useEffect(() => {
    const scannedTable = sessionStorage.getItem("ssc_table");
    if (scannedTable) {
      setTable(scannedTable);
      toast.success(`Applying Table ${scannedTable} to your order`);
    }
  }, []);

  useEffect(() => {
    const id = "razorpay-checkout-js";
    if (document.getElementById(id)) {
      setRazorpayReady(true);
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayReady(true);
    script.onerror = () => setRazorpayReady(false);
    document.body.appendChild(script);
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponInput) {
      setAppliedCoupon(null);
      return;
    }
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setAppliedCoupon({
        code: data.coupon.code,
        discountAmount: data.discountAmount
      });
      toast.success("Coupon applied!");
    } catch(e) {
      toast.error(e instanceof Error ? e.message : "Invalid coupon");
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    toast("Coupon removed");
  };

  async function placeOrderAndPay() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          orderType: state.orderType,
          customer: {
            name: customer.name || "",
            email: customer.email,
            table: table.trim(),
          },
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            name: i.name,
            unitPrice: i.unitPrice,
            qty: i.qty,
            image: i.image || "",
          })),
          notes: state.notes,
          couponCode: appliedCoupon?.code || undefined,
        }),
      });
      const data = (await res.json()) as { orderId?: string; error?: string };
      if (!res.ok || !data.orderId) {
        throw new Error(data.error || "Order failed");
      }

      if (!razorpayReady || !window.Razorpay) {
        toast("Razorpay not loaded. Opening order without payment.");
        router.push(`/order/${data.orderId}`);
        return;
      }

      const rpRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderId: data.orderId }),
      });
      const rp = (await rpRes.json()) as {
        keyId?: string;
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };
      if (!rpRes.ok || !rp.keyId || !rp.razorpayOrderId || !rp.amount) {
        toast("Payment init failed. Opening order without payment.");
        router.push(`/order/${data.orderId}`);
        return;
      }

      const rzp = new window.Razorpay({
        key: rp.keyId,
        amount: rp.amount,
        currency: rp.currency || "INR",
        name: "The Snack Shakes Cafe",
        description: "Order payment",
        order_id: rp.razorpayOrderId,
        notes: { appOrderId: data.orderId },
        prefill: {
          name: customer.name,
          email: customer.email,
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verify = (await verifyRes.json()) as { ok?: boolean; error?: string };
            if (!verifyRes.ok || !verify.ok) throw new Error(verify.error || "Verify failed");
            clear();
            toast.success("Payment successful");
            router.push(`/order/${data.orderId}`);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Payment verification failed");
            router.push(`/order/${data.orderId}`);
          }
        },
        modal: {
          ondismiss: () => {
            toast("Payment cancelled");
            router.push(`/order/${data.orderId}`);
          },
        },
      });

      rzp.open();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  }

  // Pre-requisite Block
  if (!customer) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-8 max-w-sm w-full text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-black text-white mb-2">Login Required</h2>
          <p className="text-gray-400 text-sm mb-6">You must be logged in as a customer to proceed with checkout.</p>
          <Link href="/">
             <button className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold py-3 rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all">
                Go to Homepage to Login
             </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#0a0a0a]/95 backdrop-blur border-b border-[#2a2a2a]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-black">
              <span className="text-orange-500">CHECKOUT</span>
            </h1>
            <p className="text-xs text-gray-400">
              {state.orderType === "dine-in" ? "🍽️ Dine-in" : "🥡 Takeaway"} • {itemCount} item
              {itemCount === 1 ? "" : "s"}
            </p>
          </div>
          <Link href="/menu" className="text-sm font-bold text-orange-400 hover:text-orange-300">
            ← Back to menu
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-4xl gap-4 px-4 py-5 pb-32 md:grid-cols-5">
        <div className="md:col-span-3 space-y-4">
          {/* Cart Items */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4">
            <div className="text-sm font-bold text-white mb-3">🛒 Your Cart</div>
            <div className="grid gap-3">
              {items.length === 0 ? (
                <div className="rounded-xl bg-[#0a0a0a] p-4 text-sm text-gray-400 text-center">
                  Cart is empty. Add items from the menu.
                </div>
              ) : (
                items.map((i) => (
                  <motion.div
                    key={i.menuItemId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-white">{i.name}</div>
                      <div className="text-xs text-orange-400">
                        {formatPrice(i.unitPrice)} • {i.category || "Item"}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-[#2a2a2a] p-1">
                        <button
                          className="h-8 w-8 rounded-lg bg-[#1a1a1a] text-sm font-bold text-white hover:bg-orange-500 transition-colors"
                          onClick={() => setQty(i.menuItemId, i.qty - 1)}
                        >
                          −
                        </button>
                        <div className="w-6 text-center text-sm font-bold text-white">{i.qty}</div>
                        <button
                          className="h-8 w-8 rounded-lg bg-[#1a1a1a] text-sm font-bold text-white hover:bg-orange-500 transition-colors"
                          onClick={() => setQty(i.menuItemId, i.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="text-xs font-bold text-gray-500 hover:text-red-400"
                        onClick={() => removeItem(i.menuItemId)}
                      >
                        ✕
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4">
            <div className="text-sm font-bold text-white mb-2">📝 Special Instructions</div>
            <textarea
              value={state.notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any instructions? (Less spicy, extra sauce, etc.)"
              className="mt-2 min-h-24 w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-orange-500 transition-colors"
              maxLength={240}
            />
            <div className="mt-1 text-xs text-gray-500">{state.notes.length}/240</div>
          </div>
        </div>

        {/* Customer Details & Payment */}
        <div className="md:col-span-2">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4 sticky top-24">
            
            <div className="text-sm font-bold text-white mb-3">👤 Logged In As</div>
            <div className="bg-[#0a0a0a] border border-orange-500/30 rounded-xl p-3 mb-4 flex items-center justify-between">
               <div>
                  <div className="text-sm text-white font-bold">{customer.name || "Customer"}</div>
                  <div className="text-xs text-gray-400">{customer.email}</div>
               </div>
               <div className="text-right">
                  <div className="text-xs text-orange-400 font-bold">{customer.points} Pts</div>
               </div>
            </div>

            <div className="grid gap-3">
              {state.orderType === "dine-in" ? (
                <div>
                  <label className="text-xs font-bold text-gray-400">Table Number (optional)</label>
                  <input
                    value={table}
                    onChange={(e) => setTable(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-3 text-sm text-white placeholder-gray-500 outline-none focus:border-orange-500 transition-colors"
                    placeholder="e.g. T4"
                  />
                </div>
              ) : null}
              
              <div>
                <label className="text-xs font-bold text-gray-400 block mb-1">Coupon Code</label>
                {!appliedCoupon ? (
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="h-11 flex-1 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-3 text-sm text-white placeholder-gray-500 outline-none focus:border-orange-500 transition-colors uppercase"
                      placeholder="e.g. SHAKE10"
                    />
                    <button 
                      onClick={handleApplyCoupon}
                      disabled={validatingCoupon || !couponInput}
                      className="h-11 px-4 bg-[#2a2a2a] hover:bg-orange-500 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                    >
                      {validatingCoupon ? "..." : "Apply"}
                    </button>
                  </div>
                ) : (
                  <div className="h-11 flex items-center justify-between bg-orange-500/10 border border-orange-500/30 rounded-xl px-3">
                    <span className="text-orange-400 text-sm font-bold flex items-center gap-2">
                       <span>✅</span> {appliedCoupon.code} applied
                    </span>
                    <button onClick={handleRemoveCoupon} className="text-xs text-red-400 hover:underline">Remove</button>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="mt-4 border-t border-[#2a2a2a] pt-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-400">Subtotal</span>
                <span className="font-bold text-white">{formatPrice(subtotal)}</span>
              </div>
              
              {appliedCoupon && (
                <div className="flex items-center justify-between text-sm mb-1 text-orange-400">
                   <span>Discount ({appliedCoupon.code})</span>
                   <span className="font-bold">- {formatPrice(appliedCoupon.discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-gray-400">Tax</span>
                <span className="font-bold text-gray-500">Included</span>
              </div>
              <div className="flex items-center justify-between text-lg border-t border-[#2a2a2a] pt-3">
                <span className="font-bold text-white">Final Total</span>
                <span className="text-xl font-black text-orange-400">{formatPrice(finalTotal)}</span>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={placeOrderAndPay}
                disabled={!canSubmit}
                className="mt-4 w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-black py-4 rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing…
                  </span>
                ) : (
                  "💳 Pay & Place Order"
                )}
              </motion.button>
              <div className="mt-2 text-center text-xs text-gray-500">
                Pay securely via Razorpay (UPI, Cards, Wallets)
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
