export function formatProductionAmount(value) {
  return value.toLocaleString(undefined, { maximumFractionDigits: value > 0 && value < 1 ? 4 : 2 })
}
// Partial slow-resource production can be banked without creating inventory units.
export function passiveCollectionPresentation(accrued, prior, rate) {
  const whole = Math.floor(accrued.pending)
  const fractional = rate > 0 && rate * 12 < 1
  const canBank = fractional && accrued.pending > (prior?.remainder ?? 0)
  return { whole, fractional, canCollect: whole > 0 || canBank, label: whole > 0 ? 'Collect' : fractional ? 'Bank progress' : 'Collect' }
}
