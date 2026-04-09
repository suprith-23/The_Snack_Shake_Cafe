"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";

type AnalyticsData = {
  dailyRevenue: Array<{ date: string; revenue: number }>;
  ordersPerDay: Array<{ date: string; orders: number }>;
  peakHours: Array<{ hour: string; orders: number }>;
  bestSellers: Array<{ name: string; qty: number }>;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData>({
    dailyRevenue: [],
    ordersPerDay: [],
    peakHours: [],
    bestSellers: [],
  });

  useEffect(() => {
    fetch("/api/admin/analytics/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d as AnalyticsData))
      .catch(() => undefined);
  }, []);

  return (
    <main className="mx-auto grid max-w-6xl gap-4 px-4 py-5 md:grid-cols-2">
      <Card className="p-4">
        <div className="mb-2 text-sm font-bold">Daily Revenue (14d)</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#18181b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-4">
        <div className="mb-2 text-sm font-bold">Orders Per Day</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.ordersPerDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#27272a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-4">
        <div className="mb-2 text-sm font-bold">Peak Hour Detection</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.peakHours}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#3f3f46" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-4">
        <div className="mb-2 text-sm font-bold">Best-Selling Items</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.bestSellers} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={120} />
              <Tooltip />
              <Bar dataKey="qty" fill="#52525b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </main>
  );
}

