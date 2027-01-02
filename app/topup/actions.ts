'use server'

import { createClient, createPublicClient } from '@/lib/supabase/server'
import { GAMES, isGameKey, type GameKey } from '@/lib/games'
import {
  hasErrors,
  normalizeTopupInput,
  validateTopupInput,
  type FieldErrors,
} from '@/lib/topup-validation'

export type TopupOrder = {
  orderCode: string
  packageName: string
  game: GameKey
  priceLak: number
  playerId: string
  serverId: string | null
  contact: string
}

export type TopupState =
  | { status: 'idle' }
  | { status: 'error'; message: string; fieldErrors: FieldErrors }
  | { status: 'success'; order: TopupOrder }

type RpcRow = { order_code: string; package_name: string; game: string; price_lak: number | string }

const GENERIC_ERROR = 'ລະບົບຂັດຂ້ອງຊົ່ວຄາວ ກະລຸນາລອງໃໝ່ ຫຼືຕິດຕໍ່ຮ້ານຜ່ານ WhatsApp'
const PACKAGE_UNAVAILABLE = 'ແພັກເກັດນີ້ບໍ່ພ້ອມໃຫ້ບໍລິການແລ້ວ ກະລຸນາເລືອກແພັກເກັດອື່ນ'

const RPC_ERRORS: Record<string, { message: string; fieldErrors: FieldErrors }> = {
  PACKAGE_NOT_AVAILABLE: { message: PACKAGE_UNAVAILABLE, fieldErrors: { packageId: PACKAGE_UNAVAILABLE } },
  INVALID_PLAYER_ID: { message: 'ກະລຸນາກວດສອບ Player ID', fieldErrors: { playerId: 'Player ID ບໍ່ຖືກຕ້ອງ' } },
  INVALID_SERVER_ID: { message: 'ກະລຸນາກວດສອບ Server ID', fieldErrors: { serverId: 'Server ID ບໍ່ຖືກຕ້ອງ' } },
  INVALID_CONTACT: { message: 'ກະລຸນາກວດສອບເບີ WhatsApp', fieldErrors: { contact: 'ເບີໂທບໍ່ຖືກຕ້ອງ' } },
}

export async function createTopupOrder(_prev: TopupState, formData: FormData): Promise<TopupState> {
  const input = normalizeTopupInput(Object.fromEntries(formData))

  const baseErrors = validateTopupInput(input, null)
  if (hasErrors(baseErrors)) {
    return { status: 'error', message: 'ກະລຸນາກວດສອບຂໍ້ມູນທີ່ປ້ອນ', fieldErrors: baseErrors }
  }

  try {
    const supabase = createPublicClient()

    const { data: pkg, error: pkgError } = await supabase
      .from('game_packages')
      .select('game')
      .eq('id', input.packageId)
      .eq('is_active', true)
      .maybeSingle<{ game: string }>()

    if (pkgError) {
      console.error('[topup] package lookup failed:', pkgError.code, pkgError.message)
      return { status: 'error', message: GENERIC_ERROR, fieldErrors: {} }
    }
    if (!pkg || !isGameKey(pkg.game)) {
      return { status: 'error', ...RPC_ERRORS.PACKAGE_NOT_AVAILABLE }
    }

    const fieldErrors = validateTopupInput(input, pkg.game)
    if (hasErrors(fieldErrors)) {
      return { status: 'error', message: 'ກະລຸນາກວດສອບຂໍ້ມູນທີ່ປ້ອນ', fieldErrors }
    }

    const serverId = GAMES[pkg.game].requiresServerId ? input.serverId : null

    // Session-bound client so the RPC can record auth.uid() for signed-in customers.
    const sessionClient = await createClient()
    const { data, error } = await sessionClient
      .rpc('create_topup_order', {
        p_package_id: input.packageId,
        p_player_id: input.playerId,
        p_server_id: serverId,
        p_contact: input.contact,
      })
      .single<RpcRow>()

    if (error || !data) {
      const known = error && Object.keys(RPC_ERRORS).find((code) => error.message.includes(code))
      if (known) return { status: 'error', ...RPC_ERRORS[known] }
      console.error('[topup] create_topup_order failed:', error?.code, error?.message)
      return { status: 'error', message: GENERIC_ERROR, fieldErrors: {} }
    }

    return {
      status: 'success',
      order: {
        orderCode: data.order_code,
        packageName: data.package_name,
        game: pkg.game,
        priceLak: Number(data.price_lak),
        playerId: input.playerId,
        serverId,
        contact: input.contact,
      },
    }
  } catch (error) {
    console.error('[topup] unexpected error creating order:', error)
    return { status: 'error', message: GENERIC_ERROR, fieldErrors: {} }
  }
}
