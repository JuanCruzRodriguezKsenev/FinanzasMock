'use server'

import { headers } from 'next/headers'
import crypto from 'crypto'

function getFallbackLogoUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
}function sanitizeHexColor(color: string | null | undefined): string {
  if (!color) return '#6B7280'
  const trimmed = color.trim()
  
  if (/^#[0-9A-Fa-f]{3,8}$/.test(trimmed)) {
    return trimmed
  }
  
  if (/^[0-9A-Fa-f]{3,8}$/.test(trimmed)) {
    return `#${trimmed}`
  }
  
  return '#6B7280'
}

export interface BrandColor {
  hex: string
  name?: string
}

export interface BrandMetadata {
  domain: string
  name: string
  logoUrl: string
  primaryColor: string // HEX format
  accentColor?: string // HEX format
  tagline?: string
  description?: string
  qualityScore?: number // 0-100 percentage
  industry?: string
  isFallback?: boolean
  logos?: { src: string; type: string; theme: string }[]

  
  // Rich Brandfetch data
  longDescription?: string
  companySize?: string
  foundedYear?: number
  location?: string
  colors?: BrandColor[]
  socialLinks?: { type: string; url: string; handle?: string }[]
  mission?: string
  valueProposition?: string
  targetAudience?: { segment: string; focus: string }[]
  products?: { name: string; type: string; description: string }[]
  brandVoice?: { attributes: string[]; avoid?: string }
  brandStyle?: { attributes: string[]; description?: string }
}


export async function cleanDomain(query: string): Promise<string> {
  let domain = query.trim().toLowerCase()
  if (!domain.includes('.')) {
    domain = `${domain}.com`
  }

  try {
    const urlWithProtocol = domain.startsWith('http') ? domain : `https://${domain}`
    const parsed = new URL(urlWithProtocol)
    domain = parsed.hostname
  } catch (e) {
    domain = domain.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]
  }

  if (domain.startsWith('www.')) {
    domain = domain.substring(4)
  }

  const technicalSubdomains = ['online.', 'app.', 'login.', 'web.', 'portal.', 'mail.', 'server.']
  for (const sub of technicalSubdomains) {
    if (domain.startsWith(sub)) {
      domain = domain.substring(sub.length)
      break
    }
  }

  return domain
}

async function fetchWikidataBrand(query: string): Promise<Partial<BrandMetadata> | null> {
  try {
    const searchRes = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=es&format=json`,
      { next: { revalidate: 86400 } }
    )
    if (!searchRes.ok) return null
    const searchData = await searchRes.json()
    if (!searchData.search || searchData.search.length === 0) return null

    const entity = searchData.search[0]
    const id = entity.id

    const detailRes = await fetch(
      `https://www.wikidata.org/wiki/Special:EntityData/${id}.json`,
      { next: { revalidate: 86400 } }
    )
    if (!detailRes.ok) return null
    const detailData = await detailRes.json()
    const claims = detailData.entities[id].claims

    const logoClaim = claims["P154"]
    let logoUrl = ""
    if (logoClaim && logoClaim[0]?.mainsnak?.datavalue?.value) {
      const fileName = logoClaim[0].mainsnak.datavalue.value
      const cleanFileName = fileName.replace(/\s/g, '_')
      const md5 = crypto.createHash('md5').update(cleanFileName).digest('hex')
      logoUrl = `https://upload.wikimedia.org/wikipedia/commons/${md5[0]}/${md5.substring(0, 2)}/${cleanFileName}`
    }

    const websiteClaim = claims["P856"]
    let website = ""
    if (websiteClaim && websiteClaim[0]?.mainsnak?.datavalue?.value) {
      website = websiteClaim[0].mainsnak.datavalue.value
    }

    if (!logoUrl) return null

    return {
      name: entity.label,
      description: entity.description || "",
      logoUrl: logoUrl,
      domain: website ? website.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0] : ""
    }
  } catch (e) {
    return null
  }
}

