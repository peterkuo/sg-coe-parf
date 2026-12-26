'use strict';

// Singapore LTA Vehicle Cost, Tiered ARF, COE Cat A/B, PARF & 10-Year Depreciation Engine.
// Supports both Classic PARF ($60k cap, 75%-50%) and Budget 2026 PARF ($30k cap, 30%-5%).

const LTA_REG_FEE = 350;
const EXCISE_RATE = 0.20;
const GST_RATE = 0.09;

const PARF_CAP_CLASSIC = 60000;
const PARF_CAP_2026 = 30000;

const COE_PRESETS = Object.freeze({
  A: 98000,
  B: 115000
});

const ARF_TIERS = Object.freeze([
  { id: 't1', limit: 20000, rate: 1.00, label: '0–20k (100%)' },
  { id: 't2', limit: 20000, rate: 1.40, label: '20k–40k (140%)' },
  { id: 't3', limit: 20000, rate: 1.90, label: '40k–60k (190%)' },
  { id: 't4', limit: 20000, rate: 2.50, label: '60k–80k (250%)' },
  { id: 't5', limit: Infinity, rate: 3.20, label: '>80k (320%)' }
]);

function clamp(n, min, max, fallback) {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const coeCat = input.coeCat === 'B' ? 'B' : 'A';
  const parfRegime = input.parfRegime === 'budget2026' ? 'budget2026' : 'classic';
  const vesAllowed = new Set([-30000, -22500, 0, 15000]);
  const rawVes = Number(input.vesOffset);
  const vesOffset = vesAllowed.has(rawVes) ? rawVes : 0;

  return {
    coeCat,
    omv: Math.round(clamp(input.omv, 5000, 300000, 30000)),
    coe: Math.round(clamp(input.coe, 0, 250000, COE_PRESETS[coeCat])),
    margin: Math.round(clamp(input.margin, 0, 150000, 15000)),
    vesOffset,
    parfRegime,
    inspectYear: Math.round(clamp(input.inspectYear, 1, 10, 10))
  };
}

function computeTieredArf(omv) {
  let remaining = Math.max(0, Number(omv) || 0);
  let totalArf = 0;
  const tiers = [];

  for (const tier of ARF_TIERS) {
    const sliceOmv = Math.min(remaining, tier.limit);
    const arfAmount = sliceOmv * tier.rate;
    tiers.push({
      id: tier.id,
      rate: tier.rate,
      label: tier.label,
      sliceOmv,
      arfAmount
    });
    totalArf += arfAmount;
    remaining = Math.max(0, remaining - sliceOmv);
  }

  return { totalArf, tiers };
}

function parfRateForYear(year, parfRegime = 'classic') {
  const y = Math.round(Number(year) || 10);
  if (y < 1 || y > 10) return 0;
  const step = Math.max(0, y - 5);
  if (parfRegime === 'budget2026') {
    return Math.max(0.05, 0.30 - step * 0.05);
  }
  return Math.max(0.50, 0.75 - step * 0.05);
}

function computeParfRebate(netArf, year, parfRegime = 'classic') {
  const safeArf = Math.max(0, Number(netArf) || 0);
  const rate = parfRateForYear(year, parfRegime);
  const cap = parfRegime === 'budget2026' ? PARF_CAP_2026 : PARF_CAP_CLASSIC;
  const uncapped = safeArf * rate;
  const rebate = Math.min(cap, uncapped);
  return {
    rate,
    cap,
    uncapped,
    rebate,
    isCapped: uncapped > cap
  };
}

function evaluateOwnership(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const { omv, coe, margin, vesOffset, parfRegime, inspectYear } = config;

  const exciseDuty = omv * EXCISE_RATE;
  const gst = (omv + exciseDuty) * GST_RATE;
  const basicLanded = omv + exciseDuty + gst;

  const arfInfo = computeTieredArf(omv);
  const grossArf = arfInfo.totalArf;
  const netArf = Math.max(0, grossArf + vesOffset);
  const regFee = LTA_REG_FEE;

  const statutoryCost = basicLanded + netArf + coe + regFee;
  const totalDriveAway = statutoryCost + margin;

  const timeline = [];
  for (let year = 1; year <= 10; year++) {
    const parf = computeParfRebate(netArf, year, parfRegime);
    const coeRebate = coe * ((10 - year) / 10);
    const paperValue = parf.rebate + coeRebate;
    const netDeprecTotal = Math.max(0, totalDriveAway - paperValue);
    const annualDeprec = netDeprecTotal / year;
    const monthlyDeprec = annualDeprec / 12;
    timeline.push({
      year,
      parf,
      coeRebate,
      paperValue,
      netDeprecTotal,
      annualDeprec,
      monthlyDeprec
    });
  }

  const year10 = timeline[9];
  const inspected = timeline[inspectYear - 1];

  return {
    config,
    omv,
    exciseDuty,
    gst,
    basicLanded,
    grossArf,
    netArf,
    arfTiers: arfInfo.tiers,
    coe,
    regFee,
    margin,
    statutoryCost,
    totalDriveAway,
    timeline,
    year10,
    inspected
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LTA_REG_FEE,
    EXCISE_RATE,
    GST_RATE,
    PARF_CAP_CLASSIC,
    PARF_CAP_2026,
    COE_PRESETS,
    ARF_TIERS,
    normalizeConfig,
    computeTieredArf,
    parfRateForYear,
    computeParfRebate,
    evaluateOwnership
  };
}
