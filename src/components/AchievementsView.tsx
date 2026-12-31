import { CheckCircle2 } from 'lucide-react';
import {
  ACHIEVEMENTS,
  computeStats,
  formatDuration,
  formatNumber,
  type GameState,
} from '../game/data';

interface AchievementsViewProps {
  state: GameState;
}

export function AchievementsView({ state }: AchievementsViewProps) {
  const stats = computeStats(state);
  const unlockedSet = new Set(state.unlockedAchievements);

  const summaryItems = [
    { label: '누적 총 클릭', value: formatNumber(state.lifetimeClicks) },
    { label: '직접 클릭 수', value: formatNumber(state.manualClicks) },
    { label: '최고 수동 CPS', value: `${state.bestManualCps.toFixed(1)}` },
    { label: '최고 피버 배수', value: `×${state.bestComboMultiplier}` },
    { label: '크리티컬 횟수', value: formatNumber(state.criticalHits) },
    { label: '황금 보너스 획득', value: `${state.goldenClicks}회` },
    { label: '환생 / 스타 코어', value: `${state.prestigeCount}회 · ${state.starCores}개` },
    { label: '총 플레이 시간', value: formatDuration(state.playTimeSeconds) },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E2DA] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1E] sm:text-3xl">
            업적 및 통계
          </h1>
          <p className="mt-1 text-sm text-[#64635E]">
            지금까지의 클릭 기록과 달성한 마일스톤을 한눈에 확인하세요.
          </p>
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-[#1A1A1E]">
          달성 {state.unlockedAchievements.length} / {ACHIEVEMENTS.length}
        </div>
      </div>

      {/* Lifetime stats grid */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#1A1A1E]">누적 통계 요약</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {summaryItems.map((item) => (
            <div key={item.label} className="rounded-xl border border-[#E4E2DA] bg-white p-4">
              <div className="text-xs text-[#64635E]">{item.label}</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#1A1A1E]">
                {item.value}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-[#64635E]">
          현재 클릭 파워 {formatNumber(stats.clickPower)} · 초당 자동 클릭 {formatNumber(stats.autoCps)} · 치명타 확률 {Math.round(stats.critChance * 100)}% · 영구 배수 ×{stats.prestigeMult.toFixed(1)}
        </p>
      </section>

      {/* Achievements grid */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-[#1A1A1E]">마일스톤 업적</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            const { current, target } = ach.progress(state);
            const pct = Math.min(100, (current / Math.max(1, target)) * 100);

            return (
              <div
                key={ach.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  unlocked
                    ? 'border-[#059669]/35 bg-white'
                    : 'border-[#E4E2DA] bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1A1A1E]">{ach.title}</h3>
                    <p className="mt-0.5 text-xs text-[#64635E]">{ach.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                        <CheckCircle2 className="h-4 w-4" />
                        달성
                      </span>
                    ) : (
                      <span className="font-mono text-xs tabular-nums text-[#64635E]">
                        +{formatNumber(ach.bonusClicks)}
                      </span>
                    )}
                  </div>
                </div>

                {!unlocked && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between font-mono text-[11px] tabular-nums text-[#64635E]">
                      <span>{formatNumber(current)}</span>
                      <span>{formatNumber(target)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DA]">
                      <div
                        className="h-full rounded-full bg-[#EA580C]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
