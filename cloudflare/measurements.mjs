// Shared validation for the private Apple Health upload endpoint.
export function measurement(input, now = new Date()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected a JSON object.');
  const value = (key, min, max) => {
    const raw = input[key];
    if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim() === '') throw new Error(`Missing ${key}.`);
    const n = Number(raw);
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid ${key}; use kg and percentage points (25, not 0.25).`);
    return Math.round(n * 100) / 100;
  };
  const instant = key => {
    const raw = input[key];
    if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(raw)) throw new Error(`Invalid ${key}; include the timezone.`);
    const t = new Date(raw);
    if (!Number.isFinite(t.getTime()) || t.getUTCFullYear() < 2000 || t > new Date(now.getTime() + 600000)) throw new Error(`Invalid ${key}.`);
    return t;
  };
  const weight = value('weight_kg', 20, 350);
  const bf = value('body_fat_percent', 2, 70);
  const time = instant('measured_at');
  const fatTime = instant('body_fat_measured_at');
  if (Math.abs(time - fatTime) > 600000) throw new Error('Weight and body fat must be from the same measurement, within 10 minutes.');
  const date = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit'}).format(time);
  return { date, weight, bf, measuredAt: time.toISOString(), bodyFatMeasuredAt: fatTime.toISOString() };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
  }});
}

export async function tokenHash(token) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export const saveSQL = `INSERT INTO measurements (date, weight, bf, measured_at, body_fat_measured_at)
VALUES (?, ?, ?, ?, ?)
ON CONFLICT(date) DO UPDATE SET weight=excluded.weight, bf=excluded.bf,
measured_at=excluded.measured_at, body_fat_measured_at=excluded.body_fat_measured_at
WHERE excluded.measured_at >= measurements.measured_at`;

export async function readRecords(db) {
  const profile = await db.prepare('SELECT * FROM private_profile WHERE id = 1').first();
  const latest = await db.prepare('SELECT weight, bf, measured_at FROM measurements ORDER BY measured_at DESC LIMIT 1').first();
  const {results} = await db.prepare("SELECT * FROM measurements WHERE date >= date('now', '-56 days') ORDER BY date").all();
  const {results: steps} = await db.prepare("SELECT * FROM daily_steps WHERE date >= date('now', '-56 days') ORDER BY date").all();
  const {results: exerciseSkips} = await db.prepare("SELECT date,kind,note,updated_at FROM exercise_skips WHERE kind='cardio' AND date >= date('now', '-56 days') ORDER BY date DESC,kind").all();
  const {results: trainingSessions} = await db.prepare(`SELECT t.date,t.plan,COUNT(*) AS completedSets
    FROM training_entries t, json_each(t.sets_json) s
    WHERE t.date >= date('now', '-56 days') AND json_extract(s.value,'$.state')='done'
      AND json_type(s.value,'$.reps')='integer' AND json_extract(s.value,'$.reps') BETWEEN 1 AND 200
    GROUP BY t.date,t.plan ORDER BY t.date,t.plan`).all();
  return {
    trainingSessions,
    exerciseSkips: exerciseSkips.map(row => ({id: `exercise-skip-${row.date}-${row.kind}`, date: row.date, kind: row.kind, status: 'skipped', note: row.note, updatedAt: row.updated_at})),
    profile: profile ? Object.fromEntries(Object.entries({heightCm: profile.height_cm, ageYears: profile.age_years, sex: profile.sex, exerciseReferenceWeightKg: profile.exercise_reference_weight_kg}).filter(([,value]) => value != null)) : {},
    steps: steps.map(row => ({id: `apple-health-steps-${row.date}`, date: row.date, steps: row.steps, collectedAt: row.collected_at})),
    body: results.map(row => ({id: `apple-health-${row.date}`, date: row.date, weight: row.weight, bf: row.bf, measuredAt: row.measured_at})),
    currentBody: latest ? {weight: latest.weight, bf: latest.bf, measuredAt: latest.measured_at} : {},
    cheatMeals: []
  };
}

// Optional daily totals: independent of the date of the latest body measurement.
export function dailySteps(input, now = new Date()) {
  const keys = ['steps_count', 'steps_date', 'steps_collected_at'];
  if (!keys.some(key => Object.hasOwn(input, key))) return null;
  const raw = input.steps_count;
  const steps = Number(raw);
  if (!['number', 'string'].includes(typeof raw) || String(raw).trim() === '' || !Number.isInteger(steps) || steps < 0 || steps > 200000) throw new Error('Invalid steps_count; send a whole-day integer total.');
  const date = input.steps_date;
  const parsed = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + 'T12:00:00Z') : new Date(NaN);
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Toronto', year:'numeric', month:'2-digit', day:'2-digit'}).format(now);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10) !== date || date < '2000-01-01' || date > today) throw new Error('Invalid steps_date; use YYYY-MM-DD.');
  const rawTime = input.steps_collected_at;
  const collected = new Date(rawTime);
  if (typeof rawTime !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(rawTime) || !Number.isFinite(collected.getTime()) || collected > new Date(now.getTime()+600000) || collected < new Date(date+'T00:00:00Z')) throw new Error('Invalid steps_collected_at; use the query time in ISO 8601.');
  return {date, steps, collectedAt: collected.toISOString()};
}
export const saveStepsSQL = `INSERT INTO daily_steps (date, steps, collected_at) VALUES (?, ?, ?)
ON CONFLICT(date) DO UPDATE SET steps=excluded.steps, collected_at=excluded.collected_at
WHERE excluded.collected_at > daily_steps.collected_at`;
