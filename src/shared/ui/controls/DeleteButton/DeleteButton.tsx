"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Button } from "@/shared/ui/forms/Button/Button";
import styles from "./DeleteButton.module.css";

interface DeleteButtonProps {
  onDelete: () => Promise<any>;
  label?: string;
}

export default function DeleteButton({ onDelete, label = "Eliminar" }: DeleteButtonProps) {
  const [status, setStatus] = useState<"idle" | "confirm" | "loading">("idle");
  const [countdown, setCountdown] = useState(3);
  const [confirmEnabled, setConfirmEnabled] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (status !== "confirm") return;

    // Habilitar confirmación después de 1 segundo para evitar clicks accidentales
    const enableTimeout = setTimeout(() => {
      setConfirmEnabled(true);
    }, 1000);

    // Cuenta regresiva
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setStatus("idle");
          return 3;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(enableTimeout);
      clearInterval(interval);
    };
  }, [status]);

  const handleDeleteClick = () => {
    setStatus("confirm");
    setCountdown(3);
    setConfirmEnabled(false);
  };

  const handleConfirmClick = () => {
    if (!confirmEnabled) return;
    setStatus("loading");
    startTransition(async () => {
      try {
        await onDelete();
      } catch (err) {
        console.error("Error executing delete action:", err);
      } finally {
        setStatus("idle");
      }
    });
  };

  const handleCancelClick = () => {
    setStatus("idle");
  };

  if (status === "idle") {
    return (
      <Button
        type="button"
        variant="danger"
        onClick={handleDeleteClick}
        className={styles.deleteBtn}
      >
        {label}
      </Button>
    );
  }

  return (
    <span className={styles.confirmContainer}>
      <Button
        type="button"
        variant="danger"
        disabled={!confirmEnabled || isPending || status === "loading"}
        isLoading={isPending || status === "loading"}
        className={styles.confirmBtn}
        onClick={handleConfirmClick}
      >
        {confirmEnabled ? `Confirmar (${countdown})` : `Confirmar...`}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={isPending || status === "loading"}
        className={styles.cancelBtn}
        onClick={handleCancelClick}
      >
        Cancelar
      </Button>
    </span>
  );
}