async function scrapeWebBrand(domain: string): Promise<Partial<BrandMetadata> | null> {
  try {
    const url = domain.startsWith('http') ? domain : `https://${domain}`
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      next: { revalidate: 86400 }
    })
    if (!res.ok) return null
    const html = await res.text()

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i)
    const name = titleMatch ? titleMatch[1].trim() : domain

    const themeColorMatch = html.match(/<meta[^>]*name=["']theme-color["'][^>]*content=["']([^"']+)["']/i) 
      || html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']theme-color["']/i)
    const themeColor = themeColorMatch ? themeColorMatch[1] : null

    const appleIconMatch = html.match(/<link[^>]*rel=["']apple-touch-icon["'][^>]*href=["']([^"']+)["']/i)
      || html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']apple-touch-icon["']/i)
    
    let logoUrl = ""
    if (appleIconMatch) {
      const href = appleIconMatch[1]
      if (href.startsWith('http')) {
        logoUrl = href
      } else {
        const base = new URL(url)
        logoUrl = `${base.origin}${href.startsWith('/') ? '' : '/'}${href}`
      }
    } else {
      logoUrl = getFallbackLogoUrl(domain)
    }

    return {
      name: name.split(/[|•-]/)[0].trim(),
      logoUrl: logoUrl,
      primaryColor: themeColor || '#6B7280',
      colors: themeColor ? [{ hex: themeColor, name: 'primary' }] : [{ hex: '#6B7280', name: 'default' }]
    }
  } catch (e) {
    return null
  }
}

async function resolveFallbackBrand(query: string, domain: string): Promise<BrandMetadata> {
  const cleanQuery = query.trim()
  const googleFavicon = getFallbackLogoUrl(domain)
  
  const candidateLogos: { src: string; type: string; theme: string }[] = [
    { src: googleFavicon, type: 'icon', theme: 'light' }
  ]

  let brandName = query.charAt(0).toUpperCase() + query.slice(1)
  let tagline = ""
  let description = ""
  let wikiLogo = ""

  let brandSearchName = cleanQuery
  if (brandSearchName.includes('.')) {
    brandSearchName = domain.split('.')[0]
  }
  brandSearchName = brandSearchName.replace(/-/g, ' ')

  if (brandSearchName.length > 1) {
    const wikiData = await fetchWikidataBrand(brandSearchName)
    if (wikiData && wikiData.logoUrl) {
      brandName = wikiData.name || brandName
      tagline = wikiData.description || ""
      description = wikiData.description || ""
      wikiLogo = wikiData.logoUrl
      candidateLogos.push({ src: wikiData.logoUrl, type: 'logo', theme: 'light' })
    }
  }

  let primaryColor = '#6B7280'
  const scrapedData = await scrapeWebBrand(domain)
  if (scrapedData) {
    primaryColor = sanitizeHexColor(scrapedData.primaryColor || primaryColor)
    if (scrapedData.logoUrl && scrapedData.logoUrl !== googleFavicon && scrapedData.logoUrl !== wikiLogo) {
      candidateLogos.push({ src: scrapedData.logoUrl, type: 'icon', theme: 'light' })
    }
  }

  return {
    domain,
    name: brandName,
    logoUrl: wikiLogo || googleFavicon,
    logos: candidateLogos,
    primaryColor,
    colors: [{ hex: primaryColor, name: 'primary' }, { hex: '#FFFFFF', name: 'white' }],
    tagline,
    description,
    isFallback: true,
  } as BrandMetadata
}

export async function getBrandMetadata(query: string): Promise<BrandMetadata | null> {
  const domain = await cleanDomain(query)
  return resolveFallbackBrand(query, domain)
}

export interface SearchBrandResult {
  name: string
  domain: string
  logoKey: string
  isUnresolved?: boolean
}

