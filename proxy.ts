import { NextResponse, type NextRequest } from 'next/server'

const locales = ['en', 'es']

// Paths without a language get one: the reader's last pick (cookie), else the browser's preference.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (locales.some(l => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return

  const saved = req.cookies.get('lang')?.value
  const browser = req.headers.get('accept-language')?.trim().toLowerCase().startsWith('es') ? 'es' : 'en'
  const lang = saved && locales.includes(saved) ? saved : browser

  req.nextUrl.pathname = `/${lang}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(req.nextUrl)
}

export const config = {
  // Skip Next internals and any file with an extension (images, favicon).
  matcher: ['/((?!_next|.*\\..*).*)']
}
