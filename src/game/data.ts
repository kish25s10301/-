export type ViewTab = 'simulator' | 'cps' | 'skins' | 'achievements';
export type ShopTab = 'click' | 'auto' | 'prestige';
export type SoundProfileId = 'clicky' | 'tactile' | 'linear' | 'retro';
export type BuyAmount = 1 | 10 | 'MAX';

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  category: 'click' | 'auto';
  baseCost: number;
  costGrowth: number;
  powerDelta?: number;
  cpsDelta?: number;
  critChanceDelta?: number;
  critMultDelta?: number;
}

export interface SkinDef {
  id: string;
  name: string;
  description: string;
  unlockClicks: number;
  unlockLabel: string;
  capBg: string;
  capTop: string;
  capBorder: string;
  capShadow: string;
  capBottom: string;
  legendColor: string;
  accentColor: string;
  ringColor: string;
  surfaceTint: string;
  legendSymbol: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  bonusClicks: number;
  check: (state: GameState) => boolean;
  progress: (state: GameState) => { current: number; target: number };
}

export interface SoundProfileDef {
  id: SoundProfileId;
  label: string;
  description: string;
}

export interface GameState {
  version: number;
  clicks: number;
  runClicks: number;
  lifetimeClicks: number;
  manualClicks: number;
  criticalHits: number;
  goldenClicks: number;
  bestManualCps: number;
  bestComboMultiplier: number;
  prestigeCount: number;
  starCores: number;
  playTimeSeconds: number;
  upgrades: Record<string, number>;
  unlockedAchievements: string[];
  equippedSkin: string;
  soundEnabled: boolean;
  soundProfile: SoundProfileId;
  cpsRecords: Record<number, number>;
}

export const STUDIO_IMAGES = {
  deskSurface: '/src/assets/images/studio_desk_surface_1798697995058.jpg',
  brassSwitch: '/src/assets/images/brass_switch_emblem_1798697994653.jpg',
  prestigeCore: '/src/assets/images/prestige_core_object_1798697995015.jpg',
};

export const PRESTIGE_THRESHOLD = 5000;

export const SOUND_PROFILES: SoundProfileDef[] = [
  { id: 'clicky', label: '청축', description: '경쾌하고 찰칵거리는 클릭음' },
  { id: 'tactile', label: '갈축', description: '부드럽고 구분감 있는 타건음' },
  { id: 'linear', label: '적축', description: '낮고 조용한 매끄러운 서걱음' },
  { id: 'retro', label: '레트로', description: '통통 튀는 8비트 아케이드음' },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'lubed_switch',
    name: '윤활 스위치',
    description: '기본 클릭 파워 +1',
    category: 'click',
    baseCost: 15,
    costGrowth: 1.18,
    powerDelta: 1,
  },
  {
    id: 'custom_keycap',
    name: 'PBT 이중사출 키캡',
    description: '클릭 파워 +3 · 치명타 확률 +2%',
    category: 'click',
    baseCost: 85,
    costGrowth: 1.24,
    powerDelta: 3,
    critChanceDelta: 0.02,
  },
  {
    id: 'brass_plate',
    name: '황동 보강판',
    description: '클릭 파워 +10 · 치명타 배수 +0.3배',
    category: 'click',
    baseCost: 420,
    costGrowth: 1.28,
    powerDelta: 10,
    critMultDelta: 0.3,
  },
  {
    id: 'double_stroke',
    name: '더블 스트로크 접점',
    description: '클릭 파워 +32 · 치명타 확률 +3%',
    category: 'click',
    baseCost: 1850,
    costGrowth: 1.32,
    powerDelta: 32,
    critChanceDelta: 0.03,
  },
  {
    id: 'optical_sensor',
    name: '광학 초고속 센서',
    description: '클릭 파워 +110 · 치명타 배수 +0.5배',
    category: 'click',
    baseCost: 8400,
    costGrowth: 1.35,
    powerDelta: 110,
    critMultDelta: 0.5,
  },
  {
    id: 'quantum_contact',
    name: '마그네틱 래피드 축',
    description: '클릭 파워 +420',
    category: 'click',
    baseCost: 38000,
    costGrowth: 1.38,
    powerDelta: 420,
  },
  {
    id: 'spring_winder',
    name: '미니 태엽 장치',
    description: '초당 자동 클릭 +1',
    category: 'auto',
    baseCost: 25,
    costGrowth: 1.15,
    cpsDelta: 1,
  },
  {
    id: 'rhythm_metronome',
    name: '리듬 메트로놈',
    description: '초당 자동 클릭 +5',
    category: 'auto',
    baseCost: 160,
    costGrowth: 1.17,
    cpsDelta: 5,
  },
  {
    id: 'auto_solenoid',
    name: '솔레노이드 타건기',
    description: '초당 자동 클릭 +22',
    category: 'auto',
    baseCost: 920,
    costGrowth: 1.19,
    cpsDelta: 22,
  },
  {
    id: 'studio_macro',
    name: '매크로 워크스테이션',
    description: '초당 자동 클릭 +85',
    category: 'auto',
    baseCost: 4600,
    costGrowth: 1.21,
    cpsDelta: 85,
  },
  {
    id: 'click_farm',
    name: '스위치 테스트 팜',
    description: '초당 자동 클릭 +340',
    category: 'auto',
    baseCost: 24000,
    costGrowth: 1.23,
    cpsDelta: 340,
  },
  {
    id: 'data_center',
    name: '아틀리에 데이터센터',
    description: '초당 자동 클릭 +1,500',
    category: 'auto',
    baseCost: 140000,
    costGrowth: 1.25,
    cpsDelta: 1500,
  },
];

