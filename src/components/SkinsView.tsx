import { Check, Lock } from 'lucide-react';
import { formatNumber, SKINS } from '../game/data';

interface SkinsViewProps {
  lifetimeClicks: number;
  equippedSkin: string;
  onEquipSkin: (skinId: string) => void;
}

export function SkinsView({
  lifetimeClicks,
  equippedSkin,
  onEquipSkin,
}: SkinsViewProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
      <div className="border-b border-[#E4E2DA] pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1E] sm:text-3xl">
          키캡 스킨 컬렉션
        </h1>
        <p className="mt-1 text-sm text-[#64635E]">
          누적 클릭을 달성해 다양한 소재와 색감의 시뮬레이터 키캡을 해금하고 교체해 보세요.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SKINS.map((skin) => {
          const unlocked = lifetimeClicks >= skin.unlockClicks;
          const active = equippedSkin === skin.id;
          const progressPct =
            skin.unlockClicks > 0
              ? Math.min(100, (lifetimeClicks / skin.unlockClicks) * 100)
              : 100;

          return (
            <div
              key={skin.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors ${
                active ? 'border-[#EA580C]' : 'border-[#E4E2DA]'
              }`}
            >
              {/* Miniature tactile keycap preview */}
              <div className="flex h-44 items-center justify-center border-b border-[#ECEAE3] bg-[#FAF9F5]">
                <div className="flex h-28 w-28 items-center justify-center rounded-[22px] border border-[#D8D5CB] bg-[#ECEAE2] p-2 shadow-inner">
                  <div
                    className={`flex h-full w-full flex-col items-center justify-center rounded-[16px] border ${
                      unlocked ? '' : 'opacity-50 grayscale'
                    }`}
                    style={{
                      backgroundColor: skin.capBottom,
                      borderColor: skin.capBorder,
                      boxShadow: `0 6px 0 ${skin.capShadow}`,
                    }}
                  >
                    <div
                      className="flex h-[calc(100%-8px)] w-[calc(100%-8px)] flex-col items-center justify-center rounded-[12px] border border-white/25"
                      style={{ background: skin.capTop }}
                    >
                      <span
                        className="font-mono text-xs font-bold tracking-[0.2em]"
                        style={{ color: skin.legendColor }}
                      >
                        {skin.legendSymbol}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#1A1A1E]">{skin.name}</h2>
                  <span className="shrink-0 text-xs text-[#64635E]">
                    {active ? '장착 중' : unlocked ? '해금됨' : skin.unlockLabel}
                  </span>
                </div>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#64635E]">
                  {skin.description}
                </p>

                {!unlocked && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums text-[#64635E]">
                      <span>{formatNumber(lifetimeClicks)}</span>
                      <span>{formatNumber(skin.unlockClicks)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DA]">
                      <div
                        className="h-full rounded-full bg-[#EA580C]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!unlocked || active}
                  onClick={() => onEquipSkin(skin.id)}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#1A1A1E] text-white'
                      : unlocked
                        ? 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
                        : 'cursor-not-allowed bg-[#ECEAE2] text-[#8E8C85]'
                  }`}
                >
                  {active ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>현재 사용 중</span>
                    </>
                  ) : unlocked ? (
                    <span>이 스킨 장착하기</span>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>잠금 ({skin.unlockLabel})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
