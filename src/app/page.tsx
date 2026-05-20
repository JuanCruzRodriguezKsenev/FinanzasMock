import { redirect } from "next/navigation";

export default function RootPage() {
  // Redirigir por defecto al idioma español según la arquitectura i18n
  redirect("/es");
}