export const SKINS: SkinDef[] = [
  {
    id: 'classic',
    name: '클래식 아이보리',
    description: '따뜻한 레트로 키보드 감성의 기본 시그니처 키캡',
    unlockClicks: 0,
    unlockLabel: '기본 제공',
    capBg: '#FAF8F4',
    capTop: 'linear-gradient(180deg, #FFFFFF 0%, #F1EFE9 100%)',
    capBorder: '#D6D3C9',
    capShadow: '#C7C3B7',
    capBottom: '#DFDCD2',
    legendColor: '#EA580C',
    accentColor: '#EA580C',
    ringColor: '#EA580C',
    surfaceTint: '#FFFFFF',
    legendSymbol: 'CLICK',
  },
  {
    id: 'graphite',
    name: '흑연 프로',
    description: '아노다이징 알루미늄 느낌의 매트 차콜 키캡',
    unlockClicks: 200,
    unlockLabel: '누적 200 클릭',
    capBg: '#27272B',
    capTop: 'linear-gradient(180deg, #3A3A40 0%, #242428 100%)',
    capBorder: '#18181B',
    capShadow: '#0F0F12',
    capBottom: '#1C1C20',
    legendColor: '#F97316',
    accentColor: '#F97316',
    ringColor: '#27272B',
    surfaceTint: '#1F1F23',
    legendSymbol: 'PRO',
  },
  {
    id: 'celadon',
    name: '청자 세라믹',
    description: '산뜻하고 매끈한 에메랄드 세라믹 질감의 키캡',
    unlockClicks: 1000,
    unlockLabel: '누적 1,000 클릭',
    capBg: '#0F766E',
    capTop: 'linear-gradient(180deg, #149488 0%, #0D6B63 100%)',
    capBorder: '#0B5952',
    capShadow: '#08413C',
    capBottom: '#0A524C',
    legendColor: '#F0FDFA',
    accentColor: '#0D9488',
    ringColor: '#0F766E',
    surfaceTint: '#ECFDF5',
    legendSymbol: 'ZEN',
  },
  {
    id: 'brass',
    name: '황동 아틀리에',
    description: '정밀 절삭한 앤틱 브라스 느낌의 중후한 다이얼 캡',
    unlockClicks: 5000,
    unlockLabel: '누적 5,000 클릭',
    capBg: '#B48A3E',
    capTop: 'linear-gradient(180deg, #D5B165 0%, #A97F34 100%)',
    capBorder: '#8B6523',
    capShadow: '#6B4C18',
    capBottom: '#8C6726',
    legendColor: '#FFFBEB',
    accentColor: '#B45309',
    ringColor: '#B48A3E',
    surfaceTint: '#FFFBEB',
    legendSymbol: 'BRASS',
  },
  {
    id: 'cobalt',
    name: '코발트 터미널',
    description: '깊고 또렷한 인디고 블루 컬러의 스튜디오 키캡',
    unlockClicks: 20000,
    unlockLabel: '누적 20,000 클릭',
    capBg: '#1D4ED8',
    capTop: 'linear-gradient(180deg, #2563EB 0%, #1E40AF 100%)',
    capBorder: '#1E3A8A',
    capShadow: '#172554',
    capBottom: '#1B3785',
    legendColor: '#EFF6FF',
    accentColor: '#2563EB',
    ringColor: '#1D4ED8',
    surfaceTint: '#EFF6FF',
    legendSymbol: 'PULSE',
  },
  {
    id: 'vermilion',
    name: '버밀리온 에디션',
    description: '장인 에디션의 강렬한 매트 레드 스위치 캡',
    unlockClicks: 100000,
    unlockLabel: '누적 100,000 클릭',
    capBg: '#C81E1E',
    capTop: 'linear-gradient(180deg, #E02424 0%, #B91C1C 100%)',
    capBorder: '#991B1B',
    capShadow: '#7F1D1D',
    capBottom: '#9B1C1C',
    legendColor: '#FEF2F2',
    accentColor: '#DC2626',
    ringColor: '#C81E1E',
    surfaceTint: '#FEF2F2',
    legendSymbol: 'APEX',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_click',
    title: '첫 번째 타건',
    description: '시뮬레이터에서 처음으로 클릭했습니다.',
    bonusClicks: 10,
    check: (s) => s.manualClicks >= 1,
    progress: (s) => ({ current: s.manualClicks, target: 1 }),
  },
  {
    id: 'clicks_100',
    title: '워밍업 완료',
    description: '누적 100 클릭 달성',
    bonusClicks: 25,
    check: (s) => s.lifetimeClicks >= 100,
    progress: (s) => ({ current: s.lifetimeClicks, target: 100 }),
  },
  {
    id: 'clicks_1k',
    title: '리듬이 잡힌 손끝',
    description: '누적 1,000 클릭 달성',
    bonusClicks: 150,
    check: (s) => s.lifetimeClicks >= 1000,
    progress: (s) => ({ current: s.lifetimeClicks, target: 1000 }),
  },
  {
    id: 'clicks_10k',
    title: '스튜디오 장인',
    description: '누적 10,000 클릭 달성',
    bonusClicks: 800,
    check: (s) => s.lifetimeClicks >= 10000,
    progress: (s) => ({ current: s.lifetimeClicks, target: 10000 }),
  },
  {
    id: 'clicks_100k',
    title: '전설의 손가락',
    description: '누적 100,000 클릭 달성',
    bonusClicks: 5000,
    check: (s) => s.lifetimeClicks >= 100000,
    progress: (s) => ({ current: s.lifetimeClicks, target: 100000 }),
  },
  {
    id: 'first_crit',
    title: '완벽한 접점',
    description: '처음으로 크리티컬 클릭을 터뜨렸습니다.',
    bonusClicks: 40,
    check: (s) => s.criticalHits >= 1,
    progress: (s) => ({ current: s.criticalHits, target: 1 }),
  },
  {
    id: 'first_auto',
    title: '자동화의 시작',
    description: '첫 번째 자동화 업그레이드 구매',
    bonusClicks: 60,
    check: (s) =>
      UPGRADES.filter((u) => u.category === 'auto').reduce(
        (sum, u) => sum + (s.upgrades[u.id] || 0),
        0
      ) >= 1,
    progress: (s) => ({
      current: UPGRADES.filter((u) => u.category === 'auto').reduce(
        (sum, u) => sum + (s.upgrades[u.id] || 0),
        0
      ),
      target: 1,
    }),
  },
  {
    id: 'cps_8',
    title: '빠른 템포',
    description: '수동 클릭 속도 8 CPS 돌파',
    bonusClicks: 120,
    check: (s) => s.bestManualCps >= 8,
    progress: (s) => ({ current: Math.floor(s.bestManualCps * 10) / 10, target: 8 }),
  },
  {
    id: 'cps_12',
    title: '초고속 연타',
    description: '수동 클릭 속도 12 CPS 돌파',
    bonusClicks: 400,
    check: (s) => s.bestManualCps >= 12,
    progress: (s) => ({ current: Math.floor(s.bestManualCps * 10) / 10, target: 12 }),
  },
  {
    id: 'fever_max',
    title: '오버드라이브',
    description: '피버 콤보 4배 이상 달성',
    bonusClicks: 250,
    check: (s) => s.bestComboMultiplier >= 4,
    progress: (s) => ({ current: s.bestComboMultiplier, target: 4 }),
  },
  {
    id: 'golden_catch',
    title: '황금빛 순간',
    description: '보너스 황금 클릭 오브를 획득했습니다.',
    bonusClicks: 200,
    check: (s) => s.goldenClicks >= 1,
    progress: (s) => ({ current: s.goldenClicks, target: 1 }),
  },
  {
    id: 'first_prestige',
    title: '새로운 사이클',
    description: '첫 번째 환생을 완료하고 스타 코어를 획득했습니다.',
    bonusClicks: 1000,
    check: (s) => s.prestigeCount >= 1,
    progress: (s) => ({ current: s.prestigeCount, target: 1 }),
  },
];

