'use server'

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

const MOCK_BRAND_DATABASE: Record<string, Partial<BrandMetadata>> = {
  'disneyplus.com': {
    domain: 'disneyplus.com',
    name: 'Disney+',
    logoUrl: 'https://logo.clearbit.com/disneyplus.com',
    primaryColor: '#112638',
    accentColor: '#00D6E8',
    tagline: 'Every Story. Every Genre. Bundled Your Way.',
    description: 'Disney+ is the exclusive home for your favorite movies and TV shows from Disney, Pixar, Marvel, Star Wars, and National Geographic. Start streaming today.',
    longDescription: 'Disney Plus is a popular brand that offers a wide range of entertainment products and services. With a vast library of content, Disney Plus brings together the magic of Disney, Pixar, Marvel, Star Wars, and National Geographic all in one place. From beloved classics to new originals, there is something for everyone on Disney Plus.',
    qualityScore: 96,
    industry: 'Arts and Entertainment',
    companySize: '1001-5000 employees',
    foundedYear: 2019,
    location: 'Paris, Île-de-France, France',
    colors: [
      { hex: '#112638', name: 'Firefly' },
      { hex: '#ffffff', name: 'White' },
      { hex: '#00D6E8', name: 'Bright Turquoise' },
      { hex: '#084F60', name: 'Deep Sea Green' },
      { hex: '#000000', name: 'Black' }
    ],
    socialLinks: [
      { type: 'youtube', url: 'https://youtube.com/@disneyplus', handle: '@disneyplus' },
      { type: 'twitter', url: 'https://x.com/@disneyplus', handle: '@disneyplus' },
      { type: 'instagram', url: 'https://instagram.com/@disneyplus', handle: '@disneyplus' },
      { type: 'linkedin', url: 'https://linkedin.com/@disneyplus', handle: '@disneyplus' },
      { type: 'facebook', url: 'https://facebook.com/DisneyPlusCH', handle: '@DisneyPlusCH' }
    ],
    mission: 'Deliver streaming entertainment that brings Disney, Pixar, Marvel, Star Wars, and National Geographic to audiences through Disney+ and bundle options that also include Hulu, HBO Max, and ESPN content.',
    valueProposition: 'Disney+ lets audiences stream Disney, Pixar, Marvel, Star Wars, and National Geographic titles alongside Hulu Originals and FX through a single subscription, with the option to bundle in live ESPN networks and ESPN+ inside the Disney+ app.',
    targetAudience: [
      { segment: 'Families and households', focus: 'They want an all-in-one streaming subscription for kids’ and family-friendly movies and series, plus downloads.' },
      { segment: 'Sports fans', focus: 'They need streaming access to ESPN networks and services, including ESPN+, ideally through a Disney+ bundle.' },
      { segment: 'Cord-cutters', focus: 'They want a bundled plan that combines Disney+ with Hulu and, where available, HBO Max, so they can watch a wide mix of genres.' }
    ],
    products: [
      { name: 'Disney+', type: 'Service', description: 'Subscription streaming service for movies, TV shows, documentaries, and originals.' },
      { name: 'Hulu', type: 'Service', description: 'Subscription streaming service featuring Hulu Originals plus select Hulu content.' },
      { name: 'Disney+ Hulu Bundle', type: 'Service', description: 'Bundled subscription offering Disney+ plus Hulu access.' }
    ],
    brandVoice: {
      attributes: ['inviting', 'straightforward', 'value-focused', 'factual', 'energetic'],
      avoid: 'Not available'
    },
    brandStyle: {
      attributes: ['cinematic', 'clean', 'hierarchical', 'bold', 'brand-cohesive'],
      description: 'The Disney+ bundle pages use a dark, cinematic backdrop with bright white typography for readability, and a distinctive teal accent color.'
    }
  },
  'netflix.com': {
    domain: 'netflix.com',
    name: 'Netflix',
    logoUrl: 'https://logo.clearbit.com/netflix.com',
    primaryColor: '#E50914',
    accentColor: '#221F1F',
    tagline: 'See What\'s Next.',
    description: 'Netflix is a streaming service that offers a wide variety of award-winning TV shows, movies, anime, documentaries, and more on thousands of internet-connected devices.',
    longDescription: 'Netflix is one of the world\'s leading entertainment services with over 230 million paid memberships in over 190 countries enjoying TV series, films and games across a wide variety of genres and languages.',
    qualityScore: 98,
    industry: 'Entertainment & Media',
    companySize: '5001-10000 employees',
    foundedYear: 1997,
    location: 'Los Gatos, California, USA',
    colors: [
      { hex: '#E50914', name: 'Netflix Red' },
      { hex: '#221F1F', name: 'Dark Charcoal' },
      { hex: '#F5F5F1', name: 'Off White' },
      { hex: '#000000', name: 'Pure Black' }
    ],
    socialLinks: [
      { type: 'youtube', url: 'https://youtube.com/netflix', handle: '@netflix' },
      { type: 'twitter', url: 'https://x.com/netflix', handle: '@netflix' },
      { type: 'instagram', url: 'https://instagram.com/netflix', handle: '@netflix' },
      { type: 'linkedin', url: 'https://linkedin.com/company/netflix', handle: 'netflix' }
    ],
    mission: 'To entertain the world. No matter your taste, and no matter where you live, we give you access to best-in-class TV shows, movies and games.',
    valueProposition: 'Unlimited streaming of award-winning original content, movies, and TV shows on any screen with personalized recommendations and zero ads on premium tiers.',
    targetAudience: [
      { segment: 'General Consumers', focus: 'People looking for varied movies, series, and local language content for general leisure.' },
      { segment: 'Binge-watchers', focus: 'Users who prefer to watch entire seasons at once without weekly release delays.' },
      { segment: 'Families', focus: 'Households seeking separate kids profiles and family-friendly controls.' }
    ],
    products: [
      { name: 'Standard Plan with Ads', type: 'Service', description: 'Great value streaming with full HD and supported ads.' },
      { name: 'Standard Plan', type: 'Service', description: 'Full HD streaming on 2 devices simultaneously, ad-free.' },
      { name: 'Premium Plan', type: 'Service', description: '4K Ultra HD streaming with spatial audio on 4 devices.' }
    ],
    brandVoice: {
      attributes: ['bold', 'casual', 'enthusiastic', 'witty', 'inclusive'],
      avoid: 'Formal or dry corporate jargon'
    },
    brandStyle: {
      attributes: ['cinematic', 'minimalist', 'high-contrast', 'immersive'],
      description: 'Iconic red-on-black interface prioritizing high-contrast key art, vertical posters, and autoplay preview clips.'
    }
  },
  'spotify.com': {
    domain: 'spotify.com',
    name: 'Spotify',
    logoUrl: 'https://logo.clearbit.com/spotify.com',
    primaryColor: '#1DB954',
    accentColor: '#191414',
    tagline: 'Listening is everything.',
    description: 'Spotify is a digital music, podcast, and video service that gives you access to millions of songs and other content from creators all over the world.',
    longDescription: 'Spotify transformed music listening forever when it launched in 2008. Discover, manage and share over 100 million tracks, including 5 million podcast titles and 350,000 audiobooks, for free, or upgrade to Spotify Premium to access exclusive features.',
    qualityScore: 97,
    industry: 'Music & Audio Streaming',
    companySize: '5001-10000 employees',
    foundedYear: 2006,
    location: 'Stockholm, Sweden',
    colors: [
      { hex: '#1DB954', name: 'Spotify Green' },
      { hex: '#191414', name: 'Spotify Black' },
      { hex: '#ffffff', name: 'White' }
    ],
    socialLinks: [
      { type: 'youtube', url: 'https://youtube.com/spotify', handle: '@spotify' },
      { type: 'twitter', url: 'https://x.com/spotify', handle: '@spotify' },
      { type: 'instagram', url: 'https://instagram.com/spotify', handle: '@spotify' }
    ],
    mission: 'To unlock the potential of human creativity—by giving a million creative artists the opportunity to live off their art and billions of fans the opportunity to enjoy and be inspired by it.',
    valueProposition: 'Instant access to any song, playlist, or podcast with personalized recommendations, discover weekly curation, and cross-device playback synchronization.',
    targetAudience: [
      { segment: 'Music Lovers', focus: 'Casual and hardcore listeners wanting playlists, albums, and song discovery.' },
      { segment: 'Podcast Listeners', focus: 'Users seeking talk shows, true crime, news, and exclusive audio content.' }
    ],
    products: [
      { name: 'Spotify Free', type: 'Service', description: 'Ad-supported streaming with shuffle-only play on mobile.' },
      { name: 'Spotify Premium Individual', type: 'Service', description: 'Ad-free music listening, offline playback, and play any track.' }
    ],
    brandVoice: {
      attributes: ['playful', 'creative', 'connected', 'approachable'],
      avoid: 'Technical or clinical audio terminology'
    },
    brandStyle: {
      attributes: ['vibrant', 'duotone', 'fluid', 'album-art-focused'],
      description: 'Distinctive duotone gradients, rounded corners, dark interface with vibrant green accents.'
    }
  },
  'openai.com': {
    domain: 'openai.com',
    name: 'ChatGPT Plus',
    logoUrl: 'https://logo.clearbit.com/openai.com',
    primaryColor: '#10A37F',
    accentColor: '#000000',
    tagline: 'Creating safe AGI that benefits all of humanity.',
    description: 'OpenAI is an AI research and deployment company. Our mission is to ensure that artificial general intelligence benefits all of humanity.',
    longDescription: 'OpenAI was founded in 2015 with the goal of developing artificial general intelligence in a safe and beneficial way. It is best known for creating ChatGPT, a state-of-the-art conversational language model.',
    qualityScore: 99,
    industry: 'Artificial Intelligence',
    companySize: '501-1000 employees',
    foundedYear: 2015,
    location: 'San Francisco, California, USA',
    colors: [
      { hex: '#10A37F', name: 'OpenAI Teal' },
      { hex: '#000000', name: 'Black' },
      { hex: '#ffffff', name: 'White' }
    ],
    socialLinks: [
      { type: 'twitter', url: 'https://x.com/openai', handle: '@openai' },
      { type: 'github', url: 'https://github.com/openai', handle: 'openai' },
      { type: 'linkedin', url: 'https://linkedin.com/company/openai', handle: 'openai' }
    ],
    mission: 'To ensure that artificial general intelligence (AGI)—by which we mean highly autonomous systems that outperform humans at most economically valuable work—benefits all of humanity.',
    valueProposition: 'State-of-the-art AI text generation, reasoning, and image editing models that drastically increase human productivity.',
    targetAudience: [
      { segment: 'Developers & Engineers', focus: 'Building apps, automating scripts, and calling APIs.' },
      { segment: 'Knowledge Workers', focus: 'Writing essays, analyzing data, researching complex topics.' }
    ],
    products: [
      { name: 'ChatGPT Free', type: 'Service', description: 'Conversational assistant powered by GPT-3.5 and GPT-4o-mini.' },
      { name: 'ChatGPT Plus', type: 'Service', description: 'Access to advanced GPT-4 models, custom GPTs, DALL-E, and faster response times.' }
    ],
    brandVoice: {
      attributes: ['intelligent', 'precise', 'visionary', 'measured', 'neutral'],
      avoid: 'Hype-driven marketing speak'
    },
    brandStyle: {
      attributes: ['minimalist', 'monochromatic', 'structured', 'technical'],
      description: 'Clean typographic layout with high-contrast text, simple geometric wireframes.'
    }
  }
}

