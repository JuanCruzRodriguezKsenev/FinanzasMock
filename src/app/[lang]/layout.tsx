import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { Sidebar } from "@/shared/ui/Sidebar/Sidebar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinanzIA - Dashboard",
  description: "Plataforma de gestión financiera personal",
};

export default function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  return (
    <html lang={params.lang || "es"}>
      <body className={inter.variable}>
        <div className="app-container">
          <Sidebar />
          <main className="main-wrapper">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
