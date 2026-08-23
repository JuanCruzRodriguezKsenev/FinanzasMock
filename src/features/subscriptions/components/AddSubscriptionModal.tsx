'use client'

import { useState, useEffect, useRef } from 'react'
import { Modal } from '@/shared/ui/Modal/Modal'
import { FormInput } from '@/shared/ui/forms/Form/FormInput'
import { FormSelect } from '@/shared/ui/forms/Form/FormSelect'
import { Button } from '@/shared/ui/forms/Button/Button'
import type { NewSubscription, SubscriptionCategory, BillingCycle, SubscriptionWithStats } from '../types'
import { getLogoConfig, LOGO_MAP } from '../utils/logoMap'
import { SubscriptionIcon } from './SubscriptionIcon'
import { getBrandMetadata, BrandMetadata, searchBrands } from '@/shared/services/brand.service'
import styles from './AddSubscriptionModal.module.css'
import countriesData from '@/shared/db/countries.json'



interface AddSubscriptionModalProps {
  open: boolean
  onClose: () => void
  onAdd: (data: NewSubscription) => void
  onUpdate?: (id: string, data: Partial<NewSubscription>) => void
  editingData?: SubscriptionWithStats
}

const CUSTOM_COLORS = [
  '#DBEAFE', // Light Blue
  '#FFE4E6', // Light Red/Rose
  '#FEF9C3', // Light Yellow
  '#EDE9FE', // Light Purple
  '#FDE8D8', // Light Orange
  '#E0F2FE', // Light Sky Blue
  '#FCE7F3', // Light Pink
  '#FEF3C7', // Light Amber
  '#D1FAE5', // Light Green
  '#F3F4F6', // Light Gray
]

const CUSTOM_ICONS = [
  { key: 'gym', label: '🏋️‍♂️ Gimnasio/Fitness' },
  { key: 'home', label: '🏠 Hogar/Alquiler' },
  { key: 'bolt', label: '⚡ Luz/Servicios' },
  { key: 'book', label: '📚 Estudios/Cursos' },
  { key: 'coffee', label: '☕ Comida/Café' },
  { key: 'car', label: '🚗 Transporte/Auto' },
  { key: 'heart', label: '❤️ Salud/Bienestar' },
  { key: 'gift', label: '🎁 Regalos/Ocio' },
  { key: 'default', label: '✔️ Por defecto' },
]

const CATEGORIES: { value: SubscriptionCategory; label: string }[] = [
  { value: 'design',        label: 'Diseño' },
  { value: 'productivity',  label: 'Productividad' },
  { value: 'entertainment', label: 'Entretenimiento' },
  { value: 'fitness',       label: 'Fitness' },
  { value: 'security',      label: 'Seguridad' },
  { value: 'storage',       label: 'Almacenamiento' },
  { value: 'other',         label: 'Otro' },
]

const POPULAR_BRANDS = [
  { name: 'Netflix', domain: 'netflix.com', color: '#E50914', logoKey: 'https://logo.clearbit.com/netflix.com', category: 'entertainment' },
  { name: 'Spotify', domain: 'spotify.com', color: '#1DB954', logoKey: 'https://logo.clearbit.com/spotify.com', category: 'entertainment' },
  { name: 'YouTube Premium', domain: 'youtube.com', color: '#FF0000', logoKey: 'https://logo.clearbit.com/youtube.com', category: 'entertainment' },
  { name: 'Disney+', domain: 'disneyplus.com', color: '#113CCF', logoKey: 'https://logo.clearbit.com/disneyplus.com', category: 'entertainment' },
  { name: 'Amazon Prime', domain: 'amazon.com', color: '#FF9900', logoKey: 'https://logo.clearbit.com/amazon.com', category: 'entertainment' },
  { name: 'ChatGPT Plus', domain: 'openai.com', color: '#10A37F', logoKey: 'https://logo.clearbit.com/openai.com', category: 'productivity' },
  { name: 'Adobe Creative Cloud', domain: 'adobe.com', color: '#FF0000', logoKey: 'https://logo.clearbit.com/adobe.com', category: 'design' },
  { name: 'Figma', domain: 'figma.com', color: '#F24E1E', logoKey: 'https://logo.clearbit.com/figma.com', category: 'design' },
  { name: 'Notion', domain: 'notion.so', color: '#000000', logoKey: 'https://logo.clearbit.com/notion.so', category: 'productivity' },
  { name: 'iCloud+', domain: 'apple.com', color: '#000000', logoKey: 'https://logo.clearbit.com/apple.com', category: 'storage' },
  { name: 'NordVPN', domain: 'nordvpn.com', color: '#4687FF', logoKey: 'https://logo.clearbit.com/nordvpn.com', category: 'security' },
  { name: 'GitHub', domain: 'github.com', color: '#000000', logoKey: 'https://logo.clearbit.com/github.com', category: 'other' },
  { name: 'Slack', domain: 'slack.com', color: '#4A154B', logoKey: 'https://logo.clearbit.com/slack.com', category: 'productivity' },
  { name: 'Canva', domain: 'canva.com', color: '#00C4CC', logoKey: 'https://logo.clearbit.com/canva.com', category: 'design' },
]

