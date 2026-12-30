// 采集冰岛公路局官方路况和气象预警，写成网页能直接读取的 JSON。
// 这两个接口不允许网页跨域读取，所以需要在服务器端（或本机）定时跑这个脚本。
// 用法：node tools/collect.mjs data/road.json
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const out = process.argv[2] || 'data/road.json';
const headers = { 'user-agent': 'iceland-road-monitor (personal travel dashboard)' };

async function getJSON(url) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

let prev = {};
try { prev = JSON.parse(await readFile(out, 'utf8')); } catch {}

const now = new Date().toISOString();
const res = { generated: now, roadAt: prev.roadAt || null, road: prev.road || null, alertsAt: prev.alertsAt || null, alerts: prev.alerts || null, errors: [] };

// 官方路况：每个路段一条，[短名, 路面状态代码, 附加状态代码, 英文说明, 登记时间]
try {
  const segs = await getJSON('https://gagnaveita.vegagerdin.is/api/faerd2017_1');
  const road = {};
  for (const x of segs) road[String(Math.round(x.IdButur))] = [x.StuttNafnButs, x.AstandYfirbord, x.AstandVidbotaruppl || null, x.AstandLysingEn || null, x.DagsSkrad || null];
  if (Object.keys(road).length < 100) throw new Error('too few segments');
  res.road = road; res.roadAt = now;
} catch (e) { res.errors.push('road: ' + e.message); }

// 气象预警（冰岛气象局经 MeteoAlarm 发布），只保留还没过期的
try {
  const feed = await getJSON('https://feeds.meteoalarm.org/api/v1/warnings/feeds-iceland');
  const alerts = [];
  for (const w of feed.warnings || []) {
    const infos = (w.alert && w.alert.info) || [];
    const i = infos.find(x => /^en/i.test(x.language || '')) || infos[0];
    if (!i) continue;
    const exp = Date.parse(i.expires);
    if (exp && exp < Date.now()) continue;
    const par = Object.fromEntries((i.parameter || []).map(p => [p.valueName, p.value]));
    const part = (s, n) => ((s || '').split(';')[n] || '').trim();
    alerts.push({
      level: part(par.awareness_level, 1) || String(i.severity || ''), type: part(par.awareness_type, 1) || String(i.event || ''),
      onset: i.onset || i.effective || null, expires: i.expires || null,
      areas: (i.area || []).map(a => a.areaDesc), headline: i.headline || '', desc: i.description || '',
    });
  }
  res.alerts = alerts; res.alertsAt = now;
} catch (e) { res.errors.push('alerts: ' + e.message); }

await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(res));
console.log(`road segments: ${res.road ? Object.keys(res.road).length : 0} (${res.roadAt}), alerts: ${res.alerts ? res.alerts.length : 'n/a'} (${res.alertsAt}), errors: ${res.errors.join('; ') || 'none'}`);
if (!res.road && !res.alerts) process.exit(1);
