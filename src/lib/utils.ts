import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Returns a copy of the object containing only the keys that have a defined value. */
export function omitUndefined<T extends object>(value: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(value ?? {}).filter(([, entry]) => entry !== undefined)
  ) as Partial<T>
}

export function dicebearUrl(seed: string): string {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`
}

export function getInitials(name?: string): string {
  if (!name) return "?"
  const parts = name.trim().split(/\s+/)
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("")
  return initials || "?"
}

const AVATAR_PALETTE = [
  { bg: "bg-vivid-blue/15", text: "text-vivid-blue" },
  { bg: "bg-vivid-green/15", text: "text-vivid-green" },
  { bg: "bg-vivid-yellow/15", text: "text-vivid-yellow" },
  { bg: "bg-vivid-red/15", text: "text-vivid-red" },
]

export function getAvatarPalette(seed?: string) {
  const key = seed || "?"
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}

export function formatRelativeTime(input: unknown, locale: string): string {
  if (!input) return ""
  const date = new Date(input as string | number | Date)
  if (Number.isNaN(date.getTime())) return ""

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSec < 60) return formatter.format(0, "second")

  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return formatter.format(-diffMin, "minute")

  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return formatter.format(-diffHour, "hour")

  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return formatter.format(-diffDay, "day")

  const diffWeek = Math.floor(diffDay / 7)
  if (diffDay < 30) return formatter.format(-diffWeek, "week")

  const diffMonth = Math.floor(diffDay / 30)
  if (diffMonth < 12) return formatter.format(-diffMonth, "month")

  return formatter.format(-Math.floor(diffDay / 365), "year")
}

export interface FormatCountOptions {
  /** Caps the rendered value: anything above `max` renders as "<max>+". */
  max?: number
}

function toCountNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[\s,_]/g, ""))
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

/**
 * Formats a count compactly using locale-aware notation:
 * 1234 -> "1.2K", 1500000 -> "1.5M", 999 -> "999".
 */
export function formatCount(
  value: unknown,
  options: FormatCountOptions | undefined,
  locale: string
): string {
  const count = toCountNumber(value)
  if (count === null) return new Intl.NumberFormat(locale).format(0)

  const { max } = options ?? {}
  if (max !== undefined && count > max) {
    return `${new Intl.NumberFormat(locale).format(max)}+`
  }

  return new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count)
}
