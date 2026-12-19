import {
  Activity, Archive, Backpack, BookOpen, CalendarDays, Compass, Cpu,
  FlaskConical, Gem, Ghost, Hammer, Heart, Home, Landmark, Leaf, Lightbulb,
  Mail, Map, PawPrint, Scroll, ScrollText, Settings, Shield, Ship,
  ShoppingBag, Sparkles, Sprout, Star, Sun, Sword, TentTree, TowerControl,
  Users, WandSparkles, Waves, Zap, BatteryCharging, CircleHelp, Droplets,
  Wind, Crown, UserRound, Gift, Flame, CircleDot,
} from 'lucide-react'

export const sprites = {
  aspects: {
    Verdant: Leaf,
    Tidal: Waves,
    Machine: Cpu,
    Hollow: Ghost,
    Radiant: Sun,
  },
  buildings: {
    'hero-hall': Users,
    'summoning-hall': Sparkles,
    harbour: Ship,
    lighthouse: TowerControl,
    forge: Hammer,
    'grand-archive': Archive,
    conservatory: Sprout,
    'spirit-sanctuary': PawPrint,
    'alchemical-laboratory': FlaskConical,
    shrine: Landmark,
    'quest-board': ScrollText,
  },
  resources: {
    aether: Gem,
    'experience-wisp': Sparkles,
    'experience-tome': BookOpen,
    'experience-codex': Scroll,
    'expedition-energy': BatteryCharging,
    'tempering-dust': Activity,
    'remembrance-sigil': Star,
    'hero-shard': Gem,
    'companion-feed': Heart,
    'summon-token': WandSparkles,
  },
  actions: {
    quests: ScrollText,
    inventory: Backpack,
    mailbox: Mail,
    events: CalendarDays,
    settings: Settings,
    campaign: Map,
    expeditions: Compass,
    descent: Shield,
    teams: Users,
    equipment: Shield,
    market: ShoppingBag,
    archive: BookOpen,
    alchemy: FlaskConical,
    help: CircleHelp,
    home: Home,
    rewards: Gift,
    star: Star,
    energy: Zap,
    water: Droplets,
    garden: TentTree,
    magic: WandSparkles,
    wind: Wind,
    ship: Ship,
    crown: Crown,
    user: UserRound,
    scroll: ScrollText,
    flame: Flame,
    gem: Gem,
    circle: CircleDot,
    sword: Sword,
    light: Lightbulb,
  },
}

export function Sprite({ name, ...props }) {
  const [group, key] = name.includes(':')
    ? name.split(':', 2)
    : ['actions', name]
  const Icon = sprites[group]?.[key]
  return Icon ? <Icon aria-hidden="true" {...props} /> : null
}
