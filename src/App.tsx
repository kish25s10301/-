import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Award } from 'lucide-react';
import {
  ACHIEVEMENTS,
  calcPendingStarCores,
  computeStats,
  createInitialState,
  formatNumber,
  getUpgradeCost,
  SKINS,
  SOUND_PROFILES,
  STUDIO_IMAGES,
  UPGRADES,
  type BuyAmount,
  type GameState,
  type ShopTab,
  type SoundProfileId,
  type ViewTab,
} from './game/data';
import { soundEngine } from './game/audio';
import { clearGameState, loadGameState, saveGameState } from './game/storage';
import {
  TactileKeyButton,
  type FloatingText,
  type GoldenOrb,
} from './components/TactileKeyButton';
import { CpsSparkline } from './components/CpsSparkline';
import { UpgradeShop } from './components/UpgradeShop';
import { CpsTestView } from './components/CpsTestView';
import { SkinsView } from './components/SkinsView';
import { AchievementsView } from './components/AchievementsView';

interface ToastMessage {
  id: number;
  title: string;
  subtitle: string;
}

const NAV_ITEMS: { id: ViewTab; label: string }[] = [
  { id: 'simulator', label: '시뮬레이터' },
  { id: 'cps', label: 'CPS 측정' },
  { id: 'skins', label: '스킨' },
  { id: 'achievements', label: '업적' },
];

function chargeToMultiplier(charge: number): number {
  if (charge >= 95) return 5;
  if (charge >= 75) return 4;
  if (charge >= 50) return 3;
  if (charge >= 25) return 2;
  return 1;
}

