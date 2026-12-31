# LAW-SPEC: Singapore LTA ARF, COE & Budget 2026 PARF Rebate (`sg-coe-parf`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-coe-parf`
- **Jurisdiction**: Singapore (SG — Land Transport Authority / LTA)
- **Statute / Scheme**: Road Traffic Act 1961 — Progressive Additional Registration Fee (ARF 100%–320% of OMV), COE Pro-Rata Rebate, Excise Duty (20%), GST (9%), Registration Fee (S$350), VES/EEAI Offset & Budget 2026 Revised PARF Rebate Schedule (30% down to 5%, S$30,000 Cap effective 2nd Feb 2026 COE Bidding)
- **Active Law Window**: `2026-02-13` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); rounded to nearest whole dollar (`round0`, `HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Land Transport Authority (LTA / OneMotoring) | Additional Registration Fee (ARF) Progressive OMV Tiers (100% / 140% / 190% / 250% / 320%) & Tax Structure | https://onemotoring.lta.gov.sg/content/onemotoring/home/buying/upfront-vehicle-costs/tax-structure.html |
| S2 | Land Transport Authority (LTA) | Budget 2026 Revision to PARF Rebate Schedule (30%–5% & S$30,000 Cap from 2nd Feb 2026 COE Bidding) | https://www.lta.gov.sg/ |
| S3 | Land Transport Authority (LTA / OneMotoring) | PARF & COE Rebates on Deregistration (Pro-Rata Unused COE Quota Premium) | https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/deregistration/parf-and-coe-rebates.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `omvSgd` | money (0dp) | `1..1000000` | `40000` | Vehicle Open Market Value (OMV) assessed by Singapore Customs in whole SGD (ungrouped). |
| `coeSgd` | money (0dp) | `0..300000` | `98000` | COE Quota Premium paid in whole SGD (Cat A ~S$98,000; Cat B ~S$115,000). |
| `deregAgeYears` | decimal (1dp) | `0.0..15.0` | `9.5` | Vehicle age at deregistration in years (`> 10.0` years -> `0%` PARF rebate & `S$0` COE rebate). |
| `parfRegime` | enum | `post_feb_2026` \| `feb_2023_to_feb_2026` | `post_feb_2026` | Default Budget 2026 PARF (30%–5%, cap S$30,000) vs historical Feb 2023–Feb 2026 regime (75%–50%, cap S$60,000). |
| `vesOffset` | enum | `0` \| `-30000` \| `-22500` \| `15000` | `0` | VES / EV EEAI ARF rebate or surcharge preset (Band B S$0, EV −S$30k, VES A −S$22.5k, Band C1 +S$15k). |
| `dealerMarginSgd` | money (0dp) | `0..200000` | `0` | Optional dealer margin/add-ons in whole SGD (`0` = pure statutory LTA cost). |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Upfront Customs & LTA Fees (S1)**:
   - Excise Duty: `20%` of OMV.
   - GST: `9%` of `(OMV + Excise Duty)`.
   - Basic Registration Fee: `S$350`.
2. **Progressive ARF on OMV (S1)**:
   - First `S$20,000`: `100%` (`S$20,000`)
   - Next `S$20,000` (`S$20k–S$40k`): `140%` (`S$28,000`, cum `S$48,000`)
   - Next `S$20,000` (`S$40k–S$60k`): `190%` (`S$38,000`, cum `S$86,000`)
   - Next `S$20,000` (`S$60k–S$80k`): `250%` (`S$50,000`, cum `S$136,000`)
   - Above `S$80,000`: **`320%`**
   - Net ARF Paid = `max(0, grossArf + vesOffset)`.
3. **Budget 2026 Revised PARF Rebate (Default `post_feb_2026`, COE from 2nd Feb 2026 bidding onwards, S2)**:
   - `<= 5.0 yrs`: `30%`; `>5.0–6.0 yrs`: `25%`; `>6.0–7.0 yrs`: `20%`; `>7.0–8.0 yrs`: `15%`; `>8.0–9.0 yrs`: `10%`; `>9.0–10.0 yrs`: `5%`; `>10.0 yrs`: `0%`.
   - **Monetary Cap**: **`S$30,000`** (halved from `S$60,000` under the historical Feb 2023–Feb 2026 regime `feb_2023_to_feb_2026` where rates were `75%` down to `50%`).
4. **Pro-Rata COE Rebate on Deregistration (S3)**:
   - `coeRebateSgd = round0(coeSgd * max(0, 10 - deregAgeYears) / 10)` (`0` when `deregAgeYears >= 10.0`).

### 3.3 Exact Calculation Algorithm
```text
arfSgd = progressiveArf(omvSgd)
netArfSgd = max(0, arfSgd + vesOffset)
exciseDutySgd = round0(omvSgd * 0.20)
gstSgd = round0((omvSgd + exciseDutySgd) * 0.09)
basicLandedSgd = omvSgd + exciseDutySgd + gstSgd + 350
statutoryCostSgd = basicLandedSgd + netArfSgd + coeSgd
totalDriveAwaySgd = statutoryCostSgd + dealerMarginSgd

parfRatePct = lookupParfRate(parfRegime, deregAgeYears)
parfCapSgd = (parfRegime == 'post_feb_2026') ? 30000 : 60000
parfUncappedSgd = round0(netArfSgd * parfRatePct / 100)
parfRebateSgd = min(parfCapSgd, parfUncappedSgd)
coeRebateSgd = round0(coeSgd * max(0, 10 - deregAgeYears) / 10)
paperValueSgd = parfRebateSgd + coeRebateSgd
netCostSgd = max(0, totalDriveAwaySgd - paperValueSgd)
annualDeprecSgd = (deregAgeYears > 0) ? round0(netCostSgd / deregAgeYears) : netCostSgd
monthlyDeprecSgd = round0(annualDeprecSgd / 12)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (OMV S$20,000 -> ARF = 20,000 × 100% = S$20,000)**: `omvSgd=20000, arfSgd=20000` (S1).
2. **Case 2 (OMV S$40,000 -> ARF = 20,000 + 20,000 × 140% = S$48,000)**: `omvSgd=40000, arfSgd=48000` (S1).
3. **Case 3 (OMV S$60,000 -> ARF = 48,000 + 20,000 × 190% = S$86,000)**: `omvSgd=60000, arfSgd=86000` (S1).
4. **Case 4 (Budget 2026 PARF at 9.5 yrs, ARF S$48,000 -> 5% = S$2,400)**: `omvSgd=40000, arfSgd=48000, parfRegime=post_feb_2026, deregAgeYears=9.5, parfRebateSgd=2400` (S2).
5. **Case 5 (Budget 2026 PARF at 4 yrs, OMV S$80,000 / ARF S$136,000 -> 30% = S$40,800 -> capped at S$30,000)**: `omvSgd=80000, arfSgd=136000, parfRegime=post_feb_2026, deregAgeYears=4.0, parfRebateSgd=30000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore LTA progressive ARF (100%–320%) and Budget 2026 revised PARF rebate (30%–5%, S$30,000 cap) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `implementation-bug` | Runtime defaults to pre-Feb-2026 `'classic'` 75%-50% S$60k PARF regime instead of Budget 2026 30%-5% S$30k regime (`calc.js:35`, `app.js:19`); kept as DRAFT (HIGH priority). | S1, S2 |
| 2026-12-31 | calculator-kit v1.2 Upgrade | `verified-enacted-in-force` | Fixed runtime default to Budget 2026 `post_feb_2026` (30%–5%, S$30,000 cap), retained historical `feb_2023_to_feb_2026` (75%–50%, S$60,000 cap) option, migrated to single-engine `calculator-kit v1.2` (`v1.1.0-shell`), and verified 34 independent hand-calculated Oracles. | S1, S2, S3 |
