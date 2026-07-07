import { NextRequest, NextResponse } from 'next/server'
import { getBrandMetadata } from '@/shared/services/brand.service'
import { auth } from '@/auth'

/**
 * GET /api/brand?domain=netflix.com
 * Returns brand name, logo URL, and primary brand color.
 */
export async function GET(request: NextRequest) {
  // 1. Verify authentication (compliance with vercel-react-best-practices / security rules)
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Parse query parameters
  const { searchParams } = new URL(request.url)
  const domain = searchParams.get('domain') || searchParams.get('q')

  if (!domain) {
    return NextResponse.json({ error: 'Missing domain or q query parameter' }, { status: 400 })
  }

  try {
    const metadata = await getBrandMetadata(domain)
    if (!metadata) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 })
    }
    return NextResponse.json(metadata)
  } catch (error) {
    console.error('API Error in /api/brand:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
