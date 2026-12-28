import { summonProgress, advanceSummonPity, summonBatchLimit, summonPity } from '../data/summoning.js'
import { advanceIntroductions } from '../data/buildingIntroductions.js'
import { advanceTutorial, ensureTutorialExperience } from '../data/tutorial.js'
import { purchaseShopOffer } from '../data/townShop.js'
import { unlockedFormationSlots, restrictFormation } from '../data/formationUnlocks.js'
import { reduceGarden, accrueGarden, gardenSpeed } from '../data/conservatory.js'
import { reduceSelectable, settleSelectable } from '../data/selectableProduction.js'
import { expeditionDefinition, expeditionPackage, grantExpeditionPackage, grantExpeditionGear, normalizeExpeditionPackage } from '../data/expeditionRewards.js'
import { expeditionOfferCount, normalizeExpeditionOffers, rerollExpeditionOffers } from '../data/expeditionOffers.js'
import { actionFeatureAllowed, featureAccess } from '../data/featureUnlocks.js'
import { regenerateEnergy, settleEnergyRateChange } from '../data/expeditionEnergy.js'
import { collectPassive, settlePassiveChanges } from '../data/passiveProduction.js'
import {claimQuest,recordQuestProgress} from '../data/quests.js'
import {grantBossVictory} from '../data/bossChallenges.js'
import {buildingAccess, buildingUnlockRules} from '../data/buildingWorkspaces.js'
import {buildingUpgradeRequirements} from '../data/prototypeEconomy.js'
import { accruedForgeDust,collectForgeDust,forgeDustRate } from '../data/forgeProduction.js'
import { reduceEquipment, grantEquipmentRewards, craftingCost, craftingLevel } from '../data/equipment.js'
import { promotionCosts, economy, heroUpgradeRequirements, heroBreakthroughRequirements, campaignBaseReward, grantAccountXp, rewardBonus, aspectMaterialId, passiveHeroXpPerMinute } from '../data/prototypeEconomy.js'
function spendRequirements(balances, requirements) {
  if(!requirements)return null
  const next={...balances}
  for(const {id,amount} of requirements){
    const key=resources.find(item=>item.id===id)?.resourceKey
    if(!key || (next[key]??0)<amount)return null
    next[key]-=amount
  }
  return next
}
function grantHeroXp(state,ids,amount) {
  const levels={...state.heroes.levels}, experience={...state.heroes.experience}
  for(const id of new Set(ids.filter(id=>state.heroes.ownedHeroIds.includes(id)))){
    const result=applyExperience(levels[id]??1,experience[id]??0,amount,state.heroes.upgradePreviews?.[id]?.breakthroughs??0)
    levels[id]=result.level;experience[id]=result.experience
  }
  return {...state.heroes,levels,experience}
}
import { equipmentRoster } from '../data/equipmentRoster.js'
import { enemyRoster } from '../data/enemyRoster.js'
import { applyExperience, progression, upgradeLevels } from '../data/progression.js'
import { campaignChapters, chapterClears, chapterAvailable, chapterStageLimit } from '../../playground/data/demoHarbourActivities.js'
import { demoHeroes } from '../../playground/data/demoHeroes.js'
import { resources } from '../../data/resources.js'
import { playgroundReducer, createPlaygroundScenario } from './playgroundTools.js'
import { getTimestamp } from '../../utility/time.js'

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function reduceGameState(state, action, simulationPolicy) {
  if (!actionFeatureAllowed(state,action)) return state
  if (action.type?.startsWith('equipment/') || action.type==='playground/grant-equipment') return reduceEquipment(state,action)
  if (typeof action.type === 'string' && action.type.startsWith('playground/')) return playgroundReducer(state, action)
  switch (action.type) {
    case 'shop/purchase': return purchaseShopOffer(state,action.payload,getTimestamp(state.playground.clockOffsetMs))
    case 'sanctuary/visit-building': {
      const id=action.payload
      if(!buildingAccess(state,id).unlocked||!state.sanctuary.newBuildingIds?.includes(id))return state
      return {...state,sanctuary:{...state.sanctuary,newBuildingIds:state.sanctuary.newBuildingIds.filter(value=>value!==id)}}
    }
    case 'sanctuary/unlock-building': {
      const id=action.payload
      if(!buildingAccess(state,id).eligible)return state
      return {...state,sanctuary:{...state.sanctuary,unlockedBuildingIds:[...new Set([...(state.sanctuary.unlockedBuildingIds??[]),id])]}}
    }
    case 'boss/clear': return grantBossVictory(state,{...action.payload,now:getTimestamp(state.playground.clockOffsetMs)})
    case 'sanctuary/upgrade-building':
    case 'sanctuary/upgrade-forge': {
      const id=action.type==='sanctuary/upgrade-forge'?'forge':action.payload
      const building=state.sanctuary.buildings.find(b=>b.buildingId===id),cost=buildingUpgradeRequirements(building?.level)
      if(!cost||!buildingAccess(state,id).unlocked||state.account.level<cost.accountLevel||state.resources.aether<cost.aether||(state.resources.buildingSupplies??0)<cost.buildingSupplies)return state
      const level=building.level+1, workspaces=Array.from({length:economy.workforceLevels.filter(n=>n<=level).length},(_,i)=>building.workspaces[i]??{id:id+'-workspace-'+(i+1),assignedHeroId:null})
      return {...state,resources:{...state.resources,aether:state.resources.aether-cost.aether,buildingSupplies:state.resources.buildingSupplies-cost.buildingSupplies},account:grantAccountXp(state.account,economy.accountBuildingXp),sanctuary:{...state.sanctuary,buildings:state.sanctuary.buildings.map(b=>b===building?{...b,level,workspaces}:b)}}
    }
    case 'production/selectable': return reduceSelectable(state,action.payload?.id,getTimestamp(state.playground.clockOffsetMs),action.payload?.selection,action.payload?.collect)
    case 'production/collect-passive': return collectPassive(state,action.payload,getTimestamp(state.playground.clockOffsetMs))
    case 'production/collect-forge': return collectForgeDust(state,getTimestamp(state.playground.clockOffsetMs))
    case 'game/replace':
      return action.payload

    case 'game/reset':
      return createPlaygroundScenario('fresh')

    case 'profile/update': {
      if (!action.payload || typeof action.payload !== 'object' || Array.isArray(action.payload)) return state
      return {
        ...state,
        profile: { ...state.profile, ...action.payload },
      }
    }

    case 'profile/set-avatar-border': {
      const border = action.payload
      if (border !== null && !['verdant','tidal','machine','hollow','radiant'].includes(border)) return state
      if (state.profile.avatarBorder === border) return state
      return { ...state, profile: { ...state.profile, avatarBorder: border } }
    }

    case 'account/update-stats': {
      const stats = action.payload
      if (!stats || typeof stats !== 'object' || Array.isArray(stats)) return state
      const nextStats = { ...state.account.stats }
      if (Number.isFinite(stats.totalPower) && stats.totalPower >= 0) nextStats.totalPower = Math.floor(stats.totalPower)
      if (Number.isInteger(stats.sanctuaryDays) && stats.sanctuaryDays >= 1) nextStats.sanctuaryDays = stats.sanctuaryDays
      if (nextStats.totalPower === state.account.stats.totalPower && nextStats.sanctuaryDays === state.account.stats.sanctuaryDays) return state
      return { ...state, account: { ...state.account, stats: nextStats } }
    }

    case 'resource/add': {
      const { resource, amount } = action.payload ?? {}
      if (!Object.hasOwn(state.resources, resource) || !Number.isFinite(amount) || amount <= 0) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] + amount },
      }
    }

    case 'resource/consume': {
      const { resource, amount } = action.payload ?? {}
      if (!Object.hasOwn(state.resources, resource) || !Number.isFinite(amount) || amount <= 0) return state
      if (state.resources[resource] < amount) return state
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] - amount },
      }
    }

    case 'hero/unlock': {
      const heroId = action.payload
      if (!isNonEmptyString(heroId) || state.heroes.ownedHeroIds.includes(heroId)) return state
      return {
        ...state,
        heroes: {
          ...state.heroes,
          ownedHeroIds: [...state.heroes.ownedHeroIds, heroId],
          levels: { ...state.heroes.levels, [heroId]: state.heroes.levels[heroId] ?? 1 },
        },
      }
    }

    case 'hero/use-experience': {
      const { heroId, resource } = action.payload ?? {}
      const item = resources.find(entry => entry.resourceKey === resource && entry.xp > 0)
      if (!item || !state.heroes.ownedHeroIds.includes(heroId) || (state.resources[resource]??0) < 1 || state.heroes.levels[heroId] >= progression.levelCap) return state
      const level = state.heroes.levels[heroId] ?? 1
      const breakthroughs = state.heroes.upgradePreviews?.[heroId]?.breakthroughs ?? 0
      if (level >= Math.min(progression.levelCap,(breakthroughs+1)*10)) return state
      const result = applyExperience(level,state.heroes.experience?.[heroId] ?? 0,item.xp,breakthroughs)
      return {
        ...state,
        resources: { ...state.resources, [resource]: state.resources[resource] - 1 },
        heroes: { ...state.heroes, levels: { ...state.heroes.levels, [heroId]: result.level }, experience: { ...state.heroes.experience, [heroId]: result.experience } },
      }
    }

    case 'hero/promote': {
      const heroId=action.payload
      const hero=demoHeroes.find(h=>h.id===heroId)
      if(!hero||!state.heroes.ownedHeroIds.includes(heroId))return state
      const rank=state.heroes.ranks?.[heroId]??hero.rank
      const cost=promotionCosts[rank]
      const held=state.heroes.fragments?.[heroId]??0
      if(!cost||held<cost.fragments)return state
      const balances=spendRequirements(state.resources,[{id:'aether',amount:cost.aether},{id:aspectMaterialId(hero.aspect,['C','B','A'].indexOf(rank)+1),amount:cost.materials}])
      if(!balances)return state
      return {...state,resources:balances,heroes:{...state.heroes,ranks:{...state.heroes.ranks,[heroId]:cost.rank},fragments:{...state.heroes.fragments,[heroId]:held-cost.fragments}}}
    }
    case 'hero/purchase-upgrade':
    case 'hero/preview-upgrade': {
      const { heroId, track, index } = action.payload ?? {}
      const allowed = ['enhancements','basicSkillUpgrades','ultimateSkillUpgrades']
      if (!state.heroes.ownedHeroIds.includes(heroId) || !allowed.includes(track) || !Number.isInteger(index) || index < 0 || index >= 8) return state
      const previous = state.heroes.upgradePreviews?.[heroId] ?? {}
      const nodes = previous[track] ?? []
      if (nodes.length !== index || state.heroes.levels[heroId] < upgradeLevels[index]) return state
      const balances=action.type==='hero/purchase-upgrade'?spendRequirements(state.resources,heroUpgradeRequirements(demoHeroes.find(h=>h.id===heroId),track,index)):state.resources
      if(!balances)return state
      return { ...state, resources:balances, heroes: { ...state.heroes, upgradePreviews: { ...state.heroes.upgradePreviews, [heroId]: { ...previous, [track]: [...nodes,index] } } } }
    }

    case 'hero/purchase-breakthrough':
    case 'hero/preview-breakthrough': {
      const heroId = action.payload
      const level = state.heroes.levels[heroId]
      if (!state.heroes.ownedHeroIds.includes(heroId) || !level || level % 10 !== 0) return state
      const previous = state.heroes.upgradePreviews?.[heroId] ?? {}
      const count = previous.breakthroughs ?? 0
      if (count >= level / 10) return state
      const balances=action.type==='hero/purchase-breakthrough'?spendRequirements(state.resources,heroBreakthroughRequirements(demoHeroes.find(h=>h.id===heroId),(count+1)*10)):state.resources
      if(!balances)return state
      return { ...state, resources:balances, heroes: { ...state.heroes, upgradePreviews: { ...state.heroes.upgradePreviews, [heroId]: { ...previous, breakthroughs: count+1 } } } }
    }

    case 'hero/set-level': {
      const { heroId, level } = action.payload ?? {}
      if (!state.heroes.ownedHeroIds.includes(heroId) || !Number.isInteger(level)) return state
      return {
        ...state,
        heroes: { ...state.heroes, levels: { ...state.heroes.levels, [heroId]: Math.max(1, Math.min(progression.levelCap, level)) } },
      }
    }

    case 'team/set-active-preset': {
      const presetId = action.payload
      if (!Object.hasOwn(state.teams.presets, presetId) || state.teams.activePresetId === presetId) return state
      return { ...state, teams: { ...state.teams, activePresetId: presetId } }
    }

    case 'team/set-slot': {
      const { presetId, slotIndex, heroId } = action.payload ?? {}
      const current = state.teams.presets[presetId]
      if (!Array.isArray(current) || !Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= 5) return state
      if (heroId !== null && (slotIndex >= unlockedFormationSlots(state) || !isNonEmptyString(heroId) || !state.heroes.ownedHeroIds.includes(heroId))) return state

      const next = restrictFormation(state, current)
      const existingIndex = heroId === null ? -1 : next.indexOf(heroId)
      if (existingIndex >= 0 && existingIndex !== slotIndex) next[existingIndex] = next[slotIndex] ?? null
      next[slotIndex] = heroId
      return {
        ...state,
        teams: {
          ...state.teams,
          presets: { ...state.teams.presets, [presetId]: next },
        },
      }
    }

    case 'sanctuary/assign-hero': {
      const { buildingId, workspaceId, heroId } = action.payload ?? {}
      if (!isNonEmptyString(buildingId) || !isNonEmptyString(workspaceId)) return state
      if (heroId !== null && (!isNonEmptyString(heroId) || !state.heroes.ownedHeroIds.includes(heroId))) return state
      if (!state.sanctuary || !Array.isArray(state.sanctuary.buildings)) return state

      const targetBuilding = state.sanctuary.buildings.find(building => building.buildingId === buildingId)
      const targetWorkspace = targetBuilding?.workspaces?.find(workspace => workspace.id === workspaceId)
      if (!buildingAccess(state,buildingId).unlocked || (heroId && state.expeditions?.some(e=>e.heroIds.includes(heroId))) || !targetWorkspace || targetWorkspace.assignedHeroId === heroId) return state

      const buildings = state.sanctuary.buildings.map(building => ({
        ...building,
        workspaces: building.workspaces.map(workspace => {
          if (building.buildingId === buildingId && workspace.id === workspaceId) {
            return { ...workspace, assignedHeroId: heroId }
          }
          if (heroId && workspace.assignedHeroId === heroId) {
            return { ...workspace, assignedHeroId: null }
          }
          return workspace
        }),
      }))

      return { ...state, sanctuary: { ...state.sanctuary, buildings } }
    }

    case 'gacha/record-pulls': {
      const { count, introAPlusObtained, introSObtained, pulls } = action.payload ?? {}
      if (!Number.isInteger(count) || count < 1 || count > summonBatchLimit(state.gacha)) return state
      if ((state.resources.summonToken ?? 0) < count) return state
      if (state.playground.scenario === 'fresh' && state.gacha.totalSummons === 1 && !state.campaign.clearedStages.includes(1)) return state
      let pity = state.gacha
      if (typeof introAPlusObtained !== 'boolean' || typeof introSObtained !== 'boolean') return state

      if (!Array.isArray(pulls) || pulls.length !== count) return state

      const validBanners = ['Introduction Banner', 'Permanent Banner']
      const validRanks = ['C', 'B', 'A', 'S']
      const validAspects = ['Verdant', 'Tidal', 'Machine', 'Hollow', 'Radiant']
      const nextOwned = new Set(state.heroes.ownedHeroIds)
      const nextDuplicates = { ...state.gacha.duplicateCounts }
      const fragments={...state.heroes.fragments}

      for (let index = 0; index < pulls.length; index += 1) {
        const pull = pulls[index]
        const pullNumber = state.gacha.totalSummons + index + 1
        const isValid = pull
          && typeof pull === 'object'
          && !Array.isArray(pull)
          && typeof pull.id === 'string'
          && pull.id.length > 0
          && pull.pullNumber === pullNumber
          && validBanners.includes(pull.banner)
          && pull.banner === (pullNumber <= summonPity.introduction ? 'Introduction Banner' : 'Permanent Banner')
          && typeof pull.heroId === 'string'
          && pull.heroId.length > 0
          && typeof pull.name === 'string'
          && typeof pull.title === 'string'
          && validRanks.includes(pull.rank)
          && validAspects.includes(pull.aspect)
          && typeof pull.isNew === 'boolean'
        if (!isValid || pull.isNew !== !nextOwned.has(pull.heroId)) return state
        const canonical = demoHeroes.find(hero => hero.id === pull.heroId)
        if (!canonical || canonical.rank !== pull.rank || canonical.aspect !== pull.aspect) return state
        const guaranteedRank = summonProgress(pity).guaranteedRank
        if (guaranteedRank && pull.rank !== guaranteedRank) return state
        pity = advanceSummonPity(pity, pull.rank)

        if (pull.isNew) {
          nextOwned.add(pull.heroId)
        } else {
          nextDuplicates[pull.heroId] = (nextDuplicates[pull.heroId] ?? 0) + 1
          fragments[pull.heroId]=(fragments[pull.heroId]??0)+economy.duplicateFragments[canonical.rank]
        }
      }

      if (introAPlusObtained !== pity.introAPlusObtained || introSObtained !== pity.introSObtained) return state
      const ownedHeroIds = [...nextOwned]
      const levels = {
        ...state.heroes.levels,
        ...Object.fromEntries(ownedHeroIds.map(heroId => [heroId, state.heroes.levels[heroId] ?? 1])),
      }
      const history = [...state.gacha.history, ...pulls]
        .sort((left, right) => left.pullNumber - right.pullNumber)
        .slice(-50)

      return {
        ...state,
        resources: { ...state.resources, summonToken: state.resources.summonToken - count },
        teams: state.playground.scenario === 'fresh' && state.gacha.totalSummons < 2 ? { ...state.teams, activePresetId: 'Campaign', presets: { ...state.teams.presets, Campaign: restrictFormation(state, ownedHeroIds) } } : state.teams,
        heroes: { ...state.heroes, ownedHeroIds, levels, fragments },
        gacha: {
          ...pity,
          duplicateCounts: nextDuplicates,
          history,
        },
      }
    }

    case 'shrine/exchange':
    case 'shrine/purchase': {
      const {heroId,quantity}=action.payload??{}
      if(!demoHeroes.some(h=>h.id===heroId)||!Number.isSafeInteger(quantity)||quantity<=0)return state
      const fragments={...state.heroes.fragments}
      const held=fragments[heroId]??0
      const sigils=state.resources.remembranceSigil??0
      const exchange=action.type==='shrine/exchange'
      if(exchange?held<quantity:sigils<quantity*economy.shrinePurchase)return state
      fragments[heroId]=held+(exchange?-quantity:quantity)
      return {...state,heroes:{...state.heroes,fragments},resources:{...state.resources,remembranceSigil:sigils+(exchange?quantity*economy.shrineExchange:-quantity*economy.shrinePurchase)}}
    }
    case 'quest/claim': return claimQuest(state,action.payload,getTimestamp(state.playground.clockOffsetMs))

    case 'mailbox/mark-all-read': {
      const messageIds = Array.isArray(action.payload) ? action.payload.filter(isNonEmptyString) : []
      if (!messageIds.length) return state
      return {
        ...state,
        mailbox: {
          ...state.mailbox,
          readMessageIds: [...new Set([...state.mailbox.readMessageIds, ...messageIds])],
        },
      }
    }

    case 'mailbox/claim': {
      const { messageId } = action.payload ?? {}
      if (!isNonEmptyString(messageId) || state.mailbox.claimedMessageIds.includes(messageId)) return state
      if(messageId!=='keepers-gift'||(state.playground.scenario==='fresh'&&!state.campaign.clearedStages.includes(2)))return state
      const resources={...state.resources,aether:state.resources.aether+500,summonToken:state.resources.summonToken+3}
      return {
        ...state,
        resources,
        mailbox: {
          ...state.mailbox,
          claimedMessageIds: [...state.mailbox.claimedMessageIds, messageId],
          readMessageIds: [...new Set([...state.mailbox.readMessageIds, messageId])],
        },
      }
    }

    case 'expedition/reroll': return rerollExpeditionOffers(state,simulationPolicy?.rng)

    case 'expedition/dispatch': {
      if(state.resources.expeditionEnergy<1)return state
      const { expeditionId, offerIndex, heroIds, now } = action.payload ?? {}
      const definition = expeditionDefinition(expeditionId)
      const active = state.expeditions ?? []
      const offers = state.expeditionOffers ?? []
      const index = offerIndex ?? offers.indexOf(expeditionId)
      if (!Number.isInteger(index) || index<0 || offers[index]!==expeditionId || active.length>=expeditionOfferCount(state)) return state
      if (!definition || !Number.isSafeInteger(now) || now < 0 || !Array.isArray(heroIds) || heroIds.length < definition.minHeroes || heroIds.length > definition.maxHeroes || new Set(heroIds).size !== heroIds.length) return state
      const busy = new Set([...active.flatMap(item=>item.heroIds), ...state.sanctuary.buildings.flatMap(b=>b.workspaces.map(w=>w.assignedHeroId))])
      if (heroIds.some(id=>!state.heroes.ownedHeroIds.includes(id) || busy.has(id))) return state
      const id = expeditionId+':'+now+':'+heroIds.join(',')
      if (active.some(item=>item.id===id)) return state
      return { ...state, resources:{...state.resources,expeditionEnergy:state.resources.expeditionEnergy-1}, expeditionOffers:offers.filter((_,i)=>i!==index), expeditions: [...active,{id,expeditionId,heroIds:[...heroIds],rewardPackage:expeditionPackage(state,definition,heroIds.length,simulationPolicy?.rng),readyAt:now+definition.durationSeconds*1000}] }
    }

    case 'expedition/claim-preview': {
      const { id, now } = action.payload ?? {}
      if (!Number.isSafeInteger(now) || !(state.expeditions ?? []).some(item=>item.id===id && now>=item.readyAt)) return state
      const entry=state.expeditions.find(item=>item.id===id)
      const definition=expeditionDefinition(entry.expeditionId)
      if(!definition)return state
      const pkg=normalizeExpeditionPackage(definition,entry.rewardPackage)
      const multiplier=simulationPolicy?.expeditionMultiplier??1
      const scale=rows=>rows.map(r=>({...r,quantity:Math.floor(r.quantity*multiplier)}))
      const paid=grantExpeditionPackage(state,{...pkg,guaranteed:scale(pkg.guaranteed),bonus:scale(pkg.bonus)})
      if(paid===state)return state
      const next={...grantExpeditionGear(paid,definition,id),expeditions:state.expeditions.filter(item=>item.id!==id)}
      return {...next,expeditionOffers:normalizeExpeditionOffers(next,simulationPolicy?.rng)}
    }

    case 'campaign/collect-idle': {
      const idle = state.campaign.idle
      const now = Number.isFinite(action.payload?.now) ? action.payload.now : getTimestamp(state.playground.clockOffsetMs)
      if (!idle || !Number.isFinite(idle.lastCollectedAt) || !Number.isInteger(idle.aetherPerMinute) || idle.aetherPerMinute <= 0) return state

      const elapsedMinutes = Math.floor((now - idle.lastCollectedAt) / 60000)
      if (elapsedMinutes < 15) return state

      const minutes=Math.min(720,elapsedMinutes)
      const reward = Math.round(minutes * economy.idleAetherPerMinute * (simulationPolicy?.idleAetherMultiplier??1) * 1.25**(idle.chapter-1) * rewardBonus(state.account.level))
      if (!Number.isSafeInteger(reward) || reward <= 0) return state

      return {
        ...state,
        resources: { ...state.resources, aether: state.resources.aether + reward },
        account:grantAccountXp(state.account,Math.floor((minutes+(idle.accountXpRemainderMinutes??0))/12)),
        heroes:grantHeroXp(state,state.teams.presets.Campaign??[],Math.round(minutes*passiveHeroXpPerMinute(idle.chapter)*(simulationPolicy?.idleHeroXpMultiplier??1)*rewardBonus(state.account.level))),
        campaign: {
          ...state.campaign,
          idle: { ...idle, accountXpRemainderMinutes:(minutes+(idle.accountXpRemainderMinutes??0))%12, lastCollectedAt: idle.lastCollectedAt + elapsedMinutes * 60000 },
        },
      }
    }


    case 'bestiary/discover': {
      if (!Array.isArray(action.payload)) return state
      const valid = new Set(enemyRoster.map(enemy => enemy.id))
      const previous = state.campaign.discoveredEnemyIds ?? []
      const discoveredEnemyIds = [...new Set([...previous, ...action.payload.filter(id => valid.has(id))])]
      if (discoveredEnemyIds.length === previous.length) return state
      return { ...state, campaign: { ...state.campaign, discoveredEnemyIds } }
    }

    case 'campaign/clear-stage': {
      const stage = typeof action.payload === "object" ? action.payload?.stage : action.payload
      const chapter=action.payload?.chapter??1
      if (!Number.isInteger(chapter)||!chapterAvailable(state.campaign,chapter)||!Number.isInteger(stage)||stage<1||stage>chapterStageLimit(state.campaign,chapter))return state
      const previous=chapterClears(state.campaign,chapter),first=!previous.includes(stage)
      if(!first)return state
      const clearedStages=[...previous,stage]
      const usage = { ...state.campaign.heroUsage }
      const team = Array.isArray(action.payload?.teamIds) ? action.payload.teamIds : []
      if(first) for (const id of new Set(team.filter(id => state.heroes.ownedHeroIds.includes(id)))) usage[id] = (usage[id] ?? 0) + 1
      const reward=campaignBaseReward(chapter,stage), multiplier=first?1:(simulationPolicy?.repeatRewardMultiplier??0.25), bonus=rewardBonus(state.account.level)
      const materialKey=resources.find(item=>item.id===aspectMaterialId(campaignChapters[chapter-1].aspect,1)).resourceKey
      const result = grantEquipmentRewards({
        ...state,
        account:grantAccountXp(state.account,first?economy.accountStageXp:Math.max(1,Math.floor(economy.accountStageXp*0.25))),
        heroes:grantHeroXp(state,team,Math.round(reward.heroXp*multiplier*bonus)),
        resources: { ...state.resources, aether:state.resources.aether+Math.round(reward.aether*multiplier*bonus), buildingSupplies:(state.resources.buildingSupplies??0)+(first?5:0), [materialKey]:(state.resources[materialKey]??0)+Math.floor(reward.aspectMaterials*multiplier), experienceWisp:state.resources.experienceWisp+Math.floor(reward.wisps*multiplier), summonToken: (state.resources.summonToken ?? 0) + Number(first) },
        campaign: {
          ...state.campaign,
          clearedStages:chapter===1?clearedStages:state.campaign.clearedStages,
          clearedByChapter:{...state.campaign.clearedByChapter,[chapter]:clearedStages},
          heroUsage: usage,
          maxUnlockedStage: chapter===1?Math.max(state.campaign.maxUnlockedStage, Math.min(10, stage + 1)):state.campaign.maxUnlockedStage,
        },
      },stage,action.payload?.seed ?? stage+(state.equipment?.nextId??1)*31,'campaign',stage,chapter, {...(simulationPolicy?{chance:first?simulationPolicy.firstDropChance:simulationPolicy.repeatDropChance,namedChance:simulationPolicy.namedChance}:{})})
      if(!first||chapter!==1||stage!==3||state.playground.scenario!=='fresh')return result
      const balances={...result.resources}
      for(const recipe of equipmentRoster.filter(d=>d.slot==='Weapon'&&demoHeroes.some(h=>result.heroes.ownedHeroIds.includes(h.id)&&h.primary===d.primary)&&d.family==='starter')){
        for(const [key,amount] of Object.entries(craftingCost(recipe,craftingLevel(result),'exact')))balances[key]=Math.max(balances[key]??0,amount)
      }
      return {...result,resources:balances}
    }

    default:
      return state
  }
}

