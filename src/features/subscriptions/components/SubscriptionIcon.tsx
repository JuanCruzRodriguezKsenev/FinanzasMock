import { getLogoConfig } from '../utils/logoMap'
import styles from './SubscriptionIcon.module.css'

interface SubscriptionIconProps {
  logoKey: string
  size?: number
  className?: string
}

export function SubscriptionIcon({ logoKey, size = 28, className = '' }: SubscriptionIconProps) {
  if (logoKey.startsWith('http://') || logoKey.startsWith('https://')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoKey} alt="Logo de servicio" width={size} height={size} className={`${className} ${styles.logoImg}`} />
  }

  const config = getLogoConfig(logoKey)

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