/**
 * Obtiene el logo y color oficial de una marca basándose en su dominio o nombre.
 * Utiliza Brandfetch como API primaria y Clearbit como fallback automático.
 */
export async function getBrandMetadata(query: string): Promise<BrandMetadata | null> {
  // 1. Limpiar la query para asegurar que sea un dominio válido (ej: "Netflix" -> "netflix.com")
  let domain = query.trim().toLowerCase()
  if (!domain.includes('.')) {
    domain = `${domain}.com`
  }
  domain = domain.replace(/^(https?:\/\/)?(www\.)?/, '')

  const mockData = MOCK_BRAND_DATABASE[domain]
  const apiKey = process.env.BRANDFETCH_API_KEY

  // ── CASO A: SIN API KEY (FALLBACK AUTOMÁTICO EN DEV) ──────────────────────
  if (!apiKey) {
    if (mockData) {
      return {
        ...mockData,
        domain,
      } as BrandMetadata
    }

    return {
      domain,
      name: query.charAt(0).toUpperCase() + query.slice(1),
      logoUrl: `https://logo.clearbit.com/${domain}`,
      primaryColor: '#6B7280', // Color neutro para procesamiento
      colors: [{ hex: '#6B7280', name: 'default' }],
    }
  }

  // ── CASO B: CONSULTA A BRANDFETCH API ────────────────────────────────────
  try {
    const res = await fetch(`https://api.brandfetch.io/v2/brands/${domain}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      next: { revalidate: 86400 }, // Cachear por 24 horas en Next.js
    })

    if (!res.ok) {
      // Si Brandfetch no encuentra la marca (404), cae al fallback de mockData o Clearbit
      if (mockData) {
        return {
          ...mockData,
          domain,
        } as BrandMetadata
      }
      return {
        domain,
        name: query.charAt(0).toUpperCase() + query.slice(1),
        logoUrl: `https://logo.clearbit.com/${domain}`,
        primaryColor: '#6B7280',
        colors: [{ hex: '#6B7280', name: 'default' }],
      }
    }

    const data = await res.json()

    interface LogoFormat { src?: string }
    interface BrandLogo { type?: string; formats?: LogoFormat[] }
    interface BrandColorResponse { type?: string; hex?: string }

    // Extraer mejor opción de logo (preferentemente icono/símbolo transparente)
    const logos = data.logos as BrandLogo[] | undefined
    const logoUrl = logos?.find((l) => l.type === 'icon' || l.type === 'symbol')?.formats?.[0]?.src 
      || logos?.[0]?.formats?.[0]?.src 
      || `https://logo.clearbit.com/${domain}`

    // Extraer color primario
    const colors = data.colors as BrandColorResponse[] | undefined
    const primaryColor = colors?.find((c) => c.type === 'primary')?.hex 
      || colors?.[0]?.hex 
      || '#6B7280'

    // Extraer color de acento
    const accentColor = colors?.find((c) => c.type === 'accent')?.hex
      || colors?.find((c) => c.type !== 'primary')?.hex

    // Mapear paleta de colores completa
    const parsedColors: BrandColor[] = colors?.map((c) => ({
      hex: c.hex || '#6B7280',
      name: c.type || 'brand',
    })) || [{ hex: primaryColor, name: 'primary' }]

    // Extraer metadatos descriptivos
    const tagline = data.tagline || undefined
    const description = data.description || undefined
    const qualityScore = data.quality !== undefined ? Math.round(data.quality * 100) : undefined

    // Extraer categoría/industria de manera segura
    const industryObj = data.industries?.[0]
    const industry = typeof industryObj === 'object' ? industryObj?.name : (industryObj || undefined)

    // Extraer datos de compañía
    const company = data.company
    const companySize = company?.employees ? `${company.employees} employees` : undefined
    const foundedYear = company?.foundedYear || undefined
    const location = company?.location 
      ? [company.location.city, company.location.state, company.location.country].filter(Boolean).join(', ') 
      : undefined

    // Mapear links sociales
    const socialLinks = data.links?.map((l: any) => ({
      type: l.name || 'website',
      url: l.url || '',
      handle: l.url ? l.url.substring(l.url.lastIndexOf('/') + 1) : undefined
    })) || []

    const fetchedMetadata: BrandMetadata = {
      domain,
      name: data.name || query,
      logoUrl,
      primaryColor,
      accentColor,
      tagline,
      description,
      qualityScore,
      industry,
      longDescription: data.longDescription || data.description || undefined,
      companySize,
      foundedYear,
      location,
      colors: parsedColors,
      socialLinks,
      // Los campos de IA de Brandfetch context los buscamos bajo data.context, data.brandContext, etc.
      mission: data.mission || data.context?.mission || undefined,
      valueProposition: data.valueProposition || data.context?.valueProposition || undefined,
      targetAudience: data.targetAudience || data.context?.targetAudience || undefined,
      products: data.products || data.context?.products || undefined,
      brandVoice: data.brandVoice || data.context?.brandVoice || undefined,
      brandStyle: data.brandStyle || data.context?.brandStyle || undefined,
    }

    // Si tenemos mockData local para esta marca, rellenamos cualquier campo de contexto ausente
    if (mockData) {
      return {
        ...mockData,
        ...fetchedMetadata,
        colors: fetchedMetadata.colors && fetchedMetadata.colors.length > 1 ? fetchedMetadata.colors : (mockData.colors || fetchedMetadata.colors),
        socialLinks: fetchedMetadata.socialLinks && fetchedMetadata.socialLinks.length > 0 ? fetchedMetadata.socialLinks : (mockData.socialLinks || fetchedMetadata.socialLinks),
        mission: fetchedMetadata.mission || mockData.mission,
        valueProposition: fetchedMetadata.valueProposition || mockData.valueProposition,
        targetAudience: fetchedMetadata.targetAudience || mockData.targetAudience,
        products: fetchedMetadata.products || mockData.products,
        brandVoice: fetchedMetadata.brandVoice || mockData.brandVoice,
        brandStyle: fetchedMetadata.brandStyle || mockData.brandStyle,
      }
    }

    return fetchedMetadata
  } catch (error) {
    console.error(`Error fetching brand data for ${domain}:`, error)
    if (mockData) {
      return {
        ...mockData,
        domain,
      } as BrandMetadata
    }
    // Fallback de seguridad en caso de timeout o caída de red
    return {
      domain,
      name: query,
      logoUrl: `https://logo.clearbit.com/${domain}`,
      primaryColor: '#6B7280',
      colors: [{ hex: '#6B7280', name: 'default' }],
    }
  }
}
