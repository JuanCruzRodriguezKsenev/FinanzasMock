"use client";

import { ReactNode, useEffect, useRef } from "react";
import { Button } from "@/shared/ui/forms/Button/Button";
import styles from "./Dialog.module.css";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: "default" | "fullScreen";
}

export default function Dialog({
  open,
  onClose,
  title,
  children,
  variant = "default",
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  const FOCUSABLE_SELECTOR =
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  const getFocusableElements = () =>
    dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [];

  useEffect(() => {
    const toggleBodyScroll = (locked: boolean) => {
      document.body.style.overflow = locked ? "hidden" : "";
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements = getFocusableElements();
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      toggleBodyScroll(true);
      window.addEventListener("keydown", handleKeyDown);

      setTimeout(() => {
        getFocusableElements()[0]?.focus();
      }, 0);
    } else {
      toggleBodyScroll(false);
      previousActiveElement.current?.focus();
    }

    return () => {
      toggleBodyScroll(false);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        ref={dialogRef}
        className={`${styles.dialog} ${
          variant === "fullScreen" ? styles.fullScreen : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <Button
            type="button"
            onClick={onClose}
            variant="outline"
            className={styles.closeButton}
            aria-label="Cerrar diálogo"
          >
            ✕
          </Button>
        </div>

        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