export default function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [view, setView] = useState<ViewTab>('simulator');
  const [shopTab, setShopTab] = useState<ShopTab>('click');
  const [buyAmount, setBuyAmount] = useState<BuyAmount>(1);
  const [comboCharge, setComboCharge] = useState(0);
  const [liveCps, setLiveCps] = useState(0);
  const [cpsHistory, setCpsHistory] = useState<number[]>(() => Array(24).fill(0));
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [goldenOrb, setGoldenOrb] = useState<GoldenOrb | null>(null);
  const [isKeyPressed, setIsKeyPressed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showResetModal, setShowResetModal] = useState(false);

  const stateRef = useRef<GameState>(state);
  const comboChargeRef = useRef(0);
  const clickStampsRef = useRef<number[]>([]);
  const lastSampleRef = useRef<number>(Date.now());
  const floatIdRef = useRef(1);
  const toastIdRef = useRef(1);
  const spawnVisualsRef = useRef<((isCrit: boolean) => void) | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const stats = useMemo(() => computeStats(state), [state]);
  const comboMultiplier = chargeToMultiplier(comboCharge);
  const effectiveClickValue = Math.max(1, Math.round(stats.clickPower * comboMultiplier));
  const activeSkin = useMemo(
    () => SKINS.find((s) => s.id === state.equippedSkin) || SKINS[0],
    [state.equippedSkin]
  );

  const pushToast = useCallback((title: string, subtitle: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const spawnFloatingText = useCallback(
    (value: string, isCritical: boolean, isGolden = false, xPct?: number, yPct?: number) => {
      const id = floatIdRef.current++;
      const px = xPct ?? 50 + (Math.random() - 0.5) * 18;
      const py = yPct ?? 36 + (Math.random() - 0.5) * 10;
      setFloatingTexts((prev) => [
        ...prev.slice(-14),
        { id, xPct: px, yPct: py, value, isCritical, isGolden },
      ]);
      window.setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 780);
    },
    []
  );

  // Achievement checker helper
  const evaluateAchievements = useCallback(
    (draft: GameState): { next: GameState; newlyUnlocked: typeof ACHIEVEMENTS } => {
      const unlockedSet = new Set(draft.unlockedAchievements);
      const newlyUnlocked: typeof ACHIEVEMENTS = [];
      let bonusSum = 0;

      for (const ach of ACHIEVEMENTS) {
        if (!unlockedSet.has(ach.id) && ach.check(draft)) {
          unlockedSet.add(ach.id);
          newlyUnlocked.push(ach);
          bonusSum += ach.bonusClicks;
        }
      }

      if (newlyUnlocked.length === 0) return { next: draft, newlyUnlocked };

      return {
        next: {
          ...draft,
          clicks: draft.clicks + bonusSum,
          runClicks: draft.runClicks + bonusSum,
          lifetimeClicks: draft.lifetimeClicks + bonusSum,
          unlockedAchievements: Array.from(unlockedSet),
        },
        newlyUnlocked,
      };
    },
    []
  );

  // Main manual click action
  const handleManualClick = useCallback(
    (fromKeyboard = false) => {
      const now = performance.now();
      clickStampsRef.current.push(now);
      const cutoff = now - 1000;
      clickStampsRef.current = clickStampsRef.current.filter((t) => t >= cutoff);
      const currentLiveCps = clickStampsRef.current.length;

      // Boost Fever gauge
      const nextCharge = Math.min(100, comboChargeRef.current + (currentLiveCps >= 6 ? 7.5 : 5.5));
      comboChargeRef.current = nextCharge;
      setComboCharge(nextCharge);
      const nextMult = chargeToMultiplier(nextCharge);

      const cur = stateRef.current;
      const curStats = computeStats(cur);
      const isCrit = Math.random() < curStats.critChance;
      const gain = Math.max(
        1,
        Math.round(curStats.clickPower * nextMult * (isCrit ? curStats.critMultiplier : 1))
      );

      if (cur.soundEnabled) {
        soundEngine.playClick(cur.soundProfile, nextMult, isCrit);
      }

      if (fromKeyboard) {
        spawnVisualsRef.current?.(isCrit);
      }

      spawnFloatingText(`+${formatNumber(gain)}`, isCrit, false);

      setState((prev) => {
        const draft: GameState = {
          ...prev,
          clicks: prev.clicks + gain,
          runClicks: prev.runClicks + gain,
          lifetimeClicks: prev.lifetimeClicks + gain,
          manualClicks: prev.manualClicks + 1,
          criticalHits: prev.criticalHits + (isCrit ? 1 : 0),
          bestManualCps: Math.max(prev.bestManualCps, currentLiveCps),
          bestComboMultiplier: Math.max(prev.bestComboMultiplier, nextMult),
        };
        const { next, newlyUnlocked } = evaluateAchievements(draft);
        if (newlyUnlocked.length > 0) {
          if (prev.soundEnabled) soundEngine.playAchievement();
          newlyUnlocked.forEach((a) =>
            pushToast(`업적 달성: ${a.title}`, `보너스 +${formatNumber(a.bonusClicks)} 클릭 지급`)
          );
        }
        return next;
      });

      setLiveCps(currentLiveCps);
    },
    [evaluateAchievements, pushToast, spawnFloatingText]
  );

  // Passive auto-clicker loop, combo decay, CPS sampling
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = performance.now();
      const cutoff = now - 1000;
      clickStampsRef.current = clickStampsRef.current.filter((t) => t >= cutoff);
      const instantCps = clickStampsRef.current.length;
      setLiveCps(instantCps);

      // Decay fever charge smoothly
      if (comboChargeRef.current > 0) {
        const decay = instantCps >= 4 ? 1.0 : 3.2;
        const decayed = Math.max(0, comboChargeRef.current - decay);
        comboChargeRef.current = decayed;
        setComboCharge(decayed);
      }

      // Update sparkline history every 400ms
      const wallNow = Date.now();
      if (wallNow - lastSampleRef.current >= 400) {
        lastSampleRef.current = wallNow;
        setCpsHistory((prev) => [...prev.slice(1), instantCps]);
      }

      // Passive auto CPS tick (100ms step)
      setState((prev) => {
        const curStats = computeStats(prev);
        const delta = curStats.autoCps * 0.1;
        const draft: GameState = {
          ...prev,
          clicks: prev.clicks + delta,
          runClicks: prev.runClicks + delta,
          lifetimeClicks: prev.lifetimeClicks + delta,
          playTimeSeconds: prev.playTimeSeconds + 0.1,
        };
        const { next, newlyUnlocked } = evaluateAchievements(draft);
        if (newlyUnlocked.length > 0) {
          if (prev.soundEnabled) soundEngine.playAchievement();
          newlyUnlocked.forEach((a) =>
            pushToast(`업적 달성: ${a.title}`, `보너스 +${formatNumber(a.bonusClicks)} 클릭 지급`)
          );
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [evaluateAchievements, pushToast]);

  // Auto-save every 2 seconds
  useEffect(() => {
    const saveTimer = window.setInterval(() => {
      saveGameState(stateRef.current);
    }, 2000);
    return () => window.clearInterval(saveTimer);
  }, []);

  // Golden Bonus Orb spawner (while on simulator view)
  useEffect(() => {
    if (view !== 'simulator') return;
    let hideTimeout = 0;

    const scheduleSpawn = () => {
      const delay = 22000 + Math.random() * 16000;
      return window.setTimeout(() => {
        const curStats = computeStats(stateRef.current);
        const bonus = Math.max(50, Math.round(curStats.clickPower * 10 + curStats.autoCps * 5));
        const xPct = Math.random() > 0.5 ? 12 + Math.random() * 10 : 78 + Math.random() * 10;
        const yPct = 22 + Math.random() * 52;
        setGoldenOrb({
          id: Date.now(),
          xPct,
          yPct,
          bonusAmount: bonus,
        });
        hideTimeout = window.setTimeout(() => {
          setGoldenOrb(null);
        }, 8500);
        loopTimer = scheduleSpawn();
      }, delay);
    };

    let loopTimer = scheduleSpawn();
    return () => {
      window.clearTimeout(loopTimer);
      window.clearTimeout(hideTimeout);
    };
  }, [view]);

  const handleGoldenClick = useCallback(() => {
    if (!goldenOrb) return;
    const bonus = goldenOrb.bonusAmount;
    const { xPct, yPct } = goldenOrb;
    setGoldenOrb(null);

    if (stateRef.current.soundEnabled) {
      soundEngine.playGolden();
    }
    spawnFloatingText(`황금 +${formatNumber(bonus)}`, true, true, xPct, yPct);
    pushToast('황금 보너스 획득!', `+${formatNumber(bonus)} 클릭이 즉시 추가되었습니다.`);

    setState((prev) => {
      const draft: GameState = {
        ...prev,
        clicks: prev.clicks + bonus,
        runClicks: prev.runClicks + bonus,
        lifetimeClicks: prev.lifetimeClicks + bonus,
        goldenClicks: prev.goldenClicks + 1,
      };
      const { next, newlyUnlocked } = evaluateAchievements(draft);
      if (newlyUnlocked.length > 0) {
        newlyUnlocked.forEach((a) =>
          pushToast(`업적 달성: ${a.title}`, `보너스 +${formatNumber(a.bonusClicks)} 클릭 지급`)
        );
      }
      return next;
    });
  }, [evaluateAchievements, goldenOrb, pushToast, spawnFloatingText]);

  // Keyboard support (Space / Enter on simulator)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (view !== 'simulator' || showResetModal) return;
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        setIsKeyPressed(true);
        handleManualClick(true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        setIsKeyPressed(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [view, showResetModal, handleManualClick]);

  const handleBuyUpgrade = useCallback(
    (upgradeId: string, quantity: number) => {
      const def = UPGRADES.find((u) => u.id === upgradeId);
      if (!def) return;

      setState((prev) => {
        const level = prev.upgrades[upgradeId] || 0;
        const cost = getUpgradeCost(def, level, quantity);
        if (prev.clicks < cost) return prev;

        if (prev.soundEnabled) soundEngine.playUpgrade();

        const draft: GameState = {
          ...prev,
          clicks: prev.clicks - cost,
          upgrades: {
            ...prev.upgrades,
            [upgradeId]: level + quantity,
          },
        };
        const { next, newlyUnlocked } = evaluateAchievements(draft);
        if (newlyUnlocked.length > 0) {
          if (prev.soundEnabled) soundEngine.playAchievement();
          newlyUnlocked.forEach((a) =>
            pushToast(`업적 달성: ${a.title}`, `보너스 +${formatNumber(a.bonusClicks)} 클릭 지급`)
          );
        }
        saveGameState(next);
        return next;
      });
    },
    [evaluateAchievements, pushToast]
  );

  const handlePrestige = useCallback(() => {
    setState((prev) => {
      const earned = calcPendingStarCores(prev.runClicks);
      if (earned <= 0) return prev;

      if (prev.soundEnabled) soundEngine.playPrestige();
      pushToast(`환생 완료!`, `스타 코어 +${earned}개 획득 (영구 배수 상승)`);

      const draft: GameState = {
        ...prev,
        clicks: 0,
        runClicks: 0,
        upgrades: {},
        starCores: prev.starCores + earned,
        prestigeCount: prev.prestigeCount + 1,
      };
      const { next } = evaluateAchievements(draft);
      saveGameState(next);
      return next;
    });
    comboChargeRef.current = 0;
    setComboCharge(0);
  }, [evaluateAchievements, pushToast]);

  const handleCpsComplete = useCallback(
    (duration: number, clicks: number, cps: number) => {
      const bonus = Math.max(10, Math.round(clicks * 2));
      setState((prev) => {
        const prevBest = prev.cpsRecords[duration] || 0;
        const next: GameState = {
          ...prev,
          clicks: prev.clicks + bonus,
          runClicks: prev.runClicks + bonus,
          lifetimeClicks: prev.lifetimeClicks + bonus,
          bestManualCps: Math.max(prev.bestManualCps, cps),
          cpsRecords: {
            ...prev.cpsRecords,
            [duration]: Math.max(prevBest, cps),
          },
        };
        saveGameState(next);
        return next;
      });
      pushToast(`${duration}초 CPS 측정 완료`, `기록 ${cps.toFixed(2)} CPS · 보너스 +${formatNumber(bonus)} 클릭`);
    },
    [pushToast]
  );

  const handleEquipSkin = useCallback((skinId: string) => {
    setState((prev) => {
      const next = { ...prev, equippedSkin: skinId };
      saveGameState(next);
      return next;
    });
    const skinName = SKINS.find((s) => s.id === skinId)?.name || '스킨';
    pushToast('키캡 스킨 변경', `${skinName} 스킨을 장착했습니다.`);
  }, [pushToast]);

  const handleSoundToggle = () => {
    setState((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveGameState(next);
      return next;
    });
  };

  const handleSoundProfileChange = (profile: SoundProfileId) => {
    setState((prev) => {
      const next = { ...prev, soundProfile: profile };
      saveGameState(next);
      return next;
    });
    if (stateRef.current.soundEnabled) {
      soundEngine.playClick(profile, 1, false);
    }
  };

  const handleConfirmReset = () => {
    clearGameState();
    const fresh = createInitialState();
    setState(fresh);
    comboChargeRef.current = 0;
    setComboCharge(0);
    setLiveCps(0);
    setCpsHistory(Array(24).fill(0));
    setGoldenOrb(null);
    setShowResetModal(false);
    pushToast('기록 초기화 완료', '처음부터 새롭게 시작합니다.');
  };

  return (
    <div
      className="relative min-h-screen bg-[#F4F3EF] text-[#1A1A1E]"
      style={{
        backgroundImage: `linear-gradient(rgba(244,243,239,0.9), rgba(244,243,239,0.94)), url(${STUDIO_IMAGES.deskSurface})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E4E2DA] bg-[#F4F3EF]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('simulator')}
            className="shrink-0 whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#1A1A1E]"
          >
            클릭 아틀리에
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            className="flex items-center gap-4 overflow-x-auto text-sm font-medium sm:gap-7"
            aria-label="주요 메뉴"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-1 transition-colors ${
                    active ? 'text-[#1A1A1E]' : 'text-[#64635E] hover:text-[#1A1A1E]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-19px] left-0 right-0 h-[2px] bg-[#EA580C]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleSoundToggle}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D8D5CB] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A1A1E] transition-colors hover:border-[#1A1A1E]/40"
              aria-label={state.soundEnabled ? '사운드 끄기' : '사운드 켜기'}
            >
              {state.soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#EA580C]" />
                  <span>사운드 켬</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#64635E]" />
                  <span>사운드 끔</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        {view === 'simulator' && (
          <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(340px,0.82fr)]">
            {/* Left Stage: Score + Controls + Tactile Switch Arena + Sparkline */}
            <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E4E2DA] bg-white p-5 sm:p-6">
              {/* Dominant Counter Header */}
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ECEAE3] pb-5">
                <div>
                  <div className="text-xs font-medium text-[#64635E]">보유 클릭</div>
                  <div className="mt-1 font-display text-4xl font-bold tracking-tight tabular-nums text-[#1A1A1E] sm:text-5xl">
                    {formatNumber(state.clicks)}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64635E] tabular-nums">
                    <span>자동 +{formatNumber(stats.autoCps)}/초</span>
                    <span aria-hidden="true">·</span>
                    <span>클릭당 +{formatNumber(effectiveClickValue)}</span>
                    <span aria-hidden="true">·</span>
                    <span className={comboMultiplier >= 2 ? 'font-semibold text-[#EA580C]' : ''}>
                      콤보 ×{comboMultiplier}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>실시간 {liveCps} CPS</span>
                    {state.starCores > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#059669]">
                          코어 ×{stats.prestigeMult.toFixed(1)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Workspace Toolbar: Switch Sound Profile & Reset */}
                <div className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-0.5 rounded-lg bg-[#F4F3EF] p-1"
                    role="group"
                    aria-label="스위치 타건음 선택"
                  >
                    {SOUND_PROFILES.map((profile) => {
                      const active = state.soundProfile === profile.id;
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          title={profile.description}
                          onClick={() => handleSoundProfileChange(profile.id)}
                          className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-white text-[#1A1A1E] shadow-xs'
                              : 'text-[#64635E] hover:text-[#1A1A1E]'
                          }`}
                        >
                          {profile.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResetModal(true)}
                    title="저장 기록 초기화"
                    aria-label="저장 기록 초기화"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E2DA] text-[#64635E] transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Center Tactile Switch Button */}
              <TactileKeyButton
                skin={activeSkin}
                clickValue={effectiveClickValue}
                comboCharge={comboCharge}
                comboMultiplier={comboMultiplier}
                isPressedExternal={isKeyPressed}
                floatingTexts={floatingTexts}
                goldenOrb={goldenOrb}
                onManualClick={() => handleManualClick(false)}
                onGoldenClick={handleGoldenClick}
                onSpawnVisualsRef={spawnVisualsRef}
              />

              {/* Live CPS Sparkline */}
              <CpsSparkline data={cpsHistory} accentColor={activeSkin.accentColor} />
            </section>

            {/* Right Column: Upgrades & Prestige Shop */}
            <UpgradeShop
              state={state}
              activeTab={shopTab}
              buyAmount={buyAmount}
              onChangeTab={setShopTab}
              onChangeBuyAmount={setBuyAmount}
              onBuyUpgrade={handleBuyUpgrade}
              onPrestige={handlePrestige}
            />
          </div>
        )}

        {view === 'cps' && (
          <CpsTestView
            records={state.cpsRecords}
            soundEnabled={state.soundEnabled}
            soundProfile={state.soundProfile}
            onComplete={handleCpsComplete}
          />
        )}

        {view === 'skins' && (
          <SkinsView
            lifetimeClicks={state.lifetimeClicks}
            equippedSkin={state.equippedSkin}
            onEquipSkin={handleEquipSkin}
          />
        )}

        {view === 'achievements' && <AchievementsView state={state} />}
      </main>

      {/* Quiet footer */}
      <footer className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 pb-8 pt-2 text-xs text-[#64635E] sm:px-6">
        <span>클릭 아틀리에 · 진행 상황은 브라우저에 자동 저장됩니다.</span>
        <span className="font-mono tabular-nums">
          누적 {formatNumber(state.lifetimeClicks)} 클릭 · 업적 {state.unlockedAchievements.length}/{ACHIEVEMENTS.length}
        </span>
      </footer>

      {/* Reset confirmation modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1E]/40 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E4E2DA] bg-white p-6 shadow-xl">
            <h2 id="reset-dialog-title" className="text-lg font-bold text-[#1A1A1E]">
              기록을 초기화할까요?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64635E]">
              보유 클릭, 업그레이드, 스타 코어, 업적 및 CPS 최고 기록이 모두 삭제되며 되돌릴 수
              없습니다.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="rounded-lg border border-[#E4E2DA] px-4 py-2 text-xs font-semibold text-[#1A1A1E] hover:bg-[#F4F3EF]"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                초기화
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Achievement & Event Toasts */}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-toast-in flex items-center gap-3 rounded-xl border border-[#E4E2DA] bg-white px-4 py-3 shadow-lg"
          >
            <Award className="h-4 w-4 shrink-0 text-[#EA580C]" />
            <div>
              <div className="text-xs font-semibold text-[#1A1A1E]">{toast.title}</div>
              <div className="text-xs text-[#64635E]">{toast.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
