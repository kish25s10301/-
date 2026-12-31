import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { STUDIO_IMAGES, type SoundProfileId } from '../game/data';
import { CpsSparkline } from './CpsSparkline';

type TestState = 'READY' | 'RUNNING' | 'FINISHED';
const DURATIONS = [1, 5, 10, 30] as const;

interface CpsTestViewProps {
  records: Record<number, number>;
  soundEnabled: boolean;
  soundProfile: SoundProfileId;
  onComplete: (duration: number, clicks: number, cps: number) => void;
}

function getRankLabel(cps: number): { title: string; summary: string } {
  if (cps >= 14) return { title: '초고속 장인', summary: '프로 게이머를 뛰어넘는 놀라운 반응 속도입니다.' };
  if (cps >= 10) return { title: '번개 손가락', summary: '탁월한 리듬감으로 최상위권 속도를 기록했습니다.' };
  if (cps >= 7) return { title: '빠른 클릭러', summary: '평균 이상으로 쾌적하고 안정적인 연타 속도입니다.' };
  if (cps >= 4.5) return { title: '안정적인 템포', summary: '편안하고 꾸준한 기본 클릭 속도를 유지했습니다.' };
  return { title: '느긋한 산책가', summary: '가볍게 워밍업을 마쳤습니다. 다시 도전해 보세요.' };
}

