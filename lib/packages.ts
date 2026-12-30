import { createPublicClient } from '@/lib/supabase/server'
import { isGameKey, type Catalog, type GameKey, type PackageCategory } from '@/lib/games'

export type GamePackage = {
  id: string
  game: GameKey
  category: PackageCategory
  name: string
  amount: number | null
  bonusAmount: number
  priceLak: number
  badge: string | null
}

type PackageRow = {
  id: string
  game: string
  category: PackageCategory
  name: string
  amount: number | null
  bonus_amount: number | null
  price_lak: number | string
  badge: string | null
}

export type PackagesResult = { ok: true; packages: GamePackage[] } | { ok: false; message: string }

const LOAD_ERROR = 'ໂຫຼດລາຍການແພັກເກັດບໍ່ສຳເລັດ ກະລຸນາລອງໃໝ່ອີກຄັ້ງ'

export async function getActivePackages(catalog: Catalog): Promise<PackagesResult> {
  try {
    const supabase = createPublicClient()
    let query = supabase
      .from('game_packages')
      .select('id, game, category, name, amount, bonus_amount, price_lak, badge')
      .eq('is_active', true)
      .eq('category', catalog.category)

    if (catalog.game) query = query.eq('game', catalog.game)

    const { data, error } = await query
      .order('sort_order', { ascending: true })
      .order('price_lak', { ascending: true })

    if (error) {
      console.error('[topup] failed to load game_packages:', error.code, error.message)
      return { ok: false, message: LOAD_ERROR }
    }

    const packages = (data as PackageRow[]).flatMap((row): GamePackage[] => {
      const priceLak = Number(row.price_lak)
      if (!isGameKey(row.game) || !Number.isFinite(priceLak) || priceLak <= 0) return []
      return [
        {
          id: row.id,
          game: row.game,
          category: row.category,
          name: row.name,
          amount: row.amount,
          bonusAmount: row.bonus_amount ?? 0,
          priceLak,
          badge: row.badge,
        },
      ]
    })

    return { ok: true, packages }
  } catch (error) {
    console.error('[topup] unexpected error loading packages:', error)
    return { ok: false, message: LOAD_ERROR }
  }
}
