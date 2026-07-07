"use client";

import React, { useEffect } from "react";
import styles from "./error.module.css";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to an analytics service or logger
    console.error("ErrorBoundary caught an error:", error);
  }, [error]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconWrapper}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>

        <h2 className={styles.title}>Algo salió mal</h2>
        
        <p className={styles.message}>
          Ha ocurrido un error inesperado al renderizar esta sección del panel financiero.
        </p>

        {error.message && (
          <div className={styles.metaInfo}>
            <strong>Detalle:</strong> {error.message}
            {error.digest && <div><strong>Digest:</strong> {error.digest}</div>}
          </div>
        )}

        <div className={styles.buttonGroup}>
          <button onClick={() => reset()} className={`${styles.button} ${styles.btnPrimary}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
              <path d="M16 16h5v5"/>
            </svg>
            <span>Reintentar</span>
          </button>
          
          <button onClick={() => window.location.reload()} className={`${styles.button} ${styles.btnSecondary}`}>
            <span>Recargar página</span>
          </button>
        </div>
      </div>
    </div>
  );
}