const COUNTRY_NAMES: Record<string, string> = {
  'ar': 'argentina',
  'es': 'españa',
  'mx': 'méxico',
  'co': 'colombia',
  'cl': 'chile',
  'uy': 'uruguay',
  'pe': 'perú',
  'br': 'brasil',
  'us': 'united states',
  'gb': 'united kingdom'
}

async function getCountrySuffix(): Promise<{ suffix: string; name: string }> {
  try {
    const headerList = await headers()
    const acceptLanguage = headerList.get('accept-language') || ''
    
    const matched = acceptLanguage.match(/([a-z]{2})-([a-z]{2})/i)
    if (matched) {
      const code = matched[2].toLowerCase()
      let suffix = `.${code}`
      if (code === 'ar') suffix = '.com.ar'
      else if (code === 'br') suffix = '.com.br'
      else if (code === 'mx') suffix = '.com.mx'
      else if (code === 'co') suffix = '.com.co'
      else if (code === 'cl') suffix = '.cl'
      else if (code === 'uy') suffix = '.com.uy'
      
      return {
        suffix,
        name: COUNTRY_NAMES[code] || code
      }
    }
  } catch (e) {
    // Ignorar en test/desarrollo local
  }
  
  return {
    suffix: '.com.ar',
    name: 'argentina'
  }
}

export async function generateCandidateDomains(
  query: string,
  countryInfo: { suffix: string; name: string } | null
): Promise<string[]> {
  const cleanQuery = query.toLowerCase().replace(/\s+/g, ' ').trim()
  const words = cleanQuery.split(' ')
  const candidates = new Set<string>()

  // Si la consulta ya parece un dominio o tiene extensiones, no sobrecargar
  if (cleanQuery.includes('.') || cleanQuery.includes('/')) {
    candidates.add(await cleanDomain(cleanQuery))
    return Array.from(candidates)
  }

  // 1. Dominio exacto concatenado directo
  const exactSlug = words.join('')
  candidates.add(`${exactSlug}.com`)
  if (countryInfo) {
    candidates.add(`${exactSlug}${countryInfo.suffix}`)
  }

  // 2. Dominio con guiones medios
  const hyphenSlug = words.join('-')
  candidates.add(`${hyphenSlug}.com`)
  if (countryInfo) {
    candidates.add(`${hyphenSlug}${countryInfo.suffix}`)
  }

  // 3. Siglas o Acrónimo de las primeras letras de cada palabra (si hay múltiples palabras)
  if (words.length > 1) {
    const acronym = words.map(w => w[0]).join('')
    candidates.add(`${acronym}.com`)
    if (countryInfo) {
      candidates.add(`${acronym}${countryInfo.suffix}`)
    }
  }

  // 4. Agregar sufijos explícitos del nombre de país (ej. "banconacionargentina.com")
  if (countryInfo) {
    const countryClean = countryInfo.name.toLowerCase().replace(/\s+/g, '')
    const exactSlugCountry = exactSlug.includes(countryClean) ? exactSlug : `${exactSlug}${countryClean}`
    const hyphenSlugCountry = hyphenSlug.includes(countryClean) ? hyphenSlug : `${hyphenSlug}-${countryClean}`
    
    candidates.add(`${exactSlugCountry}.com`)
    candidates.add(`${exactSlugCountry}${countryInfo.suffix}`)
    candidates.add(`${hyphenSlugCountry}.com`)
    candidates.add(`${hyphenSlugCountry}${countryInfo.suffix}`)
  }

  // 5. Acrónimo de las iniciales combinadas con la inicial del país (ej. "bna" -> Banco Nación Argentina)
  if (countryInfo && words.length > 1) {
    const acronym = words.map(w => w[0]).join('')
    const countryInitial = countryInfo.name[0].toLowerCase()
    const acronymCountry = `${acronym}${countryInitial}`
    candidates.add(`${acronymCountry}.com`)
    candidates.add(`${acronymCountry}${countryInfo.suffix}`)
  }

  return Array.from(candidates)
}

