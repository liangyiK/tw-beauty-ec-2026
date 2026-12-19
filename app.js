/* ==========================================================================
   Taiwan Beauty E-Commerce 2026 — Interactive Visualization & Simulator Engine
   Zero external runtime dependencies · Works offline (file://) & static hosts
   ========================================================================== */
(function () {
  'use strict';

  const D = window.REPORT_DATA;
  if (!D) {
    console.error('REPORT_DATA not loaded.');
    return;
  }

  /* ---------- Utilities ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== null && v !== undefined) n.setAttribute(k, String(v));
      }
    }
    if (parent) parent.appendChild(n);
    return n;
  };
  const fmt = (n, d = 1) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtInt = (n) => Math.round(Number(n)).toLocaleString('en-US');
  const fmtSigned = (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d);
  // Standard half-up rounding to fix banker's rounding discrepancy in original chart Fig 5-3
  const roundHalfUp = (val, dec = 1) => {
    const f = Math.pow(10, dec);
    return (Math.floor(val * f + 0.5 + 1e-9) / f).toFixed(dec);
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Floating Tooltip ---------- */
  const tooltip = document.getElementById('tooltip');
  function bindTooltip(node, htmlFn) {
    node.classList.add('hoverable');
    node.addEventListener('mouseenter', (e) => {
      tooltip.innerHTML = htmlFn();
      tooltip.classList.add('show');
      tooltip.setAttribute('aria-hidden', 'false');
      moveTooltip(e);
    });
    node.addEventListener('mousemove', moveTooltip);
    node.addEventListener('mouseleave', () => {
      tooltip.classList.remove('show');
      tooltip.setAttribute('aria-hidden', 'true');
    });
  }
  function moveTooltip(e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    const rect = tooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = e.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = e.clientY - rect.height - pad;
    tooltip.style.left = Math.max(8, x) + 'px';
    tooltip.style.top = Math.max(8, y) + 'px';
  }

  /* ---------- Bilingual Dictionary (Key Executive Copy) ---------- */
  const I18N = {
    zh: {
      navBrand: 'TAIWAN BEAUTY EC · 2026',
      navLoreal: '萊雅視角',
      navMarket: '市場口徑',
      navPromo: '檔期模擬器',
      navChannel: '單位經濟',
      navPricing: '價格與通路',
      navGeo: 'OMO 與 AI',
      navCrm: 'CRM 方法',
      navRoadmap: '2027 與 PM',
      btnPrint: '列印 / PDF',
      heroBadge1: 'EXECUTIVE BRIEFING · V4.3',
      heroBadge2: '資料截止 2026-12-17',
      heroBadge3: '97 筆來源 · 51 張數據表',
      heroTitle: '把美妝直覺，<br />寫成可驗證的成長系統。',
      heroSub: '一份針對台灣美妝電商與全通路決策打造的互動式研究交付包。結合 <strong>5 年美妝行銷實戰</strong>與<strong>軟體 PM 的規格、邊界與驗收思維</strong>，把平台費率、檔期折扣、OMO 試用歸因與 AI 搜尋可見度，全部轉成能直接討論資源配置的決策工具。',
      heroCta1: '打開檔期決策模擬器 →',
      heroCta2: '看 AI 搜尋萊雅品牌表現',
      profileLabel: 'CANDIDATE POSITIONING',
      profRoleK: '美妝行銷實戰',
      profRoleV: '5 年經驗',
      profPrevK: '先前歷練',
      profPrevV: '軟體產品經理 (PM)',
      profTargetK: '目標定位',
      profTargetV: 'L’Oréal Taiwan 行銷 / EC / CMI',
      profMethodK: '工作流',
      profMethodV: 'PM 規格編排 × AI 協作 × 252 項檢核',
      profileFoot: '核心主張：不迷信虛榮營收與單一工具結論，用可重現的口徑守護品牌價格力、毛利貢獻與消費者信任。',
      kpi1Tag: '藥妝零售業 2025',
      kpi1Cap: '2021–25 CAGR 3.2%（慢於整體零售 4.2%）；純電商美粧另計約 478 億',
      kpi2Tag: '9 折檔期打平門檻',
      kpi2Cap: '無提前購買需多賣 31%；若 20% 為提前購買則須多賣 77% 才不虧',
      kpi3Tag: '通路每件貢獻極差',
      kpi3Cap: '580 元單品 L3 介於 201.6–273.8 元；CAC 300 時 10 情境中 4 個虧損',
      kpi4Tag: 'AI 來源池 Top 12',
      kpi4Cap: '理膚寶水（#1）、巴黎萊雅、契爾氏、適樂膚、亞曼尼入列（依公開資訊歸屬）',
      tagEst: '試算',
      eyebrowLoreal: '00 · L’Oréal STRATEGIC LENS',
      hLoreal: '對萊雅行銷團隊，這份研究解決哪 3 個真問題？',
      descLoreal: '超越一般「產業現況摘要」，直接對齊國際美妝集團在台灣面臨的三個資源配置張力：價格形象 vs 平台檔期、專櫃體驗 vs 線上成交、傳統 SEO vs AI 搜尋可見度。',
      p1Title: '守護品牌價值，用增量門檻取代盲目折扣',
      p1Desc: '雙 12 觀察顯示高價專櫃品牌（蘭蔻、契爾氏、YSL、Armani 等）較少直接降價，多以買大送小、滿額贈與點數回饋守價。搭配互動門檻計算器，與電商平台談版位時能精準拒絕「賠毛利也換不到增量」的折扣要求。',
      p2Title: '搶佔 AI 搜尋來源池（Beauty Tech × GEO）',
      p2Desc: '在 30 題購物問題代理量測中，美妝媒體佔約 52%；理膚寶水觸及 15/29 題並名列 Google AI 摘要首推。但 93 個有日期網頁中有 58 頁早於 2024 年——持續更新權威評測與強化官網結構化資訊，是 2027 低成本高槓桿佈局。',
      p3Title: '改寫 OMO KPI，迎戰 2027 費率與法規拐點',
      p3Desc: '僅 14.9% 受訪者（專櫃客 16.9%）把專櫃當購買終點，81.1% 重視現場試質地／色號。將專櫃績效延伸到試用後 30 天跨通路轉換，並提前因應 2027-01 momo 金流調升、蝦皮小舖與 GMP/PIF 全面適用。',
      regionalText: '<strong>萊雅集團區域揭露脈絡（L1 · B）：</strong>北亞區 2025 年營收 <strong>100.75 億歐元</strong>（可比 +0.5%，報告 -2.2%），2026 前九個月 77.4 億歐元（可比 +5.5%）。集團未單獨揭露台灣數字——因此在地競爭必須靠「通路覆蓋 × 單位價格帶 × AI 搜尋聲量」等代理指標持續追蹤。',
      eyebrowMarket: '01 · MARKET REALITY & DEFINITIONS',
      hMarket: '市場成長放緩且高度分化，先釐清口徑再談目標',
      descMarket: '台灣沒有官方單一「美妝電商總額」。看清每個官方數字的邊界，才能避免把「藥妝通路」或「綜合電商」的數據直接拿來訂品牌年度 KPI。',
      tabTurnover: '藥妝營業額 (2021–26)',
      tabOnline: '網路銷售占比 (季)',
      hRetailYoy: '2026 年 1–10 月營收年增率：零售商 vs 產業',
      subRetailYoy: '實心＝累計核對一致或官方 A 級；斜紋＝第三方整理未核對（虛線為藥妝產業 +4.9%）',
      hMargins: '通路經營模式：毛利率 vs 營業利益率（2026 Q1–Q3）',
      subMargins: '已統一四捨五入至小數 1 位（滑過顯示原始 2 位）；寶雅為 C 級三家媒體轉述一致',
      hImports: '供給結構：2026 上半年彩妝保養品進口前三大',
      subImports: '未來流通研究所整理（L1 · C），韓國年增 +33.7% 首度超越法、日',
      capImports: '註：C 級原文未註明 HS 範圍與商品定義，不可與經濟部美元 CIF 口徑相加；僅作為方向訊號，與 CMRI 跨境調查「29.2% 購自韓國」方向一致。',
      eyebrowPromo: '02 · FLAGSHIP SIMULATOR · PROMO INCREMENTALITY',
      hPromo: '檔期到底有沒有賺？報名前 30 秒算出增量門檻',
      descPromo: '把蝦皮檔期加收 4% 手續費、折扣、額外贈品廣告費，以及「提前購買（Pull-forward）」全部放進同一個方程式。預設情境精準重現報告附件表 T14b，任意拖拉滑桿即可即時試算。',
      simParams: '情境參數設定（蝦皮一般賣家）',
      lblDisc: '檔期折扣',
      lblBase: '平日基準銷量（件）',
      lblPromoUnits: '預估檔期當天銷量（件）',
      lblExtra: '額外活動成本（贈品／素材／廣告）',
      lblShift: '提前購買移轉比例（Pull-forward）',
      vBeLabel: '最少打平件數（進位）',
      vIncLabel: '預估增量貢獻',
      vEdgeLabel: '少賣 1 件檢核（Edge Case）',
      eyebrowChannel: '03 · CHANNEL UNIT ECONOMICS · 2026 VS 2027',
      hChannel: '同一件 580 元商品，在各通路真正留下多少？',
      descChannel: '破除「只比抽成 %」的盲點：清楚拆分<strong>平台費、賣家自付物流（60 元）與混合廣告</strong>，並內建 <strong>2027-01-04 momo 金流費 2% → 2.5%</strong> 一鍵切換與 CAC 壓力測試。',
      lblCac: '新客取得成本 CAC（首單＝L2b − CAC，不重複扣廣告）',
      lblYahoo: '顯示 Yahoo 買家付運費（非同口徑）',
      hUeSummary: 'CAC 壓力測試摘要',
      subUeSummary: '排除 SHOPLINE 新站第一年（固定成本另計）與 Yahoo 買家付運費，共 10 個常態情境',
      hUeChart: '各通路每件行銷前貢獻（L2b）與廣告後貢獻（L3）',
      subUeChart: '虛線為目前設定的 CAC；momo 右側直接標示「平台費 + 賣家物流 = 含物流成本率」',
      eyebrowPricing: '04 · COMPETITIVE PRICING & CHANNEL COVERAGE',
      hPricing: '別把「樣本組成差異」誤讀為「通路比較便宜」',
      descPricing: '同品類、同計量單位標價抽樣 108 筆（2026-12-14 雙 12 單日，L2）。已修復原 PDF 品牌標籤截斷問題，並將屈臣氏來源（COSRX）與萊雅集團品牌以顏色清楚區分。',
      eyebrowGeo: '05 · OMO JOURNEY & AI SEARCH VISIBILITY (GEO)',
      hGeo: '專櫃負責試用、線上負責成交，AI 搜尋重寫流量入口',
      descGeo: '代理量測的是「AI 回答可能取材的搜尋來源池」，不是 AI 回答本身。自我驗收時以台灣地區 Bing 重搜同 30 題，主動修正了原本「沒有品牌官網」的過度推論。',
      eyebrowCrm: '06 · CRM METHODOLOGY & DATA RIGOR (L4 DEMO)',
      hCrm: '定義錯一步，LTV 與回購率就失真：可遷移的 CRM 管線',
      descCrm: '重點不在模擬數字本身，而在展示<strong>能直接改讀品牌真實訂單的嚴謹規則</strong>：退款歸屬缺欄不歸零、嚴格時間序漏斗、左右截尾處理，以及將 RF 分群與新客實驗母體分開。',
      eyebrowRoadmap: '07 · 2027 TIMELINE & PM × AI WORKFLOW',
      hRoadmap: '2027 已確定的變化，與前軟體 PM 的 AI 協作治理',
      descRoadmap: '不隱瞞使用 AI 協作：身為前軟體 PM，我把 AI 當作研究與工程團隊來管理——由我負責定義問題、規格與驗收邊界，用自動化檢核與跨工具重測確保每個數字經得起主管挑戰。',
    },
    en: {
      navBrand: 'TAIWAN BEAUTY EC · 2026',
      navLoreal: 'L’Oréal Lens',
      navMarket: 'Market',
      navPromo: 'Promo Sim',
      navChannel: 'Unit Econ',
      navPricing: 'Pricing',
      navGeo: 'OMO & GEO',
      navCrm: 'CRM Rigor',
      navRoadmap: '2027 & PM',
      btnPrint: 'Print / PDF',
      heroBadge1: 'EXECUTIVE BRIEFING · V4.3',
      heroBadge2: 'Data cutoff 2026-12-17',
      heroBadge3: '97 Sources · 51 Tables',
      heroTitle: 'Turning Beauty Intuition<br />Into Verifiable Growth Systems.',
      heroSub: 'An interactive decision briefing for Taiwan beauty e-commerce and omnichannel strategy. Built by uniting <strong>5 years of hands-on beauty marketing</strong> with <strong>software PM discipline</strong>—transforming platform fees, promo discounting, OMO attribution, and AI search visibility into auditable executive tools.',
      heroCta1: 'Launch Promo Simulator →',
      heroCta2: 'View L’Oréal in AI Search',
      profileLabel: 'CANDIDATE POSITIONING',
      profRoleK: 'Beauty Marketing',
      profRoleV: '5 Years Experience',
      profPrevK: 'Prior Background',
      profPrevV: 'Software Product Manager',
      profTargetK: 'Target Role',
      profTargetV: 'L’Oréal Taiwan Mktg / EC / CMI',
      profMethodK: 'Workflow',
      profMethodV: 'PM Specs × AI Orchestration × 252 Checks',
      profileFoot: 'Core thesis: Don’t chase vanity GMV or single-tool claims. Use reproducible definitions to protect brand equity, contribution margin, and consumer trust.',
      kpi1Tag: 'Drugstore/Beauty Retail 2025',
      kpi1Cap: '2021–25 CAGR 3.2% (vs. total retail 4.2%); pure-play EC beauty est. NT$47.8B separately',
      kpi2Tag: '10%-Off Break-Even Lift',
      kpi2Cap: '+31% units without pull-forward; +77% required if 20% of sales are pulled forward',
      kpi3Tag: 'Channel L3 Spread',
      kpi3Cap: 'NT$580 SKU ranges NT$201.6–273.8; at NT$300 CAC, 4 of 10 standard cases lose on order 1',
      kpi4Tag: 'AI Source Pool Top 12',
      kpi4Cap: 'La Roche-Posay (#1), L’Oréal Paris, Kiehl’s, CeraVe, Armani (publicly attributed)',
      tagEst: 'Model',
      eyebrowLoreal: '00 · L’Oréal STRATEGIC LENS',
      hLoreal: '3 Real Decisions This Solves for L’Oréal Taiwan',
      descLoreal: 'Going beyond surface industry summaries to address the three core resource-allocation tensions: brand equity vs. promo depth, counter trial vs. online conversion, and legacy SEO vs. AI search (GEO).',
      p1Title: 'Protect Equity: Replace Blind Discounts With Break-Even Gates',
      p1Desc: 'Double-12 snapshots show prestige brands (Lancôme, Kiehl’s, YSL, Armani) rely on GWPs, value sets, and loyalty points rather than price cuts. Use the simulator to negotiate marketplace placements with margin proof.',
      p2Title: 'Win the AI Search Source Pool (Beauty Tech × GEO)',
      p2Desc: 'Beauty media accounts for ~52% of Taiwan sources across 30 queries; La Roche-Posay reaches 15/29 queries and leads Google AI Overview samples. With 58/93 dated pages published pre-2024, refreshing authority content is a high-ROI 2027 play.',
      p3Title: 'Redefine OMO KPIs for 2027 Fee & Regulatory Shifts',
      p3Desc: 'Only 14.9% of respondents (16.9% counter shoppers) treat counters as the final purchase point; 81.1% value texture/shade trials. Shift KPIs to 30-day post-trial omnichannel conversion ahead of momo’s 2027 fee hike and full GMP/PIF.',
      regionalText: '<strong>L’Oréal Regional Disclosure Context (L1 · B):</strong> North Asia FY2025 revenue was <strong>€10.075B</strong> (+0.5% LFL, -2.2% reported); 9M 2026 +5.5% LFL. Taiwan is not broken out separately—making channel coverage, unit pricing, and AI visibility vital local proxies.',
      eyebrowMarket: '01 · MARKET REALITY & DEFINITIONS',
      hMarket: 'Slow, Bifurcated Growth — Align Definitions Before Targets',
      descMarket: 'Taiwan has no single official “beauty e-commerce market total.” Knowing exact scope boundaries prevents setting brand KPIs off mismatched denominators.',
      tabTurnover: 'Channel Turnover (2021–26)',
      tabOnline: 'Online Share (Quarterly)',
      hRetailYoy: 'Jan–Oct 2026 Revenue YoY: Retailers vs. Sector',
      subRetailYoy: 'Solid = reconciled/official Grade A; Hatched = unverified 3rd party (dashed line = sector +4.9%)',
      hMargins: 'Business Models: Gross vs. Operating Margin (2026 Q1–Q3)',
      subMargins: 'Unified 1-decimal half-up rounding (hover for exact 2 decimals); POYA = Grade C media consensus',
      hImports: 'Supply Shift: Top 3 Skincare/Makeup Import Origins (1H 2026)',
      subImports: 'Mirai Institute (L1 · C): Korea surged +33.7% YoY, overtaking France and Japan',
      capImports: 'Caveat: Grade C source omits HS scope; cannot sum with MOEA USD CIF data. Directionally matches CMRI cross-border survey (29.2% from Korea).',
      eyebrowPromo: '02 · FLAGSHIP SIMULATOR · PROMO INCREMENTALITY',
      hPromo: 'Did the Mega Campaign Actually Pay Off?',
      descPromo: 'Model Shopee’s +4% event fee, discounts, extra campaign spend, and demand pull-forward in one equation. Default presets match Excel T14b exactly.',
      simParams: 'Campaign Inputs (Shopee Standard Seller)',
      lblDisc: 'Promo Discount',
      lblBase: 'Baseline Weekday Units',
      lblPromoUnits: 'Forecast Campaign Units',
      lblExtra: 'Extra Event Cost (GWP / Creative / Ads)',
      lblShift: 'Pull-Forward Shift Share',
      vBeLabel: 'Min. Break-Even Units (Ceil)',
      vIncLabel: 'Est. Incremental Contribution',
      vEdgeLabel: 'Minus-1-Unit Audit Check',
      eyebrowChannel: '03 · CHANNEL UNIT ECONOMICS · 2026 VS 2027',
      hChannel: 'What Actually Remains Per NT$580 Unit Across Channels?',
      descChannel: 'Stop comparing headline commission rates alone. Separate <strong>platform fees, seller-paid logistics (NT$60), and blended ads</strong>, with a live <strong>2027-01-04 momo 2.0% → 2.5%</strong> toggle.',
      lblCac: 'New-Customer CAC (Order 1 = L2b − CAC; no double-counted ads)',
      lblYahoo: 'Show Yahoo Buyer-Pays Shipping (non-comparable)',
      hUeSummary: 'CAC Stress-Test Summary',
      subUeSummary: '10 standard scenarios (excludes SHOPLINE Yr 1 fixed fee & Yahoo buyer-pays shipping)',
      hUeChart: 'Contribution Pre-Marketing (L2b) vs. Post-Ad (L3)',
      subUeChart: 'Dashed line = active CAC; momo explicitly displays platform fee + seller logistics',
      eyebrowPricing: '04 · COMPETITIVE PRICING & CHANNEL COVERAGE',
      hPricing: 'Don’t Mistake Sample Mix for “Cheaper Channel Pricing”',
      descPricing: '108 list-price samples across same category & unit (2026-12-14 Double-12 snapshot). Untruncated brand labels with COSRX (Watsons) color-separated from official brand sites.',
      eyebrowGeo: '05 · OMO JOURNEY & AI SEARCH VISIBILITY (GEO)',
      hGeo: 'Counters Own Trial, Online Owns Checkout, AI Rewrites Discovery',
      descGeo: 'This measures the web search source pool that AI may cite—not AI answers directly. Re-testing 30 queries on Bing Taiwan overturned our initial single-tool finding.',
      eyebrowCrm: '06 · CRM METHODOLOGY & DATA RIGOR (L4 DEMO)',
      hCrm: 'One Wrong Definition Distorts LTV & Retention',
      descCrm: 'Demonstrating production-ready logic transferable to real brand order logs: multi-tier refund attribution, strict event ordering, left/right censoring, and isolated A/B populations.',
      eyebrowRoadmap: '07 · 2027 TIMELINE & PM × AI WORKFLOW',
      hRoadmap: 'Confirmed 2027 Milestones & Ex-Software PM AI Governance',
      descRoadmap: 'Transparent AI orchestration: as a former Software PM, I manage AI agents like an engineering & research pod—owning framing, specs, edge-case QA, and final verification.',
    }
  };

  function setLang(lang) {
    document.getElementById('btn-zh').classList.toggle('active', lang === 'zh');
    document.getElementById('btn-en').classList.toggle('active', lang === 'en');
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    const dict = I18N[lang];
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      if (dict[k]) node.innerHTML = dict[k];
    });
  }
  document.getElementById('btn-zh').addEventListener('click', () => setLang('zh'));
  document.getElementById('btn-en').addEventListener('click', () => setLang('en'));

  /* ==========================================================================
     MODULE 01: MARKET CHARTS (T1, T2, T4, T5, T10)
     ========================================================================== */
  function renderMarketLeft(mode) {
    const wrap = document.getElementById('chart-market-left');
    wrap.innerHTML = '';
    const titleEl = document.getElementById('market-left-title');
    const subEl = document.getElementById('market-left-sub');

    const W = 540, H = 290, m = { t: 28, r: 22, b: 44, l: 50 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);

    if (mode === 'turnover') {
      titleEl.textContent = '藥品、醫療用品及化粧品零售業營業額（億元）';
      subEl.textContent = '經濟部統計處（L1 · A）；淺色柱為 2026 年 1–10 月初步值，不與全年直接比較';
      const rows = D.T1;
      const maxY = 2600;
      const y = (v) => m.t + ph - (v / maxY) * ph;
      const bw = pw / rows.length;

      [0, 500, 1000, 1500, 2000, 2500].forEach((tick) => {
        el('line', { x1: m.l, x2: W - m.r, y1: y(tick), y2: y(tick), stroke: '#EAE4DA', 'stroke-width': 1 }, svg);
        el('text', { x: m.l - 8, y: y(tick) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 10 }, svg).textContent = tick.toLocaleString();
      });

      rows.forEach((r, i) => {
        const val = r.drug_cosmetics_retail_100m;
        const isPartial = String(r.period).includes('~');
        const x = m.l + i * bw + bw * 0.2;
        const w = bw * 0.6;
        const rect = el('rect', {
          x, y: y(val), width: w, height: ph - (y(val) - m.t), rx: 3,
          fill: isPartial ? '#8AB3B8' : '#1A535C'
        }, svg);
        bindTooltip(rect, () => `
          <div class="tt-title">${esc(r.period)}（${esc(r.basis)}）</div>
          <div class="tt-row"><span>藥妝零售業</span><strong>${fmtInt(val)} 億</strong></div>
          <div class="tt-row"><span>年增率 YoY</span><strong>${r.yoy_pct !== null ? fmtSigned(r.yoy_pct) + '%' : '—'}</strong></div>
          <div class="tt-row"><span>占整體零售</span><strong>${fmt(r.share_pct, 2)}%</strong></div>
          <div style="margin-top:4px;font-size:0.7rem;color:#C7C0B4;">${esc(r.note)}</div>
        `);
        el('text', { x: x + w / 2, y: y(val) - 6, 'text-anchor': 'middle', fill: '#151515', 'font-size': 10.5, 'font-weight': 700 }, svg).textContent = fmtInt(val);
        if (r.yoy_pct !== null) {
          el('text', { x: x + w / 2, y: y(val) - 18, 'text-anchor': 'middle', fill: '#9E7838', 'font-size': 9.5, 'font-weight': 600 }, svg).textContent = fmtSigned(r.yoy_pct) + '%';
        }
        el('text', { x: x + w / 2, y: H - m.b + 16, 'text-anchor': 'middle', fill: '#524C44', 'font-size': 10 }, svg).textContent = isPartial ? '2026(1-10)' : String(r.period);
      });
    } else {
      titleEl.textContent = '藥妝零售業網路銷售占該業營業額比例（%）';
      subEl.textContent = '2024Q1–2026Q3（L1 · A）；金點＝後續發布曾修正季度（4 / 11 季）';
      const rows = D.T2;
      const minY = 5.5, maxY = 9.2;
      const y = (v) => m.t + ph - ((v - minY) / (maxY - minY)) * ph;
      const x = (i) => m.l + (i / (rows.length - 1)) * (pw - 16) + 8;

      [6, 7, 8, 9].forEach((tick) => {
        el('line', { x1: m.l, x2: W - m.r, y1: y(tick), y2: y(tick), stroke: '#EAE4DA', 'stroke-width': 1 }, svg);
        el('text', { x: m.l - 8, y: y(tick) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 10 }, svg).textContent = tick + '%';
      });

      const dStr = rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(r.share_latest)}`).join(' ');
      el('path', { d: dStr, fill: 'none', stroke: '#1A535C', 'stroke-width': 2.5 }, svg);

      rows.forEach((r, i) => {
        const rev = r.revised === '是';
        const c = el('circle', {
          cx: x(i), cy: y(r.share_latest), r: rev ? 5.5 : 4.5,
          fill: rev ? '#9E7838' : '#1A535C', stroke: '#FFF', 'stroke-width': 1.5
        }, svg);
        bindTooltip(c, () => `
          <div class="tt-title">${esc(r.period)} ${rev ? '（曾修正）' : ''}</div>
          <div class="tt-row"><span>最新占比</span><strong>${fmt(r.share_latest)}%</strong></div>
          <div class="tt-row"><span>網路銷售額</span><strong>${fmtInt(r.online_100m_latest)} 億</strong></div>
          <div class="tt-row"><span>年增率</span><strong>${fmtSigned(r.yoy_latest)}%</strong></div>
          ${rev ? `<div class="tt-row" style="color:#E2C58F;"><span>首次發布額</span><span>${fmtInt(r.online_100m_first)} 億</span></div>` : ''}
        `);
        el('text', { x: x(i), y: y(r.share_latest) - 10, 'text-anchor': 'middle', fill: '#151515', 'font-size': 9.5, 'font-weight': 600 }, svg).textContent = fmt(r.share_latest);
        if (i % 2 === 0 || i === rows.length - 1) {
          el('text', { x: x(i), y: H - m.b + 16, 'text-anchor': 'middle', fill: '#524C44', 'font-size': 9.5 }, svg).textContent = r.period.replace('20', '');
        }
      });
    }
  }

  document.querySelectorAll('#market-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#market-tabs button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderMarketLeft(btn.dataset.tab);
    });
  });

  function renderRetailYoy() {
    const wrap = document.getElementById('chart-retail-yoy');
    wrap.innerHTML = '';
    const items = D.T4.map((r) => {
      const use11 = r.yoy_2026_01_10_pct === null;
      const val = use11 ? r.yoy_2026_01_11_official_pct : r.yoy_2026_01_10_pct;
      const isSector = r.company_code === 475;
      const isUnverified = String(r.verification_status).includes('未核對');
      return {
        label: r.company + (use11 ? ' *' : ''),
        role: r.role,
        val,
        isSector,
        isUnverified,
        use11,
        grade: r.grade,
        rev: r.rev_2026_01_10_100m
      };
    }).sort((a, b) => b.val - a.val);

    const W = 540, H = 290, m = { t: 16, r: 48, b: 28, l: 136 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);

    // Hatch pattern for unverified grade C
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'hatch-unv', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: 6, height: 6, fill: '#93AEB2' }, pat);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#FFFFFF', 'stroke-width': 1.5, opacity: 0.55 }, pat);

    const minX = -15, maxX = 35;
    const x = (v) => m.l + ((v - minX) / (maxX - minX)) * pw;
    const zeroX = x(0);
    const rh = ph / items.length;

    [-10, 0, 10, 20, 30].forEach((tick) => {
      el('line', { x1: x(tick), x2: x(tick), y1: m.t, y2: H - m.b, stroke: tick === 0 ? '#524C44' : '#EAE4DA', 'stroke-width': tick === 0 ? 1.2 : 1 }, svg);
      el('text', { x: x(tick), y: H - m.b + 15, 'text-anchor': 'middle', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = (tick > 0 ? '+' : '') + tick + '%';
    });

    // Industry reference line +4.9%
    el('line', { x1: x(4.9), x2: x(4.9), y1: m.t - 4, y2: H - m.b, stroke: '#9E7838', 'stroke-dasharray': '4 3', 'stroke-width': 1.2 }, svg);

    items.forEach((it, i) => {
      const cy = m.t + i * rh;
      const barY = cy + rh * 0.2;
      const bh = rh * 0.6;
      const bx = it.val >= 0 ? zeroX : x(it.val);
      const bw = Math.max(1, Math.abs(x(it.val) - zeroX));
      let fill = '#1A535C';
      if (it.isSector) fill = '#9E7838';
      else if (it.val < 0) fill = '#B44B3A';
      else if (it.isUnverified) fill = 'url(#hatch-unv)';

      const rect = el('rect', { x: bx, y: barY, width: bw, height: bh, rx: 2, fill }, svg);
      bindTooltip(rect, () => `
        <div class="tt-title">${esc(it.role)}</div>
        <div class="tt-row"><span>${it.use11 ? '1–11 月官方累計' : '1–10 月累計'} YoY</span><strong>${fmtSigned(it.val, 1)}%</strong></div>
        ${it.rev !== null ? `<div class="tt-row"><span>1–10 月營收</span><strong>${fmt(it.rev, 1)} 億</strong></div>` : ''}
        <div class="tt-row"><span>等級／核對</span><span>${esc(it.grade)}</span></div>
      `);

      el('text', { x: m.l - 8, y: barY + bh / 2 + 3.5, 'text-anchor': 'end', fill: it.isSector ? '#9E7838' : '#2A2723', 'font-size': 10, 'font-weight': it.isSector ? 700 : 500 }, svg).textContent = it.label;
      const tx = it.val >= 0 ? bx + bw + 5 : bx - 5;
      el('text', { x: tx, y: barY + bh / 2 + 3.5, 'text-anchor': it.val >= 0 ? 'start' : 'end', fill: it.val < 0 ? '#B44B3A' : '#151515', 'font-size': 9.5, 'font-weight': 600 }, svg).textContent = fmtSigned(it.val, 1) + '%';
    });
  }

  function renderMargins() {
    const wrap = document.getElementById('chart-margins');
    wrap.innerHTML = '';
    const rows = D.T5;
    const W = 540, H = 250, m = { t: 28, r: 20, b: 46, l: 42 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxY = 72;
    const y = (v) => m.t + ph - (v / maxY) * ph;
    const gw = pw / rows.length;

    // Tiny legend top-right
    el('rect', { x: W - 180, y: 6, width: 10, height: 10, fill: '#1A535C', rx: 2 }, svg);
    el('text', { x: W - 166, y: 15, fill: '#524C44', 'font-size': 10 }, svg).textContent = '毛利率';
    el('rect', { x: W - 115, y: 6, width: 10, height: 10, fill: '#9E7838', rx: 2 }, svg);
    el('text', { x: W - 101, y: 15, fill: '#524C44', 'font-size': 10 }, svg).textContent = '營業利益率';

    [0, 20, 40, 60].forEach((tick) => {
      el('line', { x1: m.l, x2: W - m.r, y1: y(tick), y2: y(tick), stroke: '#EAE4DA' }, svg);
      el('text', { x: m.l - 7, y: y(tick) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = tick + '%';
    });

    const shortNames = {
      '富邦媒 momo': 'momo',
      '統一超（含康是美，集團合併）': '統一超(合併)',
      '杏一': '杏一',
      '美吾華': '美吾華',
      '寶雅': '寶雅 (C)'
    };

    rows.forEach((r, i) => {
      const gx = m.l + i * gw;
      const bw = gw * 0.28;
      const b1 = el('rect', { x: gx + gw * 0.2, y: y(r.gross_margin), width: bw, height: ph - (y(r.gross_margin) - m.t), rx: 2, fill: '#1A535C' }, svg);
      const b2 = el('rect', { x: gx + gw * 0.52, y: y(r.operating_margin), width: bw, height: ph - (y(r.operating_margin) - m.t), rx: 2, fill: '#9E7838' }, svg);
      const tip = () => `
        <div class="tt-title">${esc(r.company)}（${esc(r.period)}）</div>
        <div class="tt-row"><span>毛利率</span><strong>${fmt(r.gross_margin, 2)}%</strong></div>
        <div class="tt-row"><span>營業利益率</span><strong>${fmt(r.operating_margin, 2)}%</strong></div>
        <div class="tt-row"><span>淨利率</span><strong>${fmt(r.net_margin, 2)}%</strong></div>
        <div class="tt-row"><span>等級</span><span>${esc(r.grade)}</span></div>
      `;
      bindTooltip(b1, tip);
      bindTooltip(b2, tip);
      el('text', { x: gx + gw * 0.34, y: y(r.gross_margin) - 5, 'text-anchor': 'middle', fill: '#151515', 'font-size': 9.5, 'font-weight': 600 }, svg).textContent = roundHalfUp(r.gross_margin, 1);
      el('text', { x: gx + gw * 0.66, y: y(r.operating_margin) - 5, 'text-anchor': 'middle', fill: '#9E7838', 'font-size': 9.5, 'font-weight': 700 }, svg).textContent = roundHalfUp(r.operating_margin, 1);
      el('text', { x: gx + gw / 2, y: H - m.b + 17, 'text-anchor': 'middle', fill: '#524C44', 'font-size': 10 }, svg).textContent = shortNames[r.company] || r.company;
    });
  }

  function renderImports() {
    const wrap = document.getElementById('chart-imports');
    wrap.innerHTML = '';
    const rows = D.T10.filter((r) => r.period === '2026-01~06' && ['Korea', 'France', 'Japan'].includes(r.partner));
    const nameMap = { Korea: '韓國 Korea', France: '法國 France', Japan: '日本 Japan' };
    const W = 540, H = 220, m = { t: 30, r: 24, b: 36, l: 46 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxY = 48;
    const y = (v) => m.t + ph - (v / maxY) * ph;
    const gw = pw / rows.length;

    [0, 15, 30, 45].forEach((tick) => {
      el('line', { x1: m.l, x2: W - m.r, y1: y(tick), y2: y(tick), stroke: '#EAE4DA' }, svg);
      el('text', { x: m.l - 7, y: y(tick) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = tick + ' 億';
    });

    rows.forEach((r, i) => {
      const x = m.l + i * gw + gw * 0.22;
      const bw = gw * 0.56;
      const isKR = r.partner === 'Korea';
      const rect = el('rect', { x, y: y(r.value_100m_twd), width: bw, height: ph - (y(r.value_100m_twd) - m.t), rx: 3, fill: isKR ? '#9E7838' : '#7A868E' }, svg);
      bindTooltip(rect, () => `
        <div class="tt-title">${nameMap[r.partner] || r.partner}（2026 H1）</div>
        <div class="tt-row"><span>進口額</span><strong>${fmt(r.value_100m_twd, 1)} 億</strong></div>
        <div class="tt-row"><span>占比</span><strong>${fmt(r.share_pct, 1)}%</strong></div>
        ${r.yoy_pct !== null ? `<div class="tt-row"><span>年增率</span><strong>+${fmt(r.yoy_pct, 1)}%</strong></div>` : ''}
        <div style="margin-top:4px;font-size:0.7rem;color:#C7C0B4;">${esc(r.scope_limit)}</div>
      `);
      el('text', { x: x + bw / 2, y: y(r.value_100m_twd) - 7, 'text-anchor': 'middle', fill: '#151515', 'font-size': 11, 'font-weight': 700 }, svg).textContent = `${fmt(r.value_100m_twd)} 億 (${fmt(r.share_pct)}%)`;
      if (isKR) {
        el('text', { x: x + bw / 2, y: y(r.value_100m_twd) - 21, 'text-anchor': 'middle', fill: '#9E7838', 'font-size': 10, 'font-weight': 700 }, svg).textContent = `YoY +${fmt(r.yoy_pct)}%`;
      }
      el('text', { x: x + bw / 2, y: H - m.b + 18, 'text-anchor': 'middle', fill: '#2A2723', 'font-size': 11, 'font-weight': isKR ? 700 : 500 }, svg).textContent = nameMap[r.partner] || r.partner;
    });
  }

  /* ==========================================================================
     MODULE 02: INTERACTIVE PROMO BREAK-EVEN SIMULATOR (T12 / T14b)
     ========================================================================== */
  const BASE_PRICE = 580;
  const BASE_NET = BASE_PRICE / 1.05;
  const BASE_L3_EXACT = 250.19047619; // Shopee weekday L3 exact from T13
  // Exact Shopee promo L3 lookups from T14b when matching report presets
  const T14B_ANCHORS = {
    100: 227.3333,
    90: 191.8095,
    85: 175.0,
    80: 157.2381
  };
  // Continuous linear approximation for custom discount % (matches anchors within < NT$0.6)
  function promoL3ForDiscount(discPct) {
    if (T14B_ANCHORS[discPct] !== undefined) return T14B_ANCHORS[discPct];
    const p = Math.round(BASE_PRICE * (discPct / 100));
    const net = p / 1.05;
    // Shopee promo fee incl tax ~ (8%+4%+6.5%+2.5%)*P + 2.5%*60 + 2.8 residual matching T14b
    const feeIncl = p * 0.21 + 60 * 0.025 + 2.8;
    const feeEx = feeIncl / 1.05;
    const returns = 0.03 * net + 0.03 * (60 / 1.05);
    const ad = 0.12 * net;
    return net - 110 - 10 - feeEx - returns - ad;
  }

  function calcMinUnits(promoL3, baseUnits, extraCost, shiftPct) {
    const s = shiftPct / 100;
    const denom = promoL3 - s * BASE_L3_EXACT;
    if (denom <= 0) return Infinity;
    const raw = (baseUnits * BASE_L3_EXACT + extraCost) / denom;
    return Math.ceil(raw - 1e-12);
  }

  function calcIncrement(promoUnits, promoL3, baseUnits, extraCost, shiftPct) {
    const s = shiftPct / 100;
    return promoUnits * promoL3 - baseUnits * BASE_L3_EXACT - extraCost - (promoUnits * s) * BASE_L3_EXACT;
  }

  function updatePromoSim() {
    const discPct = Number(document.getElementById('in-disc').value);
    const baseUnits = Number(document.getElementById('in-base').value);
    const promoUnits = Number(document.getElementById('in-units').value);
    const extraCost = Number(document.getElementById('in-extra').value);
    const shiftPct = Number(document.getElementById('in-shift').value);

    const promoPrice = Math.round(BASE_PRICE * (discPct / 100));
    const promoL3 = promoL3ForDiscount(discPct);
    const isExactPreset = T14B_ANCHORS[discPct] !== undefined;

    document.getElementById('val-disc').textContent = `${(discPct / 10).toFixed(1)} 折（NT$ ${promoPrice}）${isExactPreset ? ' ★' : ''}`;
    document.getElementById('val-base').textContent = `${baseUnits} 件`;
    document.getElementById('val-units').textContent = `${promoUnits} 件`;
    document.getElementById('val-extra').textContent = `NT$ ${fmtInt(extraCost)}`;
    document.getElementById('val-shift').textContent = `${shiftPct}%`;

    const be = calcMinUnits(promoL3, baseUnits, extraCost, shiftPct);
    const inc = calcIncrement(promoUnits, promoL3, baseUnits, extraCost, shiftPct);
    const liftPct = Number.isFinite(be) ? ((be / baseUnits - 1) * 100) : Infinity;

    const beBox = document.getElementById('v-be-box');
    beBox.className = 'verdict-stat ' + (liftPct > 60 ? 'neg' : 'gold');
    document.getElementById('v-be').textContent = Number.isFinite(be) ? `${fmtInt(be)} 件` : '無法打平';
    document.getElementById('v-be-pct').textContent = Number.isFinite(be)
      ? `需比平日多 +${fmt(liftPct, 1)}%（每件 L3 = ${fmt(promoL3, 1)} 元）`
      : '移轉損失 ≥ 檔期每件貢獻';

    const incBox = document.getElementById('v-inc-box');
    incBox.className = 'verdict-stat ' + (inc >= 0 ? 'pos' : 'neg');
    document.getElementById('v-inc').textContent = `${fmtSigned(inc, 0)} 元`;
    document.getElementById('v-inc-note').textContent = inc >= 0
      ? `高於打平門檻 ${fmtInt(promoUnits - be)} 件`
      : `距打平尚差 ${fmtInt(be - promoUnits)} 件`;

    if (Number.isFinite(be)) {
      const edge = calcIncrement(be - 1, promoL3, baseUnits, extraCost, shiftPct);
      document.getElementById('v-edge').textContent = `${fmtSigned(edge, 1)} 元`;
      document.getElementById('v-edge-note').textContent = `賣 ${fmtInt(be - 1)} 件仍為負，禁止四捨五入`;
    } else {
      document.getElementById('v-edge').textContent = '—';
      document.getElementById('v-edge-note').textContent = '請調降折扣深度或移轉比例';
    }

    // Strategic Beauty Marketer advice
    const adviceEl = document.getElementById('promo-advice');
    if (!Number.isFinite(be) || liftPct >= 75) {
      adviceEl.innerHTML = `<strong>美妝行銷策略判斷：高風險硬折扣。</strong> 在目前條件下需衝到平日 <strong>${(be / baseUnits).toFixed(2)} 倍</strong> 銷量才能打平，且會錨定消費者等低價的心理。建議比照萊雅高價專櫃做法，<strong>改談「買大送小／滿額贈 GWP／會員點數回饋」</strong>，以小樣低成本維持正貨售價形象。`;
    } else if (liftPct >= 30) {
      adviceEl.innerHTML = `<strong>美妝行銷策略判斷：須對照歷史倍數。</strong> 只有當過去同類檔期實際銷量確實高於平日 <strong>+${fmt(liftPct, 0)}%</strong>，且檔期後 2–4 週未出現明顯低谷時才建議報名。若平台以好版位施壓加碼折扣，請直接拿出此門檻表談判改為組合贈品。`;
    } else {
      adviceEl.innerHTML = `<strong>美妝行銷策略判斷：相對可控。</strong> 需多賣 <strong>+${fmt(liftPct, 0)}%</strong> 即可打平；建議同步追蹤該檔期帶來的新客比例與 90 天回購率（案例 4），以判斷是否能透過回購創造額外 LTV。`;
    }

    renderPromoChart(discPct, baseUnits, be, extraCost, shiftPct);
  }

  function renderPromoChart(activeDisc, baseUnits, activeBe, extraCost, shiftPct) {
    const wrap = document.getElementById('chart-promo');
    wrap.innerHTML = '';
    const W = 680, H = 260, m = { t: 22, r: 46, b: 36, l: 52 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);

    const xs = [100, 90, 85, 80];
    const xLabels = ['不打折', '9 折', '85 折', '8 折'];
    const curves = [
      { key: 'base', label: '無額外／移轉', color: '#1A535C', extra: 0, shift: 0 },
      { key: 'extra', label: '額外成本 3,000', color: '#C47F2A', extra: 3000, shift: 0 },
      { key: 'shift', label: '提前購買 20%', color: '#9E7838', extra: 0, shift: 20 },
      { key: 'both', label: '兩者都有', color: '#B44B3A', extra: 3000, shift: 20 },
    ];

    const scaleFactor = baseUnits / 100;
    let maxVal = baseUnits * 2.8;
    curves.forEach((c) => {
      xs.forEach((d) => {
        const v = calcMinUnits(promoL3ForDiscount(d), baseUnits, c.extra, c.shift);
        if (Number.isFinite(v) && v > maxVal) maxVal = v;
      });
    });
    if (Number.isFinite(activeBe) && activeBe > maxVal && activeBe < baseUnits * 5) maxVal = activeBe;
    maxVal = Math.ceil(maxVal * 1.12 / 25) * 25;
    const minVal = Math.floor(baseUnits * 0.9 / 25) * 25;

    const xForDisc = (d) => m.l + ((100 - d) / 20) * pw;
    const y = (v) => m.t + ph - ((v - minVal) / (maxVal - minVal)) * ph;

    // Grid
    for (let t = 0; t <= 4; t++) {
      const val = minVal + (t / 4) * (maxVal - minVal);
      el('line', { x1: m.l, x2: W - m.r, y1: y(val), y2: y(val), stroke: '#EAE4DA' }, svg);
      el('text', { x: m.l - 8, y: y(val) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 10 }, svg).textContent = Math.round(val);
    }

    // Baseline dashed
    el('line', { x1: m.l, x2: W - m.r, y1: y(baseUnits), y2: y(baseUnits), stroke: '#524C44', 'stroke-dasharray': '4 3', 'stroke-width': 1.2 }, svg);
    el('text', { x: m.l + 4, y: y(baseUnits) + 12, fill: '#524C44', 'font-size': 9.2, 'font-weight': 600 }, svg).textContent = `平日基準 ${baseUnits} 件`;

    xs.forEach((d, i) => {
      el('text', { x: xForDisc(d), y: H - m.b + 20, 'text-anchor': 'middle', fill: '#2A2723', 'font-size': 10.5, 'font-weight': 600 }, svg).textContent = xLabels[i];
    });

    curves.forEach((c) => {
      const pts = xs.map((d) => ({ d, v: calcMinUnits(promoL3ForDiscount(d), baseUnits, c.extra, c.shift) }));
      const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xForDisc(p.d)},${y(p.v)}`).join(' ');
      el('path', { d: pathD, fill: 'none', stroke: c.color, 'stroke-width': 2.2 }, svg);
      pts.forEach((p, i) => {
        const dot = el('circle', { cx: xForDisc(p.d), cy: y(p.v), r: 4, fill: c.color, stroke: '#FFF', 'stroke-width': 1.5 }, svg);
        bindTooltip(dot, () => `
          <div class="tt-title">${c.label} · ${xLabels[i]}</div>
          <div class="tt-row"><span>最少打平件數</span><strong>${p.v} 件</strong></div>
          <div class="tt-row"><span>需較平日成長</span><strong>+${fmt((p.v / baseUnits - 1) * 100, 1)}%</strong></div>
        `);
        if (i === pts.length - 1) {
          el('text', { x: xForDisc(p.d) + 7, y: y(p.v) + 3.5, fill: c.color, 'font-size': 10, 'font-weight': 700 }, svg).textContent = p.v + ' 件';
        }
      });
    });

    // Plot user's live slider point if within x range (80–100)
    if (Number.isFinite(activeBe) && activeDisc >= 80 && activeDisc <= 100 && activeBe <= maxVal) {
      const px = xForDisc(activeDisc), py = y(activeBe);
      el('circle', { cx: px, cy: py, r: 9, fill: 'none', stroke: '#151515', 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }, svg);
      const activeDot = el('circle', { cx: px, cy: py, r: 5.5, fill: '#151515', stroke: '#FFF', 'stroke-width': 2 }, svg);
      bindTooltip(activeDot, () => `
        <div class="tt-title">你的當前設定（${(activeDisc / 10).toFixed(1)} 折）</div>
        <div class="tt-row"><span>額外成本</span><strong>NT$ ${fmtInt(extraCost)}</strong></div>
        <div class="tt-row"><span>提前購買</span><strong>${shiftPct}%</strong></div>
        <div class="tt-row"><span>最少打平件數</span><strong>${activeBe} 件</strong></div>
      `);
    } else if (activeDisc < 80) {
      el('text', { x: W - m.r - 4, y: m.t + 12, 'text-anchor': 'end', fill: '#B44B3A', 'font-size': 10, 'font-weight': 700 }, svg).textContent = `※ 當前折扣 ${(activeDisc / 10).toFixed(1)} 折深於圖面範圍（8 折），結果見上方數字`;
    }
    void scaleFactor;
  }

  ['in-disc', 'in-base', 'in-units', 'in-extra', 'in-shift'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => {
      document.querySelectorAll('#promo-presets .preset-btn').forEach((b) => b.classList.remove('active'));
      updatePromoSim();
    });
  });
  document.querySelectorAll('#promo-presets .preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#promo-presets .preset-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('in-disc').value = Math.round(Number(btn.dataset.disc) * 100);
      document.getElementById('in-extra').value = btn.dataset.extra;
      document.getElementById('in-shift').value = btn.dataset.shift;
      document.getElementById('in-base').value = 100;
      updatePromoSim();
    });
  });

  /* ==========================================================================
     MODULE 03: CHANNEL UNIT ECONOMICS & MOMO 2027 SWITCH (T13, T13e, T16)
     ========================================================================== */
  let ueState = { cac: 300, momoYear: '2026', showYahooBuyer: false };

  function shortChannelName(ch) {
    if (ch.includes('SHOPLINE') && ch.includes('既有')) return '官網 SHOPLINE (既有)';
    if (ch.includes('SHOPLINE') && ch.includes('新站')) return '官網 SHOPLINE (新站Y1)';
    if (ch.includes('自建')) return '品牌官網 (自建+綠界)';
    return ch;
  }

  function getUeRows() {
    const momo27 = D.T16.find((r) => r.scenario.includes('2027-01-04') && r.seller_logistics === 60);
    return D.T13.map((r) => {
      const isMomo = r.channel.includes('momo');
      const isYahooBuyer = r.channel.includes('買家付運費');
      const isShoplineY1 = r.channel.includes('新站第一年');
      let feePct = r.fee_rate_of_gross_pct;
      let costWithLog = r.channel_cost_rate_incl_logistics_pct;
      let l2b = r.L2b;
      let l3 = r.L3;
      let be = r.breakeven_units;
      let label = shortChannelName(r.channel);

      if (isMomo && ueState.momoYear === '2027' && momo27) {
        feePct = momo27.fee_rate_of_gross_pct;
        costWithLog = 24.8; // +0.5% payment fee over 24.3%
        l2b = momo27.L2b;
        l3 = momo27.L3;
        be = momo27.breakeven_units;
        label = 'momo 店+ (2027 2.5%)';
      } else if (isMomo) {
        label = 'momo 店+ (2026 2.0%)';
      }

      const firstOrder = l2b - ueState.cac;
      // Repeat order contribution = L2b - 20 remarketing
      const repeatNet = l2b - 20;
      const repeatsNeeded = firstOrder >= 0 ? 0 : Math.ceil(Math.abs(firstOrder) / repeatNet);

      return {
        rawChannel: r.channel,
        label,
        feePct,
        costWithLog,
        sellerLog: r.seller_logistics_incl,
        l2b,
        l3,
        be,
        firstOrder,
        repeatsNeeded,
        isMomo,
        isYahooBuyer,
        isShoplineY1
      };
    }).filter((r) => ueState.showYahooBuyer || !r.isYahooBuyer);
  }

  function renderUe() {
    const rows = getUeRows().sort((a, b) => b.l2b - a.l2b);
    const stdRows = rows.filter((r) => !r.isYahooBuyer && !r.isShoplineY1);
    const lossCount = stdRows.filter((r) => r.firstOrder < 0).length;
    const minL3 = Math.min(...stdRows.map((r) => r.l3));
    const maxL3 = Math.max(...stdRows.map((r) => r.l3));

    document.getElementById('val-cac').textContent = `NT$ ${ueState.cac}`;
    document.getElementById('th-first-order').textContent = `CAC ${ueState.cac} 首單`;

    // Summary box
    document.getElementById('ue-kpi-summary').innerHTML = `
      <div class="verdict-box" style="grid-template-columns:repeat(2,1fr);margin-bottom:0;">
        <div class="verdict-stat ${lossCount > 0 ? 'neg' : 'pos'}">
          <div class="verdict-label">首單虧損情境</div>
          <div class="verdict-num">${lossCount} / ${stdRows.length}</div>
          <div class="verdict-note">CAC ${ueState.cac} 元（常態口徑）</div>
        </div>
        <div class="verdict-stat gold">
          <div class="verdict-label">L3 貢獻極差</div>
          <div class="verdict-num">${fmt(maxL3 - minL3, 1)} 元</div>
          <div class="verdict-note">${fmt(minL3, 1)} – ${fmt(maxL3, 1)} 元／件</div>
        </div>
      </div>
    `;

    const momoRow = rows.find((r) => r.isMomo);
    const momo26 = D.T16.find((r) => r.scenario.includes('2026') && r.seller_logistics === 60);
    const momo27 = D.T16.find((r) => r.scenario.includes('2027') && r.seller_logistics === 60);
    const mLogThresh = ueState.momoYear === '2027' ? momo27.seller_logistics_threshold_cac300 : momo26.seller_logistics_threshold_cac300;
    document.getElementById('momo-callout').innerHTML = ueState.momoYear === '2027'
      ? `<strong>2027-01-04 momo 金流費調升影響（T16）：</strong> 表面費率由 14.0% → <strong>14.5%</strong>（含賣家物流 60 元後達 <strong>24.8%</strong>）；L3 降為 <strong>${fmt(momoRow.l3, 1)} 元</strong>、損益兩平 <strong>${momoRow.be} 件</strong>（+6 件）。在 CAC 300 元時，賣家物流必須壓低至 <strong>${fmt(mLogThresh, 1)} 元</strong> 以下首單才不虧損。`
      : `<strong>談判關鍵變數（2026 基準）：</strong> momo 表面費率 14.0% 看似低於蝦皮，但加上賣家自付物流 60 元後實為 <strong>24.3%</strong>。CAC 300 元時，物流費用須低於 <strong>${fmt(mLogThresh, 1)} 元</strong> 首單才打平——點右上方切換 <strong>2027-01-04 新費率</strong> 查看變化。`;

    // Horizontal Stacked Bar SVG
    const wrap = document.getElementById('chart-ue');
    wrap.innerHTML = '';
    const W = 680, H = rows.length * 34 + 46, m = { t: 22, r: 152, b: 26, l: 172 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxX = ueState.showYahooBuyer ? 440 : 400;
    const x = (v) => m.l + (Math.min(v, maxX) / maxX) * pw;
    const rh = ph / rows.length;

    [0, 100, 200, 300, 400].filter((t) => t <= maxX).forEach((tick) => {
      el('line', { x1: x(tick), x2: x(tick), y1: m.t, y2: H - m.b, stroke: '#EAE4DA' }, svg);
      el('text', { x: x(tick), y: H - m.b + 15, 'text-anchor': 'middle', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = tick;
    });

    rows.forEach((r, i) => {
      const cy = m.t + i * rh;
      const by = cy + rh * 0.22;
      const bh = rh * 0.56;
      const adSlice = r.l2b - r.l3;

      const bL3 = el('rect', { x: m.l, y: by, width: x(r.l3) - m.l, height: bh, fill: r.isYahooBuyer ? '#B8B2A8' : (r.isMomo ? '#9E7838' : '#1A535C'), rx: 2 }, svg);
      const bAd = el('rect', { x: x(r.l3), y: by, width: Math.max(0, x(r.l2b) - x(r.l3)), height: bh, fill: r.isYahooBuyer ? '#DDD7CE' : (r.isMomo ? '#D9C39A' : '#8AB3B8'), rx: 2 }, svg);
      const tip = () => `
        <div class="tt-title">${esc(r.label)}</div>
        <div class="tt-row"><span>平台費率（含稅售價基準）</span><strong>${fmt(r.feePct, 1)}%</strong></div>
        <div class="tt-row"><span>含賣家物流成本率</span><strong>${fmt(r.costWithLog, 1)}%</strong></div>
        <div class="tt-row"><span>L2b 行銷前貢獻</span><strong>NT$ ${fmt(r.l2b, 1)}</strong></div>
        <div class="tt-row"><span>混合廣告 (12% 未稅)</span><strong>−${fmt(adSlice, 1)}</strong></div>
        <div class="tt-row"><span>L3 扣廣告後</span><strong>NT$ ${fmt(r.l3, 1)}</strong></div>
        <div class="tt-row" style="color:${r.firstOrder < 0 ? '#F29F91' : '#8DD3CE'}"><span>CAC ${ueState.cac} 首單</span><strong>${fmtSigned(r.firstOrder, 1)} 元</strong></div>
      `;
      bindTooltip(bL3, tip);
      bindTooltip(bAd, tip);

      el('text', { x: m.l - 8, y: by + bh / 2 + 3.5, 'text-anchor': 'end', fill: r.isYahooBuyer ? '#7F786E' : (r.isMomo ? '#9E7838' : '#2A2723'), 'font-size': 10, 'font-weight': r.isMomo ? 700 : 500 }, svg).textContent = r.label;
      const endLbl = r.isMomo
        ? `L2b ${fmt(r.l2b, 0)} (含物流${fmt(r.costWithLog, 1)}%)`
        : `${fmt(r.l2b, 0)} / L3 ${fmt(r.l3, 0)}`;
      el('text', { x: x(r.l2b) + 6, y: by + bh / 2 + 3.5, fill: '#524C44', 'font-size': 9.2, 'font-weight': 600 }, svg).textContent = endLbl;
    });

    // CAC vertical line
    if (ueState.cac <= maxX) {
      el('line', { x1: x(ueState.cac), x2: x(ueState.cac), y1: m.t - 6, y2: H - m.b, stroke: '#B44B3A', 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, svg);
      el('text', { x: x(ueState.cac), y: m.t - 10, 'text-anchor': 'middle', fill: '#B44B3A', 'font-size': 10, 'font-weight': 700 }, svg).textContent = `CAC ${ueState.cac}`;
    }

    // Table
    const tbody = document.querySelector('#table-ue tbody');
    tbody.innerHTML = rows.map((r) => {
      const cls = r.isYahooBuyer ? 'row-ref' : (r.firstOrder < 0 ? 'row-loss' : (r.isMomo ? 'row-highlight' : ''));
      return `
        <tr class="${cls}">
          <td><strong>${esc(r.label)}</strong>${r.isYahooBuyer ? ' <span class="badge badge-neutral">參考</span>' : ''}</td>
          <td class="r">${fmt(r.feePct, 1)}%</td>
          <td class="r"><strong>${fmt(r.costWithLog, 1)}%</strong>${r.sellerLog > 0 ? ' <span style="font-size:0.7rem;color:#7F786E;">(+物流)</span>' : ''}</td>
          <td class="r">${fmt(r.l2b, 1)}</td>
          <td class="r">${fmt(r.l3, 1)}</td>
          <td class="r">${fmtInt(r.be)}</td>
          <td class="r" style="color:${r.firstOrder < 0 ? '#B44B3A' : '#1A535C'};font-weight:700;">${fmtSigned(r.firstOrder, 1)}</td>
          <td class="r">${r.repeatsNeeded > 0 ? `${r.repeatsNeeded} 次` : '—'}</td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('in-cac').addEventListener('input', (e) => {
    ueState.cac = Number(e.target.value);
    document.querySelectorAll('.cac-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.cac) === ueState.cac));
    renderUe();
  });
  document.querySelectorAll('.cac-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      ueState.cac = Number(btn.dataset.cac);
      document.getElementById('in-cac').value = ueState.cac;
      document.querySelectorAll('.cac-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderUe();
    });
  });
  document.querySelectorAll('#momo-year-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#momo-year-tabs button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      ueState.momoYear = btn.dataset.year;
      renderUe();
    });
  });
  document.getElementById('toggle-yahoo-buyer').addEventListener('change', (e) => {
    ueState.showYahooBuyer = e.target.checked;
    renderUe();
  });

  /* ==========================================================================
     MODULE 04: COMPETITIVE PRICING & MATRIX SUMMARY (T9e, T9f, T6b)
     ========================================================================== */
  const LOREAL_BRANDS = ['Lancôme', 'YSL', 'Armani', 'Kiehl', 'La Roche-Posay', 'Kérastase', '理膚寶水', '巴黎萊雅', '契爾氏', '適樂膚', '亞曼尼'];
  const isLorealBrand = (name) => LOREAL_BRANDS.some((b) => name.includes(b));
  let priceCat = 'serum';
  let officialOnly = false;

  function renderPricing() {
    const map = {
      serum: { data: D.T9e_serum_ml, unit: 'NT$/ml', hasWatsons: true },
      cream: { data: D.T9e_cream_ml, unit: 'NT$/ml', hasWatsons: true },
      foundation: { data: D.T9e_foundation_ml, unit: 'NT$/ml', hasWatsons: false },
      cushion: { data: D.T9e_cushion_g, unit: 'NT$/g', hasWatsons: false }
    };
    const cfg = map[priceCat];
    document.getElementById('wrap-official-only').style.opacity = cfg.hasWatsons ? '1' : '0.45';
    document.getElementById('toggle-official-only').disabled = !cfg.hasWatsons;

    let rows = [...cfg.data];
    if (officialOnly && cfg.hasWatsons) rows = rows.filter((r) => !String(r.source_types).includes('屈臣氏'));
    rows.sort((a, b) => b.median_display - a.median_display);

    const hi = rows[0], lo = rows[rows.length - 1];
    const ratio = hi && lo ? (hi.median_display / lo.median_display).toFixed(1) : '—';
    const banner = document.getElementById('price-ratio-banner');
    if (cfg.hasWatsons) {
      banner.innerHTML = officialOnly
        ? `<div><strong>僅品牌官網／集團網站：</strong> 最高 <strong>${esc(hi.brand)}</strong>（${hi.median_display}）÷ 最低 <strong>${esc(lo.brand)}</strong>（${lo.median_display}）＝ <strong>${ratio} 倍</strong>。排除了 COSRX（僅有屈臣氏樣本），倍數差距大幅縮小——證明這是<strong>品牌組成差異，不是通路折價</strong>。</div>`
        : `<div><strong>全部樣本（混合來源）：</strong> 最高 <strong>${esc(hi.brand)}</strong>（${hi.median_display}）÷ 最低 <strong>${esc(lo.brand)}</strong>（${lo.median_display}）＝ <strong>${ratio} 倍</strong>。勾選右上角「排除屈臣氏」即可看到樣本組成如何影響結論。</div>`;
    } else {
      banner.innerHTML = `<div><strong>${esc(cfg.unit)} 比較：</strong> 本品類樣本全數來自品牌官網／集團網站，最高 ÷ 最低 ＝ <strong>${ratio} 倍</strong>（單日標價，非成交價）。</div>`;
    }

    const wrap = document.getElementById('chart-pricing');
    wrap.innerHTML = '';
    const W = 820, H = Math.max(170, rows.length * 34 + 34), m = { t: 12, r: 72, b: 28, l: 225 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxV = Math.max(...rows.map((r) => r.median_display)) * 1.1;
    const x = (v) => m.l + (v / maxV) * pw;
    const rh = ph / rows.length;

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const tick = Math.round((maxV / steps) * i);
      el('line', { x1: x(tick), x2: x(tick), y1: m.t, y2: H - m.b, stroke: '#EAE4DA' }, svg);
      el('text', { x: x(tick), y: H - m.b + 16, 'text-anchor': 'middle', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = tick;
    }

    rows.forEach((r, i) => {
      const isWatsons = String(r.source_types).includes('屈臣氏');
      const isLoreal = isLorealBrand(r.brand);
      const by = m.t + i * rh + rh * 0.2;
      const bh = rh * 0.6;
      const fill = isWatsons ? '#C47F2A' : (isLoreal ? '#9E7838' : '#1A535C');
      const rect = el('rect', { x: m.l, y: by, width: Math.max(2, x(r.median_display) - m.l), height: bh, rx: 2, fill }, svg);
      bindTooltip(rect, () => `
        <div class="tt-title">${esc(r.brand)}</div>
        <div class="tt-row"><span>單位標價中位數</span><strong>${fmt(r.median_display, 1)} ${cfg.unit}</strong></div>
        <div class="tt-row"><span>樣本筆數</span><strong>n = ${r.n}</strong></div>
        <div class="tt-row"><span>價格來源</span><strong>${esc(r.source_types)}</strong></div>
        ${isLoreal ? '<div style="color:#E2C58F;font-size:0.7rem;margin-top:3px;">★ 萊雅集團旗下品牌</div>' : ''}
      `);
      el('text', { x: m.l - 10, y: by + bh / 2 + 3.5, 'text-anchor': 'end', fill: isLoreal ? '#7D5E29' : '#2A2723', 'font-size': 10.5, 'font-weight': isLoreal ? 700 : 500 }, svg).textContent = `${r.brand} (n=${r.n})`;
      el('text', { x: x(r.median_display) + 6, y: by + bh / 2 + 3.5, fill: '#151515', 'font-size': 10, 'font-weight': 700 }, svg).textContent = `${fmt(r.median_display, 1)}${isWatsons ? ' (屈臣氏)' : ''}`;
    });
  }

  document.querySelectorAll('#price-cat-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#price-cat-tabs button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      priceCat = btn.dataset.cat;
      renderPricing();
    });
  });
  document.getElementById('toggle-official-only').addEventListener('change', (e) => {
    officialOnly = e.target.checked;
    renderPricing();
  });

  function renderMatrixSummary() {
    const wrap = document.getElementById('chart-matrix-summary');
    wrap.innerHTML = '';
    const rows = D.T6b;
    const keys = [
      { k: '確認', color: '#1A535C' },
      { k: '部分', color: '#5E969E' },
      { k: '推定', color: '#C47F2A' },
      { k: '否（官方頁顯示無）', color: '#B44B3A' },
      { k: '未確認', color: '#D8D2C8' }
    ];
    const W = 820, H = rows.length * 30 + 34, m = { t: 10, r: 24, b: 24, l: 170 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const rh = ph / rows.length;

    rows.forEach((r, i) => {
      const by = m.t + i * rh + rh * 0.2;
      const bh = rh * 0.6;
      el('text', { x: m.l - 10, y: by + bh / 2 + 3.5, 'text-anchor': 'end', fill: '#2A2723', 'font-size': 10.5 }, svg).textContent = r.channel;
      let curX = m.l;
      keys.forEach((st) => {
        const cnt = Number(r[st.k] || 0);
        if (cnt <= 0) return;
        const w = (cnt / r.total) * pw;
        const rect = el('rect', { x: curX, y: by, width: w, height: bh, fill: st.color }, svg);
        bindTooltip(rect, () => `
          <div class="tt-title">${esc(r.channel)}</div>
          <div class="tt-row"><span>${esc(st.k)}</span><strong>${cnt} / ${r.total} 品牌 (${fmt(cnt / r.total * 100, 0)}%)</strong></div>
        `);
        if (w >= 26) {
          el('text', { x: curX + w / 2, y: by + bh / 2 + 3.5, 'text-anchor': 'middle', fill: st.k === '未確認' ? '#524C44' : '#FFF', 'font-size': 9.5, 'font-weight': 700 }, svg).textContent = cnt;
        }
        curX += w;
      });
    });
  }

  /* ==========================================================================
     MODULE 05: AI SEARCH / GEO DUAL-ENGINE & BRAND REACH (T22, T19, T23)
     ========================================================================== */
  function renderAiCompare() {
    const wrap = document.getElementById('chart-ai-compare');
    wrap.innerHTML = '';
    const metrics = [
      { label: '美妝媒體占台灣結果', us: 52.3, tw: 51.8, unit: '%', note: '穩健結論：換工具不變' },
      { label: '前 4 大網站集中度', us: 66.4, tw: 34.9, unit: '%', note: '工具相依：集中度驟降 31.5pp' },
      { label: '出現品牌/零售自有網站', us: 0, tw: 13, unit: ' 題', scale: 3, note: '推翻原結論：0 題 → 13 題 (嚴格口徑 7 題)' }
    ];
    // Render using separate clean normalized tracks per metric so % and count don't mislead
    const W = 540, H = 240, m = { t: 18, r: 74, b: 22, l: 150 };
    const pw = W - m.l - m.r;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);

    metrics.forEach((mt, i) => {
      const gy = m.t + i * 72;
      const maxVal = mt.unit === '%' ? 80 : 15;
      const bx = (v) => m.l + (v / maxVal) * pw;

      el('text', { x: m.l - 10, y: gy + 18, 'text-anchor': 'end', fill: '#151515', 'font-size': 10.5, 'font-weight': 700 }, svg).textContent = mt.label;
      el('text', { x: m.l - 10, y: gy + 32, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 8.5 }, svg).textContent = mt.note;

      // US bar
      const b1 = el('rect', { x: m.l, y: gy + 4, width: Math.max(2, bx(mt.us) - m.l), height: 15, rx: 2, fill: '#9A9388' }, svg);
      // Bing TW bar
      const b2 = el('rect', { x: m.l, y: gy + 24, width: Math.max(2, bx(mt.tw) - m.l), height: 15, rx: 2, fill: i === 2 ? '#9E7838' : '#1A535C' }, svg);

      const tip = () => `
        <div class="tt-title">${mt.label}</div>
        <div class="tt-row"><span>原工具（美國）</span><strong>${mt.us}${mt.unit}</strong></div>
        <div class="tt-row"><span>Bing（台灣）</span><strong>${mt.tw}${mt.unit}</strong></div>
        <div style="margin-top:4px;font-size:0.7rem;color:#E2C58F;">${mt.note}</div>
      `;
      bindTooltip(b1, tip);
      bindTooltip(b2, tip);

      el('text', { x: bx(mt.us) + 6, y: gy + 15, fill: '#524C44', 'font-size': 10, 'font-weight': 600 }, svg).textContent = mt.us + mt.unit;
      el('text', { x: bx(mt.tw) + 6, y: gy + 35, fill: i === 2 ? '#9E7838' : '#1A535C', 'font-size': 10, 'font-weight': 700 }, svg).textContent = mt.tw + mt.unit;
    });
  }

  function renderAiBrands() {
    const highlight = document.getElementById('toggle-loreal-highlight').checked;
    const wrap = document.getElementById('chart-ai-brands');
    wrap.innerHTML = '';
    const rows = D.T19_top12;
    const W = 540, H = 310, m = { t: 10, r: 62, b: 22, l: 162 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxQ = 18;
    const x = (v) => m.l + (v / maxQ) * pw;
    const rh = ph / rows.length;

    [0, 5, 10, 15].forEach((t) => {
      el('line', { x1: x(t), x2: x(t), y1: m.t, y2: H - m.b, stroke: '#EAE4DA' }, svg);
      el('text', { x: x(t), y: H - m.b + 14, 'text-anchor': 'middle', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = t;
    });

    rows.forEach((r, i) => {
      const isL = isLorealBrand(r.brand);
      const by = m.t + i * rh + rh * 0.2;
      const bh = rh * 0.6;
      const fill = (highlight && isL) ? '#9E7838' : (highlight ? '#A9B7BA' : '#1A535C');
      const rect = el('rect', { x: m.l, y: by, width: x(r.questions_reached) - m.l, height: bh, rx: 2, fill }, svg);
      bindTooltip(rect, () => `
        <div class="tt-title">${esc(r.brand)}${isL ? ' ★' : ''}</div>
        <div class="tt-row"><span>觸及題數</span><strong>${r.questions_reached} / 29 (${fmt(r.reach_pct_of_29, 1)}%)</strong></div>
        <div class="tt-row"><span>出現頁數</span><strong>${r.page_presences} 頁（推薦 ${r.recommended_presences}）</strong></div>
        <div class="tt-row"><span>來源國</span><strong>${esc(r.origin)}</strong></div>
        <div class="tt-row"><span>首位推薦題數</span><strong>${r.first_brand_questions} 題</strong></div>
      `);
      el('text', { x: m.l - 8, y: by + bh / 2 + 3.5, 'text-anchor': 'end', fill: (highlight && isL) ? '#7D5E29' : '#2A2723', 'font-size': 9.8, 'font-weight': (highlight && isL) ? 700 : 500 }, svg).textContent = r.brand.split(' ')[0] + (isL && highlight ? ' ★' : '');
      el('text', { x: x(r.questions_reached) + 6, y: by + bh / 2 + 3.5, fill: '#151515', 'font-size': 9.5, 'font-weight': 600 }, svg).textContent = `${r.questions_reached} 題 (${r.page_presences}頁)`;
    });
  }
  document.getElementById('toggle-loreal-highlight').addEventListener('change', renderAiBrands);

  function renderAoSamples() {
    const grid = document.getElementById('ao-samples-grid');
    grid.innerHTML = D.T23.map((r) => {
      const blocked = r.ai_overview.includes('人機驗證');
      if (blocked) {
        return `
          <div class="ao-card blocked">
            <span class="badge badge-risk" style="align-self:flex-start;">${esc(r.qid)} · 已停止（不繞道）</span>
            <div class="ao-q">${esc(r.question)}</div>
            <div class="ao-meta">Google 顯示人機驗證頁面，依研究倫理與合規規範立即停止，未嘗試破解或繞道。</div>
          </div>
        `;
      }
      const brands = String(r.ao_brands_in_order || '').split('、').filter(Boolean);
      return `
        <div class="ao-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="badge badge-teal">${esc(r.qid)} · 實際 AI 摘要</span>
            <span style="font-size:0.72rem;color:#7F786E;">首推：<strong>${esc(r.first_brand)}</strong></span>
          </div>
          <div class="ao-q">${esc(r.question)}</div>
          <div class="ao-chips">
            ${brands.map((b) => `<span class="chip ${isLorealBrand(b) ? 'loreal' : ''}">${esc(b)}${isLorealBrand(b) ? ' ★' : ''}</span>`).join('')}
          </div>
          <div class="ao-meta"><strong>可見引用：</strong>${esc(r.ao_sources_seen)}</div>
          <div class="ao-meta"><strong>可購通路：</strong>${esc(r.ao_retailers)}</div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================================
     MODULE 06: CRM METHODOLOGY & DATA RIGOR (L4 SIMULATED)
     ========================================================================== */
  function renderLtvBridge() {
    const wrap = document.getElementById('chart-ltv-bridge');
    wrap.innerHTML = '';
    const rows = D.S3_ltv_bridge;
    const W = 540, H = 260, m = { t: 28, r: 20, b: 56, l: 50 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const minY = 1900, maxY = 2340;
    const y = (v) => m.t + ph - ((v - minY) / (maxY - minY)) * ph;
    const gw = pw / rows.length;

    [1900, 2000, 2100, 2200, 2300].forEach((t) => {
      el('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), stroke: '#EAE4DA' }, svg);
      el('text', { x: m.l - 7, y: y(t) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = t;
    });

    const labels = ['舊版公布', '+退款連結\n欄位', '+歸屬與取消\n規則修正', '+貢獻率\n輸入更新', '新版公布\n(退貨前64.9%)'];
    rows.forEach((r, i) => {
      const isEnd = i === 0 || i === rows.length - 1;
      const prev = i > 0 ? rows[i - 1].ltv_pre_cac : minY;
      const topVal = isEnd ? r.ltv_pre_cac : Math.max(prev, r.ltv_pre_cac);
      const botVal = isEnd ? minY : Math.min(prev, r.ltv_pre_cac);
      const x = m.l + i * gw + gw * 0.2;
      const bw = gw * 0.6;
      const h = Math.max(3, y(botVal) - y(topVal));

      const rect = el('rect', {
        x, y: y(topVal), width: bw, height: h, rx: 2,
        fill: i === 0 ? '#9A9388' : (i === rows.length - 1 ? '#1A535C' : '#9E7838')
      }, svg);
      if (i > 0) {
        el('line', { x1: m.l + (i - 1) * gw + gw * 0.8, x2: x, y1: y(prev), y2: y(prev), stroke: '#B8B2A8', 'stroke-dasharray': '3 2' }, svg);
      }
      bindTooltip(rect, () => `
        <div class="tt-title">${esc(r.step)}</div>
        <div class="tt-row"><span>LTV (CAC 前)</span><strong>NT$ ${fmt(r.ltv_pre_cac, 1)}</strong></div>
        ${r.change_from_previous ? `<div class="tt-row"><span>變動</span><strong>${esc(r.change_from_previous)} 元</strong></div>` : ''}
        <div style="margin-top:4px;font-size:0.7rem;color:#C7C0B4;">${esc(r.note)}</div>
      `);
      const disp = isEnd ? fmt(r.ltv_pre_cac, 1) : r.change_from_previous;
      el('text', { x: x + bw / 2, y: y(topVal) - 6, 'text-anchor': 'middle', fill: '#151515', 'font-size': 10, 'font-weight': 700 }, svg).textContent = disp;
      labels[i].split('\n').forEach((line, li) => {
        el('text', { x: x + bw / 2, y: H - m.b + 15 + li * 12, 'text-anchor': 'middle', fill: '#524C44', 'font-size': 9.2 }, svg).textContent = line;
      });
    });
  }

  function renderRepurchase() {
    const wrap = document.getElementById('chart-repurchase');
    wrap.innerHTML = '';
    const rows = D.S3_repurchase_windows;
    const W = 540, H = 260, m = { t: 28, r: 22, b: 44, l: 44 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxY = 62;
    const y = (v) => m.t + ph - (v / maxY) * ph;
    const gw = pw / rows.length;

    el('rect', { x: W - 215, y: 6, width: 10, height: 10, fill: '#1A535C', rx: 2 }, svg);
    el('text', { x: W - 201, y: 15, fill: '#524C44', 'font-size': 10 }, svg).textContent = '正確分母（期滿）';
    el('rect', { x: W - 108, y: 6, width: 10, height: 10, fill: '#B44B3A', rx: 2 }, svg);
    el('text', { x: W - 94, y: 15, fill: '#524C44', 'font-size': 10 }, svg).textContent = '天真全體分母';

    [0, 15, 30, 45, 60].forEach((t) => {
      el('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), stroke: '#EAE4DA' }, svg);
      el('text', { x: m.l - 7, y: y(t) + 4, 'text-anchor': 'end', fill: '#7F786E', 'font-size': 9.5 }, svg).textContent = t + '%';
    });

    rows.forEach((r, i) => {
      const gx = m.l + i * gw;
      const bw = gw * 0.28;
      const b1 = el('rect', { x: gx + gw * 0.2, y: y(r.repeat_rate_pct), width: bw, height: ph - (y(r.repeat_rate_pct) - m.t), rx: 2, fill: '#1A535C' }, svg);
      const b2 = el('rect', { x: gx + gw * 0.52, y: y(r.naive_rate_all_new_pct), width: bw, height: ph - (y(r.naive_rate_all_new_pct) - m.t), rx: 2, fill: '#B44B3A' }, svg);
      const diff = r.repeat_rate_pct - r.naive_rate_all_new_pct;
      const tip = () => `
        <div class="tt-title">${r.window_days} 天回購率（L4 模擬）</div>
        <div class="tt-row"><span>正確分母（n=${fmtInt(r.eligible_new_customers)}）</span><strong>${fmt(r.repeat_rate_pct, 1)}%</strong></div>
        <div class="tt-row"><span>天真分母（全部新客）</span><strong>${fmt(r.naive_rate_all_new_pct, 1)}%</strong></div>
        <div class="tt-row" style="color:#F29F91;"><span>低估幅度</span><strong>−${fmt(diff, 1)} pp</strong></div>
      `;
      bindTooltip(b1, tip);
      bindTooltip(b2, tip);
      el('text', { x: gx + gw * 0.34, y: y(r.repeat_rate_pct) - 5, 'text-anchor': 'middle', fill: '#1A535C', 'font-size': 10.5, 'font-weight': 700 }, svg).textContent = `${fmt(r.repeat_rate_pct)}%`;
      el('text', { x: gx + gw * 0.66, y: y(r.naive_rate_all_new_pct) - 5, 'text-anchor': 'middle', fill: '#B44B3A', 'font-size': 10.5, 'font-weight': 700 }, svg).textContent = `${fmt(r.naive_rate_all_new_pct)}%`;
      el('text', { x: gx + gw / 2, y: H - m.b + 18, 'text-anchor': 'middle', fill: '#2A2723', 'font-size': 10.5, 'font-weight': 600 }, svg).textContent = `${r.window_days} 天`;
      el('text', { x: gx + gw / 2, y: H - m.b + 31, 'text-anchor': 'middle', fill: '#7F786E', 'font-size': 8.8 }, svg).textContent = `期滿 ${fmtInt(r.eligible_new_customers)} 人`;
    });
  }

  function renderCohort() {
    const wrap = document.getElementById('chart-cohort');
    wrap.innerHTML = '';
    const rows = D.S3_cohort;
    const months = Array.from({ length: 12 }, (_, i) => i + 1); // M+1 to M+12 for crisp readability
    const cw = 48, ch = 22, ml = 104, mt = 26;
    const W = ml + months.length * cw + 12;
    const H = mt + rows.length * ch + 10;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, style: `min-width:${W}px` }, wrap);

    months.forEach((mo, j) => {
      el('text', { x: ml + j * cw + cw / 2, y: 16, 'text-anchor': 'middle', fill: '#524C44', 'font-size': 10, 'font-weight': 700 }, svg).textContent = `M+${mo}`;
    });

    function colorFor(v) {
      // Smooth alabaster -> mineral teal scale (0% to 22%)
      const t = Math.max(0, Math.min(1, v / 22));
      const r = Math.round(234 - t * (234 - 26));
      const g = Math.round(240 - t * (240 - 83));
      const b = Math.round(240 - t * (240 - 92));
      return `rgb(${r},${g},${b})`;
    }

    rows.forEach((row, i) => {
      const y = mt + i * ch;
      el('text', { x: ml - 8, y: y + ch / 2 + 3.5, 'text-anchor': 'end', fill: '#524C44', 'font-size': 9.5 }, svg).textContent = `${row.cohort_month} (${row.cohort_size})`;
      months.forEach((mo, j) => {
        const val = row[String(mo)];
        const x = ml + j * cw;
        if (val === null || val === undefined) {
          el('rect', { x: x + 1, y: y + 1, width: cw - 2, height: ch - 2, fill: '#F0ECE6', rx: 2 }, svg);
          return;
        }
        const rect = el('rect', { x: x + 1, y: y + 1, width: cw - 2, height: ch - 2, fill: colorFor(val), rx: 2 }, svg);
        bindTooltip(rect, () => `
          <div class="tt-title">${esc(row.cohort_month)} 首購世代 · M+${mo}</div>
          <div class="tt-row"><span>世代新客數</span><strong>${row.cohort_size} 人</strong></div>
          <div class="tt-row"><span>留存率</span><strong>${fmt(val, 1)}%</strong></div>
        `);
        el('text', { x: x + cw / 2, y: y + ch / 2 + 3.5, 'text-anchor': 'middle', fill: val >= 13 ? '#FFF' : '#2A2723', 'font-size': 9, 'font-weight': 600 }, svg).textContent = fmt(val, 0);
      });
    });
  }

  function renderRfm() {
    const wrap = document.getElementById('chart-rfm');
    wrap.innerHTML = '';
    const rows = [...D.S2_rfm].sort((a, b) => b.revenue_share_pct - a.revenue_share_pct);
    const W = 540, H = 260, m = { t: 22, r: 46, b: 22, l: 125 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}` }, wrap);
    const maxV = 35;
    const x = (v) => m.l + (v / maxV) * pw;
    const rh = ph / rows.length;

    el('rect', { x: W - 180, y: 4, width: 10, height: 10, fill: '#1A535C', rx: 2 }, svg);
    el('text', { x: W - 166, y: 13, fill: '#524C44', 'font-size': 10 }, svg).textContent = '營收占比';
    el('rect', { x: W - 106, y: 4, width: 10, height: 10, fill: '#C9C1B6', rx: 2 }, svg);
    el('text', { x: W - 92, y: 13, fill: '#524C44', 'font-size': 10 }, svg).textContent = '顧客數占比';

    rows.forEach((r, i) => {
      const cy = m.t + i * rh;
      el('text', { x: m.l - 8, y: cy + rh / 2 + 3, 'text-anchor': 'end', fill: '#2A2723', 'font-size': 9.8 }, svg).textContent = r.segment;
      const b1 = el('rect', { x: m.l, y: cy + 4, width: x(r.revenue_share_pct) - m.l, height: 10, rx: 2, fill: i === 0 ? '#9E7838' : '#1A535C' }, svg);
      const b2 = el('rect', { x: m.l, y: cy + 16, width: x(r.customer_share_pct) - m.l, height: 10, rx: 2, fill: '#C9C1B6' }, svg);
      const tip = () => `
        <div class="tt-title">${esc(r.segment)}</div>
        <div class="tt-row"><span>顧客數</span><strong>${fmtInt(r.customers)} 人（${fmt(r.customer_share_pct, 1)}%）</strong></div>
        <div class="tt-row"><span>營收占比</span><strong>${fmt(r.revenue_share_pct, 1)}%</strong></div>
        <div class="tt-row"><span>平均訂單數</span><strong>${fmt(r.avg_orders, 2)}</strong></div>
        <div class="tt-row"><span>平均未購天數</span><strong>${r.avg_recency_days} 天</strong></div>
      `;
      bindTooltip(b1, tip);
      bindTooltip(b2, tip);
      el('text', { x: x(r.revenue_share_pct) + 5, y: cy + 12.5, fill: '#151515', 'font-size': 9, 'font-weight': 700 }, svg).textContent = fmt(r.revenue_share_pct, 1) + '%';
      el('text', { x: x(r.customer_share_pct) + 5, y: cy + 24.5, fill: '#7F786E', 'font-size': 9 }, svg).textContent = fmt(r.customer_share_pct, 1) + '%';
    });
  }

  function renderRefundTable() {
    const scenarios = [...new Set(D.S3_refund_robustness.map((r) => r.scenario))];
    const tbody = document.querySelector('#table-refund tbody');
    tbody.innerHTML = scenarios.map((sc) => {
      const v31 = D.S3_refund_robustness.find((r) => r.scenario === sc && r.version.includes('3.1'));
      const v32 = D.S3_refund_robustness.find((r) => r.scenario === sc && r.version.includes('3.2'));
      const dropped = v31 && v31.refund_total_deducted === 0;
      return `
        <tr class="${dropped ? 'row-loss' : ''}">
          <td>${esc(sc)}</td>
          <td class="r" style="color:${dropped ? '#B44B3A' : '#524C44'};font-weight:${dropped ? 700 : 400};">${v31 ? fmtInt(v31.refund_total_deducted) : '—'}</td>
          <td class="r" style="color:#1A535C;font-weight:700;">${v32 ? fmtInt(v32.refund_total_deducted) : '—'}</td>
          <td class="r">${v32 ? fmt(v32.ltv_pre_cac, 1) : '—'}</td>
        </tr>
      `;
    }).join('');
  }

  /* ---------- Active Nav Scroll Spy ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Boot ---------- */
  renderMarketLeft('turnover');
  renderRetailYoy();
  renderMargins();
  renderImports();
  updatePromoSim();
  renderUe();
  renderPricing();
  renderMatrixSummary();
  renderAiCompare();
  renderAiBrands();
  renderAoSamples();
  renderLtvBridge();
  renderRepurchase();
  renderCohort();
  renderRfm();
  renderRefundTable();
})();
