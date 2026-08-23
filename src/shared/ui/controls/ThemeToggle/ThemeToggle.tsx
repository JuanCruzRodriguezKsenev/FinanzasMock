"use client";

import React, { useEffect, useState } from "react";
import { useProfileContext } from "@/features/profile/context/ProfileContext";
import styles from "./ThemeToggle.module.css";

interface ThemeToggleProps {
  variant?: "icon" | "text" | "full";
  className?: string;
}

type ThemeType = "Claro" | "Oscuro" | "Sistema";

export function ThemeToggle({ variant = "icon", className = "" }: ThemeToggleProps) {
  const { profile, updateProfile } = useProfileContext();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const cycleTheme = () => {
    const themes: ThemeType[] = ["Claro", "Oscuro", "Sistema"];
    const currentTheme = (profile.theme || "Oscuro") as ThemeType;
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    
    updateProfile({ theme: themes[nextIndex] }).catch((err) => {
      console.error("Error setting theme in ThemeToggle:", err);
    });
  };

  const getIcon = () => {
    if (!mounted) return "☀️";
    const currentTheme = profile.theme || "Oscuro";
    if (currentTheme === "Sistema") return "💻";
    return currentTheme === "Claro" ? "☀️" : "🌙";
  };

  const getLabel = () => {
    if (!mounted) return "Cargando...";
    const currentTheme = profile.theme || "Oscuro";
    switch (currentTheme) {
      case "Claro":
        return "Claro";
      case "Oscuro":
        return "Oscuro";
      case "Sistema":
        return "Sistema";
      default:
        return String(currentTheme);
    }
  };

  const label = getLabel();
  const isIcon = variant === "icon";
  const isText = variant === "text";
  const isFull = variant === "full";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className={`${styles.toggle} ${isIcon ? styles.icon : ""} ${className}`}
      aria-label={mounted ? `Cambiar tema (actual: ${label})` : "Cambiar tema"}
      title={mounted ? `Tema actual: ${label}` : "Cargando tema..."}
    >
      {(isIcon || isFull) && <span className={styles.icon}>{getIcon()}</span>}
      {(isText || isFull) && <span className={styles.text}>{label}</span>}
    </button>
  );
}
