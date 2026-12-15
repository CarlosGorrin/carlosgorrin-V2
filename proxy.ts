import { NextResponse, type NextRequest } from 'next/server'

const locales = ['en', 'es']

// Paths without a language get one: the reader's last pick (cookie), else English.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (locales.some(l => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return

  const saved = req.cookies.get('lang')?.value
  const lang = saved && locales.includes(saved) ? saved : 'en'

  req.nextUrl.pathname = `/${lang}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(req.nextUrl)
}

export const config = {
  // Skip Next internals and any file with an extension (images, favicon).
  matcher: ['/((?!_next|.*\\..*).*)']
}
