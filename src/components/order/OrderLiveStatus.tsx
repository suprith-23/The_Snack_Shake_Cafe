"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";

export function OrderLiveStatus({
  orderId,
  initialStatus,
  initialPrepMinutes = 0,
}: {
  orderId: string;
  initialStatus: string;
  initialPrepMinutes?: number;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [prepMinutes, setPrepMinutes] = useState(initialPrepMinutes);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4001";
    const socket = io(url, { transports: ["websocket", "polling"] });
    socket.on("connect", () => {
      socket.emit("order:subscribe", { orderId });
    });
    socket.on("order:status", (payload: { status?: string; prepMinutes?: number }) => {
      if (payload.status) setStatus(payload.status);
      if (typeof payload.prepMinutes === "number") setPrepMinutes(payload.prepMinutes);
    });
    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  const getStatusColor = (s: string) => {
    switch (s) {
      case "Pending": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "Preparing": return "text-orange-400 bg-orange-400/10 border-orange-400/20";
      case "Ready": return "text-green-400 bg-green-400/10 border-green-400/20";
      case "Completed": return "text-blue-400 bg-blue-400/10 border-blue-400/20";
      default: return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-4 ${getStatusColor(status)}`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-2 h-2 rounded-full bg-current animate-ping absolute inset-0" />
          <div className="w-2 h-2 rounded-full bg-current relative" />
        </div>
        <div>
          <div className="text-[10px] uppercase font-black tracking-widest opacity-60">Status</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="font-black text-sm"
            >
              {status.toUpperCase()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {prepMinutes > 0 && status === "Preparing" && (
        <div className="text-right">
          <div className="text-[10px] uppercase font-black tracking-widest opacity-60 text-white">ETA</div>
          <div className="text-sm font-black text-white">~{prepMinutes} MIN</div>
        </div>
      )}
    </motion.div>
  );
}

