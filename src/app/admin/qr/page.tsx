"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function QRAdminPage() {
  const [table, setTable] = useState("");
  const [qrData, setQrData] = useState<{ qrDataUrl: string; url: string } | null>(null);
  const [generating, setGenerating] = useState(false);

  async function generateQR() {
    setGenerating(true);
    try {
      const res = await fetch(`/api/qr?table=${encodeURIComponent(table)}`);
      const data = await res.json();
      if (data.qrDataUrl) {
        setQrData({ qrDataUrl: data.qrDataUrl, url: data.url });
      }
    } catch (e) {
      console.error("Failed to generate QR");
    } finally {
      setGenerating(false);
    }
  }

  function downloadQR() {
    if (!qrData) return;
    const link = document.createElement("a");
    link.href = qrData.qrDataUrl;
    link.download = `table-${table || "general"}-qr.png`;
    link.click();
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-zinc-900">QR Code Ordering</div>
            <div className="text-sm text-zinc-500">Generate table-specific QR codes for customers</div>
          </div>
          <Link href="/admin">
            <Button variant="secondary">Back to admin</Button>
          </Link>
        </div>

        <Card className="p-6">
          <div className="mb-4 text-sm font-semibold text-zinc-900">Generate Table QR Code</div>
          <div className="flex gap-3">
            <input
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder="Table number (e.g., T1, T2) or leave empty for general"
              className="h-12 flex-1 rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-zinc-400"
            />
            <Button onClick={generateQR} disabled={generating}>
              {generating ? "Generating..." : "Generate"}
            </Button>
          </div>

          {qrData && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
                <img
                  src={qrData.qrDataUrl}
                  alt="QR Code"
                  className="mx-auto h-64 w-64 rounded-xl"
                />
                <div className="mt-4 text-sm font-semibold text-zinc-900">
                  {table ? `Table ${table}` : "General Menu"}
                </div>
                <div className="mt-1 text-xs text-zinc-500 break-all">{qrData.url}</div>
                <div className="mt-4 flex justify-center gap-3">
                  <Button onClick={downloadQR} variant="secondary">
                    Download PNG
                  </Button>
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(qrData.url);
                      alert("URL copied!");
                    }}
                    variant="ghost"
                  >
                    Copy Link
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </Card>

        <Card className="mt-6 p-6">
          <div className="text-sm font-semibold text-zinc-900">Instructions</div>
          <ul className="mt-3 space-y-2 text-sm text-zinc-600">
            <li>1. Generate QR codes for each table in your cafe</li>
            <li>2. Print and place them on tables</li>
            <li>3. Customers scan to open menu directly</li>
            <li>4. Orders will be tagged with table number automatically</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
