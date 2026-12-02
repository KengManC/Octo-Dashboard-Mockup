import React, { useState } from 'react';
import { ArrowRightIcon, DavisAIIcon, ApplicationsIcon, HostsIcon, SmartscapeIcon } from '@dynatrace/strato-icons';
import { Switch } from '@dynatrace/strato-components/forms';
import {
  aiCorrelation,
  appPerformance,
  infraEvents,
  infraHealth,
  journeyKpis,
  journeyLayers,
  topologyEdges,
  topologyNodes,
} from '../data/mockData';
import { useLive } from '../data/useLiveData';
import { Bar, Ring, Sparkline } from '../components/charts';
import { Card, Delta, Dot, HealthBadge, SectionHeader, SourceTag } from '../components/ui';
import { Icon } from '../components/Icon';

const TABS = ['Overview', 'Services', 'Applications', 'Infrastructure', 'AI Insights'] as const;
type Tab = (typeof TABS)[number];

const fmtMs = (ms: number) => (!Number.isFinite(ms) ? '–' : ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);
const fmtK = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n)}`);

export function AiOpsJourney() {
  const [tab, setTab] = useState<Tab>('Overview');
  const show = (...t: Tab[]) => tab === 'Overview' || t.includes(tab);

  return (
    <div className="octo-page">
      <div className="octo-titlebar">
        <div>
          <h1>CIMB Octo</h1>
          <p className="octo-muted">AI Ops | End-to-End Customer Journey</p>
        </div>
        <span className="octo-chip">CIMB OCTO 2</span>
      </div>

      <nav className="octo-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>

      {show('Services') && <ServicesView />}
      {show('Applications', 'Infrastructure', 'AI Insights') && <CorrelatedView tab={tab} />}
    </div>
  );
}

function ServicesView() {
  const live = useLive();
  const k = journeyKpis;
  const tps = live.throughputPerMin;
  return (
    <section className="octo-panel">
      <SectionHeader
        n={1}
        title="Services Based View"
        rest="Customer Journey (End-to-End)"
        desc="Monitor the complete customer journey across front-end, services and backend systems for CIMB Octo 2."
      />
      <div className="octo-flow">
        {journeyLayers.map((l, i) => (
          <React.Fragment key={l.key}>
            <div className="octo-flow-step">
              <span className={`octo-flow-icon ${l.health}`}>
                <Icon name={l.icon} />
              </span>
              <strong>{l.title}</strong>
              <span className="octo-muted small">{l.sub}</span>
              <HealthBadge health={l.health} />
            </div>
            {i < journeyLayers.length - 1 && <span className="octo-flow-arrow" aria-hidden />}
          </React.Fragment>
        ))}
      </div>

      <div className="octo-grid kpi5">
        <Card title="Overall Journey Health">
          <div className="octo-row gap">
            <Ring pct={k.overall.healthy} size={108} stroke={10}>
              <span className="octo-big">{k.overall.healthy}%</span>
              <span className="octo-muted small">Healthy</span>
            </Ring>
            <ul className="octo-legend-list">
              <li><Dot health="healthy" /> Healthy <b>{k.overall.healthy}%</b></li>
              <li><Dot health="risk" /> At Risk <b>{k.overall.risk}%</b></li>
              <li><Dot health="down" /> Down <b>{k.overall.down.toFixed(1)}%</b></li>
            </ul>
          </div>
        </Card>
        <KpiSpark
          title="User Experience"
          value={live.avgResponseSec ? `${live.avgResponseSec.toFixed(2)} s` : k.userExperience.value}
          label={live.avgResponseSec ? 'Avg. Service Response' : k.userExperience.label}
          delta={<Delta value={k.userExperience.delta} good />}
          series={live.responseSeries ?? k.userExperience.series}
          tone="green"
          isLive={!!live.responseSeries}
        />
        <KpiSpark
          title="Service Availability"
          value={k.availability.value}
          label={k.availability.label}
          delta={<Delta value={k.availability.delta} />}
          series={k.availability.series}
          tone="green"
        />
        <KpiSpark
          title="Transaction Volume"
          value={tps ? fmtK(tps) : k.volume.value}
          label={tps ? 'Requests/min' : k.volume.label}
          delta={<Delta value={k.volume.delta} />}
          series={live.throughputSeries ?? k.volume.series}
          tone="blue"
          isLive={!!live.throughputSeries}
        />
        <Card title="Top Customer Journeys" subtitle="(by volume)">
          <ol className="octo-rank">
            {k.topJourneys.map((j, i) => (
              <li key={j.name}>
                <span>{i + 1}. {j.name}</span>
                <Bar pct={j.pct * 2.6} />
                <b>{j.pct}%</b>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </section>
  );
}

function KpiSpark(p: {
  title: string;
  value: string;
  label: string;
  delta: React.ReactNode;
  series: number[];
  tone: 'green' | 'blue';
  isLive?: boolean;
}) {
  const live = useLive();
  return (
    <Card title={p.title} actions={live.enabled ? <SourceTag live={!!p.isLive} /> : undefined}>
      <div className="octo-row between">
        <span className="octo-kpi">{p.value}</span>
        {p.delta}
      </div>
      <span className="octo-muted small">{p.label}</span>
      <Sparkline values={p.series} tone={p.tone} height={48} />
    </Card>
  );
}

function CorrelatedView({ tab }: { tab: Tab }) {
  const live = useLive();
  const [correlate, setCorrelate] = useState(true);
  const rows = live.services ?? appPerformance;
  const infra = live.hosts ?? infraHealth;
  const showApps = tab === 'Overview' || tab === 'Applications';
  const showInfra = tab === 'Overview' || tab === 'Infrastructure' || tab === 'AI Insights';

  return (
    <section className="octo-panel">
      <SectionHeader
        n={2}
        title="AI Ops Correlated View"
        rest="Applications, Components & Infrastructure"
        desc="Automatically correlated view of applications, components and underlying infrastructure with AI-driven insights."
      />
      <div className="octo-grid three">
        {showApps && (
          <Card
            title="Application Performance"
            icon={<ApplicationsIcon />}
            actions={live.enabled ? <SourceTag live={!!live.services} /> : undefined}
          >
            <table className="octo-table">
              <thead>
                <tr>
                  <th>Application / Service</th>
                  <th>Health</th>
                  <th className="r">Response Time</th>
                  <th className="r">Error Rate</th>
                  <th className="r">Throughput</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name}>
                    <td><Dot health={r.health} /> {r.name}</td>
                    <td><HealthBadge health={r.health} /></td>
                    <td className="r">{fmtMs(r.responseMs)}</td>
                    <td className="r">{r.errorRate.toFixed(2)}%</td>
                    <td className="r">{fmtK(r.throughput)}/min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {(showApps || tab === 'AI Insights') && (
          <div className="octo-stack">
            <Card
              title="Component Dependencies"
              icon={<SmartscapeIcon />}
              actions={
                <Switch value={correlate} onChange={setCorrelate}>
                  Show correlation
                </Switch>
              }
            >
              <Topology correlate={correlate} />
            </Card>
            <Card title="AI Ops Insights" subtitle="(Correlation)" icon={<DavisAIIcon />} className="octo-insight">
              <p className="octo-insight-text">+ {aiCorrelation}</p>
              <a className="octo-link" href="#" onClick={(e) => e.preventDefault()}>
                View details <ArrowRightIcon />
              </a>
            </Card>
          </div>
        )}

        {showInfra && (
          <div className="octo-stack">
            <Card
              title="Infrastructure Health"
              icon={<HostsIcon />}
              actions={live.enabled ? <SourceTag live={!!live.hosts} /> : undefined}
            >
              <table className="octo-table">
                <thead>
                  <tr>
                    <th>Infrastructure Layer</th>
                    <th>Health</th>
                    <th className="r">CPU / Memory</th>
                    <th className="r">Latency</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {infra.map((r) => (
                    <tr key={r.layer}>
                      <td><Dot health={r.health} /> {r.layer}</td>
                      <td><HealthBadge health={r.health} /></td>
                      <td className="r">{r.cpu}% / {r.mem}%</td>
                      <td className="r">{fmtMs(r.latencyMs)}</td>
                      <td className={`octo-status ${r.status.toLowerCase()}`}>{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <Card title="Infrastructure Events" subtitle="(AI Highlights)" icon={<DavisAIIcon />}>
              <ul className="octo-events">
                {infraEvents.map((e) => (
                  <li key={e.text}>
                    <Dot health={e.tone} /> <span>{e.text}</span>
                    <span className="octo-muted small">{e.ago}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}

function Topology({ correlate }: { correlate: boolean }) {
  const byId = Object.fromEntries(topologyNodes.map((n) => [n.id, n]));
  return (
    <div className="octo-topo">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {topologyEdges.map(([a, b, hot]) => {
          const A = byId[a];
          const B = byId[b];
          const active = correlate && hot;
          return (
            <line
              key={`${a}-${b}`}
              x1={A.x}
              y1={A.y}
              x2={B.x}
              y2={B.y}
              className={`octo-edge ${active ? 'hot' : ''}`}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      {topologyNodes.map((n) => {
        const dim = correlate && !['octo', 'loans', 'ora'].includes(n.id);
        return (
          <div
            key={n.id}
            className={`octo-node ${n.id === 'octo' ? 'hub' : ''} ${n.y > 85 ? 'below' : ''} ${dim ? 'dim' : ''} ${correlate && n.health !== 'healthy' ? 'alert' : ''}`}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            title={`${n.label} — ${n.health === 'healthy' ? 'Healthy' : 'At Risk'}`}
          >
            <span className={`octo-node-icon tone-${n.tone}`}>
              <Icon name={n.icon} />
            </span>
            <span className="octo-node-label">{n.label}</span>
          </div>
        );
      })}
    </div>
  );
}
