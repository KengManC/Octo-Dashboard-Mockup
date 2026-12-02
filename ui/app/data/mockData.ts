/**
 * Mocked data for the Octo dashboards. Everything here is static/seeded so the
 * app renders identically in any environment. When "Live data" is switched on,
 * selected widgets are overridden with Grail data (see useLiveData.ts).
 */

export type Health = 'healthy' | 'risk' | 'down';

/** Deterministic pseudo-random series so charts look organic but stable. */
export function series(seed: number, n: number, base: number, amp: number, trend = 0): number[] {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: n }, (_, i) => {
    const wave = Math.sin(i / 2.2 + seed) * amp * 0.5;
    return Math.max(0, base + wave + (rnd() - 0.5) * amp * 0.6 + trend * i);
  });
}

/* ------------------------------------------------------------------ */
/* View 1 — AI Ops End-to-End Customer Journey                         */
/* ------------------------------------------------------------------ */

export const journeyLayers = [
  { key: 'journey', icon: 'user', title: 'Customer Journey', sub: 'Digital Banking (Octo 2)', health: 'healthy' as Health },
  { key: 'frontend', icon: 'monitor', title: 'Front End / Channels', sub: 'Web / Mobile / API Gateway', health: 'healthy' as Health },
  { key: 'business', icon: 'gear', title: 'Business Services', sub: 'Octo 2 Services', health: 'healthy' as Health },
  { key: 'app', icon: 'cube', title: 'Application Layer', sub: 'Core Banking | Payments | Loans', health: 'risk' as Health },
  { key: 'middleware', icon: 'share', title: 'Middleware', sub: 'ESB | MQ | Integration', health: 'healthy' as Health },
  { key: 'db', icon: 'db', title: 'Databases', sub: 'Oracle | DB2 | Other', health: 'risk' as Health },
  { key: 'external', icon: 'cloud', title: 'External Services', sub: '3rd Party | Payment Networks', health: 'healthy' as Health },
];

export const journeyKpis = {
  overall: { healthy: 99.9, risk: 0.1, down: 0.0 },
  userExperience: { value: '1.2 s', label: 'Avg. Load Time', delta: -28, series: series(3, 40, 1.2, 0.35) },
  availability: { value: '99.98%', label: 'Total Services', delta: 0.02, series: series(7, 40, 99.97, 0.02) },
  volume: { value: '45.2 K', label: 'Transactions/min', delta: 12, series: series(11, 40, 38, 9, 0.25) },
  topJourneys: [
    { name: 'Login & Access', pct: 32 },
    { name: 'Funds Transfer', pct: 24 },
    { name: 'Bill Payment', pct: 18 },
    { name: 'Account Inquiry', pct: 14 },
    { name: 'Others', pct: 12 },
  ],
};

export interface AppPerfRow {
  name: string;
  health: Health;
  responseMs: number;
  errorRate: number;
  throughput: number; // req/min
}

export const appPerformance: AppPerfRow[] = [
  { name: 'Octo 2 Portal (Web)', health: 'healthy', responseMs: 1100, errorRate: 0.01, throughput: 12400 },
  { name: 'Mobile App (iOS/Android)', health: 'healthy', responseMs: 1300, errorRate: 0.02, throughput: 8700 },
  { name: 'API Gateway', health: 'healthy', responseMs: 280, errorRate: 0.01, throughput: 15200 },
  { name: 'Core Banking Service', health: 'healthy', responseMs: 420, errorRate: 0.02, throughput: 9800 },
  { name: 'Payments Service', health: 'healthy', responseMs: 510, errorRate: 0.03, throughput: 6700 },
  { name: 'Loans Service', health: 'risk', responseMs: 680, errorRate: 0.08, throughput: 4200 },
  { name: 'Customer Data Service', health: 'healthy', responseMs: 310, errorRate: 0.01, throughput: 5900 },
  { name: 'Notification Service', health: 'healthy', responseMs: 220, errorRate: 0.0, throughput: 3400 },
];

export interface TopoNode {
  id: string;
  label: string;
  icon: string;
  x: number;
  y: number;
  tone: 'green' | 'blue' | 'purple' | 'amber' | 'red' | 'teal';
  health: Health;
}

