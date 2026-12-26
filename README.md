# SG COE & PARF Depreciation (`sg-coe-parf`)

**Live App**: https://peterkuo.github.io/sg-coe-parf/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Singapore (`SG` region only) LTA car ownership cost and 10-year depreciation calculator. Breaks down Open Market Value (OMV), 20% Excise Duty + 9% GST, S$350 Registration Fee, 5-tier Additional Registration Fee (ARF 100%–320%), COE Cat A/B, VES/EV ARF offsets, PARF rebate (capped at S$60,000, with optional Budget 2026 S$30,000 schedule toggle), and annual depreciation across Years 1–10.

> **Disclaimer**: For local estimation reference only (Singapore LTA 2025–2026 rules, excluding road tax, insurance, and loan interest). Not official legal, tax, or financial advice. Verify exact registration figures with LTA OneMotoring or your dealer.

## Features

- **Tiered ARF Breakdown (100%–320%)**: Automatically splits OMV across all 5 LTA brackets (`100%` first S$20k, `140%` S$20k–40k, `190%` S$40k–60k, `250%` S$60k–80k, `320%` above S$80k) with a visual bracket strip.
- **PARF Rebate & Cap Indicator**: Computes age-tiered PARF rebate (`75%→50%`, capped at S$60,000) and highlights when high-OMV vehicles hit the cap. Includes a **Budget 2026 (`30%→5%`, capped at S$30,000)** toggle inside Help (`?`).
- **Interactive 10-Year Depreciation & Paper Value Chart**: Pure inline SVG chart comparing annual depreciation vs. total paper value (PARF + unused COE rebate) across Years 1–10. Drag the slider or tap the chart to inspect any deregistration year.
- **COE Cat A / Cat B Presets & VES Offsets**: Quick toggles for Cat A (`≤1,600cc / ≤110kW EV`) and Cat B (`>1,600cc / >110kW EV`), editable OMV/COE/dealer margin steppers, and VES/EV ARF offset pills.
- **100% Local & Offline**: All inputs stay in `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Simplified Chinese (`zh-CN`) during Beta (`SG` region).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-coe-parf/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
