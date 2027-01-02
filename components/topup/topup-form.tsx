'use client'

import { startTransition, useActionState, useState, type FormEvent } from 'react'
import { createTopupOrder, type TopupState } from '@/app/topup/actions'
import { GAMES, type Catalog, type GameKey } from '@/lib/games'
import type { GamePackage } from '@/lib/packages'
import { formatLak } from '@/lib/shop'
import {
  hasErrors,
  normalizeTopupInput,
  validateTopupInput,
  type FieldErrors,
  type TopupField,
} from '@/lib/topup-validation'
import { PackagePicker } from '@/components/topup/package-picker'
import { OrderSuccess } from '@/components/topup/order-success'

const FIELD_ORDER: TopupField[] = ['packageId', 'playerId', 'serverId', 'contact']
const FIELD_DOM_ID: Record<TopupField, string> = {
  packageId: 'package-picker',
  playerId: 'player-id',
  serverId: 'server-id',
  contact: 'contact',
}

const initialState: TopupState = { status: 'idle' }

export function TopupForm({
  catalog,
  packages,
  onNewOrder,
}: {
  catalog: Catalog
  packages: GamePackage[]
  onNewOrder: () => void
}) {
  const [state, formAction, isPending] = useActionState(createTopupOrder, initialState)
  const [selectedId, setSelectedId] = useState('')
  const [values, setValues] = useState({ playerId: '', serverId: '', contact: '' })
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})

  const selected = packages.find((p) => p.id === selectedId) ?? null
  const game: GameKey | null = selected?.game ?? catalog.game
  const requiresServerId = game ? GAMES[game].requiresServerId : false

  if (state.status === 'success') {
    return <OrderSuccess order={state.order} onNewOrder={onNewOrder} />
  }

  const serverErrors = state.status === 'error' ? state.fieldErrors : {}
  const errors: FieldErrors = { ...serverErrors, ...clientErrors }
  const formError = state.status === 'error' && !hasErrors(clientErrors) ? state.message : ''

  function clearError(field: TopupField) {
    setClientErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function updateValue(field: 'playerId' | 'serverId' | 'contact', value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    clearError(field)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    const input = normalizeTopupInput({ packageId: selectedId, ...values })
    const result = validateTopupInput(input, game)
    setClientErrors({
      packageId: result.packageId,
      playerId: result.playerId,
      serverId: result.serverId,
      contact: result.contact,
    })

    if (hasErrors(result)) {
      const firstInvalid = FIELD_ORDER.find((field) => result[field])
      if (firstInvalid) document.getElementById(FIELD_DOM_ID[firstInvalid])?.focus()
      return
    }

    const formData = new FormData()
    formData.set('packageId', input.packageId)
    formData.set('playerId', input.playerId)
    formData.set('serverId', requiresServerId ? input.serverId : '')
    formData.set('contact', input.contact)
    startTransition(() => formAction(formData))
  }

  return (
    <form className="topup-form" onSubmit={handleSubmit} noValidate aria-busy={isPending}>
      <PackagePicker
        packages={packages}
        groupByGame={catalog.game === null}
        selectedId={selectedId}
        error={errors.packageId}
        disabled={isPending}
        onSelect={(id) => {
          setSelectedId(id)
          clearError('packageId')
        }}
      />

      <fieldset className="step" disabled={isPending}>
        <legend className="step-title">
          <span className="step-num" aria-hidden="true">
            2
          </span>
          ຂໍ້ມູນບັນຊີເກມ
        </legend>
        {game && <p className="note">{GAMES[game].playerIdHint}</p>}
        <div className={requiresServerId ? 'field-row' : undefined}>
          <TextField
            id="player-id"
            name="playerId"
            label="Player ID"
            placeholder="ເຊັ່ນ 123456789"
            inputMode="numeric"
            maxLength={14}
            value={values.playerId}
            error={errors.playerId}
            onChange={(v) => updateValue('playerId', v)}
          />
          {requiresServerId && (
            <TextField
              id="server-id"
              name="serverId"
              label="Server ID"
              placeholder="ເຊັ່ນ 1234"
              inputMode="numeric"
              maxLength={8}
              value={values.serverId}
              error={errors.serverId}
              onChange={(v) => updateValue('serverId', v)}
            />
          )}
        </div>
        {!game && <p className="note">ເລືອກແພັກເກັດກ່ອນ ເພື່ອເບິ່ງວ່າຕ້ອງໃຊ້ Server ID ຫຼືບໍ່.</p>}
      </fieldset>

      <fieldset className="step" disabled={isPending}>
        <legend className="step-title">
          <span className="step-num" aria-hidden="true">
            3
          </span>
          ຂໍ້ມູນຕິດຕໍ່
        </legend>
        <TextField
          id="contact"
          name="contact"
          label="ເບີ WhatsApp"
          placeholder="ເຊັ່ນ 2055551234"
          inputMode="tel"
          type="tel"
          autoComplete="tel"
          maxLength={20}
          value={values.contact}
          error={errors.contact}
          onChange={(v) => updateValue('contact', v)}
        />
      </fieldset>

      <div className="summary">
        <div>
          <div className="muted">ຍອດຊຳລະ</div>
          <div className="summary-total">{selected ? `${formatLak(selected.priceLak)} LAK` : '—'}</div>
          {selected && <div className="muted">{selected.name}</div>}
        </div>
        <button type="submit" className="btn summary-btn" disabled={isPending}>
          {isPending ? 'ກຳລັງສ້າງອໍເດີ…' : 'ສ້າງອໍເດີ & ຊຳລະເງິນ'}
        </button>
      </div>

      {formError && (
        <p className="alert alert-error" role="alert">
          {formError}
        </p>
      )}
    </form>
  )
}

function TextField({
  id,
  name,
  label,
  value,
  error,
  onChange,
  ...inputProps
}: {
  id: string
  name: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
} & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  'placeholder' | 'inputMode' | 'type' | 'autoComplete' | 'maxLength'
>) {
  const errorId = `${id}-error`
  return (
    <div className="form-field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        name={name}
        className="field"
        autoComplete={inputProps.autoComplete ?? 'off'}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
