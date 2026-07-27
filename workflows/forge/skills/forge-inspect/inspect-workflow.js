export const meta = {
  name: 'forge-inspect',
  description: 'FORGE inspector: 4-lens coverage-first review of a diff, 3-vote adversarial verification per finding',
  phases: [
    { title: 'Review', detail: 'independent lenses over the diff' },
    { title: 'Verify', detail: '3-vote skeptics per finding' },
  ],
}

// args: { base: string, context: string, mode: 'full' | 'lite' }
const BASE = args.base
const CONTEXT = args.context || '(no spec context provided)'
const LITE = args.mode === 'lite'

const FINDINGS = {
  type: 'object', additionalProperties: false,
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        properties: {
          file: { type: 'string' },
          line: { type: 'integer' },
          summary: { type: 'string' },
          severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low'] },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          failure_scenario: { type: 'string' },
        },
        required: ['file', 'summary', 'severity', 'confidence', 'failure_scenario'],
      },
    },
  },
  required: ['findings'],
}

const VERDICT = {
  type: 'object', additionalProperties: false,
  properties: {
    refuted: { type: 'boolean' },
    reason: { type: 'string' },
  },
  required: ['refuted', 'reason'],
}

const ALL_LENSES = [
  {
    key: 'correctness',
    focus: 'logic errors, wrong behavior vs the spec, broken edge cases, off-by-one, race conditions, incorrect error handling, data loss',
  },
  {
    key: 'security',
    focus: 'injection, authz/authn gaps, secrets in code, unsafe input handling at system boundaries, path traversal, SSRF',
  },
  {
    key: 'tests',
    focus: 'test contracts not actually verifying the behavior they claim, weakened or deleted assertions, untested new branches, tests that pass vacuously',
  },
  {
    key: 'simplicity',
    focus: 'scope creep beyond the plan, speculative abstractions, dead code introduced, unnecessary complexity a senior engineer would flag',
  },
]

const LENSES = LITE ? ALL_LENSES.slice(0, 1) : ALL_LENSES
const SKEPTICS = LITE ? 1 : 3
const NEEDED = LITE ? 1 : 2

const finderPrompt = (lens) => `You are a code reviewer who has never met the authors. Review lens: ${lens.key} — ${lens.focus}.

Spec context (what was supposed to be built):
${CONTEXT}

Run \`git diff ${BASE}...HEAD\` yourself, and read any changed file fully where the diff alone is ambiguous. Do NOT read forge/progress.md or forge/log.md — you review the code, not the builders' account of it.

Report EVERY issue you find through this lens, including ones you are uncertain about or consider low-severity. Do not filter for importance or confidence — a separate verification pass does that. Coverage over precision: it is better to surface a finding that later gets filtered than to silently drop a real bug. For each finding give file, line where possible, a one-sentence summary, severity, confidence, and a concrete failure scenario (inputs/state that produce the wrong outcome).`

const skepticPrompt = (f, i) => `You are skeptic #${i} in an adversarial verification panel. Your job is to REFUTE this code-review finding. Default to refuted=true unless you can confirm it against the actual code.

Finding: ${JSON.stringify(f)}

Run \`git diff ${BASE}...HEAD\` and read the cited file at the cited location. The finding survives only if the failure scenario is real in THIS code: the code path exists, the inputs are reachable, and the outcome is actually wrong per the spec context below.

Spec context:
${CONTEXT}`

phase('Review')
const perLens = await pipeline(
  LENSES,
  (lens) => agent(finderPrompt(lens), { label: `find:${lens.key}`, phase: 'Review', schema: FINDINGS }),
  (result, lens) =>
    parallel(
      (result?.findings ?? []).map((f) => () =>
        parallel(
          Array.from({ length: SKEPTICS }, (_, i) => () =>
            agent(skepticPrompt(f, i + 1), { label: `verify:${f.file}`, phase: 'Verify', schema: VERDICT, effort: 'high' })
          )
        ).then((votes) => {
          const valid = votes.filter(Boolean)
          const survived = valid.filter((v) => !v.refuted).length
          return { ...f, lens: lens.key, votes: valid.length, survived, real: survived >= NEEDED }
        })
      )
    ),
)

const all = perLens.filter(Boolean).flat().filter(Boolean)

// Dedupe on file+line+first words of summary — plain code, zero tokens.
const seen = new Set()
const deduped = []
for (const f of all) {
  const k = `${f.file}:${f.line ?? 0}:${f.summary.toLowerCase().split(/\s+/).slice(0, 6).join(' ')}`
  if (seen.has(k)) continue
  seen.add(k)
  deduped.push(f)
}

const order = { critical: 0, high: 1, medium: 2, low: 3 }
const confirmed = deduped.filter((f) => f.real).sort((a, b) => order[a.severity] - order[b.severity])
const killed = deduped.filter((f) => !f.real)

log(`${confirmed.length} confirmed, ${killed.length} refuted, of ${all.length} raw findings`)
return { confirmed, killedCount: killed.length, rawCount: all.length }
