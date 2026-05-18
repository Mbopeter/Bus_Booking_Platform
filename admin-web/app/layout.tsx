import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "BusConnect Admin — Multi-Transport Management Platform",
  description: "Enterprise-grade admin dashboard for managing multiple transport companies, bookings, routes, and real-time analytics.",
  keywords: "bus booking, transport management, admin dashboard, multi-tenant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1c2235',
              color: '#f1f5f9',
              border: '1px solid #2a3352',
              borderRadius: '10px',
              fontSize: '13px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#1c2235' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1c2235' } },
          }}
        />
      </body>
    </html>
  );
}
