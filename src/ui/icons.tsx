// Inline line-art, so the app needs nothing from the network.
import type { SVGProps } from 'react'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
type I = SVGProps<SVGSVGElement>

export const IconToday = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
)
export const IconBook = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5zM4 20.5A1.5 1.5 0 0 0 5.5 22H20M8 7h8M8 11h8M8 15h5" /></svg>
)
export const IconReports = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
)
export const IconSeal = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M12 3l2.4 1.8 3-.1.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.1L12 21l-2.4-1.8-3 .1-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .1z" /><path d="M8.5 12l2.4 2.4 4.6-4.8" /></svg>
)
export const IconPlus = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} strokeWidth={2.2} aria-hidden="true" {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const IconX = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
)
export const IconWarn = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M12 3l10 18H2zM12 10v5M12 18v.5" /></svg>
)
export const IconCheck = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} strokeWidth={2.4} aria-hidden="true" {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
export const IconLock = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" /></svg>
)
export const IconGear = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
)
export const IconChevron = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M6 9l6 6 6-6" /></svg>
)
export const IconBack = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M14 7l-5 5 5 5M20 12H9" /></svg>
)
export const IconBolt = (p: I) => (
  <svg viewBox="0 0 24 24" {...P} aria-hidden="true" {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>
)
