import { NextResponse, type NextRequest } from 'next/server'
import { caseSlugs } from './lib/projects'
import { locales } from './lib/site'

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const lang = locales.find(l => pathname === `/${l}` || pathname.startsWith(`/${l}/`))
  if (lang) return notFoundCase(req, lang)

  // Paths without a language get one: the reader's last pick (cookie), else English.
  const saved = req.cookies.get('lang')?.value
  const fallback = saved && (locales as readonly string[]).includes(saved) ? saved : locales[0]
  req.nextUrl.pathname = `/${fallback}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(req.nextUrl)
}

// A case study page streams, so by the time it finds an unknown slug the status is already 200.
// Checking here first lets the 404 page go out with a real 404 (the catch-all route renders it).
function notFoundCase(req: NextRequest, lang: string) {
  const slug = req.nextUrl.pathname.match(/^\/\w+\/work\/([^/]+)\/?$/)?.[1]
  if (!slug || caseSlugs.has(slug)) return
  req.nextUrl.pathname = `/${lang}/not-found`
  return NextResponse.rewrite(req.nextUrl)
}

export const config = {
  // Skip Next internals and any file with an extension (images, favicon).
  matcher: ['/((?!_next|.*\\..*).*)']
}
