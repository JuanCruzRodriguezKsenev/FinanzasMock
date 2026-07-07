"use client";

import React, { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import styles from "./Navbar.module.css";

type NavbarPosition = "top" | "bottom" | "left" | "right";
type NavbarDirection = "row" | "column";

export interface NavbarProps {
  children: ReactNode;
  position?: NavbarPosition;
  direction?: NavbarDirection;
  sticky?: boolean;
  shadow?: boolean;
  padding?: "small" | "medium" | "large";
  bgColor?: string;
  className?: string;
}

export function Navbar({
  children,
  position = "top",
  direction = "row",
  sticky = false,
  shadow = true,
  padding = "medium",
  bgColor,
  className = "",
}: NavbarProps) {
  const positionClass = styles[`position-${position}`];
  const directionClass = styles[`direction-${direction}`];
  const paddingClass = styles[`padding-${padding}`];
  const shadowClass = shadow ? styles.shadow : "";
  const stickyClass = sticky ? styles.sticky : "";

  const customStyles: CSSProperties = bgColor
    ? { backgroundColor: bgColor }
    : {};

  return (
    <nav
      className={`${styles.navbar} ${positionClass} ${directionClass} ${paddingClass} ${shadowClass} ${stickyClass} ${className}`}
      style={customStyles}
    >
      {children}
    </nav>
  );
}

/* --- NAVBAR BRAND --- */
interface NavbarBrandProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function NavbarBrand({
  children,
  href,
  onClick,
  className = "",
}: NavbarBrandProps) {
  if (href) {
    return (
      <Link href={href} className={`${styles.brand} ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <div
      className={`${styles.brand} ${className}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          onClick();
        }
      }}
    >
      {children}
    </div>
  );
}

/* --- NAVBAR NAV --- */
interface NavbarNavProps {
  children: ReactNode;
  align?: "start" | "center" | "end";
  gap?: "small" | "medium" | "large";
  className?: string;
}

export function NavbarNav({
  children,
  align = "start",
  gap = "medium",
  className = "",
}: NavbarNavProps) {
  const gapClass = styles[`gap-${gap}`];
  const alignClass = styles[`align-${align}`];

  return (
    <ul className={`${styles.nav} ${gapClass} ${alignClass} ${className}`}>
      {children}
    </ul>
  );
}

/* --- NAVBAR ITEM --- */
interface NavbarItemProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}

export function NavbarItem({
  children,
  href,
  onClick,
  active = false,
  disabled = false,
  className = "",
}: NavbarItemProps) {
  const activeClass = active ? styles.active : "";
  const disabledClass = disabled ? styles.disabled : "";

  if (href) {
    return (
      <li className={`${styles.item} ${activeClass} ${disabledClass} ${className}`}>
        <Link href={href} className={styles.link}>
          {children}
        </Link>
      </li>
    );
  }

  return (
    <li
      className={`${styles.item} ${activeClass} ${disabledClass} ${className}`}
      onClick={!disabled ? onClick : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && !disabled && (e.key === "Enter" || e.key === " ")) {
          onClick();
        }
      }}
    >
      <span className={styles.link}>{children}</span>
    </li>
  );
}

/* --- NAVBAR END --- */
interface NavbarEndProps {
  children: ReactNode;
  gap?: "small" | "medium" | "large";
  className?: string;
}

export function NavbarEnd({
  children,
  gap = "medium",
  className = "",
}: NavbarEndProps) {
  const gapClass = styles[`gap-${gap}`];

  return (
    <div className={`${styles.end} ${gapClass} ${className}`}>
      {children}
    </div>
  );
}

/* --- NAVBAR DIVIDER --- */
interface NavbarDividerProps {
  vertical?: boolean;
  className?: string;
}

export function NavbarDivider({
  vertical = false,
  className = "",
}: NavbarDividerProps) {
  return (
    <div
      className={`${styles.divider} ${vertical ? styles.vertical : styles.horizontal} ${className}`}
      role="presentation"
    />
  );
}
