import React from 'react';
import { InformationIcon, DavisAIIcon, CheckmarkIcon, WarningIcon, CriticalIcon } from '@dynatrace/strato-icons';
import { Button } from '@dynatrace/strato-components/buttons';
import {
  accountSummary,
  businessTx,
  davisInsight,
  execInfra,
  execKpis,
  loginPerf,
  mobileExperience,
  mobileJourney,
  qrPay,
  satisfaction,
  topIssues,
  type Health,
} from '../data/mockData';
import { useLive } from '../data/useLiveData';
import { Bar, Donut, Ring, Sparkline, TimeChart, type Tone } from '../components/charts';
import { Card, Delta, SourceTag } from '../components/ui';
import { Icon } from '../components/Icon';

const Info = () => (
  <span className="octo-info" title="Mocked business metric">
    <InformationIcon />
  </span>
);
const timeLabels = ['11:00', '11:15', '11:30', '11:45'];

export function ExecutiveDashboard() {
  const live = useLive();
  const issues = live.problems ?? topIssues;

  return (
    <div className="octo-page">
      <div className="octo-titlebar">
        <div>
          <h1>Octo Mobile App — Executive Dashboard</h1>
          <p className="octo-muted">Business, experience and service health for the Octo mobile banking app</p>
        </div>
      </div>

      {/* KPI strip */}
      <div className="octo-grid kpi7">
        {execKpis.map((k) => (
          <Card key={k.title} title={k.title} className="octo-kpi-card">
            <span className="octo-kpi xl">{k.value}</span>
            <Delta value={k.delta} good={k.good} suffix="vs last 1 hour" />
            <Sparkline values={k.series} tone={k.tone as Tone} height={34} />
          </Card>
        ))}
        <Card title="Customer Satisfaction" className="octo-kpi-card center">
          <Ring pct={(satisfaction.score / satisfaction.max) * 100} size={88} stroke={7} remainderTone="track">
            <span className="octo-big">
              {satisfaction.score}
              <small>/{satisfaction.max}</small>
            </span>
          </Ring>
          <Delta value={satisfaction.delta} unit="" suffix="vs last 1 hour" />
        </Card>
      </div>

      {/* Journey + issues */}
      <div className="octo-grid journey">
        <Card title={<>Customer Journey <Info /></>}>
          <div className="octo-mjourney">
            {mobileJourney.map((s, i) => (
              <React.Fragment key={s.step}>
                <div className="octo-mstep">
                  <div className="octo-row gap-sm">
                    <span className="octo-mstep-icon">
                      <Icon name={s.icon} />
                    </span>
                    <div>
                      <strong>{s.step}</strong>
                      <span className="octo-muted small block">{s.users} Users</span>
                    </div>
                  </div>
                  <span className="octo-mstep-time">{s.time}</span>
                  <span className="octo-mstep-ok">{s.success != null ? `${s.success}%` : ' '}</span>
                </div>
                {i < mobileJourney.length - 1 && <span className="octo-mjourney-arrow">›</span>}
              </React.Fragment>
            ))}
          </div>
          <div className="octo-legend">
            <i style={{ background: 'var(--octo-blue)' }} /> Response Time (s)
            <i style={{ background: 'var(--octo-green)', marginLeft: 16 }} /> Success Rate (%)
          </div>
        </Card>

        <Card
          title="Top Issues"
          subtitle={live.problems ? '(Active problems, last 2 hours)' : '(Last 1 hour)'}
          actions={live.enabled ? <SourceTag live={!!live.problems} /> : undefined}
        >
          <table className="octo-table compact">
            <thead>
              <tr>
                <th />
                <th className="r">Impact</th>
                <th className="r">Affected Users</th>
              </tr>
            </thead>
            <tbody>
              {issues.length === 0 && (
                <tr>
                  <td colSpan={3} className="octo-muted">No active problems — all good.</td>
                </tr>
              )}
              {issues.map((p) => (
                <tr key={p.title}>
                  <td>
                    <span className={`octo-sev ${p.impact.toLowerCase()}`}>
                      {p.impact === 'Low' ? <WarningIcon /> : <CriticalIcon />}
                    </span>
                    {p.title}
                  </td>
                  <td className={`r octo-impact ${p.impact.toLowerCase()}`}>{p.impact}</td>
                  <td className="r">{p.affected}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a className="octo-link" href="#" onClick={(e) => e.preventDefault()}>View all problems</a>
        </Card>
      </div>

      {/* Login / Account summary / QR pay */}
      <div className="octo-grid three">
        <Card title={<>Login Performance <Info /></>}>
          <div className="octo-row gap">
            <Ring pct={loginPerf.breakdown[0].pct} size={110} stroke={10}>
              <span className="octo-big">{loginPerf.total}</span>
              <span className="octo-muted small">Total Logins</span>
            </Ring>
            <ul className="octo-legend-list wide">
              {loginPerf.breakdown.map((b) => (
                <li key={b.label}>
                  <span className="octo-sw" style={{ background: `var(--octo-${b.tone})` }} /> {b.label}
                  <b>
                    {b.pct}% <span className="octo-muted">({b.count})</span>
                  </b>
                </li>
              ))}
            </ul>
          </div>
          <h4 className="octo-subhead">Login Response Time (s)</h4>
          <TimeChart
            values={loginPerf.responseSeries}
            yMax={4}
            yTicks={[0, 1, 2, 3, 4]}
            xLabels={timeLabels}
            legend="Response Time (s)"
          />
        </Card>

        <Card title={<>Account Summary Performance <Info /></>}>
          <div className="octo-tri">
            <Metric label="Avg. Load Time" value={accountSummary.loadTime.value} delta={<Delta value={accountSummary.loadTime.delta} good />} />
            <Metric label="Success Rate" value={accountSummary.successRate.value} delta={<Delta value={accountSummary.successRate.delta} />} />
            <Metric label="Users" value={accountSummary.users.value} delta={<Delta value={accountSummary.users.delta} />} />
          </div>
          <h4 className="octo-subhead">Backend Breakdown (Top 5)</h4>
          <div className="octo-hbars">
            <div className="octo-hbars-head">
              <span>Service</span>
              <span>Response Time (s)</span>
            </div>
            {accountSummary.backend.map((b) => (
              <div className="octo-hbar" key={b.name}>
                <span>{b.name}</span>
                <Bar pct={(b.ms / 2) * 100} tone="purple" thin />
                <b>{b.ms.toFixed(2)}</b>
              </div>
            ))}
            <div className="octo-hbar-axis">
              {[0, 0.5, 1.0, 1.5, 2.0].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card title={<>QR Pay Performance <Info /></>}>
          <div className="octo-tri">
            <Metric label="Success Rate" value={qrPay.successRate.value} delta={<Delta value={qrPay.successRate.delta} />} />
            <Metric label="Total Transactions" value={qrPay.total.value} delta={<Delta value={qrPay.total.delta} />} />
            <Metric label="Avg. Payment Time" value={qrPay.avgTime.value} delta={<Delta value={qrPay.avgTime.delta} good />} />
          </div>
          <div className="octo-split">
            <div>
              <h4 className="octo-subhead">Success vs Failure</h4>
              <div className="octo-row gap">
                <Ring pct={qrPay.success.pct} size={100} stroke={10}>
                  <span className="octo-mid">{qrPay.success.pct}%</span>
                </Ring>
                <ul className="octo-legend-list small">
                  <li><span className="octo-sw" style={{ background: 'var(--octo-green)' }} /> Success<br />{qrPay.success.pct}% ({qrPay.success.count})</li>
                  <li><span className="octo-sw" style={{ background: 'var(--octo-pink)' }} /> Failed<br />{qrPay.failed.pct}% ({qrPay.failed.count})</li>
                </ul>
              </div>
            </div>
            <div>
              <h4 className="octo-subhead">Payment Time (s)</h4>
              <TimeChart
                values={qrPay.paymentSeries}
                tone="purple"
                height={110}
                yMax={8}
                yTicks={[0, 2, 4, 6, 8]}
                xLabels={timeLabels}
                legend="Payment Time (s)"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Mobile experience / Business tx / Infra / Davis */}
      <div className="octo-grid four">
        <Card title={<>Mobile Experience <Info /></>}>
          <div className="octo-tri">
            <Metric label="Crash Free Sessions" value={mobileExperience.crashFree.value} delta={<Delta value={mobileExperience.crashFree.delta} />} />
            <Metric label="Avg. App Start Time" value={mobileExperience.appStart.value} delta={<Delta value={mobileExperience.appStart.delta} good />} />
            <Metric label="ANR Rate (Android)" value={mobileExperience.anr.value} delta={<Delta value={mobileExperience.anr.delta} good />} />
          </div>
          <div className="octo-split">
            <div>
              <h4 className="octo-subhead">Top Devices by Crash Rate</h4>
              {mobileExperience.devices.map((d) => (
                <div className="octo-hbar device" key={d.name}>
                  <span>{d.name}</span>
                  <Bar pct={(d.pct / 0.4) * 100} tone="purple" thin />
                  <b>{d.pct.toFixed(2)}%</b>
                </div>
              ))}
            </div>
            <div>
              <h4 className="octo-subhead">Sessions by OS</h4>
              <div className="octo-os">
                <Donut
                  size={84}
                  stroke={14}
                  segments={mobileExperience.os.map((o, i) => ({
                    value: o.pct,
                    label: o.name,
                    tone: (['purple', 'blue', 'pink'] as Tone[])[i],
                  }))}
                />
                <ul className="octo-legend-list small">
                  {mobileExperience.os.map((o, i) => (
                    <li key={o.name}>
                      <span className="octo-sw round" style={{ background: `var(--octo-${['purple', 'blue', 'pink'][i]})` }} /> {o.name}
                      <b>{o.pct}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Card>

        <Card title={<>Business Transactions Overview <Info /></>}>
          <table className="octo-table compact">
            <thead>
              <tr>
                <th>Transaction</th>
                <th className="r">Success Rate</th>
                <th className="r">Total Count</th>
                <th className="r">Avg. Response Time</th>
              </tr>
            </thead>
            <tbody>
              {businessTx.map((t) => (
                <tr key={t.name}>
                  <td>
                    <span className="octo-tx-icon"><Icon name={t.icon} /></span> {t.name}
                  </td>
                  <td className="r octo-good">{t.success}%</td>
                  <td className="r">{t.count}</td>
                  <td className="r">{t.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a className="octo-link" href="#" onClick={(e) => e.preventDefault()}>View all transactions</a>
        </Card>

        <Card title={<>Infrastructure Health <Info /></>} actions={live.enabled ? <SourceTag live={!!live.hosts} /> : undefined}>
          <table className="octo-table compact">
            <thead>
              <tr>
                <th>Component</th>
                <th>Health</th>
                <th className="r">CPU</th>
                <th className="r">Memory</th>
                <th className="r">Response Time</th>
              </tr>
            </thead>
            <tbody>
              {(live.hosts
                ? live.hosts.map((h) => ({ name: h.layer, health: h.health, cpu: h.cpu, mem: h.mem, rt: '–' }))
                : execInfra
              ).map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td><HealthIcon health={r.health} /></td>
                  <td className="r">{r.cpu}%</td>
                  <td className="r">{r.mem}%</td>
                  <td className="r">{r.rt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Davis AI Insights" icon={<DavisAIIcon />} className="octo-davis">
          <strong className="block">{davisInsight.title}</strong>
          <p className="octo-muted">{davisInsight.body}</p>
          <p>{davisInsight.impact}</p>
          <Button variant="accent" color="primary" width="full">
            View analysis
          </Button>
          <a className="octo-link center" href="#" onClick={(e) => e.preventDefault()}>
            All Davis Insights ({davisInsight.count})
          </a>
        </Card>
      </div>
    </div>
  );
}

function Metric({ label, value, delta }: { label: string; value: string; delta: React.ReactNode }) {
  return (
    <div className="octo-metric">
      <span className="octo-muted small">{label}</span>
      <span className="octo-kpi">{value}</span>
      {delta}
    </div>
  );
}

function HealthIcon({ health }: { health: Health }) {
  const I = health === 'healthy' ? CheckmarkIcon : health === 'risk' ? WarningIcon : CriticalIcon;
  return (
    <span className={`octo-health-icon solo ${health}`} title={health}>
      <I />
    </span>
  );
}
