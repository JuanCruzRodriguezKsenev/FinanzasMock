import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "../globals.css";
import { dal } from "@/shared/services/dal";
import { ProfileProvider } from "@/features/profile/context/ProfileContext";
import { ToastProvider } from "@/shared/ui/feedback/Toast/ToastContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinanzIA - Dashboard",
  description: "Plataforma de gestión financiera personal",
};

async function getTheme(): Promise<string> {
  try {
    const profileRes = await dal.getProfile();
    if (profileRes.isOk && profileRes.value) {
      return profileRes.value.theme === 'Oscuro' || profileRes.value.theme === 'dark' ? 'dark' : 'light';
    }
    return 'dark';
  } catch (error) {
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

  const profileRes = await dal.getProfile();
  const profile = profileRes.isOk ? profileRes.value : null;
  const theme = profile?.theme === 'Oscuro' || profile?.theme === 'dark' ? 'dark' : 'light';

  return (
    <html lang={lang || "es"} data-theme={theme} className={`${inter.variable} ${outfit.variable}`}>
      <body className={`${inter.variable} ${outfit.variable}`}>
        <ToastProvider>
          <ProfileProvider initialProfile={profile}>
            {children}
          </ProfileProvider>
        </ToastProvider>
      </body>
    </html>
  );
}


export function generateStaticParams() {
  return [{ lang: "es" }, { lang: "en" }];
}
