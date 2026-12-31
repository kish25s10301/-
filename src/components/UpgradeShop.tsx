import {
  calcPendingStarCores,
  formatNumber,
  getMaxAffordable,
  getPrestigeMultiplier,
  getUpgradeCost,
  PRESTIGE_THRESHOLD,
  STUDIO_IMAGES,
  UPGRADES,
  type BuyAmount,
  type GameState,
  type ShopTab,
} from '../game/data';
import { ArrowUpRight, RefreshCw } from 'lucide-react';

interface UpgradeShopProps {
  state: GameState;
  activeTab: ShopTab;
  buyAmount: BuyAmount;
  onChangeTab: (tab: ShopTab) => void;
  onChangeBuyAmount: (amount: BuyAmount) => void;
  onBuyUpgrade: (upgradeId: string, quantity: number) => void;
  onPrestige: () => void;
}

export function UpgradeShop({
  state,
  activeTab,
  buyAmount,
  onChangeTab,
  onChangeBuyAmount,
  onBuyUpgrade,
  onPrestige,
}: UpgradeShopProps) {
  const filteredUpgrades = UPGRADES.filter((u) => u.category === activeTab);
  const pendingCores = calcPendingStarCores(state.runClicks);
  const currentMult = getPrestigeMultiplier(state.starCores);
  const nextMult = getPrestigeMultiplier(state.starCores + pendingCores);
  const prestigeProgress = Math.min(100, (state.runClicks / PRESTIGE_THRESHOLD) * 100);

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#E4E2DA] bg-white p-5">
      {/* Top segmented control */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex flex-1 items-center gap-1 rounded-lg bg-[#F4F3EF] p-1"
          role="tablist"
          aria-label="상점 카테고리"
        >
          {(
            [
              { id: 'click', label: '클릭 강화' },
              { id: 'auto', label: '자동화' },
              { id: 'prestige', label: '환생' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-[#1A1A1E] shadow-xs'
                    : 'text-[#64635E] hover:text-[#1A1A1E]'
                }`}
              >
                {tab.label}
                {tab.id === 'prestige' && pendingCores > 0 && (
                  <span className="ml-1 font-mono text-[#EA580C]">+{pendingCores}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Buy quantity selector for upgrades */}
      {activeTab !== 'prestige' && (
        <div className="mt-4 flex items-center justify-between border-b border-[#E4E2DA] pb-3">
          <span className="text-xs font-medium text-[#64635E]">구매 수량</span>
          <div className="flex items-center gap-1">
            {([1, 10, 'MAX'] as const).map((amt) => {
              const selected = buyAmount === amt;
              return (
                <button
                  key={String(amt)}
                  type="button"
                  onClick={() => onChangeBuyAmount(amt)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[#1A1A1E] text-white'
                      : 'text-[#64635E] hover:bg-[#F4F3EF] hover:text-[#1A1A1E]'
                  }`}
                >
                  {amt === 'MAX' ? '최대' : `×${amt}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab !== 'prestige' ? (
        <div className="mt-3 flex flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
          {filteredUpgrades.map((u) => {
            const level = state.upgrades[u.id] || 0;
            const maxBuy = getMaxAffordable(u, level, state.clicks);
            const qty = buyAmount === 'MAX' ? Math.max(1, maxBuy) : buyAmount;
            const cost = getUpgradeCost(u, level, qty);
            const affordable = state.clicks >= cost && qty > 0;

            return (
              <div
                key={u.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  affordable
                    ? 'border-[#E4E2DA] bg-white hover:border-[#EA580C]/50'
                    : 'border-[#ECEAE3] bg-[#FAF9F6]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#1A1A1E]">{u.name}</h3>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[#64635E]">
                      Lv.{level}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64635E]">{u.description}</p>
                </div>

                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => onBuyUpgrade(u.id, qty)}
                  className={`flex shrink-0 flex-col items-end rounded-lg px-3.5 py-2 text-right transition-colors ${
                    affordable
                      ? 'bg-[#EA580C] text-white hover:bg-[#C2410C] active:scale-[0.98]'
                      : 'cursor-not-allowed bg-[#ECEAE2] text-[#8E8C85]'
                  }`}
                >
                  <span className="whitespace-nowrap font-mono text-xs font-semibold tabular-nums">
                    {formatNumber(cost)}
                  </span>
                  <span className="text-[11px] opacity-85">
                    {buyAmount === 'MAX' && maxBuy > 0 ? `+${maxBuy}개 구매` : `+${qty}개`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col gap-4">
          <div className="relative overflow-hidden rounded-xl border border-[#E4E2DA] bg-[#FAF9F6]">
            <div className="aspect-[4/3] max-h-44 w-full overflow-hidden bg-[#EAE7DF]">
              <img
                src={STUDIO_IMAGES.prestigeCore}
                alt="스타 코어 프리즘 오브젝트"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="text-base font-semibold text-[#1A1A1E]">스타 코어 환생</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#64635E]">
                현재 보유한 클릭과 업그레이드를 초기화하는 대신, 영구적으로 모든 수익을 증폭시키는
                스타 코어를 획득합니다. 코어 1개당 +50% 배수가 누적됩니다.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E4E2DA] bg-[#FAF9F6] p-4">
            <div>
              <div className="text-xs text-[#64635E]">현재 보유 코어</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1A1A1E]">
                {state.starCores}개
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#64635E]">
                현재 ×{currentMult.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#64635E]">환생 시 획득</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#EA580C]">
                +{pendingCores}개
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#64635E]">
                변경 ×{nextMult.toFixed(1)}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[#64635E]">이번 회차 누적 클릭</span>
              <span className="font-mono tabular-nums text-[#1A1A1E]">
                {formatNumber(state.runClicks)} / {formatNumber(PRESTIGE_THRESHOLD)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E2DA]">
              <div
                className="h-full rounded-full bg-[#EA580C] transition-transform duration-200"
                style={{ width: `${prestigeProgress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={pendingCores <= 0}
            onClick={onPrestige}
            className={`mt-auto flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              pendingCores > 0
                ? 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
                : 'cursor-not-allowed bg-[#ECEAE2] text-[#8E8C85]'
            }`}
          >
            <RefreshCw className="h-4 w-4" />
            <span>
              {pendingCores > 0 ? `환생하고 코어 +${pendingCores}개 받기` : '5,000 클릭 달성 시 가능'}
            </span>
            {pendingCores > 0 && <ArrowUpRight className="h-4 w-4" />}
          </button>
        </div>
      )}
    </aside>
  );
}
