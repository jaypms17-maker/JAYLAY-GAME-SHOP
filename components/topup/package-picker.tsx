import { GAMES, type GameKey } from '@/lib/games'
import type { GamePackage } from '@/lib/packages'
import { formatLak } from '@/lib/shop'

function groupPackages(packages: GamePackage[], groupByGame: boolean) {
  if (!groupByGame) return [{ game: null as GameKey | null, items: packages }]
  const groups = new Map<GameKey, GamePackage[]>()
  for (const pkg of packages) {
    groups.set(pkg.game, [...(groups.get(pkg.game) ?? []), pkg])
  }
  return [...groups.entries()].map(([game, items]) => ({ game: game as GameKey | null, items }))
}

export function PackagePicker({
  packages,
  groupByGame,
  selectedId,
  error,
  disabled,
  onSelect,
}: {
  packages: GamePackage[]
  groupByGame: boolean
  selectedId: string
  error?: string
  disabled?: boolean
  onSelect: (id: string) => void
}) {
  const groups = groupPackages(packages, groupByGame)

  return (
    <fieldset
      className="step"
      disabled={disabled}
      aria-describedby={error ? 'package-error' : undefined}
    >
      <legend className="step-title">
        <span className="step-num" aria-hidden="true">
          1
        </span>
        ເລືອກແພັກເກັດ
      </legend>
      {groups.map((group) => (
        <div key={group.game ?? 'all'} className="pkg-group">
          {group.game && <h3 className="pkg-group-title">{GAMES[group.game].name}</h3>}
          <div className="pkg-grid">
            {group.items.map((pkg, index) => {
              const unit = GAMES[pkg.game].unit
              const isFirst = group === groups[0] && index === 0
              return (
                <label key={pkg.id} className="pkg">
                  <input
                    type="radio"
                    name="packageId"
                    value={pkg.id}
                    id={isFirst ? 'package-picker' : undefined}
                    className="sr-only"
                    checked={selectedId === pkg.id}
                    onChange={() => onSelect(pkg.id)}
                  />
                  {pkg.badge && <span className="pkg-badge">{pkg.badge}</span>}
                  {pkg.amount ? (
                    <>
                      <span className="pkg-amount">
                        {pkg.amount.toLocaleString('en-US')} <small>{unit}</small>
                      </span>
                      {pkg.bonusAmount > 0 && (
                        <span className="pkg-bonus">+{pkg.bonusAmount.toLocaleString('en-US')} Bonus</span>
                      )}
                      <span className="pkg-name">{pkg.name}</span>
                    </>
                  ) : (
                    <span className="pkg-amount pkg-amount-text">{pkg.name}</span>
                  )}
                  <span className="pkg-price">{formatLak(pkg.priceLak)} LAK</span>
                </label>
              )
            })}
          </div>
        </div>
      ))}
      {error && (
        <p className="field-error" id="package-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
