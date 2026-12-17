// Fills {name} placeholders in a copy string. Kept apart from i18n.ts so client code doesn't pull in the JSON.
export const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]))
