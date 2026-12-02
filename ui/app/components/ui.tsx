import React from 'react';
import { CheckmarkIcon, WarningIcon, CriticalIcon, ArrowUpIcon, ArrowDownIcon } from '@dynatrace/strato-icons';
import type { Health } from '../data/mockData';

export function Card({
  title,
  subtitle,
  icon,
  actions,
  className = '',
  children,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`octo-card ${className}`}>
      {title && (
        <header className="octo-card-head">
          {icon && <span className="octo-card-icon">{icon}</span>}
          <h3>
            {title}
            {subtitle && <span className="octo-muted"> {subtitle}</span>}
          </h3>
          {actions && <div className="octo-card-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function SectionHeader({ n, title, rest, desc }: { n: number; title: string; rest: string; desc: string }) {
  return (
    <div className="octo-section-head">
      <span className="octo-step">{n}</span>
      <div>
        <h2>
          <strong>{title}</strong> — {rest}
        </h2>
        <p>{desc}</p>
      </div>
    </div>
  );
}

const healthLabel: Record<Health, string> = { healthy: 'Healthy', risk: 'At Risk', down: 'Down' };

export function HealthBadge({ health, label }: { health: Health; label?: string }) {
  const I = health === 'healthy' ? CheckmarkIcon : health === 'risk' ? WarningIcon : CriticalIcon;
  return (
    <span className={`octo-health ${health}`}>
      <span className="octo-health-icon">
        <I />
      </span>
      {label ?? healthLabel[health]}
    </span>
  );
}

export function Dot({ health }: { health: Health | 'info' }) {
  return <span className={`octo-dot ${health}`} />;
}

/**
 * Trend delta. `good` decides colour; direction comes from the sign.
 * e.g. response time -8.7% is good (green, arrow down).
 */
export function Delta({ value, unit = '%', good, suffix }: { value: number; unit?: string; good?: boolean; suffix?: string }) {
  const isGood = good ?? value >= 0;
  const A = value < 0 ? ArrowDownIcon : ArrowUpIcon;
  return (
    <span className={`octo-delta ${isGood ? 'good' : 'bad'}`}>
      <A /> {Math.abs(value)}
      {unit}
      {suffix && <span className="octo-muted"> {suffix}</span>}
    </span>
  );
}

export function SourceTag({ live }: { live: boolean }) {
  return <span className={`octo-src ${live ? 'live' : ''}`}>{live ? 'Live · Grail' : 'Mock'}</span>;
}
