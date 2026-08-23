import { describe, it, expect, vi, beforeAll } from 'vitest'
import fs from 'fs'
import path from 'path'

// Manually load .env.local for integration testing in Vitest (since Next.js ignores .env.local in test mode)
try {
  const envLocalPath = path.resolve(process.cwd(), '.env.local')
  if (fs.existsSync(envLocalPath)) {
    const envContent = fs.readFileSync(envLocalPath, 'utf8')
    envContent.split('\n').forEach(line => {
      const parts = line.split('=')
      if (parts.length >= 2) {
        const key = parts[0].trim()
        const value = parts.slice(1).join('=').trim().replace(/^["']|["']$/g, '')
        if (key) {
          process.env[key] = value
        }
      }
    })
  }
} catch (e) {
  console.error("Failed to manually load env:", e)
}

import { generateCandidateDomains, searchBrands, getBrandMetadata, cleanDomain } from './brand.service'

// Mock next/headers to simulate user browsing from Argentina (es-AR)
vi.mock('next/headers', () => ({
  headers: async () => ({
    get: (key: string) => {
      if (key === 'accept-language') return 'es-AR,es;q=0.9'
      return null
    }
  })
}))

describe('brand.service tests', () => {
  describe('generateCandidateDomains', () => {
    it('generates correct candidate domains for "banco nacion" in Argentina', async () => {
      const countryInfo = { suffix: '.com.ar', name: 'argentina' }
      const candidates = await generateCandidateDomains('banco nacion', countryInfo)

      // Expected acronym and joined domain variations
      expect(candidates).toContain('bna.com.ar')
      expect(candidates).toContain('bna.com')
      expect(candidates).toContain('banco-nacion.com.ar')
      expect(candidates).toContain('banconacion.com.ar')
      expect(candidates).toContain('banco-nacion.com')
    })

    it('generates correct candidate domains for "banco galicia" in Argentina', async () => {
      const countryInfo = { suffix: '.com.ar', name: 'argentina' }
      const candidates = await generateCandidateDomains('banco galicia', countryInfo)

      expect(candidates).toContain('bga.com.ar')
      expect(candidates).toContain('bancogalicia.com.ar')
      expect(candidates).toContain('banco-galicia.com.ar')
      expect(candidates).toContain('bancogalicia.com')
    })
  })

  describe('cleanDomain', () => {
    it('successfully extracts root domain from complex URLs and subdomains', async () => {
      expect(await cleanDomain('https://online.bbva.com.ar/fnetcore/login/index.html')).toBe('bbva.com.ar')
      expect(await cleanDomain('https://github.com/wavetermdev/waveterm')).toBe('github.com')
      expect(await cleanDomain('www.google.com')).toBe('google.com')
      expect(await cleanDomain('app.slack.com/client/T123/C123')).toBe('slack.com')
    })
  })


})


