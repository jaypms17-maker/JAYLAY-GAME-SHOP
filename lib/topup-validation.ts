import { GAMES, type GameKey } from '@/lib/games'

export type TopupField = 'packageId' | 'playerId' | 'serverId' | 'contact'
export type TopupInput = Record<TopupField, string>
export type FieldErrors = Partial<Record<TopupField, string>>

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const PLAYER_ID_PATTERN = /^\d{5,12}$/
export const SERVER_ID_PATTERN = /^\d{3,6}$/
export const CONTACT_PATTERN = /^\+?\d{8,15}$/

function asString(value: unknown) {
  return typeof value === 'string' ? value : ''
}

export function normalizeTopupInput(raw: Record<string, unknown>): TopupInput {
  return {
    packageId: asString(raw.packageId).trim(),
    playerId: asString(raw.playerId).replace(/\s+/g, ''),
    serverId: asString(raw.serverId).replace(/[\s()]/g, ''),
    contact: asString(raw.contact).replace(/[\s-]/g, ''),
  }
}

export function validateTopupInput(input: TopupInput, game: GameKey | null): FieldErrors {
  const errors: FieldErrors = {}

  if (!UUID_PATTERN.test(input.packageId)) {
    errors.packageId = 'ກະລຸນາເລືອກແພັກເກັດ'
  }

  if (!input.playerId) {
    errors.playerId = 'ກະລຸນາປ້ອນ Player ID'
  } else if (!PLAYER_ID_PATTERN.test(input.playerId)) {
    errors.playerId = 'Player ID ຕ້ອງເປັນຕົວເລກ 5–12 ໂຕ'
  }

  if (game && GAMES[game].requiresServerId) {
    if (!input.serverId) {
      errors.serverId = 'ກະລຸນາປ້ອນ Server ID'
    } else if (!SERVER_ID_PATTERN.test(input.serverId)) {
      errors.serverId = 'Server ID ຕ້ອງເປັນຕົວເລກ 3–6 ໂຕ'
    }
  }

  if (!input.contact) {
    errors.contact = 'ກະລຸນາປ້ອນເບີ WhatsApp'
  } else if (!CONTACT_PATTERN.test(input.contact)) {
    errors.contact = 'ເບີໂທບໍ່ຖືກຕ້ອງ (ຕົວເລກ 8–15 ໂຕ ເຊັ່ນ 2055551234)'
  }

  return errors
}

export function hasErrors(errors: FieldErrors) {
  return Object.values(errors).some(Boolean)
}
