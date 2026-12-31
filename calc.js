/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.sgCoeParfCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('sg-coe-parf: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "sg-coe-parf-2026",
    region: "SG",
    taxYear: 2026,
    effectiveFrom: "2026-02-13",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Land Transport Authority (LTA / OneMotoring)",
    officialUrl: "https://onemotoring.lta.gov.sg/content/onemotoring/home/buying/upfront-vehicle-costs/tax-structure.html",
    currency: "SGD",
    timeZone: "Asia/Singapore"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'sg-coe-parf-state-v2',
    mirrorV2: 'sg-coe-parf-mirror-v2',
    optIn: 'sg-coe-parf-optin-v2',
    optInGen: 'sg-coe-parf-optingen-v2',
    lang: 'sg-coe-parf-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "omvSgd": "40000",
  "coeSgd": "98000",
  "deregAgeYears": "9.5",
  "parfRegime": "post_feb_2026",
  "vesOffset": "0",
  "dealerMarginSgd": "0"
});

  const PRESETS = Object.freeze({
  "budget2026CatA": {
    "omvSgd": "40000",
    "coeSgd": "98000",
    "deregAgeYears": "9.5",
    "parfRegime": "post_feb_2026",
    "vesOffset": "0",
    "dealerMarginSgd": "0"
  },
  "luxuryCap30k": {
    "omvSgd": "80000",
    "coeSgd": "115000",
    "deregAgeYears": "4.0",
    "parfRegime": "post_feb_2026",
    "vesOffset": "0",
    "dealerMarginSgd": "15000"
  },
  "evCatA": {
    "omvSgd": "35000",
    "coeSgd": "98000",
    "deregAgeYears": "10.0",
    "parfRegime": "post_feb_2026",
    "vesOffset": "-30000",
    "dealerMarginSgd": "15000"
  },
  "classicPre2026": {
    "omvSgd": "40000",
    "coeSgd": "98000",
    "deregAgeYears": "9.5",
    "parfRegime": "feb_2023_to_feb_2026",
    "vesOffset": "0",
    "dealerMarginSgd": "0"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeSgCoeParf: evaluate,
    evaluateRuntimeWithDrafts
  });
});