/** Coordinates in a 0..100 x 0..100 box. */
export const topologyNodes: TopoNode[] = [
  { id: 'octo', label: 'Octo 2', icon: 'monitor', x: 50, y: 47, tone: 'blue', health: 'healthy' },
  { id: 'ui', label: 'UI Services', icon: 'cloud', x: 47, y: 8, tone: 'purple', health: 'healthy' },
  { id: 'web', label: 'Web Portal', icon: 'monitor', x: 8, y: 26, tone: 'green', health: 'healthy' },
  { id: 'mobile', label: 'Mobile App', icon: 'phone', x: 8, y: 50, tone: 'green', health: 'healthy' },
  { id: 'api', label: 'API Gateway', icon: 'cube', x: 8, y: 74, tone: 'green', health: 'healthy' },
  { id: 'core', label: 'Core Banking', icon: 'cube', x: 86, y: 24, tone: 'teal', health: 'healthy' },
  { id: 'pay', label: 'Payments', icon: 'cube', x: 86, y: 50, tone: 'purple', health: 'healthy' },
  { id: 'loans', label: 'Loans', icon: 'cube', x: 86, y: 76, tone: 'amber', health: 'risk' },
  { id: 'mw', label: 'Middleware (ESB/MQ)', icon: 'share', x: 30, y: 92, tone: 'purple', health: 'healthy' },
  { id: 'ora', label: 'Database (Oracle)', icon: 'db', x: 70, y: 92, tone: 'red', health: 'risk' },
];

export const topologyEdges: Array<[string, string, boolean?]> = [
  ['ui', 'octo'],
  ['web', 'octo'],
  ['mobile', 'octo'],
  ['api', 'octo'],
  ['octo', 'core'],
  ['octo', 'pay'],
  ['octo', 'loans', true],
  ['octo', 'mw'],
  ['octo', 'ora', true],
];

export interface InfraRow {
  layer: string;
  health: Health;
  cpu: number;
  mem: number;
  latencyMs: number;
  status: 'Normal' | 'Elevated' | 'Critical';
}

export const infraHealth: InfraRow[] = [
  { layer: 'Kubernetes Cluster', health: 'healthy', cpu: 32, mem: 48, latencyMs: 2, status: 'Normal' },
  { layer: 'VMs (Compute)', health: 'healthy', cpu: 28, mem: 46, latencyMs: 3, status: 'Normal' },
  { layer: 'Containers', health: 'healthy', cpu: 25, mem: 40, latencyMs: 2, status: 'Normal' },
  { layer: 'Database (Oracle)', health: 'risk', cpu: 68, mem: 72, latencyMs: 12, status: 'Elevated' },
  { layer: 'Storage (SAN)', health: 'healthy', cpu: 40, mem: 55, latencyMs: 4, status: 'Normal' },
  { layer: 'Network', health: 'healthy', cpu: 22, mem: 37, latencyMs: 3, status: 'Normal' },
  { layer: 'Load Balancer', health: 'healthy', cpu: 18, mem: 34, latencyMs: 2, status: 'Normal' },
];

export const aiCorrelation =
  "The increased response time in Loans Service is correlated with high CPU usage on app server 'OCTO-APP-03' and database latency (Oracle).";

export const infraEvents = [
  { tone: 'risk' as Health, text: 'Increased CPU usage on OCTO-APP-03 (app server)', ago: 'Last 12 min' },
  { tone: 'risk' as Health, text: 'DB latency elevated (Oracle) — correlated with Loans Service', ago: 'Last 15 min' },
  { tone: 'healthy' as Health, text: 'Auto-remediation applied to 2 transient pod restarts', ago: 'Last 28 min' },
];

/* ------------------------------------------------------------------ */
/* View 2 — Octo Mobile App Executive Dashboard                        */
/* ------------------------------------------------------------------ */

export const execKpis = [
  { title: 'Active Users', value: '128,317', delta: 12.3, good: true, tone: 'blue', series: series(21, 40, 120, 14, 0.3) },
  { title: 'Login Success Rate', value: '99.23%', delta: 1.12, good: true, tone: 'green', series: series(5, 40, 99, 0.6) },
  { title: 'Mobile Availability', value: '99.95%', delta: 0.05, good: true, tone: 'green', series: series(9, 40, 99.9, 0.06) },
  { title: 'Avg. Response Time (All)', value: '1.28 s', delta: -8.7, good: true, tone: 'blue', series: series(13, 40, 1.3, 0.2) },
  { title: 'Crash Free Sessions', value: '99.46%', delta: 0.31, good: true, tone: 'green', series: series(17, 40, 99.4, 0.3) },
  { title: 'QR Pay Success Rate', value: '98.35%', delta: 0.63, good: true, tone: 'green', series: series(19, 40, 98.3, 0.6) },
];

export const satisfaction = { score: 4.6, max: 5, delta: 0.2 };

export const mobileJourney = [
  { icon: 'phone', step: 'App Launch', users: '128K', time: '1.32 s', success: null as number | null },
  { icon: 'lock', step: 'Login', users: '127K', time: '2.11 s', success: 99.23 },
  { icon: 'chat', step: 'OTP', users: '126K', time: '3.14 s', success: 98.91 },
  { icon: 'bank', step: 'Account Summary', users: '125K', time: '1.47 s', success: 99.56 },
  { icon: 'qr', step: 'QR Pay', users: '42K', time: '4.38 s', success: 98.35 },
  { icon: 'check', step: 'Payment Conf.', users: '41K', time: '1.96 s', success: 98.78 },
];

