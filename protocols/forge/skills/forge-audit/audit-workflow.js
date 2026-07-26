export const meta = {
  name: 'forge-audit',
  description: 'FORGE audit lane: fan out one agent per unit, adversarially verify findings, return confirmed results',
  phases: [
    { title: 'Find', detail: 'one agent per unit' },
    { title: 'Verify', detail: '3-vote skeptics per finding' },
  ],
}

// args: {
//   mode: 'sweep' | 'until-dry' | 'understanding',
//   units: string[],            // files/modules/deps/claims to fan out over
//   question: string,           // the per-unit question
//   context: string,            // shared repo/task context
// }
const MODE = args.mode || 'sweep'
const UNITS = args.units || []
const QUESTION = args.question
const CONTEXT = args.context || ''

const FINDINGS = {
  type: 'object', additionalProperties: false,
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        properties: {
          unit: { type: 'string' },
          summary: { type: 'string' },
          severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low', 'info'] },
          evidence: { type: 'string' },
          leads: { type: 'array', items: { type: 'string' } },
        },
        required: ['unit', 'summary', 'severity', 'evidence'],
      },
    },
  },
  required: ['findings'],
}

const MAP = {
  type: 'object', additionalProperties: false,
  properties: {
    unit: { type: 'string' },
    responsibilities: { type: 'string' },
    depends_on: { type: 'array', items: { type: 'string' } },
    depended_on_by: { type: 'array', items: { type: 'string' } },
    risks: { type: 'string' },
  },
  required: ['unit', 'responsibilities', 'depends_on', 'risks'],
}

const VERDICT = {
  type: 'object', additionalProperties: false,
  properties: { refuted: { type: 'boolean' }, reason: { type: 'string' } },
  required: ['refuted', 'reason'],
}

const finderPrompt = (unit) => `Context: ${CONTEXT}

Your ONE unit: ${unit}

Question: ${QUESTION}

Read the unit fully (and its immediate neighbors only where needed to answer). Report EVERY finding, including uncertain and low-severity ones — a separate verification pass filters; your job is coverage. Include concrete evidence (the code/lines that prove it) for each finding. If the question surfaces LEADS to other places worth checking (files, patterns, call sites outside your unit), list them in 'leads' — do not chase them yourself.`

const skepticPrompt = (f, i) => `You are skeptic #${i}. Try to REFUTE this audit finding. Default to refuted=true unless you can confirm it against the actual code.

Finding: ${JSON.stringify(f)}
Context: ${CONTEXT}
Original question: ${QUESTION}

Read ${f.unit} at the cited evidence. The finding survives only if the evidence is real and actually answers the question.`

const key = (f) => `${f.unit}:${f.summary.toLowerCase().split(/\s+/).slice(0, 8).join(' ')}`
const sevOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 }

// ---------- understanding mode: map, no verify ----------
if (MODE === 'understanding') {
  phase('Find')
  const maps = (await parallel(
    UNITS.map((u) => () => agent(finderPrompt(u), { label: `map:${u}`, phase: 'Find', schema: MAP, effort: 'medium' }))
  )).filter(Boolean)
  log(`mapped ${maps.length}/${UNITS.length} units`)
  return { maps, failedUnits: UNITS.length - maps.length }
}

// ---------- shared verify helper ----------
const verify = (fresh) =>
  parallel(
    fresh.map((f) => () =>
      parallel(
        Array.from({ length: 3 }, (_, i) => () =>
          agent(skepticPrompt(f, i + 1), { label: `verify:${f.unit}`, phase: 'Verify', schema: VERDICT, effort: 'high' })
        )
      ).then((votes) => {
        const valid = votes.filter(Boolean)
        const survived = valid.filter((v) => !v.refuted).length
        return { ...f, survived, real: survived >= 2 }
      })
    )
  )

// ---------- sweep mode ----------
if (MODE === 'sweep') {
  const results = await pipeline(
    UNITS,
    (u) => agent(finderPrompt(u), { label: `find:${u}`, phase: 'Find', schema: FINDINGS, effort: 'medium' }),
    (r) => verify(r?.findings ?? []),
  )
  const judged = results.filter(Boolean).flat().filter(Boolean)
  const seen = new Set()
  const deduped = judged.filter((f) => { const k = key(f); if (seen.has(k)) return false; seen.add(k); return true })
  const confirmed = deduped.filter((f) => f.real).sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity])
  log(`${confirmed.length} confirmed of ${deduped.length} deduped (${judged.length} raw)`)
  return { confirmed, refutedCount: deduped.length - confirmed.length, rawCount: judged.length, failedUnits: UNITS.length - results.filter(Boolean).length }
}

// ---------- until-dry mode ----------
const seenKeys = new Set()
const confirmed = []
let queue = [...UNITS]
let dry = 0
let round = 0
const MAX_ROUNDS = 6

while (dry < 2 && round < MAX_ROUNDS && queue.length > 0) {
  round++
  phase('Find')
  const batch = queue.splice(0, 24) // bound each round's fan-out
  const found = (await parallel(
    batch.map((u) => () => agent(finderPrompt(u), { label: `r${round}:${u}`, phase: 'Find', schema: FINDINGS, effort: 'medium' }))
  )).filter(Boolean)

  const findings = found.flatMap((r) => r.findings)
  // dedupe against everything SEEN — not just confirmed — or the loop never dries
  const fresh = findings.filter((f) => !seenKeys.has(key(f)))
  fresh.forEach((f) => seenKeys.add(key(f)))

  // leads become next round's units (deduped the same way)
  const leads = found.flatMap((r) => r.findings.flatMap((f) => f.leads ?? []))
  for (const l of leads) {
    if (!seenKeys.has(`lead:${l}`)) { seenKeys.add(`lead:${l}`); queue.push(l) }
  }

  if (fresh.length === 0) { dry++; log(`round ${round}: nothing new (dry ${dry}/2)`); continue }
  dry = 0

  const judged = (await verify(fresh)).filter(Boolean)
  confirmed.push(...judged.filter((f) => f.real))
  log(`round ${round}: ${fresh.length} fresh, ${judged.filter((f) => f.real).length} confirmed (total ${confirmed.length}); queue ${queue.length}`)
}

confirmed.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity])
log(`done after ${round} rounds: ${confirmed.length} confirmed, ${seenKeys.size} total seen`)
return { confirmed, rounds: round, totalSeen: seenKeys.size, ranDry: dry >= 2 }