export function CpsTestView({
  records,
  soundEnabled,
  soundProfile,
  onComplete,
}: CpsTestViewProps) {
  const [duration, setDuration] = useState<number>(5);
  const [phase, setPhase] = useState<TestState>('READY');
  const [clicks, setClicks] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [history, setHistory] = useState<number[]>(Array(20).fill(0));
  const [pressed, setPressed] = useState(false);

  const startRef = useRef<number>(0);
  const clicksRef = useRef<number>(0);
  const stampsRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (phase !== 'RUNNING') return;
    let frame = 0;
    let lastSample = performance.now();

    const loop = (now: number) => {
      const sec = (now - startRef.current) / 1000;
      if (sec >= duration) {
        if (!finishedRef.current) {
          finishedRef.current = true;
          const finalCps = clicksRef.current / duration;
          setElapsed(duration);
          setPhase('FINISHED');
          if (soundEnabled) soundEngine.playAchievement();
          onComplete(duration, clicksRef.current, finalCps);
        }
        return;
      }

      setElapsed(sec);

      if (now - lastSample >= 150) {
        lastSample = now;
        const cutoff = now - 1000;
        stampsRef.current = stampsRef.current.filter((t) => t >= cutoff);
        const instantCps = stampsRef.current.length;
        setHistory((prev) => [...prev.slice(1), instantCps]);
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [phase, duration, soundEnabled, onComplete]);

  const resetTest = (nextDuration?: number) => {
    if (nextDuration !== undefined) setDuration(nextDuration);
    setPhase('READY');
    setClicks(0);
    setElapsed(0);
    setHistory(Array(20).fill(0));
    clicksRef.current = 0;
    stampsRef.current = [];
    finishedRef.current = false;
  };

  const handlePadClick = () => {
    const now = performance.now();
    if (phase === 'FINISHED') return;

    if (phase === 'READY') {
      startRef.current = now;
      clicksRef.current = 1;
      stampsRef.current = [now];
      finishedRef.current = false;
      setClicks(1);
      setElapsed(0);
      setPhase('RUNNING');
    } else {
      clicksRef.current += 1;
      stampsRef.current.push(now);
      setClicks(clicksRef.current);
    }

    if (soundEnabled) {
      soundEngine.playClick(soundProfile, Math.min(4, 1 + stampsRef.current.length / 6), false);
    }
  };

  const remaining = Math.max(0, duration - elapsed);
  const currentCps = elapsed > 0.08 ? clicks / elapsed : clicks > 0 ? clicks : 0;
  const finalCps = clicks / duration;
  const bestForDuration = records[duration] || 0;
  const rank = getRankLabel(finalCps);

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E2DA] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1E] sm:text-3xl">
            CPS 속도 측정
          </h1>
          <p className="mt-1 text-sm text-[#64635E]">
            정해진 시간 동안 최대한 빠르게 클릭해 보세요. 측정 완료 시 기록에 비례해 시뮬레이터 보너스를 지급합니다.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#EAE8E0] p-1" role="tablist">
          {DURATIONS.map((sec) => {
            const active = duration === sec;
            return (
              <button
                key={sec}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => resetTest(sec)}
                className={`whitespace-nowrap rounded-md px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-[#1A1A1E] shadow-xs'
                    : 'text-[#64635E] hover:text-[#1A1A1E]'
                }`}
              >
                {sec}초
              </button>
            );
          })}
        </div>
      </div>

      {/* Live metrics row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="text-xs text-[#64635E]">남은 시간</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1A1A1E]">
            {remaining.toFixed(2)}s
          </div>
        </div>
        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="text-xs text-[#64635E]">클릭 수</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1A1A1E]">
            {clicks}
          </div>
        </div>
        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="text-xs text-[#64635E]">현재 CPS</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#EA580C]">
            {(phase === 'FINISHED' ? finalCps : currentCps).toFixed(2)}
          </div>
        </div>
        <div className="rounded-xl border border-[#E4E2DA] bg-white p-4">
          <div className="text-xs text-[#64635E]">{duration}초 최고 기록</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1A1A1E]">
            {bestForDuration > 0 ? bestForDuration.toFixed(2) : '-'}
          </div>
        </div>
      </div>

      {/* Interactive click pad */}
      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E4E2DA] bg-white p-5">
          {phase !== 'FINISHED' ? (
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                setPressed(true);
                handlePadClick();
              }}
              onPointerUp={() => setPressed(false)}
              onPointerLeave={() => setPressed(false)}
              onPointerCancel={() => setPressed(false)}
              className={`flex h-72 w-full touch-manipulation select-none flex-col items-center justify-center rounded-xl border-2 transition-transform duration-75 ${
                phase === 'RUNNING'
                  ? 'border-[#EA580C] bg-[#FFF7ED] text-[#1A1A1E]'
                  : 'border-dashed border-[#C7C3B7] bg-[#FAF9F5] text-[#1A1A1E] hover:border-[#EA580C]/70'
              }`}
              style={{
                transform: pressed ? 'scale(0.985)' : 'scale(1)',
              }}
            >
              <span className="font-display text-2xl font-bold">
                {phase === 'READY' ? '여기를 눌러 측정 시작' : '계속 빠르게 클릭하세요'}
              </span>
              <span className="mt-2 text-sm text-[#64635E]">
                {phase === 'READY'
                  ? `첫 클릭과 동시에 ${duration}초 타이머가 작동합니다.`
                  : `${clicks}회 클릭 · ${remaining.toFixed(1)}초 남음`}
              </span>
            </button>
          ) : (
            <div className="flex h-72 w-full flex-col items-center justify-center rounded-xl border border-[#E4E2DA] bg-[#FAF9F5] px-6 text-center">
              <div className="text-xs font-semibold text-[#EA580C]">측정 완료</div>
              <div className="mt-2 font-mono text-5xl font-bold tabular-nums text-[#1A1A1E]">
                {finalCps.toFixed(2)} CPS
              </div>
              <div className="mt-3 text-lg font-semibold text-[#1A1A1E]">{rank.title}</div>
              <p className="mt-1 max-w-md text-sm text-[#64635E]">{rank.summary}</p>
              <div className="mt-2 text-xs font-medium text-[#059669]">
                시뮬레이터 보너스 +{Math.max(10, Math.round(clicks * 2))} 클릭 지급됨
              </div>
              <button
                type="button"
                onClick={() => resetTest()}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>다시 도전</span>
              </button>
            </div>
          )}

          <CpsSparkline data={history} label="실시간 타건 페이스" />
        </div>

        {/* Side reference card with studio switch photography */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E2DA] bg-white">
          <div className="aspect-square w-full overflow-hidden bg-[#EAE7DF]">
            <img
              src={STUDIO_IMAGES.brassSwitch}
              alt="기계식 스위치 매크로 사진"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <h2 className="text-sm font-semibold text-[#1A1A1E]">모드별 최고 기록</h2>
            <div className="flex flex-col divide-y divide-[#ECEAE3] text-xs">
              {DURATIONS.map((sec) => (
                <div key={sec} className="flex items-center justify-between py-2">
                  <span className="text-[#64635E]">{sec}초 테스트</span>
                  <span className="font-mono font-semibold tabular-nums text-[#1A1A1E]">
                    {records[sec] ? `${records[sec].toFixed(2)} CPS` : '기록 없음'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
