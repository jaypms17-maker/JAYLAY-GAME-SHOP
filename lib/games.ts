export type GameKey = 'mlbb' | 'freefire' | 'pubgm'
export type PackageCategory = 'topup' | 'pass'

export type GameInfo = {
  key: GameKey
  name: string
  unit: string
  requiresServerId: boolean
  playerIdHint: string
}

export const GAMES: Record<GameKey, GameInfo> = {
  mlbb: {
    key: 'mlbb',
    name: 'Mobile Legends',
    unit: 'Diamonds',
    requiresServerId: true,
    playerIdHint: 'ເປີດໂປຣໄຟລ໌ໃນເກມ ເຊັ່ນ 123456789 (1234) → Player ID 123456789, Server ID 1234',
  },
  freefire: {
    key: 'freefire',
    name: 'Free Fire',
    unit: 'Diamonds',
    requiresServerId: false,
    playerIdHint: 'ເປີດໂປຣໄຟລ໌ໃນເກມ ແລ້ວສຳເນົາ ID ຕົວເລກ',
  },
  pubgm: {
    key: 'pubgm',
    name: 'PUBG Mobile',
    unit: 'UC',
    requiresServerId: false,
    playerIdHint: 'ເປີດໂປຣໄຟລ໌ໃນເກມ ແລ້ວສຳເນົາ Character ID',
  },
}

export function isGameKey(value: unknown): value is GameKey {
  return typeof value === 'string' && value in GAMES
}

export type Catalog = {
  slug: string
  title: string
  eyebrow: string
  description: string
  image: string
  imageAlt: string
  category: PackageCategory
  game: GameKey | null
}

export const CATALOGS: Catalog[] = [
  {
    slug: 'mlbb',
    title: 'Mobile Legends Diamonds',
    eyebrow: 'MLBB · DIAMONDS',
    description: 'ເຕີມ Diamonds ດ້ວຍ Player ID + Server ID',
    image: '/images/mobile-legends.jpg',
    imageAlt: 'Mobile Legends artwork',
    category: 'topup',
    game: 'mlbb',
  },
  {
    slug: 'freefire',
    title: 'Free Fire Diamonds',
    eyebrow: 'FREE FIRE · DIAMONDS',
    description: 'ເຕີມ Diamonds ດ້ວຍ Player ID',
    image: '/images/free-fire.webp',
    imageAlt: 'Free Fire artwork',
    category: 'topup',
    game: 'freefire',
  },
  {
    slug: 'pubgm',
    title: 'PUBG Mobile UC',
    eyebrow: 'PUBG MOBILE · UC',
    description: 'ເຕີມ UC ດ້ວຍ Character ID',
    image: '/images/pubg-mobile.png',
    imageAlt: 'PUBG Mobile style soldier on a battlefield',
    category: 'topup',
    game: 'pubgm',
  },
  {
    slug: 'pass',
    title: 'Game Pass & Membership',
    eyebrow: 'PASS · MEMBERSHIP',
    description: 'Weekly Pass, Membership ແລະ Royale Pass',
    image: '/images/game-pass.png',
    imageAlt: 'Glowing membership pass card',
    category: 'pass',
    game: null,
  },
]

export function getCatalog(slug: string) {
  return CATALOGS.find((catalog) => catalog.slug === slug) ?? null
}
