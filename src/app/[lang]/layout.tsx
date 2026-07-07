import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { Sidebar } from "@/shared/ui/Sidebar/Sidebar";
import fs from 'fs/promises';
import path from 'path';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinanzIA - Dashboard",
  description: "Plataforma de gestión financiera personal",
};

async function getTheme(): Promise<string> {
  try {
    const dbPath = path.join(process.cwd(), 'src/shared/db/db.json');
    const data = await fs.readFile(dbPath, 'utf-8');
    const db = JSON.parse(data);
    return db.profile?.theme === 'Oscuro' ? 'dark' : 'light';
  } catch (error) {
    console.error('Error reading theme in layout', error);
    return 'dark';
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const theme = await getTheme();

  return (
    <html lang={lang || "es"} data-theme={theme}>
      <body className={inter.variable}>
        <div className="app-container">
          <Sidebar lang={lang || "es"} />
          <main className="main-wrapper">{children}</main>
        </div>
      </body>
    </html>
  );
}