async function searchWikidata(query: string): Promise<SearchBrandResult[]> {
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=es&format=json`,
      { next: { revalidate: 86400 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    if (!data.search || data.search.length === 0) return []

    const results: SearchBrandResult[] = []
    
    const topEntities = data.search.slice(0, 3)
    for (const ent of topEntities) {
      const id = ent.id
      try {
        const detailRes = await fetch(
          `https://www.wikidata.org/wiki/Special:EntityData/${id}.json`,
          { next: { revalidate: 86400 } }
        )
        if (detailRes.ok) {
          const detailData = await detailRes.json()
          const claims = detailData.entities[id].claims
          
          const websiteClaim = claims["P856"]
          let domain = ""
          if (websiteClaim && websiteClaim[0]?.mainsnak?.datavalue?.value) {
            domain = websiteClaim[0].mainsnak.datavalue.value
              .replace(/^(https?:\/\/)?(www\.)?/, '')
              .split('/')[0]
              .toLowerCase()
          }

          const logoClaim = claims["P154"]
          let logoUrl = ""
          if (logoClaim && logoClaim[0]?.mainsnak?.datavalue?.value) {
            const fileName = logoClaim[0].mainsnak.datavalue.value
            const cleanFileName = fileName.replace(/\s/g, '_')
            const md5 = crypto.createHash('md5').update(cleanFileName).digest('hex')
            logoUrl = `https://upload.wikimedia.org/wikipedia/commons/${md5[0]}/${md5.substring(0, 2)}/${cleanFileName}`
          }

          if (domain) {
            results.push({
              name: ent.label,
              domain: domain,
              logoKey: logoUrl || getFallbackLogoUrl(domain),
            })
          }
        }
      } catch (err) {
        // Ignorar
      }
    }
    return results
  } catch (e) {
    return []
  }
}

export async function searchBrands(
  query: string,
  countryName?: string,
  countryTld?: string
): Promise<SearchBrandResult[]> {
  const cleanQuery = query.trim().toLowerCase()
  if (!cleanQuery) return []


  // 1. Obtener sufijo de país basado en los parámetros recibidos o cabeceras
  let countryInfo: { suffix: string; name: string } | null = null
  if (countryName && countryTld) {
    countryInfo = {
      suffix: countryTld,
      name: countryName,
    }
  } else {
    countryInfo = await getCountrySuffix()
  }

  // 2. Generar candidatos de dominio
  const candidates = await generateCandidateDomains(cleanQuery, countryInfo)

  // 3. Resolver candidatos como unresolved
  const unresolvedCandidates: SearchBrandResult[] = candidates.map(domain => ({
    name: domain,
    domain: domain,
    logoKey: getFallbackLogoUrl(domain),
    isUnresolved: true,
  }))

  const results: SearchBrandResult[] = []

  // Fallback de búsqueda libre en Wikidata
  try {
    const wikiResults = await searchWikidata(cleanQuery)
    for (const w of wikiResults) {
      const isDuplicate = results.some(c => c.domain.toLowerCase() === w.domain.toLowerCase())
      if (!isDuplicate) {
        results.push({
          ...w,
          logoKey: w.logoKey || getFallbackLogoUrl(w.domain)
        })
      }
    }
  } catch (e) {
    // Ignorar
  }

  // Agregar candidatos especulativos al final
  for (const cand of unresolvedCandidates) {
    const isDuplicate = results.some(c => c.domain.toLowerCase() === cand.domain.toLowerCase())
    if (!isDuplicate) {
      results.push(cand)
    }
  }

  // Si no hay coincidencias en absoluto, añadir un fallback predictivo básico
  if (results.length === 0) {
    results.push({
      name: query.charAt(0).toUpperCase() + query.slice(1),
      domain: `${cleanQuery}.com`,
      logoKey: getFallbackLogoUrl(`${cleanQuery}.com`),
    })
  }

  return results
}
