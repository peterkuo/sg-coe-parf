# LAW-SPEC: Singapore LTA ARF & Budget 2026 PARF Rebate (`sg-coe-parf`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-coe-parf`
- **Jurisdiction**: Singapore (SG — Land Transport Authority / LTA)
- **Statute / Scheme**: Road Traffic Act 1961 — Progressive Additional Registration Fee (ARF 100%–320% of OMV) & Budget 2026 Revised PARF Rebate Schedule (30% down to 5%, S$30,000 Cap effective 2nd Feb 2026 COE Bidding)
- **Active Law Window**: `2026-02-13` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); rounded to nearest whole dollar (`round0`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Land Transport Authority (LTA / OneMotoring) | Additional Registration Fee (ARF) Progressive OMV Tiers (100% / 140% / 190% / 250% / 320%) | https://onemotoring.lta.gov.sg/content/onemotoring/home/buying/upfront-vehicle-costs/tax-structure.html |
| S2 | Land Transport Authority (LTA) | Budget 2026 Revision to PARF Rebate Schedule (30%–5% & S$30,000 Cap from 2nd Feb 2026 COE Bidding) | https://www.lta.gov.sg/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `omvSgd` | number | `> 0` | `40000` | Vehicle Open Market Value (OMV) assessed by Singapore Customs in SGD. |
| `deregAgeYears` | number | `0..15` | `9.5` | Vehicle age at deregistration (`> 10` years -> `0` PARF rebate). |
| `parfRegime` | enum | `post_feb_2026` \| `feb_2023_to_feb_2026` | `post_feb_2026` | Budget 2026 reduced PARF (30%–5%, cap S$30k) vs prior 2023–2026 regime (75%–50%, cap S$60k). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Progressive ARF on OMV (S1)**:
   - First `S$20,000`: `100%` (`S$20,000`)
   - Next `S$20,000` (`S$20k–S$40k`): `140%` (`S$28,000`, cum `S$48,000`)
   - Next `S$20,000` (`S$40k–S$60k`): `190%` (`S$38,000`, cum `S$86,000`)
   - Next `S$20,000` (`S$60k–S$80k`): `250%` (`S$50,000`, cum `S$136,000`)
   - Above `S$80,000`: **`320%`**
2. **Budget 2026 Revised PARF Rebate (COE from 2nd Feb 2026 bidding onwards, S2)**:
   - `<= 5 yrs`: `30%`; `>5–6 yrs`: `25%`; `>6–7 yrs`: `20%`; `>7–8 yrs`: `15%`; `>8–9 yrs`: `10%`; `>9–10 yrs`: `5%`; `>10 yrs`: `0%`.
   - **Monetary Cap**: **`S$30,000`** (halved from `S$60,000` under the Feb 2023–Feb 2026 regime where rates were `75%` down to `50%`).

### 3.3 Exact Calculation Algorithm
```text
arfSgd = progressiveArf(omvSgd)
rate = lookupParfRate(parfRegime, deregAgeYears)
cap = (parfRegime == 'post_feb_2026') ? 30000 : 60000
parfRebateSgd = round0(min(cap, arfSgd * rate))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (OMV S$20,000 -> ARF = 20,000 × 100% = S$20,000)**: `omvSgd=20000, arfSgd=20000` (S1).
2. **Case 2 (OMV S$40,000 -> ARF = 20,000 + 20,000 × 140% = S$48,000)**: `omvSgd=40000, arfSgd=48000` (S1).
3. **Case 3 (OMV S$60,000 -> ARF = 48,000 + 20,000 × 190% = S$86,000)**: `omvSgd=60000, arfSgd=86000` (S1).
4. **Case 4 (Budget 2026 PARF at 9.5 yrs, ARF S$48,000 -> 5% = S$2,400)**: `omvSgd=40000, arfSgd=48000, parfRegime=post_feb_2026, deregAgeYears=9.5, parfRebateSgd=2400` (S2).
5. **Case 5 (Budget 2026 PARF at 4 yrs, OMV S$80,000 / ARF S$136,000 -> 30% = S$40,800 -> capped at S$30,000)**: `omvSgd=80000, arfSgd=136000, parfRegime=post_feb_2026, deregAgeYears=4, parfRebateSgd=30000` (S2).

## 5. Uncertainties & Open Questions
- **Runtime OUTDATED_YEAR (HIGH)**: Tiered ARF (`calc.js:51-73`) and Budget 2026 PARF 30%-5% S$30k cap (`calc.js:75-97`) pass all 5 spot checks when `parfRegime='budget2026'` is selected, but runtime defaults to pre-Feb-2026 `'classic'` 75%-50% S$60k cap (`calc.js:35`, `app.js:19`, `index.html:8,49`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore LTA progressive ARF (100%–320%) and Budget 2026 revised PARF rebate (30%–5%, S$30,000 cap) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `implementation-bug` | Runtime defaults to pre-Feb-2026 `'classic'` 75%-50% S$60k PARF regime instead of Budget 2026 30%-5% S$30k regime (`calc.js:35`, `app.js:19`); kept as DRAFT (HIGH priority). | S1, S2 |
