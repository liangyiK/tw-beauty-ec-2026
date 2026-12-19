# Taiwan Beauty E-Commerce 2026 — Executive Showcase

**[開啟 2026 台灣美妝電商互動報告](https://beauty-research.orbit-shelf.workers.dev/)**

- [檔期模擬器](https://beauty-research.orbit-shelf.workers.dev/#promo)　打九折後，需要多賣幾件才能維持原本的貢獻？
- [通路成本試算](https://beauty-research.orbit-shelf.workers.dev/#channel)　調整獲客成本與平台費率，觀察每筆訂單的貢獻。
- [會員分析](https://beauty-research.orbit-shelf.workers.dev/#crm)　比較退款認列方式如何影響回購率與顧客終身價值。

這是一套專為 **「5 年美妝行銷經驗 × 前軟體 PM」投遞 L’Oréal Taiwan（萊雅）行銷／電商／CMI／CRM 職缺** 打造的互動式作品集網站，資料 100% 取自《2026 台灣美妝電商產業研究報告》數據附件 4.3（截止日 `2026-12-17`）。

## 檔案結構

- `index.html`：主頁面（含繁中／EN 雙語切換與 PDF 列印樣式）
- `styles.css`：Editorial Luxury × Data Precision 設計系統
- `data.js`：由 `數據附件_4.3.xlsx` 直接產生的已驗證靜態資料集（零外部 API／CORS 限制）
- `app.js`：純原生 SVG 圖表引擎與兩大即時模擬器（檔期增量貢獻模擬器、通路單位經濟＋momo 2027 切換器）
- `DEPLOY_GUIDE_LOREAL.md`：給你的 **萊雅投遞專屬包裝指南**（中英文履歷條列改寫、30 秒／2 分鐘自介、10 題面試官高難度拷問、原報告修正清單）

## 本機預覽

直接雙擊 `index.html` 即可用任何瀏覽器開啟（不需要安裝 Node.js、不需要起伺服器）。

## 線上版本

Cloudflare Workers 會在本儲存庫的 `main` 更新時建置並部署至 `beauty-research`。請在 [研究站](https://beauty-research.orbit-shelf.workers.dev/#market) 檢查市場圖表及試算功能。

## 其他部署方式

### 方案 A：GitHub Pages（最推薦，面試官最信任）
1. 在 GitHub 建立一個公開（或設為 `public`）repo，例如 `tw-beauty-ec-2026`。
2. 在本資料夾執行：
   ```bash
   git init
   git add .
   git commit -m "Initial release: Taiwan Beauty EC 2026 Executive Showcase"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/tw-beauty-ec-2026.git
   git push -u origin main
   ```
3. 到 repo 的 **Settings → Pages → Build and deployment**，Source 選 `Deploy from a branch`，Branch 選 `main / (root)`，按 Save。
4. 約 1 分鐘後即可取得網址：`https://<你的帳號>.github.io/tw-beauty-ec-2026/`

### 方案 B：Netlify Drop（免指令，30 秒上線）
1. 前往 https://app.netlify.com/drop 登入。
2. 直接將整個 `loreal-beauty-exec-showcase` 資料夾拖曳進去。
3. 立刻獲得公開 HTTPS 網址（可改自訂子網域，例如 `anii-beauty-2026.netlify.app`）。

### 方案 C：Cloudflare Pages（速度最快、台灣節點優）
1. 登入 Cloudflare Dashboard → Workers & Pages → Create → Upload assets。
2. 上傳本資料夾內的 `index.html`、`styles.css`、`data.js`、`app.js`，部署完成即可。

## 發布前檢查清單

- [ ] 把 `index.html` 頁尾的聯絡資訊提示改為你真實的 Email、LinkedIn 與（若需要）完整 PDF 雲端連結。
- [ ] **如果你不想在公開網頁寫明「目標公司是萊雅」**（方便一網打盡資生堂、愛茉莉、P&G 等其他公司），搜尋 `L’Oréal` 並微調 Hero 卡片的 `目標定位` 一欄，或針對萊雅另外建一個專屬網址／分支。
- [ ] 確認你的 `data.js` 數字與原報告一致；若日後補完 `unresolved_stage43.csv` 缺口，只需更新 `data.js` 即可同步全部圖表。
- [ ] 按瀏覽器 `Ctrl+P`（儲存為 PDF）先測試一次列印排版，當成寄給 HR 的附件備用。
- [ ] **不要把 `DEPLOY_GUIDE_LOREAL.md` 放進公開網站**（發布到公開 repo 前可先移到外部資料夾或加入 `.gitignore`）。
