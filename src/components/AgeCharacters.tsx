import React from 'react';
import { AgeStyle } from '../types';

interface AgeBuddyProps {
  ageStyle: AgeStyle;
  multiplier: number;
}

/**
 * Custom crisp SVG illustrations tailored to each educational age level:
 * - Elementary: Cute Capybara with Yuzu on head + cozy Sumikko-style island buddy
 * - Junior: Clean textbook geometric sphere-to-cylinder projection diagram
 * - High: Ornate 16th-century Compass Rose & heraldic emblem
 */
export const AgeCompanionGraphic: React.FC<AgeBuddyProps> = ({ ageStyle, multiplier }) => {
  if (ageStyle === AgeStyle.Elementary) {
    const isSurprised = multiplier >= 2.5;
    return (
      <div className="flex items-center gap-3">
        <svg
          width="64"
          height="64"
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          {/* Soft cream circle backdrop */}
          <circle cx="40" cy="42" r="34" fill="#FEF3C7" stroke="#E7D8C3" strokeWidth="2" />
          {/* Capybara ears */}
          <ellipse cx="24" cy="28" rx="5" ry="6" fill="#9C6B43" stroke="#5C3A21" strokeWidth="2" />
          <ellipse cx="52" cy="28" rx="5" ry="6" fill="#9C6B43" stroke="#5C3A21" strokeWidth="2" />
          {/* Capybara chubby body/head */}
          <rect
            x="17"
            y="27"
            width="44"
            height="36"
            rx="18"
            fill="#B78355"
            stroke="#5C3A21"
            strokeWidth="2.2"
          />
          {/* Snout patch */}
          <ellipse cx="39" cy="49" rx="13" ry="9" fill="#D5A678" />
          {/* Nose & happy/surprised mouth */}
          <ellipse cx="39" cy="45" rx="3.5" ry="2.2" fill="#4A2E19" />
          {isSurprised ? (
            <circle cx="39" cy="52" r="2.8" fill="#4A2E19" />
          ) : (
            <path
              d="M35 51 Q39 54.5 43 51"
              stroke="#4A2E19"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          {/* Eyes */}
          <circle cx="29" cy="40" r="2.3" fill="#3A2210" />
          <circle cx="49" cy="40" r="2.3" fill="#3A2210" />
          {/* Rosy cheeks */}
          <ellipse cx="24" cy="45" rx="3.5" ry="2" fill="#F59E0B" fillOpacity="0.45" />
          <ellipse cx="54" cy="45" rx="3.5" ry="2" fill="#F59E0B" fillOpacity="0.45" />
          {/* Yuzu orange on top of capybara head */}
          <circle cx="39" cy="21" r="7.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
          <path d="M39 13.5 C41 10, 46 11, 44 14.5 Z" fill="#6D9E75" stroke="#2D5236" strokeWidth="1.2" />
          {/* Tiny Sumikko-style round green buddy on the side */}
          <circle cx="66" cy="58" r="10" fill="#B8D8BA" stroke="#4D7250" strokeWidth="1.8" />
          <circle cx="63.5" cy="57" r="1.2" fill="#2D4630" />
          <circle cx="68.5" cy="57" r="1.2" fill="#2D4630" />
          <path d="M64.5 60 Q66 61.5 67.5 60" stroke="#2D4630" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#92400E]">水豚探險隊小提醒</p>
          <p className="text-xs leading-relaxed text-[#6A513E]">
            {isSurprised
              ? '哇！放大鏡倍率超高！但台灣實際的番薯身體一點都沒變胖喔！'
              : '試著把橘色的台灣小島拖到最北邊或最南邊，看看放大鏡怎麼變化！'}
          </p>
        </div>
      </div>
    );
  }

  if (ageStyle === AgeStyle.Junior) {
    return (
      <div className="flex items-center gap-3">
        <svg
          width="56"
          height="56"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          {/* Textbook cylinder-around-sphere projection schematic */}
          <rect x="10" y="8" width="44" height="48" rx="2" fill="#EFF6FF" stroke="#0284C7" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="32" cy="32" r="17" fill="#DBEAFE" stroke="#0369A1" strokeWidth="1.8" />
          <ellipse cx="32" cy="32" rx="17" ry="6" stroke="#0284C7" strokeWidth="1.2" />
          <ellipse cx="32" cy="22" rx="13.5" ry="4" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="2 2" />
          <line x1="32" y1="32" x2="54" y2="16" stroke="#DC2626" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="2" fill="#0369A1" />
        </svg>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#0369A1]">地理課本核心公式</p>
          <p className="text-xs leading-relaxed text-slate-600">
            麥卡托投影：<span className="font-mono-tabular font-semibold text-slate-800">線性比例 = sec(φ)</span>，面積膨脹為平方倍 <span className="font-mono-tabular font-semibold text-[#DC2626]">sec²(φ)</span>。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <svg
        width="56"
        height="56"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="32" cy="32" r="27" fill="#EADBBF" stroke="#80643F" strokeWidth="1.5" />
        <circle cx="32" cy="32" r="21" stroke="#9E7B2F" strokeWidth="1" strokeDasharray="2 2" />
        {/* Compass Rose 4 main points */}
        <polygon points="32,7 36,28 32,32 28,28" fill="#8B261D" />
        <polygon points="32,57 36,36 32,32 28,36" fill="#4E3826" />
        <polygon points="57,32 36,36 32,32 36,28" fill="#856404" />
        <polygon points="7,32 28,36 32,32 28,28" fill="#4E3826" />
        <circle cx="32" cy="32" r="3" fill="#F4ECD8" stroke="#8B261D" strokeWidth="1.5" />
      </svg>
      <div className="min-w-0">
        <p className="font-serif-medieval text-xs font-bold text-[#8B261D]">
          墨卡托正形海圖推導 · 1569
        </p>
        <p className="text-xs leading-relaxed text-[#4E3826]">
          為維持等角航向（dλ / dψ = tan α），經緯張量於緯度 φ 皆須乘以 sec(φ)，故微分面積 dA′ = sec²(φ) dA。
        </p>
      </div>
    </div>
  );
};

export const CompassRoseWatermark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <circle cx="60" cy="60" r="52" stroke="#80643F" strokeWidth="1.2" strokeOpacity="0.65" />
    <circle cx="60" cy="60" r="46" stroke="#80643F" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.6" />
    {/* Minor diagonal points */}
    <polygon points="94,26 65,55 60,60 65,65" fill="#9E7B2F" fillOpacity="0.45" />
    <polygon points="26,94 55,65 60,60 55,55" fill="#9E7B2F" fillOpacity="0.45" />
    <polygon points="26,26 55,55 60,60 65,55" fill="#9E7B2F" fillOpacity="0.45" />
    <polygon points="94,94 65,65 60,60 55,65" fill="#9E7B2F" fillOpacity="0.45" />
    {/* Major cardinal points */}
    <polygon points="60,8 67,53 60,60 53,53" fill="#8B261D" fillOpacity="0.85" />
    <polygon points="60,112 67,67 60,60 53,67" fill="#4E3826" fillOpacity="0.75" />
    <polygon points="112,60 67,67 60,60 67,53" fill="#4E3826" fillOpacity="0.75" />
    <polygon points="8,60 53,67 60,60 53,53" fill="#4E3826" fillOpacity="0.75" />
    <circle cx="60" cy="60" r="5" fill="#F4ECD8" stroke="#8B261D" strokeWidth="1.5" />
    <text x="56" y="6" fontSize="9" fill="#8B261D" fontFamily="Cinzel, serif" fontWeight="700">
      N
    </text>
  </svg>
);
