"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

type CustomerContextType = {
  customer: { email: string; name?: string; points: number; availableSpins: number } | null;
  verifyOtp: (email: string, otp: string, name?: string) => Promise<boolean>;
  sendOtp: (email: string) => Promise<boolean>;
  logout: () => void;
  refreshPoints: () => Promise<void>;
};

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<{ email: string; name?: string; points: number; availableSpins: number } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("ssc_customer_v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCustomer(parsed);
        // Silently refresh points on load
        fetch(`/api/loyalty/me?email=${encodeURIComponent(parsed.email)}`)
          .then(async (res) => {
            if (res.status === 401) {
               // Stale local session without cookie, clear it
               localStorage.removeItem("ssc_customer_v2");
               setCustomer(null);
               return null;
            }
            return res.json();
          })
          .then((data) => {
            if (data && data.customer) {
              const updated = { ...parsed, points: data.customer.points, name: data.customer.name, availableSpins: data.customer.availableSpins || 0 };
              setCustomer(updated);
              localStorage.setItem("ssc_customer_v2", JSON.stringify(updated));
            }
          })
          .catch(() => {});
      } catch (e) {
        localStorage.removeItem("ssc_customer_v2");
      }
    }
  }, []);

  const sendOtp = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch("/api/auth/customer/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code");
      toast.success("Verification code sent to " + cleanEmail);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error sending code");
      return false;
    }
  };

  const verifyOtp = async (email: string, otp: string, name?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch("/api/auth/customer/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, otp, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid code");
      
      const newCustomer = { email: data.customer.email, name: data.customer.name, points: data.customer.points, availableSpins: data.customer.availableSpins || 0 };
      setCustomer(newCustomer);
      localStorage.setItem("ssc_customer_v2", JSON.stringify(newCustomer));
      toast.success("Logged in successfully!");
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error verifying code");
      return false;
    }
  };

  const logout = () => {
    fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
    localStorage.removeItem("ssc_customer_v2");
    toast("Logged out");
  };

  const refreshPoints = async () => {
    if (!customer) return;
    try {
      const res = await fetch(`/api/loyalty/me?email=${encodeURIComponent(customer.email)}`);
      const data = await res.json();
      if (data.customer) {
        const updated = { ...customer, points: data.customer.points, name: data.customer.name, availableSpins: data.customer.availableSpins || 0 };
        setCustomer(updated);
        localStorage.setItem("ssc_customer_v2", JSON.stringify(updated));
      }
    } catch (e) {
      // ignore silently
    }
  };

  return (
    <CustomerContext.Provider value={{ customer, sendOtp, verifyOtp, logout, refreshPoints }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error("useCustomer must be used within a CustomerProvider");
  }
  return context;
}
