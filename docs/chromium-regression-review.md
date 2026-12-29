# Chromium discrepancy review

This review uses the reference notes supplied for WAH 2.2.0 and synthetic fixtures owned by this repository. The JSON files in the separate Chile Informado project were read as evidence and were not changed or copied here. Browser-specific regression output is generated at `artifacts/chromium-regressions.json` when the Chromium regression test runs.

## WAH behavior changed

| Rule / version | Route and node context | Chromium evidence | Result / certainty |
| --- | --- | --- | --- |
| Report provenance / 2.2.0 | CLI `--browser chromium`, any target URL | Metadata was built after Playwright returned while host globals were jsdom; report said `runtimeMode=headless` and `jsdom/29.1.1` although route evidence says Chromium. | CLI JSON now includes `executionMethod`, browser/version, headless, actual browser user agent and viewport, HTTP status, and load classification. Synthetic CLI metadata unit test and Chromium fixture verify fields. High for the reproduced host/global mismatch. |
| ACC-02 / 2.2.0 | `/`, brand image in named link; fixture includes informative, decorative, solo-link, and text-adjacent images | Chromium reference has `alt=""` on decorative logo inside a named link. Fixture checks that empty alt is accepted and missing-alt images still report. | Only missing `alt` attributes are reported. High for fixture; the reference site's original DOM is not reloaded here. |
| ACC-05 / 2.2.0 | `/parliamentarians/comparison`, search input with `aria-label` and no id/name | Chromium reference exposes an accessible name; former id/name heuristic reported critical. | Named controls are skipped; an unnamed identifier-less control is only a recommendation. ACC-04/label checks remain responsible for accessible-name defects. High for fixture. |
| PERF-04 / 2.2.0 | `/`, head script with `nomodule` | Chromium supports modules and does not execute the classic `nomodule` script. | `nomodule` is excluded while an ordinary synchronous head script is still reported. High for Chromium fixture; this is browser-dependent by design. |
| RWD-01 / 2.2.0 | `/parliamentarians/comparison`, wide table track inside `.overflow-x-auto` | Reference reports document/body width at 390 px while the internal track is wide. | Large-width heuristic skips children contained in a real horizontal scroller. Fixture verifies document width stays at viewport width. High for synthetic equivalent. |
| ACC-22 / 2.2.0 | `/timeline`, visible `svg text` at 9 px | Reference confirms 9 px computed text; previous selector included `[object Object]`. | SVG classes are read from their string `class` attribute and generated selectors are checked with `querySelector`. High for synthetic SVG; site typography remains a valid finding. |
| SEO-06 / 2.2.0 | `/parliamentarians/comparison`, `meta[name=robots]` | Source evidence says `index:false, follow:true` is deliberate. | Finding stays descriptive and becomes a recommendation asking to compare the explicit directive with site policy. It is not promoted to an error. High for the stated source context. |
| ACC-21 / 2.2.0 | `/data`, link with `focus-visible:ring` | Existing reference evidence did not include a keyboard traversal. | The fixture presses Tab in Chromium, checks a visible focus outline, and verifies WAH recognizes a matching `:focus-visible` rule. The production route still needs a fresh audit before making a site-specific claim. Medium overall; stylesheet matching is heuristic. |
| IMG-01 / 2.2.0 | Representatives route, absolute image inside a sized container | Existing reference evidence had image and container sizes but did not measure load-time movement. | The fixture compares a delayed image with reserved container space against an unreserved image and records layout-shift evidence. The production route remains unverified; this rule is a static heuristic, not a real-user CLS measurement. Medium overall. |

## Confirmed Chile Informado defects retained

These are findings about the audited application, not defects in WAH. No thresholds were raised to hide them, and no files in that repository were changed.

- ACC-23 duplicate IDs on `/glossary` (`#historia-institucional`, `compras-publicas`).
- ACC-14 nested interactive `<a>` inside `<button>` on `/transparency`.
- ACC-22 small visible text remains valid on `/parliamentarians/comparison` (11.55 px note) and `/timeline` (SVG labels at 9 px).
- SEM-05 nested `<main>` remains valid on `/parliamentarians/punctuality?person=1075`.
- The near-1.01:1 contrast observation for “Compartir” on `/parliamentarians/35` is visual evidence, not a false-positive classification.
- Five Cámara images with `complete=true` and `naturalWidth=0` remain an unresolved site/resource observation; response, CSP/CORS, format, and fallback cause were not established.

## Application states, not WAH failures

- `/teams?member=43` was previously an application HTTP 500 caused by missing local database table `PublicSupportStaffEdition`; follow-up state is an explicit HTTP 404 “Sin cobertura acreditada”. Those are different application/database states. WAH should report the observed HTTP status, not infer that either is an auditor failure.
- The four election routes are intentionally unavailable while the elections feature flag is off. Their HTTP 404 response is preserved as an application state, not a valid audit of the expected feature page.
- This repository's regression fixtures do not depend on Chile Informado production or change that application. Re-run against a locally configured demo to collect new route-specific statuses and findings.
