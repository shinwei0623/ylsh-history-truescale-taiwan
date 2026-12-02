import { AgeStyle } from '../types';

export interface AgeThemeConfig {
  id: AgeStyle;
  label: string;
  shortLabel: string;
  subtitle: string;
  pageBgClass: string;
  headerBg: string;
  headerBorder: string;
  panelBg: string;
  panelBorder: string;
  mutedSurfaceBg: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentBgHover: string;
  accentText: string;
  accentRing: string;
  accentSoftBg: string;
  fontHeadingClass: string;
  mapOceanFill: string;
  mapOceanStroke: string;
  mapLandFill: string;
  mapLandHoverFill: string;
  mapLandStroke: string;
  mapGraticuleStroke: string;
  mapEquatorStroke: string;
  taiwanFill: string;
  taiwanStroke: string;
  compareFill: string;
  compareStroke: string;
  tissotStroke: string;
  tissotFill: string;
  sliderTrackBg: string;
  sliderThumbClass: string;
  heroCaption: string;
}

export const AGE_THEMES: Record<AgeStyle, AgeThemeConfig> = {
  [AgeStyle.Elementary]: {
    id: AgeStyle.Elementary,
    label: '國小 · 卡皮扒拉探索',
    shortLabel: '國小萌趣',
    subtitle: '跟著水豚君與角落小島夥伴，用放大鏡比一比台灣到底有多大！',
    pageBgClass: 'bg-capybara-paper text-[#433023]',
    headerBg: 'bg-[#FFFDF7]/95',
    headerBorder: 'border-[#E7D8C3]',
    panelBg: 'bg-[#FFFDF9]',
    panelBorder: 'border-[#E7D8C3]',
    mutedSurfaceBg: 'bg-[#F6EFE2]',
    textPrimary: 'text-[#3F2C1E]',
    textSecondary: 'text-[#6A513E]',
    textMuted: 'text-[#8C725D]',
    accentBg: 'bg-[#D97706]',
    accentBgHover: 'hover:bg-[#B45309]',
    accentText: 'text-[#B45309]',
    accentRing: 'focus-visible:ring-[#D97706]',
    accentSoftBg: 'bg-[#FEF3C7]',
    fontHeadingClass: 'font-bold tracking-tight',
    mapOceanFill: '#E1F2F4',
    mapOceanStroke: '#9CC7CE',
    mapLandFill: '#EFE4CA',
    mapLandHoverFill: '#E5D3AC',
    mapLandStroke: '#C3AE88',
    mapGraticuleStroke: 'rgba(130, 165, 173, 0.35)',
    mapEquatorStroke: '#6D9E75',
    taiwanFill: '#F59E0B',
    taiwanStroke: '#78350F',
    compareFill: '#6D9E75',
    compareStroke: '#2D5236',
    tissotStroke: '#D97706',
    tissotFill: 'rgba(245, 158, 11, 0.14)',
    sliderTrackBg: '#E7D8C3',
    sliderThumbClass: '[&::-webkit-slider-thumb]:bg-[#D97706]',
    heroCaption: '台灣一直沒有變胖，是地圖上的高緯度放大鏡把它照大了！',
  },
  [AgeStyle.Junior]: {
    id: AgeStyle.Junior,
    label: '國中 · 地理課本圖解',
    shortLabel: '國中課本',
    subtitle: '對照國中地理經緯度與地圖投影單元，掌握等角與等積投影的核心原理。',
    pageBgClass: 'bg-[#F8FAFC] bg-textbook-grid text-slate-900',
    headerBg: 'bg-white/95',
    headerBorder: 'border-slate-200',
    panelBg: 'bg-white',
    panelBorder: 'border-slate-200',
    mutedSurfaceBg: 'bg-slate-50',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-500',
    accentBg: 'bg-[#0284C7]',
    accentBgHover: 'hover:bg-[#0369A1]',
    accentText: 'text-[#0284C7]',
    accentRing: 'focus-visible:ring-[#0284C7]',
    accentSoftBg: 'bg-[#E0F2FE]',
    fontHeadingClass: 'font-bold tracking-tight',
    mapOceanFill: '#DCEEFB',
    mapOceanStroke: '#93C5FD',
    mapLandFill: '#EAE7DD',
    mapLandHoverFill: '#DDD6C5',
    mapLandStroke: '#94A3B8',
    mapGraticuleStroke: 'rgba(2, 132, 199, 0.18)',
    mapEquatorStroke: '#DC2626',
    taiwanFill: '#EA580C',
    taiwanStroke: '#7C2D12',
    compareFill: '#0284C7',
    compareStroke: '#0C4A6E',
    tissotStroke: '#DC2626',
    tissotFill: 'rgba(220, 38, 38, 0.10)',
    sliderTrackBg: '#CBD5E1',
    sliderThumbClass: '[&::-webkit-slider-thumb]:bg-[#0284C7]',
    heroCaption: '緯度越高，麥卡托投影的橫向與縱向比例尺同步放大：面積失真達 sec²(φ)。',
  },
  [AgeStyle.High]: {
    id: AgeStyle.High,
    label: '高中 · 中世紀航海捲軸',
    shortLabel: '高中捲軸',
    subtitle: '1569 墨卡托海圖與球面微分幾何：探索方位角、等積變換與歷史疆域尺度。',
    pageBgClass: 'bg-parchment-scroll text-[#2C1E14]',
    headerBg: 'bg-[#EFE3C8]/95',
    headerBorder: 'border-[#C5B086]',
    panelBg: 'bg-[#F7EEDB]',
    panelBorder: 'border-[#C5B086]',
    mutedSurfaceBg: 'bg-[#EADBBF]',
    textPrimary: 'text-[#2C1E14]',
    textSecondary: 'text-[#4E3826]',
    textMuted: 'text-[#73573E]',
    accentBg: 'bg-[#8B261D]',
    accentBgHover: 'hover:bg-[#6E1C15]',
    accentText: 'text-[#8B261D]',
    accentRing: 'focus-visible:ring-[#8B261D]',
    accentSoftBg: 'bg-[#F2D9D0]',
    fontHeadingClass: 'font-serif-medieval font-bold tracking-wide',
    mapOceanFill: '#E9DCC0',
    mapOceanStroke: '#9C8256',
    mapLandFill: '#D7C39B',
    mapLandHoverFill: '#CBB181',
    mapLandStroke: '#80643F',
    mapGraticuleStroke: 'rgba(110, 82, 46, 0.25)',
    mapEquatorStroke: '#8B261D',
    taiwanFill: '#991B1B',
    taiwanStroke: '#450A0A',
    compareFill: '#1E4E5F',
    compareStroke: '#0F2A34',
    tissotStroke: '#856404',
    tissotFill: 'rgba(133, 100, 4, 0.13)',
    sliderTrackBg: '#C5B086',
    sliderThumbClass: '[&::-webkit-slider-thumb]:bg-[#8B261D]',
    heroCaption: '球面無法無失真地展開於平面（高斯絕妙定理）；麥卡托為保航向等角，遂以高緯面積膨脹為代價。',
  },
};
