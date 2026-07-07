import React from "react";
import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.title}>404</div>
        
        <h2 className={styles.subtitle}>Página no encontrada</h2>
        
        <p className={styles.message}>
          Lo sentimos, la sección o recurso que buscas no existe o se ha movido temporalmente.
        </p>

        <Link href="/es" className={styles.button}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>Volver al inicio</span>
        </Link>
      </div>
    </div>
  );
}
