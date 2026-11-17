import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string | null | undefined): string {
  return (name ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Fixed prefix for standardized ILKKM matric numbers. */
export const MATRIC_PREFIX = "DPNS 2/2026(11)-";

/** Regex matching the 4-digit trainee body number. */
export const MATRIC_BODY_PATTERN = /^\d{4}$/;

/**
 * Extract the 4-digit body number from a stored matric number, stripping any
 * leading `DPNS 2/2026(11)-` prefix (case-insensitive). Returns "" when there
 * is nothing to prefill.
 */
export function extractMatricBody(value: string | null | undefined): string {
  if (!value) return "";
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  const idx = lower.indexOf("dpns 2/2026(11)-");
  if (idx === 0) {
    return trimmed.slice("DPNS 2/2026(11)-".length).trim();
  }
  return trimmed;
}

/**
 * Format a 4-digit body number into the full matric string. Returns null when
 * the body is empty (optional on registration).
 */
export function formatMatric(body: string | null | undefined): string | null {
  const digits = (body ?? "").trim();
  if (!digits) return null;
  return `${MATRIC_PREFIX}${digits}`;
}
