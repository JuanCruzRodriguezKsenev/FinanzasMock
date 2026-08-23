'use client'

import React, { useState, useEffect } from 'react'
import { getLogoConfig } from '../utils/logoMap'
import styles from './SubscriptionIcon.module.css'

interface SubscriptionIconProps {
  logoKey: string
  size?: number
  className?: string
}

export function SubscriptionIcon({ logoKey, size = 28, className = '' }: SubscriptionIconProps) {
  const [hasError, setHasError] = useState(false)

  // Resetear el estado de error si cambia la key
  useEffect(() => {
    setHasError(false)
  }, [logoKey])

  const isRemote = logoKey.startsWith('http://') || logoKey.startsWith('https://')

  if (isRemote && !hasError) {
    if (logoKey.includes('|')) {
      const [lightSrc, darkSrc] = logoKey.split('|')
      return (
        <div 
          className={`${styles.logoThemeWrapper} ${className}`}
          style={{ '--logo-size': `${size}px` } as React.CSSProperties}
        >
          <img
            src={lightSrc}
            alt="Logo de servicio (Claro)"
            className={`${styles.logoImg} ${styles.logoImgLight}`}
            onError={() => setHasError(true)}
          />
          <img
            src={darkSrc}
            alt="Logo de servicio (Oscuro)"
            className={`${styles.logoImg} ${styles.logoImgDark}`}
            onError={() => setHasError(true)}
          />
        </div>
      )
    }

    return (
      <img
        src={logoKey}
        alt="Logo de servicio"
        width={size}
        height={size}
        className={`${className} ${styles.logoImg}`}
        onError={() => setHasError(true)}
      />
    )
  }

  // Fallback a SVG estático (usará 'default' si falló la carga remota)
  const config = getLogoConfig(hasError ? 'default' : logoKey)

  return (
    <svg
      width={size}
      height={size}
      viewBox={config.viewBox ?? '0 0 24 24'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      dangerouslySetInnerHTML={{ __html: config.svg }}
    />
  )
}