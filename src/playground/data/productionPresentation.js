import { passiveOutputs, passiveRate, accruedPassive, workforceMultiplier } from '../../game/data/passiveProduction.js'
import { accruedForgeDust, forgeDustRate } from '../../game/data/forgeProduction.js'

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

// A building may have more than one output. Keep rate and collection presentation
// together so Forge, Workspaces and upgrade previews cannot omit an output.
export function buildingProductionRates(state, buildingId) {
  const ids = buildingId === 'forge' ? ['forge', 'forge-fibre'] : [buildingId]
  const entries = ids.filter(id => Object.hasOwn(passiveOutputs, id)).map(id => ({
    id, resourceId: passiveOutputs[id].resource, rate: passiveRate(state, id),
  }))
  return buildingId === 'forge' ? [{ id: 'forge-dust', resourceId: 'temperingDust', rate: forgeDustRate(state) * 60 }, ...entries] : entries
}

export function buildingProductionGroups(state, buildingId, now) {
  const rows = buildingProductionRates(state, buildingId).map(entry => {
    const dust = entry.id === 'forge-dust'
    const accrued = dust ? accruedForgeDust(state, now) : accruedPassive(state, entry.id, now)
    const collection = dust ? { whole: Math.floor(accrued.pending), fractional: false, canCollect: accrued.pending >= 1, label: 'Collect' } : passiveCollectionPresentation(accrued, state.passiveProduction?.[entry.id], entry.rate)
    const forgeMaterial = buildingId === 'forge' && !dust
    const canBankMaterial = forgeMaterial && accrued.pending > (state.passiveProduction?.[entry.id]?.remainder ?? 0)
    return { ...entry, ...collection, canCollect: collection.canCollect || canBankMaterial, stored: collection.fractional || forgeMaterial ? accrued.pending : collection.whole, output: entry.rate * 12,
      action: dust ? { type: 'production/collect-forge' } : { type: 'production/collect-passive', payload: entry.id } }
  })
  if (!rows.length) return []
  const group = (id, entries, label) => ({ id, entries, label, canCollect: entries.some(row => row.canCollect), actions: entries.map(row => row.action) })
  return buildingId === 'forge' ? [group('dust', rows.slice(0, 1), 'Collect Dust'), group('materials', rows.slice(1), rows.slice(1).some(row=>row.whole>0) ? 'Collect materials' : 'Bank materials')] : [group(buildingId, rows, rows[0].label)]
}

export function selectableProductionRate(state, buildingId, option) {
  const names = { shrine: 'Shrine', 'grand-archive': 'Grand Archive', 'alchemical-laboratory': 'Alchemical Laboratory' }
  return option ? option.rate * workforceMultiplier(state, buildingId, names[buildingId]) : 0
}
