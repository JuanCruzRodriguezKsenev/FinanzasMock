import React from 'react';
import { Sidebar } from "@/shared/ui/layout/Sidebar/Sidebar";
import { MetricsVisibilityProvider } from "@/shared/ui/layout/MetricsSection/MetricsVisibilityContext";

export default async function MainLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <MetricsVisibilityProvider>
      <div className="app-container">
        <Sidebar lang={lang || "es"} />
        <main className="main-wrapper">{children}</main>
      </div>
    </MetricsVisibilityProvider>
  );
}