export function createInitialState(): GameState {
  return {
    version: 1,
    clicks: 0,
    runClicks: 0,
    lifetimeClicks: 0,
    manualClicks: 0,
    criticalHits: 0,
    goldenClicks: 0,
    bestManualCps: 0,
    bestComboMultiplier: 1,
    prestigeCount: 0,
    starCores: 0,
    playTimeSeconds: 0,
    upgrades: {},
    unlockedAchievements: [],
    equippedSkin: 'classic',
    soundEnabled: true,
    soundProfile: 'clicky',
    cpsRecords: {},
  };
}

export function getPrestigeMultiplier(starCores: number): number {
  return 1 + starCores * 0.5;
}

export function calcPendingStarCores(runClicks: number): number {
  if (runClicks < PRESTIGE_THRESHOLD) return 0;
  return Math.max(1, Math.floor(Math.sqrt(runClicks / PRESTIGE_THRESHOLD)));
}

export function computeStats(state: GameState) {
  let baseClickPower = 1;
  let baseAutoCps = 0;
  let critChance = 0.05;
  let critMultiplier = 2.0;

  for (const u of UPGRADES) {
    const level = state.upgrades[u.id] || 0;
    if (level <= 0) continue;
    if (u.powerDelta) baseClickPower += u.powerDelta * level;
    if (u.cpsDelta) baseAutoCps += u.cpsDelta * level;
    if (u.critChanceDelta) critChance += u.critChanceDelta * level;
    if (u.critMultDelta) critMultiplier += u.critMultDelta * level;
  }

  critChance = Math.min(0.6, critChance);
  const prestigeMult = getPrestigeMultiplier(state.starCores);

  return {
    baseClickPower,
    clickPower: baseClickPower * prestigeMult,
    baseAutoCps,
    autoCps: baseAutoCps * prestigeMult,
    critChance,
    critMultiplier,
    prestigeMult,
    totalUpgradeLevels: Object.values(state.upgrades).reduce((a, b) => a + b, 0),
  };
}

export function getUpgradeCost(def: UpgradeDef, currentLevel: number, count: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += Math.floor(def.baseCost * Math.pow(def.costGrowth, currentLevel + i));
  }
  return total;
}

export function getMaxAffordable(def: UpgradeDef, currentLevel: number, budget: number): number {
  let count = 0;
  let spent = 0;
  while (count < 250) {
    const nextCost = Math.floor(def.baseCost * Math.pow(def.costGrowth, currentLevel + count));
    if (spent + nextCost > budget) break;
    spent += nextCost;
    count++;
  }
  return count;
}

export function formatNumber(value: number): string {
  const num = Math.floor(value);
  if (num < 10_000) return num.toLocaleString('ko-KR');
  if (num < 1_000_000) return `${(num / 1000).toFixed(1)}K`;
  if (num < 1_000_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (num < 1_000_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  return `${(num / 1_000_000_000_000).toFixed(2)}T`;
}

export function formatDuration(seconds: number): string {
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분 ${s}초`;
  return `${s}초`;
}
