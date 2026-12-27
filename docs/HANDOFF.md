# sg-coe-parf 接手紀錄

## 專案定位與地區標記
- **產品名稱**：SG COE & PARF Depreciation（中文：新加坡擁車 COE 與 PARF 拆解／简体：新加坡拥车 COE 与 PARF 拆解）
- **Slug / 目標 Repo**：`sg-coe-parf` / `peterkuo/sg-coe-parf`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`data-region="SG"`**（Singapore）。
- **語系政策**：Beta 期產品內文 UI 提供 `en` + `zh-CN`（其餘首選語系依規範回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附新加坡地區標示。轉正（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-coe-parf --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-coe-parf
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前發布狀態**：**已完成本機獨立 Git 初始化（`main` 分支）與 `v001 · Beta` 乾淨提交，尚未建立 GitHub 遠端倉**。
- **GH 單線解耦交接**：**待 GH 發布員統一建倉（`peterkuo/sg-coe-parf`）、推送 `main`、啟用 GitHub Pages（`https://peterkuo.github.io/sg-coe-parf/`）與投遞 `directory-queue`（標記 `data-region="SG"`、`Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add sg-coe-parf "SG COE & PARF Depreciation"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 階梯 ARF 100%–320%／PARF $60k 上限與 Budget 2026 $30k 方案／10 年年均折舊邊界單元測試、`[en, zh-CN]` 語系回退、18 語系 `directory-names.json`、雙導流白名單、`offline.html` 與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-coe-parf --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-coe-parf`：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、全部可見按鈕 ≥ 44×44px、0 遮擋、Cat B 切換、OMV $100k 觸及 PARF $60k 上限、Budget 2026 切換、`zh-CN` 切換、Reset+Undo、`file://offline.html`）：ALL PASS

## 免責與 2025–2026 官方常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據新加坡 LTA 2025–2026 公開規定：
  - **OMV 關稅與消費稅**：20% Excise Duty + 9% GST（按 `OMV + Excise` 計，合計 `1.308 × OMV`）+ S$350 Basic Registration Fee。
  - **5 級階梯 ARF**：首 S$20k `100%`、S$20k–40k `140%`、S$40k–60k `190%`、S$60k–80k `250%`、超過 S$80k `320%`（淨 ARF 最低 S$0）。
  - **COE Cat A / Cat B**：提供 Cat A（≤1,600cc / ≤110kW EV）與 Cat B（>1,600cc / >110kW EV）預設基準並支援手動微調。
  - **PARF 回扣與上限**：預設採經典方案（≤5 年 75% 遞減至第 10 年 50%，上限 **S$60,000**），並於「？」提供 Budget 2026 新制（30%→5%，上限 S$30,000）切換對照。
  - **10 年年均折舊**：假設車體殘值 S$0，依 `(上路總價 - 該年 PARF - 剩餘 COE) / 年數` 計算。

## 已知限制與下一步
- 不含每年 Road Tax、車險與車貸利息；VES/EV 減免採常見 4 檔快速預設。
- 下一步：由 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`；日後轉正（移除 `Beta`）前補齊全 18 語系 UI 與 5 角色假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:41:55.506Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-coe-parf（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-coe-parf/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-coe-parf --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
