import React, { useId, useState } from 'react';

export type Tone = 'green' | 'blue' | 'purple' | 'amber' | 'red' | 'pink' | 'teal' | 'track';

export const toneVar = (t: string) => `var(--octo-${t})`;

function path(values: number[], w: number, h: number, pad = 2, min?: number, max?: number) {
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values);
  const span = hi - lo || 1;
  const step = w / Math.max(1, values.length - 1);
  const pts = values.map((v, i) => [i * step, pad + (h - pad * 2) * (1 - (v - lo) / span)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return { line, area: `${line} L${w},${h} L0,${h} Z`, pts };
}

/** Filled sparkline that stretches to its container width. */
export function Sparkline({ values, tone = 'green', height = 44 }: { values: number[]; tone?: Tone; height?: number }) {
  const id = useId().replace(/:/g, '');
  const w = 200;
  const { line, area } = path(values, w, height);
  return (
    <svg className="octo-spark" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" style={{ height }} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={toneVar(tone)} stopOpacity="0.35" />
          <stop offset="100%" stopColor={toneVar(tone)} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#g${id})`} />
      <path d={line} fill="none" stroke={toneVar(tone)} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Single-value ring gauge (e.g. 99.9% healthy, 4.6/5 CSAT). */
export function Ring({
  pct,
  size = 104,
  stroke = 9,
  tone = 'green',
  remainderTone = 'red',
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  tone?: Tone;
  remainderTone?: Tone;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(100, pct) / 100) * c;
  return (
    <div className="octo-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={toneVar(remainderTone)} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={toneVar(tone)}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="octo-ring-label">{children}</div>
    </div>
  );
}

/** Multi-segment donut. */
export function Donut({
  segments,
  size = 96,
  stroke = 16,
  children,
}: {
  segments: Array<{ value: number; tone: Tone; label: string }>;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let offset = 0;
  return (
    <div className="octo-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img">
        {segments.map((s) => {
          const len = (s.value / total) * c;
          const gap = segments.length > 1 && len > 3 ? 2 : 0;
          const el = (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={toneVar(s.tone)}
              strokeWidth={stroke}
              strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            >
              <title>{`${s.label}: ${s.value}%`}</title>
            </circle>
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="octo-ring-label">{children}</div>
    </div>
  );
}

/** Time series with y-axis ticks, x-axis labels and a hover readout. */
export function TimeChart({
  values,
  tone = 'blue',
  height = 130,
  yMax,
  yTicks,
  xLabels,
  unit = 's',
  legend,
}: {
  values: number[];
  tone?: Tone;
  height?: number;
  yMax: number;
  yTicks: number[];
  xLabels: string[];
  unit?: string;
  legend: string;
}) {
  const id = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const w = 400;
  const { line, area, pts } = path(values, w, height, 0, 0, yMax);
  return (
    <div className="octo-timechart">
      <div className="octo-timechart-body">
        <div className="octo-yaxis" style={{ height }}>
          {[...yTicks].reverse().map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div
          className="octo-plot"
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const i = Math.round(((e.clientX - rect.left) / rect.width) * (values.length - 1));
            setHover(Math.max(0, Math.min(values.length - 1, i)));
          }}
        >
          <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" style={{ height }} aria-label={legend} role="img">
            <defs>
              <linearGradient id={`t${id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={toneVar(tone)} stopOpacity="0.28" />
                <stop offset="100%" stopColor={toneVar(tone)} stopOpacity="0" />
              </linearGradient>
            </defs>
            {yTicks.map((t) => (
              <line
                key={t}
                x1="0"
                x2={w}
                y1={height * (1 - t / yMax)}
                y2={height * (1 - t / yMax)}
                className="octo-gridline"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={area} fill={`url(#t${id})`} />
            <path d={line} fill="none" stroke={toneVar(tone)} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            {hover !== null && (
              <line
                x1={pts[hover][0]}
                x2={pts[hover][0]}
                y1="0"
                y2={height}
                className="octo-crosshair"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
          {hover !== null && (
            <div className="octo-tip" style={{ left: `${(hover / (values.length - 1)) * 100}%` }}>
              {values[hover].toFixed(2)} {unit}
            </div>
          )}
          <div className="octo-xaxis">
            {xLabels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="octo-legend">
        <i style={{ background: toneVar(tone) }} /> {legend}
      </div>
    </div>
  );
}

/** Horizontal bar used in rankings / breakdowns. */
export function Bar({ pct, tone = 'blue', thin }: { pct: number; tone?: Tone; thin?: boolean }) {
  return (
    <div className={`octo-bar ${thin ? 'thin' : ''}`}>
      <div style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: toneVar(tone) }} />
    </div>
  );
}
