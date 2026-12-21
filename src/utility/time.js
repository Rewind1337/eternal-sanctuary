// The Playground clock advances game timers, not real-world timestamps.
export const MAX_CLOCK_OFFSET_MS = 365 * 24 * 60 * 60 * 1000

export function getTimestamp(clockOffsetMs = 0, realNow = Date.now()) {
  return realNow + clockOffsetMs
}