export type Impact = 'High' | 'Medium' | 'Low';
export interface Issue {
  title: string;
  impact: Impact;
  affected: string;
}

export const topIssues: Issue[] = [
  { title: 'High response time: Payment Service', impact: 'High', affected: '12.3K' },
  { title: 'Slow SQL queries: Account DB', impact: 'High', affected: '8.7K' },
  { title: 'HTTP 5xx errors: Auth Service', impact: 'Medium', affected: '5.2K' },
  { title: 'Timeout: Fraud Detection Service', impact: 'Medium', affected: '3.1K' },
  { title: 'Mobile App Crashes (Android)', impact: 'Low', affected: '1.6K' },
];

export const loginPerf = {
  total: '127K',
  breakdown: [
    { label: 'Success', pct: 99.23, count: '126K', tone: 'green' },
    { label: 'Failed – Invalid Cred.', pct: 0.45, count: '573', tone: 'red' },
    { label: 'Failed – OTP', pct: 0.21, count: '267', tone: 'pink' },
    { label: 'Others', pct: 0.11, count: '140', tone: 'amber' },
  ],
  responseSeries: series(31, 60, 2.1, 0.9),
};

export const accountSummary = {
  loadTime: { value: '1.47 s', delta: -9.3 },
  successRate: { value: '99.56%', delta: 0.32 },
  users: { value: '125K', delta: 11.2 },
  backend: [
    { name: 'Account Summary API', ms: 1.47 },
    { name: 'Customer Profile Service', ms: 0.68 },
    { name: 'Balance Service', ms: 0.42 },
    { name: 'Transaction Service', ms: 0.31 },
    { name: 'Notification Service', ms: 0.21 },
  ],
};

export const qrPay = {
  successRate: { value: '98.35%', delta: 0.63 },
  total: { value: '42,317', delta: 8.91 },
  avgTime: { value: '4.38 s', delta: -7.8 },
  success: { pct: 98.35, count: '41.6K' },
  failed: { pct: 1.65, count: '697' },
  paymentSeries: [7.6, 5.2, 4.1, 5.6, 3.9, 4.8, 4.2, 5.3, 3.8, 4.9, ...series(41, 50, 4.4, 1.6)],
};

export const mobileExperience = {
  crashFree: { value: '99.46%', delta: 0.31 },
  appStart: { value: '1.83 s', delta: -6.4 },
  anr: { value: '0.12%', delta: -0.03 },
  devices: [
    { name: 'Samsung Galaxy A52', pct: 0.35 },
    { name: 'Xiaomi Redmi Note 10', pct: 0.28 },
    { name: 'Samsung Galaxy S21', pct: 0.22 },
    { name: 'Vivo Y21', pct: 0.19 },
    { name: 'Oppo Reno 6', pct: 0.16 },
  ],
  os: [
    { name: 'Android', pct: 72.6 },
    { name: 'iOS', pct: 26.8 },
    { name: 'Others', pct: 0.6 },
  ],
};

export const businessTx = [
  { icon: 'lock', name: 'Login', success: 99.23, count: '127K', time: '2.11 s' },
  { icon: 'bank', name: 'Account Summary', success: 99.56, count: '125K', time: '1.47 s' },
  { icon: 'qr', name: 'QR Pay', success: 98.35, count: '42.3K', time: '4.38 s' },
  { icon: 'transfer', name: 'Fund Transfer', success: 98.71, count: '18.6K', time: '3.92 s' },
  { icon: 'receipt', name: 'Bill Payment', success: 98.22, count: '16.2K', time: '3.14 s' },
];

export const execInfra = [
  { name: 'Kubernetes Clusters', health: 'healthy' as Health, cpu: 32, mem: 48, rt: '–' },
  { name: 'API Gateway', health: 'healthy' as Health, cpu: 28, mem: 35, rt: '152 ms' },
  { name: 'Auth Service', health: 'healthy' as Health, cpu: 22, mem: 41, rt: '98 ms' },
  { name: 'Account Service', health: 'risk' as Health, cpu: 65, mem: 72, rt: '512 ms' },
  { name: 'Payment Service', health: 'risk' as Health, cpu: 68, mem: 76, rt: '642 ms' },
  { name: 'Database (Oracle)', health: 'healthy' as Health, cpu: 31, mem: 54, rt: '12 ms' },
];

export const davisInsight = {
  title: 'Anomaly detected',
  body: 'Payment Service response time increased by 203% compared to normal behavior.',
  impact: 'Impacting 12.3K users',
  count: 5,
};
