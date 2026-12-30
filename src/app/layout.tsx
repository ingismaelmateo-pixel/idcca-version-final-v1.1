"use client";

import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import ClientSidebarWrapper from "@/components/ClientSidebarWrapper";
import Header from "@/components/Header";
import RoleGuard from "@/components/RoleGuard";
import { usePathname } from "next/navigation";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-['Inter',sans-serif] bg-[#f0f4fc] text-gray-800">
        <AuthProvider>
          {isLoginPage ? (
            <main className="min-h-screen w-full bg-[#0b1f44]">
              {children}
            </main>
          ) : (
            <div className="flex h-screen w-full overflow-hidden relative bg-[#f0f4fc]">
              <ClientSidebarWrapper />

              <div className="flex-1 flex flex-col h-screen overflow-hidden lg:ml-64 relative">
                <div className="flex-shrink-0 sticky top-0 z-30">
                  <Header title="Dashboard" onNavigate={() => {}} />
                </div>

                <main className="flex-1 overflow-y-auto p-6 bg-[#f0f4fc] relative">
                  <div className="max-w-7xl mx-auto w-full">
                    <RoleGuard>{children}</RoleGuard>
                  </div>
                </main>
              </div>
            </div>
          )}
        </AuthProvider>
      </body>
    </html>
  );
}