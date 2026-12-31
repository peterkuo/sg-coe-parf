'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-coe-parf",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "Singapore — Land Transport Authority (LTA)",
    "taxYear": 2026,
    "effectiveFrom": "2026-02-13",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Land Transport Authority (LTA / OneMotoring)",
    "officialUrl": "https://onemotoring.lta.gov.sg/content/onemotoring/home/buying/upfront-vehicle-costs/tax-structure.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Singapore",
    "sources": [
      "Land Transport Authority (LTA / OneMotoring) — Additional Registration Fee (ARF) Progressive OMV Tiers: 100% (first S$20k), 140% (S$20k–40k), 190% (S$40k–60k), 250% (S$60k–80k), 320% (>S$80k); 20% Excise Duty; 9% GST on (OMV+Excise); S$350 Registration Fee.",
      "Land Transport Authority (LTA) — Budget 2026 Revision to PARF Rebate Schedule: 30% (<=5 yrs) down to 5% (>9–10 yrs), S$30,000 cap effective 2nd Feb 2026 COE bidding; historical Feb 2023–Feb 2026 schedule 75%–50% capped at S$60,000.",
      "Land Transport Authority (LTA / OneMotoring) — Pro-Rata Unused COE Quota Premium Rebate on Deregistration."
    ],
    "exclusions": [
      "Does not include annual road tax, motor insurance, ERP/parking, car loan interest, or body scrap/export value (assumed S$0).",
      "Does not model COE renewal (PQP) after 10 years, commercial vehicles, motorcycles, or special schemes (OPC/classic cars)."
    ],
    "assumptions": [
      "All SGD amounts are computed in exact integer dollars with HALF_UP rounding (round0).",
      "Defaults to Budget 2026 PARF schedule (post_feb_2026: 30%–5%, S$30,000 cap); pre-Feb-2026 classic schedule (75%–50%, S$60,000 cap) is available as an explicit historical option.",
      "Net ARF is floored at S$0 after VES/EV EEAI offset; PARF rebate is calculated on Net ARF paid."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "sg-coe-parf-2026",
      "from": "2026-02-13",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "omvSgd",
      "type": "money",
      "min": "1",
      "max": "1000000",
      "default": "40000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "coeSgd",
      "type": "money",
      "min": "0",
      "max": "300000",
      "default": "98000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "deregAgeYears",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "150",
      "default": "9.5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parfRegime",
      "type": "enum",
      "options": [
        "post_feb_2026",
        "feb_2023_to_feb_2026"
      ],
      "default": "post_feb_2026",
      "privacy": "private",
      "required": true
    },
    {
      "id": "vesOffset",
      "type": "enum",
      "options": [
        "0",
        "-30000",
        "-22500",
        "15000"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dealerMarginSgd",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "sg2026": {
      "zero": "0",
      "nine": "9",
      "ten": "10",
      "twelve": "12",
      "twenty": "20",
      "hundred": "100",
      "regFeeSgd": "350",
      "parfCap2026": "30000",
      "parfCapClassic": "60000",
      "arfTiers": [
        {
          "upTo": "20000",
          "rateNum": "10000"
        },
        {
          "upTo": "40000",
          "rateNum": "14000"
        },
        {
          "upTo": "60000",
          "rateNum": "19000"
        },
        {
          "upTo": "80000",
          "rateNum": "25000"
        },
        {
          "upTo": null,
          "rateNum": "32000"
        }
      ],
      "parfRates2026": [
        {
          "min": "0",
          "max": "50",
          "value": "30"
        },
        {
          "min": "51",
          "max": "60",
          "value": "25"
        },
        {
          "min": "61",
          "max": "70",
          "value": "20"
        },
        {
          "min": "71",
          "max": "80",
          "value": "15"
        },
        {
          "min": "81",
          "max": "90",
          "value": "10"
        },
        {
          "min": "91",
          "max": "100",
          "value": "5"
        },
        {
          "min": "101",
          "max": "150",
          "value": "0"
        }
      ],
      "parfRatesClassic": [
        {
          "min": "0",
          "max": "50",
          "value": "75"
        },
        {
          "min": "51",
          "max": "60",
          "value": "70"
        },
        {
          "min": "61",
          "max": "70",
          "value": "65"
        },
        {
          "min": "71",
          "max": "80",
          "value": "60"
        },
        {
          "min": "81",
          "max": "90",
          "value": "55"
        },
        {
          "min": "91",
          "max": "100",
          "value": "50"
        },
        {
          "min": "101",
          "max": "150",
          "value": "0"
        }
      ],
      "validRegimeTable": {
        "post_feb_2026": "1",
        "feb_2023_to_feb_2026": "1"
      },
      "isBudget2026Table": {
        "post_feb_2026": "1",
        "feb_2023_to_feb_2026": "0"
      },
      "vesOffsetTable": {
        "0": "0",
        "15000": "15000",
        "-30000": "-30000",
        "-22500": "-22500"
      }
    }
  },
  "nodes": [
    {
      "id": "guardOmv",
      "op": "round.clamp",
      "args": [
        "$in.omvSgd"
      ],
      "hardMin": "1",
      "hardMax": "1000000",
      "errorField": "omvSgd"
    },
    {
      "id": "guardCoe",
      "op": "round.clamp",
      "args": [
        "$in.coeSgd"
      ],
      "hardMin": "0",
      "hardMax": "300000",
      "errorField": "coeSgd"
    },
    {
      "id": "guardAge",
      "op": "round.clamp",
      "args": [
        "$in.deregAgeYears"
      ],
      "hardMin": "0",
      "hardMax": "150",
      "errorField": "deregAgeYears"
    },
    {
      "id": "guardMargin",
      "op": "round.clamp",
      "args": [
        "$in.dealerMarginSgd"
      ],
      "hardMin": "0",
      "hardMax": "200000",
      "errorField": "dealerMarginSgd"
    },
    {
      "id": "regimeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validRegimeTable",
        "$in.parfRegime"
      ]
    },
    {
      "id": "guardRegime",
      "op": "round.clamp",
      "args": [
        "$n.regimeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "parfRegime"
    },
    {
      "id": "vesOffsetSgd",
      "op": "lookup.exact",
      "args": [
        "$p.vesOffsetTable",
        "$in.vesOffset"
      ],
      "errorField": "vesOffset"
    },
    {
      "id": "arfTierRes",
      "op": "tier.progressive",
      "args": [
        "$in.omvSgd",
        "$p.arfTiers"
      ],
      "rateDenominator": "10000",
      "roundAt": "perTier",
      "requires": [
        "$n.guardOmv",
        "$n.guardCoe",
        "$n.guardAge",
        "$n.guardMargin",
        "$n.guardRegime",
        "$n.vesOffsetSgd"
      ]
    },
    {
      "id": "arfSgd",
      "op": "math.add",
      "args": [
        "$n.arfTierRes",
        "$p.zero"
      ]
    },
    {
      "id": "netArfRaw",
      "op": "math.add",
      "args": [
        "$n.arfSgd",
        "$n.vesOffsetSgd"
      ]
    },
    {
      "id": "netArfSgd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.netArfRaw"
      ]
    },
    {
      "id": "exciseDutySgd",
      "op": "math.mulDivRound",
      "args": [
        "$in.omvSgd",
        "$p.twenty",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardOmv"
      ]
    },
    {
      "id": "gstBaseSgd",
      "op": "math.add",
      "args": [
        "$in.omvSgd",
        "$n.exciseDutySgd"
      ]
    },
    {
      "id": "gstSgd",
      "op": "math.mulDivRound",
      "args": [
        "$n.gstBaseSgd",
        "$p.nine",
        "$p.hundred"
      ]
    },
    {
      "id": "regFeeSgd",
      "op": "math.add",
      "args": [
        "$p.regFeeSgd",
        "$p.zero"
      ],
      "requires": [
        "$n.guardOmv"
      ]
    },
    {
      "id": "omvPlusExciseGst",
      "op": "math.add",
      "args": [
        "$n.gstBaseSgd",
        "$n.gstSgd"
      ]
    },
    {
      "id": "basicLandedSgd",
      "op": "math.add",
      "args": [
        "$n.omvPlusExciseGst",
        "$n.regFeeSgd"
      ]
    },
    {
      "id": "landedPlusArf",
      "op": "math.add",
      "args": [
        "$n.basicLandedSgd",
        "$n.netArfSgd"
      ]
    },
    {
      "id": "statutoryCostSgd",
      "op": "math.add",
      "args": [
        "$n.landedPlusArf",
        "$in.coeSgd"
      ]
    },
    {
      "id": "totalDriveAwaySgd",
      "op": "math.add",
      "args": [
        "$n.statutoryCostSgd",
        "$in.dealerMarginSgd"
      ]
    },
    {
      "id": "isBudget2026Flag",
      "op": "lookup.exact",
      "args": [
        "$p.isBudget2026Table",
        "$in.parfRegime"
      ],
      "requires": [
        "$n.guardRegime"
      ]
    },
    {
      "id": "isBudget2026",
      "op": "logic.eq",
      "args": [
        "$n.isBudget2026Flag",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rate2026",
      "op": "lookup.range",
      "args": [
        "$p.parfRates2026",
        "$in.deregAgeYears"
      ],
      "field": "value",
      "requires": [
        "$n.guardAge"
      ]
    },
    {
      "id": "rateClassic",
      "op": "lookup.range",
      "args": [
        "$p.parfRatesClassic",
        "$in.deregAgeYears"
      ],
      "field": "value",
      "requires": [
        "$n.guardAge"
      ]
    },
    {
      "id": "parfRatePctRaw",
      "op": "logic.if",
      "args": [
        "$n.isBudget2026",
        "$n.rate2026",
        "$n.rateClassic"
      ]
    },
    {
      "id": "parfRatePct",
      "op": "math.add",
      "args": [
        "$n.parfRatePctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "parfCapSgdRaw",
      "op": "logic.if",
      "args": [
        "$n.isBudget2026",
        "$p.parfCap2026",
        "$p.parfCapClassic"
      ]
    },
    {
      "id": "parfCapSgd",
      "op": "math.add",
      "args": [
        "$n.parfCapSgdRaw",
        "$p.zero"
      ]
    },
    {
      "id": "parfUncappedSgd",
      "op": "math.mulDivRound",
      "args": [
        "$n.netArfSgd",
        "$n.parfRatePct",
        "$p.hundred"
      ]
    },
    {
      "id": "parfRebateSgd",
      "op": "math.min",
      "args": [
        "$n.parfCapSgd",
        "$n.parfUncappedSgd"
      ]
    },
    {
      "id": "isParfCapped",
      "op": "logic.gt",
      "args": [
        "$n.parfUncappedSgd",
        "$n.parfCapSgd"
      ]
    },
    {
      "id": "unusedCoeRaw",
      "op": "math.sub",
      "args": [
        "$p.hundred",
        "$in.deregAgeYears"
      ],
      "requires": [
        "$n.guardAge"
      ]
    },
    {
      "id": "unusedCoeTenths",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.unusedCoeRaw"
      ]
    },
    {
      "id": "coeRebateSgd",
      "op": "math.mulDivRound",
      "args": [
        "$in.coeSgd",
        "$n.unusedCoeTenths",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardCoe"
      ]
    },
    {
      "id": "paperValueSgd",
      "op": "math.add",
      "args": [
        "$n.parfRebateSgd",
        "$n.coeRebateSgd"
      ]
    },
    {
      "id": "netCostRaw",
      "op": "math.sub",
      "args": [
        "$n.totalDriveAwaySgd",
        "$n.paperValueSgd"
      ]
    },
    {
      "id": "netCostSgd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.netCostRaw"
      ]
    },
    {
      "id": "isZeroAge",
      "op": "logic.eq",
      "args": [
        "$in.deregAgeYears",
        "$p.zero"
      ]
    },
    {
      "id": "effectiveAgeTenths",
      "op": "logic.if",
      "args": [
        "$n.isZeroAge",
        "$p.ten",
        "$in.deregAgeYears"
      ]
    },
    {
      "id": "annualDeprecSgd",
      "op": "math.mulDivRound",
      "args": [
        "$n.netCostSgd",
        "$p.ten",
        "$n.effectiveAgeTenths"
      ]
    },
    {
      "id": "monthlyDeprecSgd",
      "op": "math.divRound",
      "args": [
        "$n.annualDeprecSgd",
        "$p.twelve"
      ]
    }
  ],
  "outputs": [
    {
      "id": "arfSgd",
      "ref": "$n.arfSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "netArfSgd",
      "ref": "$n.netArfSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "exciseDutySgd",
      "ref": "$n.exciseDutySgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "gstSgd",
      "ref": "$n.gstSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "regFeeSgd",
      "ref": "$n.regFeeSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "basicLandedSgd",
      "ref": "$n.basicLandedSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "statutoryCostSgd",
      "ref": "$n.statutoryCostSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDriveAwaySgd",
      "ref": "$n.totalDriveAwaySgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "parfRatePct",
      "ref": "$n.parfRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "parfCapSgd",
      "ref": "$n.parfCapSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "parfUncappedSgd",
      "ref": "$n.parfUncappedSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "parfRebateSgd",
      "ref": "$n.parfRebateSgd",
      "type": "money",
      "primary": true
    },
    {
      "id": "isParfCapped",
      "ref": "$n.isParfCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "coeRebateSgd",
      "ref": "$n.coeRebateSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paperValueSgd",
      "ref": "$n.paperValueSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "netCostSgd",
      "ref": "$n.netCostSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualDeprecSgd",
      "ref": "$n.annualDeprecSgd",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyDeprecSgd",
      "ref": "$n.monthlyDeprecSgd",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
