
"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type Category = {
  _id: string;
  name: string;
  slug: string;
  active: boolean;
  sortOrder: number;
};
type Coupon = {
  _id: string;
  code: string;
  kind: "percent" | "fixed" | "free_item";
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  active: boolean;
  title?: string;
  customerEmail?: string;
  expiresAt?: string | null;
  usedAt?: string | null;
};
type LoyaltyRule = {
  pointsPerAmount: number;
  baseAmount: number;
  active: boolean;
};
type Reward = {
  _id: string;
  name: string;
  pointsCost: number;
  description?: string;
};

const inputClass =
  "h-10 w-full rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] px-3 text-sm text-white placeholder-gray-500 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30 transition-all";

export default function AdminOverviewPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponKind, setCouponKind] = useState<"percent" | "fixed">("percent");
  const [couponValue, setCouponValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("0");
  const [editingCouponId, setEditingCouponId] = useState("");
  const [rule, setRule] = useState<LoyaltyRule>({
    pointsPerAmount: 1,
    baseAmount: 100,
    active: true,
  });
  const [rewardName, setRewardName] = useState("");
  const [rewardPoints, setRewardPoints] = useState("50");
  const [rewardDesc, setRewardDesc] = useState("");
  const [rewards, setRewards] = useState<Reward[]>([]);

  async function refresh() {
    try {
      const [catRes, couponRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/coupons"),
      ]);
      const catData = (await catRes.json()) as { categories: Category[] };
      const couponData = (await couponRes.json()) as { coupons: Coupon[] };
      const [ruleRes, rewardsRes] = await Promise.all([
        fetch("/api/admin/loyalty/rules"),
        fetch("/api/admin/loyalty/rewards"),
      ]);
      const ruleData = (await ruleRes.json()) as { rule?: LoyaltyRule };
      const rewardsData = (await rewardsRes.json()) as { rewards?: Reward[] };
      setCategories(catData.categories || []);
      setCoupons(couponData.coupons || []);
      setRule(
        ruleData.rule ?? { pointsPerAmount: 1, baseAmount: 100, active: true },
      );
      setRewards(rewardsData.rewards ?? []);
    } catch {
      toast.error("Failed to load dashboard");
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function addCategory() {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: newCategory }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      setNewCategory("");
      await refresh();
      toast.success("Category created");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function addCoupon() {
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          kind: couponKind,
          value: Number(couponValue),
          minOrderAmount: Number(minOrder),
          maxDiscount: Number(maxDiscount),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed");
      setCouponCode("");
      await refresh();
      toast.success("Coupon created");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  }

  async function updateCoupon(id: string, patch: Partial<Coupon>) {
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to update coupon");
      toast.success("Coupon updated");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update coupon");
    }
  }

  async function saveRule() {
    const res = await fetch("/api/admin/loyalty/rules", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(rule),
    });
    if (res.ok) {
      toast.success("Loyalty rule saved");
      refresh();
    } else toast.error("Failed to save rule");
  }

  async function addReward() {
    const res = await fetch("/api/admin/loyalty/rewards", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: rewardName,
        pointsCost: Number(rewardPoints),
        description: rewardDesc,
      }),
    });
    if (res.ok) {
      toast.success("Reward created");
      setRewardName("");
      setRewardDesc("");
      setRewardPoints("50");
      refresh();
    } else toast.error("Failed to create reward");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
      {/* Dashboard Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-white mb-1">Dashboard</h2>
        <p className="text-sm text-gray-500">
          Manage categories, coupons, loyalty rules, and rewards
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="p-4 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-xl text-center">
          <div className="text-2xl font-black text-orange-400">
            {categories.length}
          </div>
          <div className="text-xs text-gray-500 font-bold mt-1">Categories</div>
        </div>
        <div className="p-4 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-xl text-center">
          <div className="text-2xl font-black text-orange-400">
            {coupons.length}
          </div>
          <div className="text-xs text-gray-500 font-bold mt-1">Coupons</div>
        </div>
        <div className="p-4 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-xl text-center">
          <div className="text-2xl font-black text-orange-400">
            {rewards.length}
          </div>
          <div className="text-xs text-gray-500 font-bold mt-1">Rewards</div>
        </div>
        <div className="p-4 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-xl text-center">
          <div className="text-2xl font-black text-green-400">
            {rule.active ? "ON" : "OFF"}
          </div>
          <div className="text-xs text-gray-500 font-bold mt-1">Loyalty</div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Category Management */}
        <div className="p-5 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span>📁</span> Category Management
          </div>
          <div className="flex gap-2">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className={inputClass}
            />
            <button
              onClick={addCategory}
              className="h-10 px-5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all text-sm shrink-0"
            >
              Add
            </button>
          </div>
          <div className="mt-4 grid gap-2 max-h-48 overflow-y-auto">
            {categories.map((c) => (
              <div
                key={c._id}
                className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white flex items-center justify-between"
              >
                <span>{c.name}</span>
                <span className="text-xs text-gray-500">{c.slug}</span>
              </div>
            ))}
            {categories.length === 0 && (
              <div className="text-xs text-gray-500 text-center py-4">
                No categories yet
              </div>
            )}
          </div>
        </div>

        {/* Coupons */}
        <div className="p-5 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span>🏷️</span> Coupons & Discounts
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Code"
              className={`${inputClass} uppercase`}
            />
            <select
              value={couponKind}
              onChange={(e) =>
                setCouponKind(e.target.value as "percent" | "fixed")
              }
              className={inputClass}
            >
              <option value="percent">Percent</option>
              <option value="fixed">Fixed</option>
            </select>
            <input
              value={couponValue}
              onChange={(e) => setCouponValue(e.target.value)}
              placeholder="Value"
              className={inputClass}
            />
            <input
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              placeholder="Min order"
              className={inputClass}
            />
            <input
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              placeholder="Max discount"
              className={`${inputClass} col-span-2`}
            />
            <button
              onClick={addCoupon}
              className="col-span-2 h-10 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all text-sm"
            >
              Create Coupon
            </button>
          </div>
          <div className="mt-4 grid gap-2 max-h-48 overflow-y-auto">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white"
              >
                {editingCouponId === c._id ? (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={`${inputClass} uppercase col-span-2`}
                      value={c.code}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id ? { ...item, code: e.target.value.toUpperCase() } : item,
                          ),
                        )
                      }
                    />
                    <select
                      className={inputClass}
                      value={c.kind}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id
                              ? { ...item, kind: e.target.value as Coupon["kind"] }
                              : item,
                          ),
                        )
                      }
                    >
                      <option value="percent">Percent</option>
                      <option value="fixed">Fixed</option>
                      <option value="free_item">Free Item</option>
                    </select>
                    <input
                      className={inputClass}
                      value={String(c.value)}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id ? { ...item, value: Number(e.target.value || 0) } : item,
                          ),
                        )
                      }
                    />
                    <input
                      className={inputClass}
                      value={String(c.minOrderAmount)}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id
                              ? { ...item, minOrderAmount: Number(e.target.value || 0) }
                              : item,
                          ),
                        )
                      }
                      placeholder="Min order"
                    />
                    <input
                      className={inputClass}
                      value={String(c.maxDiscount)}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id
                              ? { ...item, maxDiscount: Number(e.target.value || 0) }
                              : item,
                          ),
                        )
                      }
                      placeholder="Max discount"
                    />
                    <input
                      className={`${inputClass} col-span-2`}
                      value={c.title || ""}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id ? { ...item, title: e.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Title (optional)"
                    />
                    <input
                      type="datetime-local"
                      className={`${inputClass} col-span-2`}
                      value={c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 16) : ""}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item) =>
                            item._id === c._id
                              ? {
                                  ...item,
                                  expiresAt: e.target.value
                                    ? new Date(e.target.value).toISOString()
                                    : null,
                                }
                              : item,
                          ),
                        )
                      }
                    />
                    <label className="col-span-2 flex items-center gap-2 text-xs text-gray-300">
                      <input
                        type="checkbox"
                        checked={c.active}
                        onChange={(e) =>
                          setCoupons((prev) =>
                            prev.map((item) =>
                              item._id === c._id ? { ...item, active: e.target.checked } : item,
                            ),
                          )
                        }
                      />
                      Active
                    </label>
                    <div className="col-span-2 flex gap-2">
                      <button
                        className="h-9 px-4 rounded-lg bg-orange-500 text-black font-bold hover:bg-orange-400"
                        onClick={async () => {
                          await updateCoupon(c._id, {
                            code: c.code,
                            kind: c.kind,
                            value: c.value,
                            minOrderAmount: c.minOrderAmount,
                            maxDiscount: c.maxDiscount,
                            title: c.title || "",
                            active: c.active,
                            expiresAt: c.expiresAt ?? null,
                          });
                          setEditingCouponId("");
                        }}
                      >
                        Save
                      </button>
                      <button
                        className="h-9 px-4 rounded-lg bg-[#2a2a2a] text-white font-semibold"
                        onClick={() => {
                          setEditingCouponId("");
                          refresh();
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-orange-400">{c.code}</div>
                      <div className="text-xs text-gray-500">
                        {c.customerEmail ? `Customer: ${c.customerEmail}` : "Global coupon"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-gray-300">
                        {c.kind === "percent"
                          ? `${c.value}%`
                          : c.kind === "fixed"
                            ? `₹${c.value}`
                            : c.title || "Free item"}
                      </div>
                      <div className="text-[11px] text-gray-600">
                        min ₹{c.minOrderAmount}
                        {c.expiresAt ? ` • exp ${new Date(c.expiresAt).toLocaleDateString()}` : ""}
                      </div>
                    </div>
                    <button
                      className="h-8 px-3 rounded-lg bg-[#1f1f1f] hover:bg-[#2a2a2a] border border-[#333] text-xs"
                      onClick={() => setEditingCouponId(c._id)}
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            ))}
            {coupons.length === 0 && (
              <div className="text-xs text-gray-500 text-center py-4">
                No coupons yet
              </div>
            )}
          </div>
        </div>

        {/* Loyalty Rules & Rewards */}
        <div className="p-5 md:col-span-2 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <span>⭐</span> Loyalty Rules & Rewards
          </div>

          {/* Rule Settings */}
          <div className="grid gap-3 md:grid-cols-3 mb-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">
                Points per unit
              </label>
              <input
                value={String(rule.pointsPerAmount)}
                onChange={(e) =>
                  setRule((r) => ({
                    ...r,
                    pointsPerAmount: Number(e.target.value || 0),
                  }))
                }
                placeholder="Points"
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">
                Per amount (₹)
              </label>
              <input
                value={String(rule.baseAmount)}
                onChange={(e) =>
                  setRule((r) => ({
                    ...r,
                    baseAmount: Number(e.target.value || 0),
                  }))
                }
                placeholder="Per amount"
                className={inputClass}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={saveRule}
                className="h-10 w-full px-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all text-sm"
              >
                Save Rule
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-400 mb-5 px-1">
            Current: {rule.pointsPerAmount} point(s) per ₹{rule.baseAmount} spent
          </div>

          {/* Add Reward */}
          <div className="text-xs font-bold text-gray-400 mb-2">
            Add Reward Item
          </div>
          <div className="grid gap-2 md:grid-cols-4 mb-4">
            <input
              value={rewardName}
              onChange={(e) => setRewardName(e.target.value)}
              placeholder="Reward name"
              className={inputClass}
            />
            <input
              value={rewardPoints}
              onChange={(e) => setRewardPoints(e.target.value)}
              placeholder="Points cost"
              className={inputClass}
            />
            <input
              value={rewardDesc}
              onChange={(e) => setRewardDesc(e.target.value)}
              placeholder="Description"
              className={inputClass}
            />
            <button
              onClick={addReward}
              className="h-10 px-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all text-sm"
            >
              Add Reward
            </button>
          </div>

          <div className="grid gap-2 max-h-40 overflow-y-auto">
            {rewards.map((r) => (
              <div
                key={r._id}
                className="rounded-lg border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-2.5 text-sm text-white flex items-center justify-between"
              >
                <span>{r.name}</span>
                <span className="text-orange-400 font-bold">
                  {r.pointsCost} pts
                </span>
              </div>
            ))}
            {rewards.length === 0 && (
              <div className="text-xs text-gray-500 text-center py-4">
                No rewards yet
              </div>
            )}
          </div>
        </div>

        {/* Smart Tagging */}
        <div className="p-5 md:col-span-2 bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] border border-[#2a2a2a] rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>🏷️</span> Smart Tagging
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Auto-detect trending items based on order history
              </div>
            </div>
            <button
              onClick={async () => {
                const res = await fetch("/api/admin/smart-tags", {
                  method: "POST",
                });
                if (res.ok) {
                  toast.success("Trending tags updated");
                } else toast.error("Failed to update tags");
              }}
              className="h-10 px-5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all text-sm shrink-0"
            >
              Refresh Trending
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
