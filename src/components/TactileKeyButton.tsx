import { useRef, useState } from 'react';
import { formatNumber, type SkinDef } from '../game/data';
import { Sparkles } from 'lucide-react';

export interface FloatingText {
  id: number;
  xPct: number;
  yPct: number;
  value: string;
  isCritical: boolean;
  isGolden?: boolean;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
}

export interface GoldenOrb {
  id: number;
  xPct: number;
  yPct: number;
  bonusAmount: number;
}

interface TactileKeyButtonProps {
  skin: SkinDef;
  clickValue: number;
  comboCharge: number; // 0 to 100
  comboMultiplier: number; // 1 to 5
  isPressedExternal: boolean;
  floatingTexts: FloatingText[];
  goldenOrb: GoldenOrb | null;
  onManualClick: (clientX?: number, clientY?: number) => void;
  onGoldenClick: () => void;
  onSpawnVisualsRef?: React.MutableRefObject<((isCrit: boolean) => void) | null>;
}

export function TactileKeyButton({
  skin,
  clickValue,
  comboCharge,
  comboMultiplier,
  isPressedExternal,
  floatingTexts,
  goldenOrb,
  onManualClick,
  onGoldenClick,
  onSpawnVisualsRef,
}: TactileKeyButtonProps) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [pressedPointer, setPressedPointer] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const idCounterRef = useRef(1);

  const isPressed = pressedPointer || isPressedExternal;
  const isFever = comboMultiplier >= 2;

  const spawnEffects = (x: number, y: number, isCritical: boolean) => {
    const rid = idCounterRef.current++;
    setRipples((prev) => [...prev.slice(-5), { id: rid, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rid));
    }, 540);

    const count = isCritical ? 12 : 6;
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const pid = idCounterRef.current++;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = (isCritical ? 82 : 54) + Math.random() * 44;
      newParticles.push({
        id: pid,
        x,
        y,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 14,
        color: isCritical ? '#F59E0B' : skin.accentColor,
        size: isCritical ? 7 : 5,
      });
    }
    setParticles((prev) => [...prev.slice(-28), ...newParticles]);
    window.setTimeout(() => {
      const ids = new Set(newParticles.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 600);
  };

  if (onSpawnVisualsRef) {
    onSpawnVisualsRef.current = (isCrit: boolean) => {
      const rect = arenaRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.width / 2 + (Math.random() - 0.5) * 24;
      const cy = rect.height / 2 + (Math.random() - 0.5) * 24;
      spawnEffects(cx, cy, isCrit);
    };
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setPressedPointer(true);
    const rect = arenaRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : 0;
    const y = rect ? e.clientY - rect.top : 0;
    spawnEffects(x, y, comboMultiplier >= 4);
    onManualClick(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    setPressedPointer(false);
  };

  // Radial gauge SVG math
  const ringSize = 276;
  const stroke = 6;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, comboCharge / 100));
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      ref={arenaRef}
      className="relative flex h-[340px] w-full select-none items-center justify-center overflow-hidden rounded-2xl border border-[#E4E2DA] bg-[#FAF9F5] sm:h-[380px]"
    >
      {/* Subtle architectural drafting grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(26,26,30,0.09) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Ripple rings */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="animate-ripple pointer-events-none absolute h-24 w-24 rounded-full border-2"
          style={{
            left: r.x,
            top: r.y,
            borderColor: isFever ? '#F59E0B' : skin.ringColor,
          }}
        />
      ))}

      {/* Particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          aria-hidden="true"
          className="animate-particle pointer-events-none absolute rounded-full"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            '--tx': `${p.tx.toFixed(1)}px`,
            '--ty': `${p.ty.toFixed(1)}px`,
          } as React.CSSProperties}
        />
      ))}

      {/* Radial Fever Ring */}
      <svg
        width={ringSize}
        height={ringSize}
        viewBox={`0 0 ${ringSize} ${ringSize}`}
        className="pointer-events-none absolute"
        aria-hidden="true"
      >
        <circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={radius}
          fill="none"
          stroke="#E4E2DA"
          strokeWidth={stroke}
        />
        <circle
          cx={ringSize / 2}
          cy={ringSize / 2}
          r={radius}
          fill="none"
          stroke={isFever ? '#F59E0B' : skin.accentColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
          style={{ transition: 'stroke-dashoffset 120ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>

      {/* Recessed switch housing base */}
      <div className="relative flex h-[228px] w-[228px] items-center justify-center rounded-[38px] border border-[#D8D5CB] bg-[#ECEAE2] p-3 shadow-inner">
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="클릭 버튼"
          className="group relative flex h-full w-full touch-manipulation flex-col items-center justify-center rounded-[28px] border transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
          style={{
            backgroundColor: skin.capBottom,
            borderColor: skin.capBorder,
            transform: isPressed ? 'translateY(8px) scale(0.985)' : 'translateY(0px) scale(1)',
            boxShadow: isPressed
              ? `0 2px 0 ${skin.capShadow}, 0 6px 14px rgba(0,0,0,0.12)`
              : `0 11px 0 ${skin.capShadow}, 0 18px 28px rgba(0,0,0,0.14)`,
          }}
        >
          {/* Sculpted concave keycap top face */}
          <div
            className="flex h-[calc(100%-14px)] w-[calc(100%-14px)] flex-col items-center justify-center rounded-[22px] border border-white/25 transition-all duration-75"
            style={{
              background: skin.capTop,
            }}
          >
            <span
              className="font-mono text-xs font-semibold tracking-[0.22em] opacity-85"
              style={{ color: skin.legendColor }}
            >
              {skin.legendSymbol}
            </span>
            <span
              className="mt-2 font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl"
              style={{ color: skin.legendColor }}
            >
              +{formatNumber(clickValue)}
            </span>
            <span
              className="mt-1.5 text-xs font-medium opacity-70"
              style={{ color: skin.legendColor }}
            >
              {isFever ? `피버 ×${comboMultiplier} 가동 중` : '눌러서 클릭'}
            </span>
          </div>
        </button>
      </div>

      {/* Golden Bonus Orb */}
      {goldenOrb && (
        <button
          key={goldenOrb.id}
          type="button"
          onClick={onGoldenClick}
          className="animate-golden-bob absolute z-20 flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#FEF3C7] bg-[#F59E0B] text-[#1A1A1E] shadow-lg transition-transform hover:scale-110 active:scale-95"
          style={{
            left: `${goldenOrb.xPct}%`,
            top: `${goldenOrb.yPct}%`,
          }}
          aria-label="황금 보너스 클릭"
        >
          <Sparkles className="h-5 w-5 text-white" strokeWidth={2.2} />
          <span className="font-mono text-[10px] font-bold leading-none text-white">×10</span>
        </button>
      )}

      {/* Floating +N feedback numbers */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {floatingTexts.map((item) => (
          <div
            key={item.id}
            className={`animate-float-up absolute whitespace-nowrap font-mono font-bold tabular-nums ${
              item.isGolden
                ? 'text-xl text-[#D97706]'
                : item.isCritical
                  ? 'text-xl text-[#EA580C]'
                  : 'text-base text-[#1A1A1E]'
            }`}
            style={{
              left: `${item.xPct}%`,
              top: `${item.yPct}%`,
            }}
          >
            {item.isCritical && !item.isGolden && (
              <span className="mr-1 font-sans text-xs font-semibold text-[#EA580C]">
                크리티컬
              </span>
            )}
            {item.value}
          </div>
        ))}
      </div>

      {/* Quiet bottom helper caption */}
      <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex items-center justify-center gap-2 text-xs text-[#64635E]">
        <span>Space 또는 Enter 키로 연속 클릭</span>
        <span aria-hidden="true">·</span>
        <span>빠르게 연타하면 피버 배수 상승</span>
      </div>
    </div>
  );
}