const DEFAULT_FORM: NewSubscription = {
  name: '',
  logoKey: 'default',
  price: 0,
  billingCycle: 'monthly',
  color: CUSTOM_COLORS[0],
  category: 'other',
}

export function AddSubscriptionModal({
  open,
  onClose,
  onAdd,
  onUpdate,
  editingData,
}: AddSubscriptionModalProps) {
  const isEditing = !!editingData

  const [form, setForm] = useState<NewSubscription>(() => {
    return isEditing && editingData ? {
      name:         editingData.name,
      logoKey:      editingData.logoKey,
      price:        editingData.price,
      billingCycle: editingData.billingCycle,
      color:        editingData.color,
      category:     editingData.category,
    } : DEFAULT_FORM
  })

  const [errors, setErrors] = useState<Partial<Record<keyof NewSubscription, string>>>({})
  const [searchTerm, setSearchTerm] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [isSearching, setIsSearching] = useState(false)
  const [brandDetails, setBrandDetails] = useState<BrandMetadata | null>(null)
  const [activeBrandTab, setActiveBrandTab] = useState<'info' | 'colors' | 'context' | 'products'>('info')
  const [isOnlineResults, setIsOnlineResults] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<any>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedCode = localStorage.getItem('finanzas-mock-search-country-code')
        if (savedCode) {
          const found = countriesData.find(c => c.code === savedCode)
          if (found) return found
        }
      } catch (e) {
        // Ignore
      }
    }
    return countriesData[0] // Default is Argentina
  })

  // Pre-select country based on timezone if no explicit preference is saved
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedCode = localStorage.getItem('finanzas-mock-search-country-code')
        if (savedCode) return // Keep persisted preference
      } catch (e) {
        // Ignore
      }
    }

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone.toLowerCase()
      let defaultCountryCode = 'AR' // Default fallback
      if (tz.includes('sao_paulo') || tz.includes('manaus') || tz.includes('recife') || tz.includes('brazil')) {
        defaultCountryCode = 'BR'
      } else if (tz.includes('madrid') || tz.includes('iberia') || tz.includes('europe/')) {
        if (tz.includes('madrid')) defaultCountryCode = 'ES'
      } else if (tz.includes('mexico')) {
        defaultCountryCode = 'MX'
      } else if (tz.includes('bogota') || tz.includes('colombia')) {
        defaultCountryCode = 'CO'
      } else if (tz.includes('santiago') || tz.includes('chile')) {
        defaultCountryCode = 'CL'
      } else if (tz.includes('new_york') || tz.includes('los_angeles') || tz.includes('chicago') || tz.includes('america/')) {
        if (tz.includes('new_york') || tz.includes('los_angeles') || tz.includes('chicago')) {
          defaultCountryCode = 'US'
        }
      }
      
      const found = countriesData.find(c => c.code === defaultCountryCode)
      if (found) {
        setSelectedCountry(found)
      }
    } catch (e) {
      // Ignore
    }
  }, [])



  const suggestionsRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const isBrand = form.logoKey.startsWith('http://') || form.logoKey.startsWith('https://')
  const activeColor = form.color || '#6B7280'
  const selectedConfig = getLogoConfig(form.logoKey)

  // Autocomplete filtering
  useEffect(() => {
    if (isOnlineResults) return

    if (!searchTerm.trim()) {
      setSuggestions([])
      setHighlightedIndex(-1)
      return
    }

    const query = searchTerm.toLowerCase()
    const filteredPopular = POPULAR_BRANDS.filter(
      (b) => b.name.toLowerCase().includes(query) || b.domain.toLowerCase().includes(query)
    )

    const nextSuggestions: any[] = [...filteredPopular]

    // Search online option
    nextSuggestions.push({
      type: 'search-online',
      name: `🔍 Buscar "${searchTerm}" en la web...`,
      query: searchTerm,
    })

    // Custom non-brand option
    nextSuggestions.push({
      type: 'custom',
      name: `✏️ Crear personalizada: "${searchTerm}"`,
      query: searchTerm,
    })

    setSuggestions(nextSuggestions)
    setHighlightedIndex(0)
  }, [searchTerm, isOnlineResults])

  // Click outside to close dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  async function selectBrand(brand: any) {
    setIsSearching(true)
    setShowSuggestions(false)
    setSearchTerm('')
    setIsOnlineResults(false)
    try {
      const data = await getBrandMetadata(brand.domain || brand.name)
      if (data) {
        const lightLogo = data.logos?.find(l => l.theme === 'light')
        const darkLogo = data.logos?.find(l => l.theme === 'dark')
        let defaultLogoKey = data.logoUrl

        if (lightLogo && darkLogo) {
          defaultLogoKey = `${lightLogo.src}|${darkLogo.src}`
        }

        setForm((f) => ({
          ...f,
          name: data.name,
          logoKey: defaultLogoKey,
          color: data.primaryColor,
          category: (brand.category || f.category) as SubscriptionCategory,
        }))
        setBrandDetails(data)

      } else {
        setForm((f) => ({
          ...f,
          name: brand.name,
          logoKey: brand.logoKey,
          color: brand.color,
          category: (brand.category || f.category) as SubscriptionCategory,
        }))
        setBrandDetails(null)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSearching(false)
    }
  }

  async function selectSearchOnline(query: string) {
    setIsSearching(true)
    try {
      const hasSpaces = query.trim().includes(' ')
      const [results, directMatch] = await Promise.all([
        searchBrands(query, selectedCountry.name, selectedCountry.tld),
        hasSpaces ? Promise.resolve(null) : getBrandMetadata(query).catch(() => null)
      ])


      const nextSuggestions: any[] = []

      // 1. If there's a direct domain match, put it first (preserves previous behavior for bbva -> bbva.com)
      if (directMatch && directMatch.name) {
        nextSuggestions.push({
          name: directMatch.name,
          domain: directMatch.domain,
          logoKey: directMatch.logoUrl,
          color: directMatch.primaryColor,
        })
      }

      // 2. Add search results, avoiding duplicates with the direct match
      if (results && results.length > 0) {
        results.forEach(r => {
          const isDuplicate = directMatch && (
            r.domain.toLowerCase() === directMatch.domain.toLowerCase() ||
            r.name.toLowerCase() === directMatch.name.toLowerCase()
          )
          if (!isDuplicate) {
            nextSuggestions.push({
              name: r.name,
              domain: r.domain,
              logoKey: r.logoKey,
              color: '#6B7280', // Default color, will be updated on selection
            })
          }
        })
      }

      if (nextSuggestions.length > 0) {
        // Also add the custom option just in case
        nextSuggestions.push({
          type: 'custom',
          name: `✏️ Crear personalizada: "${query}"`,
          query: query,
        })

        setIsOnlineResults(true)
        setSuggestions(nextSuggestions)
        setHighlightedIndex(0)
        setShowSuggestions(true)
      } else {
        // Fallback directly to custom if no results found
        setForm((f) => ({
          ...f,
          name: query,
          logoKey: 'default',
          color: CUSTOM_COLORS[0],
        }))
        setBrandDetails(null)
        setShowSuggestions(false)
        setIsOnlineResults(false)
        setSearchTerm('')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsSearching(false)
    }
  }


  // Load brand details if we are editing an existing brand on mount
  useEffect(() => {
    if (isEditing && editingData) {
      const isBrandLogo = editingData.logoKey.startsWith('http://') || editingData.logoKey.startsWith('https://')
      if (isBrandLogo) {
        let domain = ''
        try {
          const cleanKey = editingData.logoKey.includes('|') 
            ? editingData.logoKey.split('|')[0] 
            : editingData.logoKey;

          if (cleanKey.includes('logo.clearbit.com/')) {
            domain = cleanKey.split('logo.clearbit.com/')[1]
          } else {
            const url = new URL(cleanKey)
            domain = url.hostname
          }
        } catch (e) {
          domain = editingData.name.toLowerCase().replace(/\s+/g, '') + '.com'
        }

        
        if (domain) {
          getBrandMetadata(domain)
            .then((data) => {
              if (data) setBrandDetails(data)
            })
            .catch(console.error)
        }
      }
    }
  }, [isEditing, editingData])

  function selectCustom(query: string) {
    setForm((f) => ({
      ...f,
      name: query,
      logoKey: 'gym',
      color: CUSTOM_COLORS[0],
    }))
    setBrandDetails(null)
    setSearchTerm('')
    setShowSuggestions(false)
    setIsOnlineResults(false)
  }

  function handleSuggestionSelect(index: number) {
    const sugg = suggestions[index]
    if (!sugg) return

    if (sugg.type === 'search-online') {
      selectSearchOnline(sugg.query)
    } else if (sugg.type === 'custom') {
      selectCustom(sugg.query)
    } else {
      selectBrand(sugg)
    }
  }

  function validate(): boolean {
    const next: typeof errors = {}
    if (!form.name.trim()) next.name = 'El nombre es requerido'
    if (form.price <= 0)   next.price = 'El precio debe ser mayor a 0'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit() {
    if (!validate()) return
    if (isEditing && editingData && onUpdate) {
      onUpdate(editingData.id, form)
    } else {
      onAdd(form)
    }
    onClose()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showSuggestions) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        handleSuggestionSelect(highlightedIndex)
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  const footer = (
    <div className={styles.modalFooter}>
      <Button
        type="button"
        variant="secondary"
        onClick={onClose}
        disabled={isSearching}
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        variant="primary"
        form="add-subscription-form"
        disabled={isSearching}
      >
        {isEditing ? 'Guardar cambios' : 'Agregar'}
      </Button>
    </div>
  )

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={isEditing ? 'Editar suscripción' : 'Nueva suscripción'}
      size="large"
      footer={footer}
    >
      <form
        id="add-subscription-form"
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
        className={styles.gridContainer}
      >
        {/* COLUMNA IZQUIERDA: Buscador, Sugerencias y Vista Previa */}
        <div className={styles.leftCol}>
          <div className={styles.searchContainer}>
            <span className={styles.fieldLabel}>Buscador de marca o servicio</span>
            <div className={styles.searchRow}>
              <select
                className={styles.countrySelect}
                value={selectedCountry.code}
                onChange={(e) => {
                  const found = countriesData.find(c => c.code === e.target.value)
                  if (found) {
                    setSelectedCountry(found)
                    try {
                      localStorage.setItem('finanzas-mock-search-country-code', found.code)
                    } catch (err) {
                      // Ignore
                    }
                  }
                }}
                disabled={isSearching}

              >
                {countriesData.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                ref={searchInputRef}
                type="text"
                className={styles.searchInput}
                placeholder="Escribe Netflix, Spotify, Gimnasio..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setIsOnlineResults(false)
                  setShowSuggestions(true)
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
                disabled={isSearching}
              />
            </div>
            <span className={styles.searchHelperText}>
              ¿No encuentras la empresa? Ingresa su URL completa (ej. <code>https://www.netflix.com</code>) y la buscaremos por ti.
            </span>

            {showSuggestions && suggestions.length > 0 && (
              <div ref={suggestionsRef} className={styles.suggestionsMenu}>
                {suggestions.map((sugg, idx) => {
                  const isHighlighted = idx === highlightedIndex
                  return (
                    <button
                      key={sugg.type ? `${sugg.type}-${idx}` : sugg.domain}
                      type="button"
                      className={`${styles.suggestionItem} ${isHighlighted ? styles.suggestionItemActive : ''}`}
                      onClick={() => handleSuggestionSelect(idx)}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                    >
                      {!sugg.type ? (
                        <>
                          {!sugg.logoKey ? (
                            <span style={{ marginRight: '8px' }}>🌐</span>
                          ) : (
                            <img

                              src={sugg.logoKey}
                              alt=""
                              width={16}
                              height={16}
                              className={styles.suggestionLogo}
                              onError={(e) => {
                                ;(e.target as HTMLElement).style.display = 'none'
                              }}
                            />
                          )}
                          <span>
                            {sugg.name.toLowerCase() === sugg.domain.toLowerCase()
                              ? sugg.domain
                              : `${sugg.name} (${sugg.domain})`}
                          </span>
                        </>

                      ) : (
                        <span>{sugg.name}</span>
                      )}

                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className={styles.previewContainer}>
            <span className={`${styles.fieldLabel} ${styles.fieldLabelLeft}`}>
              Vista previa en el Treemap
            </span>
            <div
              className={`${styles.treemapPreviewCard} brand-adaptive-surface`}
              style={{
                '--user-brand-color': activeColor,
                color: activeColor,
              } as React.CSSProperties}
            >
              <div className={styles.previewCardHeader}>
                <div className={styles.previewIconWrapper}>
                  <SubscriptionIcon logoKey={form.logoKey} size={18} />
                </div>
                {isBrand && (
                  <span className={styles.previewBrandPill}>
                    MARCA API
                  </span>
                )}
              </div>
              <div className={styles.previewCardBody}>
                <p className={styles.previewCardName}>
                  {form.name || 'Sin nombre'}
                </p>
                <p className={styles.previewCardPrice}>
                  ${form.price ? form.price.toFixed(2) : '0.00'}
                </p>
                <p className={styles.previewCardPeriod}>
                  {form.billingCycle === 'monthly' ? 'Mensual' : 'Anual'}
                </p>
              </div>
            </div>
          </div>

          {/* Detalles enriquecidos de la marca (Brandfetch API visuals/info) */}
          {brandDetails && (
            <div className={styles.brandDetailsBox}>
              <div className={styles.brandTabs}>
                <button
                  type="button"
                  className={`${styles.brandTabBtn} ${activeBrandTab === 'info' ? styles.brandTabBtnActive : ''}`}
                  onClick={() => setActiveBrandTab('info')}
                >
                  ℹ️ Info General
                </button>
                <button
                  type="button"
                  className={`${styles.brandTabBtn} ${activeBrandTab === 'colors' ? styles.brandTabBtnActive : ''}`}
                  onClick={() => setActiveBrandTab('colors')}
                >
                  🎨 Paleta & Identidad
                </button>
                <button
                  type="button"
                  className={`${styles.brandTabBtn} ${activeBrandTab === 'context' ? styles.brandTabBtnActive : ''}`}
                  onClick={() => setActiveBrandTab('context')}
                >
                  🎯 Contexto
                </button>
                <button
                  type="button"
                  className={`${styles.brandTabBtn} ${activeBrandTab === 'products' ? styles.brandTabBtnActive : ''}`}
                  onClick={() => setActiveBrandTab('products')}
                >
                  📦 Productos & Redes
                </button>
              </div>

              {activeBrandTab === 'info' && (
                <div className={styles.brandTabContent}>
                  {brandDetails.tagline && (
                    <p className={styles.detailTagline}>“{brandDetails.tagline}”</p>
                  )}
                  {brandDetails.description && (
                    <p className={styles.detailDesc}>{brandDetails.description}</p>
                  )}
                  {brandDetails.longDescription && brandDetails.longDescription !== brandDetails.description && (
                    <p className={`${styles.detailDesc} ${styles.brandDetailsOpacity}`}>{brandDetails.longDescription}</p>
                  )}
                  
                  <div className={styles.detailsGrid}>
                    {brandDetails.industry && (
                      <div className={styles.detailGridItem}>
                        <span className={styles.detailItemLabel}>Industria</span>
                        <span className={styles.detailItemValue}>{brandDetails.industry}</span>
                      </div>
                    )}
                    {brandDetails.location && (
                      <div className={styles.detailGridItem}>
                        <span className={styles.detailItemLabel}>Sede</span>
                        <span className={styles.detailItemValue}>{brandDetails.location}</span>
                      </div>
                    )}
                    {brandDetails.foundedYear && (
                      <div className={styles.detailGridItem}>
                        <span className={styles.detailItemLabel}>Fundada</span>
                        <span className={styles.detailItemValue}>{brandDetails.foundedYear}</span>
                      </div>
                    )}
                    {brandDetails.companySize && (
                      <div className={styles.detailGridItem}>
                        <span className={styles.detailItemLabel}>Tamaño</span>
                        <span className={styles.detailItemValue}>{brandDetails.companySize}</span>
                      </div>
                    )}
                    {brandDetails.qualityScore !== undefined && (
                      <div className={`${styles.detailGridItem} ${styles.qualityDetailsContainer}`}>
                        <div className={styles.qualityRowHeader}>
                          <span className={styles.detailItemLabel}>Calidad de Datos</span>
                          <span className={styles.detailItemValue}>{brandDetails.qualityScore}%</span>
                        </div>
                        <div className={styles.qualityBarContainer}>
                          <div className={styles.qualityBar} style={{ width: `${brandDetails.qualityScore}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeBrandTab === 'colors' && (
                <div className={styles.brandTabContent}>
                  <p className={`${styles.detailDesc} ${styles.boldHeading}`}>
                    Paleta Oficial de Colores:
                  </p>
                  <p className={`${styles.detailDesc} ${styles.opacityMuted}`}>
                    Haz clic en cualquier color para aplicarlo a la tarjeta de suscripción.
                  </p>
                  <div className={styles.colorSwatchGrid}>
                    {brandDetails.colors?.map((c) => {
                      const isActive = form.color === c.hex
                      return (
                        <button
                          key={c.hex + '-' + c.name}
                          type="button"
                          className={`${styles.colorSwatchCard} ${isActive ? styles.colorSwatchCardActive : ''}`}
                          onClick={() => setForm((f) => ({ ...f, color: c.hex }))}
                        >
                          <div className={styles.colorSwatchBox} style={{ backgroundColor: c.hex }} />
                          <div className={styles.colorSwatchInfo}>
                            <span className={styles.colorSwatchName}>{c.name || 'brand'}</span>
                            <span className={styles.colorSwatchHex}>{c.hex}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Selector de Logotipos e Icono Genérico integrado en la pestaña de Identidad */}
                  {brandDetails.logos && brandDetails.logos.length > 0 && (
                    <div className={styles.logoPickerSection}>
                      <p className={`${styles.detailDesc} ${styles.boldHeading}`}>
                        Icono / Logo de la Suscripción:
                      </p>
                      <div className={styles.logoPickerGrid}>
                        {/* 1. Opción Automático por Tema (si hay variantes claras y oscuras) */}
                        {(() => {
                          const lightLogo = brandDetails.logos.find(l => l.theme === 'light')
                          const darkLogo = brandDetails.logos.find(l => l.theme === 'dark')
                          if (lightLogo && darkLogo && brandDetails.logos.length > 1) {
                            const combinedKey = `${lightLogo.src}|${darkLogo.src}`
                            const isSelected = form.logoKey === combinedKey
                            return (
                              <button
                                type="button"
                                className={`${styles.logoPickerBtn} ${isSelected ? styles.logoPickerBtnActive : ''}`}
                                onClick={() => setForm((f) => ({ ...f, logoKey: combinedKey }))}
                                title="Automático: Cambia según el tema claro u oscuro"
                              >
                                <div className={styles.logoPickerIconWrapper}>
                                  <span style={{ fontSize: '14px', marginBottom: '2px' }}>🌓</span>
                                  <span style={{ fontSize: '10px', fontWeight: 'bold' }}>Auto</span>
                                </div>
                              </button>
                            )
                          }
                          return null
                        })()}

                        {/* 2. Logotipos resueltos por las APIs Ilimitadas */}
                        {brandDetails.logos.map((logo, index) => {
                          const isSelected = form.logoKey === logo.src
                          return (
                            <button
                              key={index}
                              type="button"
                              className={`${styles.logoPickerBtn} ${isSelected ? styles.logoPickerBtnActive : ''}`}
                              onClick={() => setForm((f) => ({ ...f, logoKey: logo.src }))}
                              title={`Variante ${logo.type} (${logo.theme})`}
                            >
                              <img
                                src={logo.src}
                                alt=""
                                width={24}
                                height={24}
                                className={styles.logoPickerImg}
                                onError={(e) => {
                                  ;(e.target as HTMLElement).style.display = 'none'
                                }}
                              />
                              <span className={styles.logoPickerBadge}>
                                {logo.theme === 'dark' ? '🌙' : '☀️'}
                              </span>
                            </button>
                          )
                        })}

                        {/* 3. Opción de Icono Genérico (Checkmark / Globo) del Sistema */}
                        {(() => {
                          const isSelected = form.logoKey === 'default'
                          return (
                            <button
                              type="button"
                              className={`${styles.logoPickerBtn} ${isSelected ? styles.logoPickerBtnActive : ''}`}
                              onClick={() => setForm((f) => ({ ...f, logoKey: 'default' }))}
                              title="Usar Icono Genérico"
                            >
                              <div className={styles.logoPickerIconWrapper}>
                                <span style={{ fontSize: '14px', marginBottom: '2px' }}>🌐</span>
                                <span style={{ fontSize: '10px', fontWeight: 'bold' }}>Genérico</span>
                              </div>
                            </button>
                          )
                        })()}
                      </div>
                    </div>
                  )}

                  {(brandDetails.brandVoice?.attributes || brandDetails.brandStyle?.attributes) && (
                    <div className={`${styles.voiceStyleGrid} ${styles.voiceStyleGridDetails}`}>
                      {brandDetails.brandVoice?.attributes && (
                        <div>
                          <span className={styles.detailItemLabel}>Voz de Marca</span>
                          <div className={`${styles.tagGroup} ${styles.tagGroupDetails}`}>
                            {brandDetails.brandVoice.attributes.map((a) => (
                              <span key={a} className={styles.attributeTag}>{a}</span>
                            ))}
                            {brandDetails.brandVoice.avoid && (
                              <span className={`${styles.attributeTag} ${styles.attributeTagAvoid}`} title="Evitar">
                                🚫 Evitar: {brandDetails.brandVoice.avoid}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {brandDetails.brandStyle?.attributes && (
                        <div className={styles.tagGroupDetails}>
                          <span className={styles.detailItemLabel}>Estilo Visual</span>
                          <div className={`${styles.tagGroup} ${styles.tagGroupDetails}`}>
                            {brandDetails.brandStyle.attributes.map((a) => (
                              <span key={a} className={`${styles.attributeTag} ${styles.visualStyleTag}`}>{a}</span>
                            ))}
                          </div>
                          {brandDetails.brandStyle.description && (
                            <p className={`${styles.detailDesc} ${styles.styleDescText}`}>
                              {brandDetails.brandStyle.description}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeBrandTab === 'context' && (
                <div className={styles.brandTabContent}>
                  {brandDetails.mission && (
                    <div className={styles.missionValPropText}>
                      <span className={styles.detailItemLabel}>Misión</span>
                      <p className={`${styles.detailDesc} ${styles.missionValPropBox}`}>
                        {brandDetails.mission}
                      </p>
                    </div>
                  )}
                  {brandDetails.valueProposition && (
                    <div className={styles.missionValPropText}>
                      <span className={styles.detailItemLabel}>Propuesta de Valor</span>
                      <p className={`${styles.detailDesc} ${styles.missionValPropBox}`}>
                        {brandDetails.valueProposition}
                      </p>
                    </div>
                  )}
                  {brandDetails.targetAudience && brandDetails.targetAudience.length > 0 && (
                    <div className={styles.missionValPropText}>
                      <span className={styles.detailItemLabel}>Audiencia Objetivo</span>
                      <div className={styles.audienceList}>
                        {brandDetails.targetAudience.map((ta, i) => (
                          <div key={i} className={styles.audienceItem}>
                            <span className={styles.audienceSegment}>{ta.segment}</span>
                            <span className={styles.audienceFocus}>{ta.focus}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {!brandDetails.mission && !brandDetails.valueProposition && !brandDetails.targetAudience && (
                    <p className={`${styles.detailDesc} ${styles.italicMutedCenter}`}>
                      No hay información de contexto disponible para esta marca.
                    </p>
                  )}
                </div>
              )}

              {activeBrandTab === 'products' && (
                <div className={styles.brandTabContent}>
                  {brandDetails.products && brandDetails.products.length > 0 && (
                    <div className={styles.missionValPropText}>
                      <span className={styles.detailItemLabel}>Catálogo de Productos/Servicios</span>
                      <div className={styles.productGrid}>
                        {brandDetails.products.map((p, i) => (
                          <div key={i} className={styles.productCard}>
                            <div className={styles.productHeader}>
                              <span className={styles.productName}>{p.name}</span>
                              {p.type && <span className={styles.productType}>{p.type}</span>}
                            </div>
                            <span className={styles.productDesc}>{p.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {brandDetails.socialLinks && brandDetails.socialLinks.length > 0 && (
                    <div className={styles.socialGridDetails}>
                      <span className={styles.detailItemLabel}>Redes Sociales Oficiales</span>
                      <div className={styles.socialGrid}>
                        {brandDetails.socialLinks.map((s) => {
                          let icon = '🔗'
                          if (s.type === 'youtube') icon = '📺'
                          if (s.type === 'twitter') icon = '🐦'
                          if (s.type === 'instagram') icon = '📸'
                          if (s.type === 'linkedin') icon = '💼'
                          if (s.type === 'facebook') icon = '👥'
                          if (s.type === 'github') icon = '🐙'
                          
                          return (
                            <a
                              key={s.type}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.socialBtn}
                            >
                              <span>{icon}</span>
                              <span>{s.type.toUpperCase()}</span>
                              {s.handle && <span className={styles.opacityMutedText}>({s.handle})</span>}
                            </a>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {!brandDetails.products && (!brandDetails.socialLinks || brandDetails.socialLinks.length === 0) && (
                    <p className={`${styles.detailDesc} ${styles.italicMutedCenter}`}>
                      No hay catálogo de productos ni enlaces de redes disponibles.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: Campos de Formulario */}
        <div className={styles.rightCol}>
          <FormInput
            label="Nombre"
            placeholder="Ej: Netflix, Gimnasio, Spotify..."
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={errors.name}
            required
            disabled={isSearching}
          />

          <div className={styles.row}>
            <FormInput
              label="Precio"
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              value={form.price || ''}
              onChange={(e) => setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
              error={errors.price}
              required
              containerStyle={{ flex: 1 }}
              disabled={isSearching}
            />
            <FormSelect
              label="Ciclo"
              value={form.billingCycle}
              onChange={(e) => setForm((f) => ({ ...f, billingCycle: e.target.value as BillingCycle }))}
              containerStyle={{ flex: 1 }}
              disabled={isSearching}
            >
              <option value="monthly">Mensual</option>
              <option value="yearly">Anual</option>
            </FormSelect>
          </div>

          <FormSelect
            label="Categoría"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as SubscriptionCategory }))}
            disabled={isSearching}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </FormSelect>

          {/* Icono y Color PERSONALIZADOS: Solo se muestran si NO es una marca oficial de la API */}
          {!isBrand && (
            <>
              <div className={styles.fieldGroup}>
                <span className={styles.fieldLabel}>Elegir Icono Personalizado</span>
                <div className={styles.iconPickerGrid}>
                  {CUSTOM_ICONS.map((ico) => {
                    const isSelected = form.logoKey === ico.key
                    return (
                      <button
                        key={ico.key}
                        type="button"
                        className={styles.iconPickerBtn}
                        data-selected={isSelected}
                        style={isSelected ? {
                          borderColor: selectedConfig.textColor,
                          backgroundColor: selectedConfig.bgColor,
                        } : undefined}
                        onClick={() => setForm((f) => ({ ...f, logoKey: ico.key }))}
                        title={ico.label}
                      >
                        <SubscriptionIcon logoKey={ico.key} size={18} />
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <span className={styles.fieldLabel}>Elegir Color de Tarjeta</span>
                <div className={styles.colorRow}>
                  {CUSTOM_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, color }))}
                      className={styles.colorDot}
                      data-selected={form.color === color}
                      style={{
                        backgroundColor: color,
                        borderColor: form.color === color ? selectedConfig.textColor : 'white',
                      }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </form>
    </Modal>
  )
}