function gameReducer(state, action, simulationPolicy) {
 const now=getTimestamp(state.playground.clockOffsetMs)
 const replacing=['game/replace','game/reset','playground/load-scenario'].includes(action.type)
 if(action.type==='energy/tick')return state.resources.expeditionEnergy>=state.resources.expeditionEnergyCap?state:regenerateEnergy(state,now)
 const original=state
 if(action.type==='expedition/dispatch')state=regenerateEnergy(state,now)
 let next=action.type.startsWith('garden/')?reduceGarden(state,action,now):reduceGameState(state,action,simulationPolicy)
 const newlyEligible=Object.keys(buildingUnlockRules).filter(id=>buildingAccess(next,id).eligible)
 if(newlyEligible.length)next={...next,sanctuary:{...next.sanctuary,unlockedBuildingIds:[...new Set([...(next.sanctuary.unlockedBuildingIds??[]),...newlyEligible])],newBuildingIds:[...new Set([...(next.sanctuary.newBuildingIds??[]),...newlyEligible])]}}
 if(action.type==='introduction/dismiss')return advanceIntroductions(state,state,action)
 if(['tutorial/team-intro','tutorial/combat-intro'].includes(action.type))return advanceTutorial(state,state,action)
 if(next===state)return original
 if(featureAccess(next,'harbour','Expeditions').unlocked && (next.expeditionOffers?.length??0)!==Math.max(0,expeditionOfferCount(next)-(next.expeditions?.length??0)))next={...next,expeditionOffers:normalizeExpeditionOffers(next,simulationPolicy?.rng)}
 if(action.type==='playground/advance-time')next=regenerateEnergy(next,getTimestamp(next.playground.clockOffsetMs))
 if(!replacing&&state.resources.expeditionEnergy>=state.resources.expeditionEnergyCap&&next.resources.expeditionEnergy<next.resources.expeditionEnergyCap)next={...next,energyUpdatedAt:now}
 next=recordQuestProgress(state,next,action,getTimestamp(state.playground.clockOffsetMs))
 if(!['game/replace','game/reset','playground/load-scenario'].includes(action.type)&&next.forgeProduction===state.forgeProduction&&forgeDustRate(next)!==forgeDustRate(state))next={...next,forgeProduction:accruedForgeDust(state,getTimestamp(state.playground.clockOffsetMs))}
 if(!['game/replace','game/reset','playground/load-scenario'].includes(action.type))next=settleSelectable(state,settlePassiveChanges(state,next,getTimestamp(state.playground.clockOffsetMs)),getTimestamp(state.playground.clockOffsetMs))
 if(!replacing&&gardenSpeed(state)!==gardenSpeed(next))next={...next,garden:accrueGarden(state,now)}
 if(!replacing)next=advanceTutorial(state,next,action)
 if(!replacing)next=ensureTutorialExperience(next)
 if(!replacing)next=advanceIntroductions(state,next,action)
 if(!replacing&&action.type!=='playground/advance-time')next=settleEnergyRateChange(state,next,now)
 const prior=['game/reset','game/replace','playground/load-scenario'].includes(action.type)?[]:[...(state.acquiredResources??[]),...resources.map(item=>item.resourceKey).filter(key=>state.resources[key]>0)]
 return {...next,acquiredResources:[...new Set([...prior,...(next.acquiredResources??[]),...resources.map(item=>item.resourceKey).filter(key=>next.resources[key]>0)])]}
}
export default gameReducer

