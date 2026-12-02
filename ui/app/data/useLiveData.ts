import { createContext, useContext } from 'react';
import { useDql } from '@dynatrace-sdk/react-hooks';
import type { AppPerfRow, Health, InfraRow, Issue } from './mockData';

/**
 * Optional live data from the environment's Grail.
 * Each query is independent: a widget only switches to live data when its
 * query succeeds and returns rows. Otherwise the mock stays in place.
 */

const SERVICES_DQL = `timeseries {
  rt = avg(dt.service.request.response_time),
  cnt = sum(dt.service.request.count),
  fail = sum(dt.service.request.failure_count)
}, by:{dt.entity.service}, from:now()-1h
| fieldsAdd name = entityName(dt.entity.service),
            rtAvg = arrayAvg(rt), total = arraySum(cnt), failures = arraySum(fail)
| sort total desc
| limit 8`;

const OVERALL_DQL = `timeseries {
  rt = avg(dt.service.request.response_time),
  cnt = sum(dt.service.request.count)
}, from:now()-1h, interval:1m`;

const PROBLEMS_DQL = `fetch dt.davis.problems, from:now()-2h
| filter event.status == "ACTIVE"
| sort timestamp desc
| fields display_id, event.name, event.category, dt.davis.affected_users_count
| limit 5`;

const HOSTS_DQL = `timeseries {
  cpu = avg(dt.host.cpu.usage),
  mem = avg(dt.host.memory.usage)
}, by:{dt.entity.host}, from:now()-30m
| fieldsAdd host = entityName(dt.entity.host), cpuAvg = arrayAvg(cpu), memAvg = arrayAvg(mem)
| sort cpuAvg desc
| limit 7`;

export interface LiveData {
  enabled: boolean;
  loading: boolean;
  services?: AppPerfRow[];
  problems?: Issue[];
  hosts?: InfraRow[];
  responseSeries?: number[]; // seconds
  throughputSeries?: number[]; // req/min
  avgResponseSec?: number;
  throughputPerMin?: number;
}

export const LiveDataContext = createContext<LiveData>({ enabled: false, loading: false });
export const useLive = () => useContext(LiveDataContext);

type Rec = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? NaN));
const clean = (a: unknown) => (Array.isArray(a) ? a.map(num).filter((x) => Number.isFinite(x)) : []);
const healthFor = (cpu: number): Health => (cpu >= 85 ? 'down' : cpu >= 60 ? 'risk' : 'healthy');

export function useLiveData(enabled: boolean): LiveData {
  const opts = { enabled, refetchInterval: 60_000 };
  const svc = useDql(SERVICES_DQL, opts);
  const all = useDql(OVERALL_DQL, opts);
  const prb = useDql(PROBLEMS_DQL, opts);
  const hst = useDql(HOSTS_DQL, opts);

  if (!enabled) return { enabled, loading: false };

  const out: LiveData = { enabled, loading: svc.isLoading || all.isLoading || prb.isLoading || hst.isLoading };

  const svcRecs = (svc.data?.records ?? []).filter(Boolean) as Rec[];
  if (svcRecs.length) {
    out.services = svcRecs.map((r) => {
      const total = num(r.total) || 0;
      const errorRate = total ? (num(r.failures) / total) * 100 : 0;
      const responseMs = (num(r.rtAvg) || 0) / 1000; // µs → ms
      return {
        name: String(r.name ?? r['dt.entity.service']),
        health: errorRate > 5 ? 'down' : errorRate > 1 || responseMs > 1000 ? 'risk' : 'healthy',
        responseMs,
        errorRate,
        throughput: total / 60,
      };
    });
  }

  const allRec = (all.data?.records ?? [])[0] as Rec | undefined;
  if (allRec) {
    const rt = clean(allRec.rt).map((v) => v / 1_000_000);
    const cnt = clean(allRec.cnt);
    if (rt.length > 2) {
      out.responseSeries = rt;
      out.avgResponseSec = rt.reduce((a, b) => a + b, 0) / rt.length;
    }
    if (cnt.length > 2) {
      out.throughputSeries = cnt;
      out.throughputPerMin = cnt.reduce((a, b) => a + b, 0) / cnt.length;
    }
  }

  const prbRecs = (prb.data?.records ?? []).filter(Boolean) as Rec[];
  if (prb.isSuccess) {
    out.problems = prbRecs.map((r) => {
      const cat = String(r['event.category'] ?? '');
      return {
        title: `${r.display_id ?? ''} ${r['event.name'] ?? 'Problem'}`.trim(),
        impact: cat === 'AVAILABILITY' || cat === 'ERROR' ? 'High' : cat === 'SLOWDOWN' ? 'Medium' : 'Low',
        affected: r['dt.davis.affected_users_count'] != null ? String(r['dt.davis.affected_users_count']) : '–',
      };
    });
  }

  const hstRecs = (hst.data?.records ?? []).filter(Boolean) as Rec[];
  if (hstRecs.length) {
    out.hosts = hstRecs.map((r) => {
      const cpu = Math.round(num(r.cpuAvg) || 0);
      const mem = Math.round(num(r.memAvg) || 0);
      return {
        layer: String(r.host ?? r['dt.entity.host']),
        health: healthFor(cpu),
        cpu,
        mem,
        latencyMs: NaN,
        status: cpu >= 85 ? 'Critical' : cpu >= 60 ? 'Elevated' : 'Normal',
      };
    });
  }

  return out;
}
