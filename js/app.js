/* Smart Crime Reporter - shared logic used by every page */

const CATEGORIES = [
  'Theft', 'Burglary', 'Assault', 'Vandalism', 'Harassment',
  'Drug activity', 'Traffic incident', 'Fraud', 'Missing person', 'Other'
];

const SEVERITIES = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
  { id: 'critical', label: 'Critical' }
];

const STATUS_FLOW = ['reported', 'reviewing', 'investigating', 'resolved'];
const STATUS_LABEL = {
  reported: 'Reported',
  reviewing: 'Under review',
  investigating: 'Investigating',
  resolved: 'Resolved'
};

const AREAS_DEMO = [
  'North Nazimabad', 'Gulshan-e-Iqbal', 'Clifton', 'Saddar', 'DHA Phase 5',
  'Korangi', 'Malir', 'PECHS', 'Johar Town', 'Model Colony'
];

const STORAGE_KEY = 'scr_reports_v1';

function randCode(len) {
  len = len || 8;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function makeCaseId(seq) {
  return 'CR-2026-' + String(seq).padStart(4, '0');
}

function seedReports() {
  const now = Date.now();
  const arr = [];
  for (let i = 0; i < 28; i++) {
    const daysAgo = Math.floor(Math.random() * 21);
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const severity = SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)].id;
    const roll = Math.random();
    const status = roll < 0.35 ? 'resolved' : roll < 0.6 ? 'investigating' : roll < 0.8 ? 'reviewing' : 'reported';
    const created = new Date(now - daysAgo * 86400000 - Math.floor(Math.random() * 80000000));
    arr.push({
      id: makeCaseId(i + 1),
      trackingCode: randCode(),
      category: category,
      description: 'Demo seed record generated to illustrate case volume and trend detection.',
      severity: severity,
      status: status,
      location: { lat: null, lng: null, label: AREAS_DEMO[Math.floor(Math.random() * AREAS_DEMO.length)] },
      evidence: [],
      createdAt: created.toISOString(),
      updatedAt: created.toISOString()
    });
  }
  return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function loadReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through to reseed */ }
  const seeded = seedReports();
  saveReports(seeded);
  return seeded;
}

function saveReports(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
}

function addReport(partial) {
  const list = loadReports();
  const created = Object.assign({}, partial, { id: makeCaseId(list.length + 1) });
  list.unshift(created);
  saveReports(list);
  return created;
}

function advanceStatus(id) {
  const list = loadReports();
  const next = list.map(r => {
    if (r.id !== id) return r;
    const idx = STATUS_FLOW.indexOf(r.status);
    const nextStatus = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
    return Object.assign({}, r, { status: nextStatus, updatedAt: new Date().toISOString() });
  });
  saveReports(next);
  return next;
}

function findByCode(code) {
  const list = loadReports();
  const q = (code || '').trim().toUpperCase();
  return list.find(r => r.trackingCode.toUpperCase() === q || r.id.toUpperCase() === q) || null;
}

function computeInsights(reports) {
  const byCategoryMap = {};
  reports.forEach(r => { byCategoryMap[r.category] = (byCategoryMap[r.category] || 0) + 1; });
  const byCategory = Object.entries(byCategoryMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const days = [];
  const dayCounts = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push(key);
    dayCounts[key] = 0;
  }
  reports.forEach(r => {
    const key = (r.createdAt || '').slice(0, 10);
    if (key in dayCounts) dayCounts[key]++;
  });
  const byDay = days.map(k => ({ date: k.slice(5), count: dayCounts[k] }));

  const last7 = byDay.slice(7).reduce((s, d) => s + d.count, 0);
  const prior7 = byDay.slice(0, 7).reduce((s, d) => s + d.count, 0);
  const trendPct = prior7 === 0 ? (last7 > 0 ? 100 : 0) : Math.round(((last7 - prior7) / prior7) * 100);

  const areaMap = {};
  reports.forEach(r => {
    const label = r.location && r.location.label;
    if (label) areaMap[label] = (areaMap[label] || 0) + 1;
  });
  const hotspotEntry = Object.entries(areaMap).sort((a, b) => b[1] - a[1])[0];

  const active = reports.filter(r => r.status !== 'resolved').length;
  const resolved = reports.filter(r => r.status === 'resolved').length;
  const resolvedRate = reports.length ? Math.round((resolved / reports.length) * 100) : 0;
  const critical = reports.filter(r => r.severity === 'critical' && r.status !== 'resolved').length;

  return {
    byCategory, byDay, trendPct,
    hotspot: hotspotEntry ? { label: hotspotEntry[0], count: hotspotEntry[1] } : null,
    active, resolved, resolvedRate, total: reports.length,
    topCategory: byCategory[0] || null, critical
  };
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  return days + 'd ago';
}

function statusBadge(status) {
  return '<span class="badge badge-' + status + '">' + STATUS_LABEL[status] + '</span>';
}

function severityDot(id) {
  return '<span class="dot dot-' + id + '"></span>';
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : str;
  return d.innerHTML;
}

/* mobile nav toggle - runs on every page */
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });
});
