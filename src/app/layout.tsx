import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/components/cart/CartProvider";
import { CustomerProvider } from "@/components/auth/CustomerProvider";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Snack Shakes Cafe | Flame Grilled Burgers & Shakes",
  description:
    "Order flame-grilled burgers, loaded fries, thick shakes, momos and more from The Snack Shakes Cafe. BK-style taste, Indian flavors!",
  keywords: ["burgers", "shakes", "fries", "momos", "rolls", "fast food", "snacks"],
  authors: [{ name: "The Snack Shakes Cafe" }],
  openGraph: {
    title: "The Snack Shakes Cafe",
    description: "Flame Grilled Burgers & Shakes",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ff6600",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
      style={{ colorScheme: "dark", scrollBehavior: "smooth" }}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-white font-outfit">
        <CustomerProvider>
          <CartProvider>
            {children}
            <Toaster
              position="bottom-center"
              toastOptions={{
                duration: 2500,
                style: {
                  background: "#1a1a1a",
                  color: "#fff",
                  border: "1px solid #ff6600",
                },
              }}
            />
          </CartProvider>
        </CustomerProvider>
      </body>
    </html>
  );
}
