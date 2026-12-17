// Plain constants shared by the app, proxy.ts and next.config.ts (which can't load the content JSON).
export const locales = ['en', 'es'] as const
export type Locale = (typeof locales)[number]

// Compilation pages: each old project's card was folded into one page, where it lives as a section.
export const compilations = { beginnings: ['pippo', 'kft', 'dumau', 'kinema'] }
