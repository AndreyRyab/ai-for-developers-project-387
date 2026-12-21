# Condenses Lighthouse reports, one per page, into the facts the page speed agent needs.
# Usage: jq -s -f summarize.jq reports/*.report.json
#
# A failing audit becomes a candidate when it is big enough for an issue: a metric outside the "good"
# range, or an insight or diagnostic whose estimated savings reach the thresholds below. Smaller results
# go into "minor" and only reach the log comment.
def thresholds: {LCP: 300, FCP: 300, TBT: 100, INP: 100, CLS: 0.05, bytes: 102400};
def metricIds: [
  "first-contentful-paint", "largest-contentful-paint", "total-blocking-time",
  "cumulative-layout-shift", "speed-index"
];
def significant:
  (.metricSavings // {}) as $s
  | any(("LCP", "FCP", "TBT", "INP", "CLS"); ($s[.] // 0) >= thresholds[.])
    or (.details.overallSavingsBytes // 0) >= thresholds.bytes;
# A metric audit has no details, so its evidence comes from the audit that names the elements involved.
# Metrics without such an audit, such as Speed Index, get no evidence.
def evidenceFor: {
  "cumulative-layout-shift": "layout-shifts",
  "largest-contentful-paint": "lcp-breakdown-insight",
  "total-blocking-time": "long-tasks"
};
def items:
  [
    .details.items[]?
    | if .type? == "table" then .items[]? else . end
    | {url, totalBytes, wastedBytes, wastedMs, duration, selector: .node.selector?, shift: .score}
    | with_entries(select(.value != null))
    | select(. != {})
  ][:5];
def path: sub("^https?://[^/]+"; "") | if . == "" then "/" else . end;

(map(.trainingReport // empty) | first) as $training
| ($training != null) as $isTraining
| [
    .[] as $r
    | $r.categories.performance.auditRefs[]
    | select(.group != "hidden") as $ref
    | $r.audits[$ref.id]
    | select(.score != null and .score < 0.9)
    | {
        auditId: $ref.id,
        title,
        page: ($r.finalDisplayedUrl | path),
        displayValue,
        score,
        metricSavings,
        items: (if $ref.group == "metrics" then ($r.audits[evidenceFor[$ref.id] // ""] // {}) else . end | items),
        candidate: ($ref.group == "metrics" or significant)
      }
  ] as $results
| {
    training: $isTraining,
    trainingNotice: $training.notice,
    lighthouseVersion: .[0].lighthouseVersion,
    formFactor: .[0].configSettings.formFactor,
    throttling: .[0].configSettings.throttlingMethod,
    thresholds: thresholds,
    pages: map({
      page: (.finalDisplayedUrl | path),
      url: .finalDisplayedUrl,
      fetchTime,
      performanceScore: (.categories.performance.score | if . == null then null else . * 100 | round end),
      metrics: (.audits as $a | [metricIds[] | {key: ., value: $a[.].displayValue}] | from_entries),
      assets: [
        .audits["network-requests"].details.items[]?
        | select(.resourceType == "Script" or .resourceType == "Stylesheet") | .url
      ]
    }),
    candidates: (
      [$results[] | select(.candidate)] | group_by(.auditId)
      | map({
          key: ((if $isTraining then "training/" else "" end) + .[0].auditId),
          auditId: .[0].auditId,
          title: .[0].title,
          pages: map({page, displayValue, score, metricSavings, items})
        })
    ),
    minor: (
      [$results[] | select(.candidate | not)] | group_by(.auditId)
      | map({auditId: .[0].auditId, title: .[0].title, pages: map({page, displayValue, metricSavings})})
    )
  }
