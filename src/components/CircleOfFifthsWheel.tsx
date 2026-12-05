import React from 'react';
import type { NoteName } from '../lib/harmony';

interface CircleOfFifthsWheelProps {
  selectedKey: NoteName;
  onSelectKey: (key: NoteName) => void;
}

const WHEEL_KEYS: Array<{ major: NoteName; minor: string; sig: string }> = [
  { major: 'C', minor: 'Am', sig: '0' },
  { major: 'G', minor: 'Em', sig: '1#' },
  { major: 'D', minor: 'Bm', sig: '2#' },
  { major: 'A', minor: 'F#m', sig: '3#' },
  { major: 'E', minor: 'C#m', sig: '4#' },
  { major: 'B', minor: 'G#m', sig: '5#' },
  { major: 'Gb', minor: 'Ebm', sig: '6b' },
  { major: 'Db', minor: 'Bbm', sig: '5b' },
  { major: 'Ab', minor: 'Fm', sig: '4b' },
  { major: 'Eb', minor: 'Cm', sig: '3b' },
  { major: 'Bb', minor: 'Gm', sig: '2b' },
  { major: 'F', minor: 'Dm', sig: '1b' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeSector(cx: number, cy: number, rInner: number, rOuter: number, startAngle: number, endAngle: number) {
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, endAngle);
  const p3 = polarToCartesian(cx, cy, rInner, endAngle);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  return `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
}

export const CircleOfFifthsWheel: React.FC<CircleOfFifthsWheelProps> = ({
  selectedKey,
  onSelectKey,
}) => {
  const cx = 140;
  const cy = 140;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 280 280" className="h-64 w-64 select-none sm:h-68 sm:w-68" role="img" aria-label="5도권 다이어그램">
        {WHEEL_KEYS.map((item, idx) => {
          const start = idx * 30 - 15;
          const end = idx * 30 + 15;
          const mid = idx * 30;
          const active = item.major === selectedKey;

          const outerPath = describeSector(cx, cy, 82, 130, start, end);
          const innerPath = describeSector(cx, cy, 46, 82, start, end);
          const majorPos = polarToCartesian(cx, cy, 108, mid);
          const minorPos = polarToCartesian(cx, cy, 65, mid);

          return (
            <g
              key={item.major}
              onClick={() => onSelectKey(item.major)}
              className="cursor-pointer transition-opacity hover:opacity-95"
            >
              <path
                d={outerPath}
                fill={active ? '#fbbf24' : '#0f172a'}
                stroke="#334155"
                strokeWidth="1.2"
              />
              <path
                d={innerPath}
                fill={active ? '#38bdf8' : '#1e293b'}
                stroke="#334155"
                strokeWidth="1.2"
              />
              <text
                x={majorPos.x}
                y={majorPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13"
                fontWeight="800"
                fill={active ? '#020617' : '#f8fafc'}
              >
                {item.major}
              </text>
              <text
                x={minorPos.x}
                y={minorPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontWeight="600"
                fill={active ? '#020617' : '#94a3b8'}
              >
                {item.minor}
              </text>
            </g>
          );
        })}

        {/* Center badge */}
        <circle cx={cx} cy={cy} r={44} fill="#020617" stroke="#334155" strokeWidth="1.5" />
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="16" fontWeight="900" fill="#fbbf24">
          {selectedKey}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9.5" fill="#94a3b8">
          조표 {WHEEL_KEYS.find((w) => w.major === selectedKey)?.sig ?? '0'}
        </text>
        <text x={cx} y={cy + 23} textAnchor="middle" fontSize="8.5" fill="#64748b">
          5도권 휠
        </text>
      </svg>
    </div>
  );
};
