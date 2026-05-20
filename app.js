/**
 * ==========================================================================
 * APP.JS - KYUSHU JOURNEY PLANNER INTERACTIVE LOGIC
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initItineraryAndMap();
  initBudgetCalculator();
  initGourmetChallenge();
  initChecklists();
  initPhrasebook();
});

/* ==========================================================================
   1. NAVIGATION PANEL TOGGLER
   ========================================================================== */
function initNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const sections = document.querySelectorAll(".content-section");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      // Toggle nav tabs
      navItems.forEach(nav => nav.classList.remove("active"));
      item.classList.add("active");

      // Toggle sections
      const targetId = item.getAttribute("data-target");
      sections.forEach(sec => {
        sec.classList.remove("active");
        if (sec.id === targetId) {
          sec.classList.add("active");
        }
      });

      // Scroll to top of main wrapper smoothly
      window.scrollTo({
        top: document.querySelector(".main-wrapper").offsetTop - 100,
        behavior: "smooth"
      });
      
      // If navigating to budget, trigger chart animation
      if (targetId === "budget-section") {
        updateBudgetValues();
      }
    });
  });
}

/* ==========================================================================
   2. ITINERARY & SVG ROUTE MAP INTERACTION
   ========================================================================== */
function initItineraryAndMap() {
  const dayButtons = document.querySelectorAll(".day-btn");
  const dayCards = document.querySelectorAll(".day-card");
  
  // Map SVG elements
  const activeRailLine = document.getElementById("active-rail-line");
  const nodes = {
    hakata: document.getElementById("node-hakata"),
    dazaifu: document.getElementById("node-dazaifu"),
    yufuin: document.getElementById("node-yufuin"),
    beppu: document.getElementById("node-beppu"),
    kumamoto: document.getElementById("node-kumamoto"),
    aso: document.getElementById("node-aso")
  };
  const labels = {
    hakata: document.getElementById("lbl-hakata"),
    dazaifu: document.getElementById("lbl-dazaifu"),
    yufuin: document.getElementById("lbl-yufuin"),
    beppu: document.getElementById("lbl-beppu"),
    kumamoto: document.getElementById("lbl-kumamoto"),
    aso: document.getElementById("lbl-aso")
  };

  // Coordinates of destinations on SVG
  const coords = {
    hakata: "120,80",
    dazaifu: "110,120",
    yufuin: "220,130",
    beppu: "270,150",
    kumamoto: "140,200",
    aso: "200,220"
  };

  // Specific pathways for each Day
  const dayRoutes = {
    1: {
      path: "", // Just Hakata
      activeNodes: ["hakata"]
    },
    2: {
      path: `M ${coords.hakata} L ${coords.dazaifu} L ${coords.yufuin}`,
      activeNodes: ["hakata", "dazaifu", "yufuin"]
    },
    3: {
      path: `M ${coords.yufuin} L ${coords.beppu} L ${coords.hakata} L ${coords.kumamoto}`,
      activeNodes: ["yufuin", "beppu", "kumamoto"]
    },
    4: {
      path: `M ${coords.kumamoto} L ${coords.aso} L ${coords.hakata}`,
      activeNodes: ["kumamoto", "aso", "hakata"]
    },
    5: {
      path: `M ${coords.hakata} Z`,
      activeNodes: ["hakata"]
    }
  };

  function updateActiveDay(dayNum) {
    // 1. Update Timeline Cards
    dayCards.forEach(card => card.classList.remove("active"));
    const activeCard = document.getElementById(`day-card-${dayNum}`);
    if (activeCard) activeCard.classList.add("active");

    // 2. Update Map Active Nodes and Path
    const route = dayRoutes[dayNum];
    
    // Reset all nodes and labels
    Object.values(nodes).forEach(n => n.classList.remove("active"));
    Object.values(labels).forEach(l => l.classList.remove("active"));

    // Set active ones
    route.activeNodes.forEach(nodeKey => {
      if (nodes[nodeKey]) nodes[nodeKey].classList.add("active");
      if (labels[nodeKey]) labels[nodeKey].classList.add("active");
    });

    // Draw active glowing path
    if (activeRailLine) {
      if (route.path) {
        activeRailLine.setAttribute("d", route.path);
        activeRailLine.style.display = "block";
      } else {
        activeRailLine.style.display = "none";
      }
    }
  }

  // Bind click handlers to Day Buttons
  dayButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      dayButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const day = btn.getAttribute("data-day");
      updateActiveDay(day);
    });
  });

  // Bind click handlers directly to Map nodes
  Object.keys(nodes).forEach(key => {
    if (nodes[key]) {
      nodes[key].addEventListener("click", () => {
        // Map clicks to specific days
        if (key === "hakata") {
          dayButtons[0].click(); // Day 1
        } else if (key === "dazaifu" || key === "yufuin") {
          dayButtons[1].click(); // Day 2
        } else if (key === "beppu") {
          dayButtons[2].click(); // Day 3
        } else if (key === "kumamoto" || key === "aso") {
          dayButtons[3].click(); // Day 4
        }
      });
    }
  });

  // Initialize with Day 1 path
  updateActiveDay(1);
}

/* ==========================================================================
   3. EXPENSE CALCULATOR & LIVE BUDGET
   ========================================================================== */
function initBudgetCalculator() {
  const inputs = {
    flights: document.getElementById("slide-flights"),
    hotels: document.getElementById("slide-hotels"),
    jrpass: document.getElementById("slide-jrpass"),
    food: document.getElementById("slide-food"),
    shopping: document.getElementById("slide-shopping")
  };

  // Add event listeners to all sliders
  Object.values(inputs).forEach(slider => {
    if (slider) {
      slider.addEventListener("input", updateBudgetValues);
    }
  });

  // Initial Calculation
  updateBudgetValues();
}

function updateBudgetValues() {
  const slides = {
    flights: parseInt(document.getElementById("slide-flights").value) || 0,
    hotels: parseInt(document.getElementById("slide-hotels").value) || 0,
    jrpass: parseInt(document.getElementById("slide-jrpass").value) || 0,
    food: parseInt(document.getElementById("slide-food").value) || 0,
    shopping: parseInt(document.getElementById("slide-shopping").value) || 0
  };

  // Update slider numeric displays
  document.getElementById("val-flights").textContent = `$${slides.flights.toLocaleString()}`;
  document.getElementById("val-hotels").textContent = `$${slides.hotels.toLocaleString()}`;
  document.getElementById("val-jrpass").textContent = `$${slides.jrpass.toLocaleString()}`;
  document.getElementById("val-food").textContent = `$${slides.food.toLocaleString()}`;
  document.getElementById("val-shopping").textContent = `$${slides.shopping.toLocaleString()}`;

  // Totals
  const totalTWD = slides.flights + slides.hotels + slides.jrpass + slides.food + slides.shopping;
  const exchangeRate = 4.8;
  const totalJPY = totalTWD * exchangeRate;

  // Display Total Summary
  document.getElementById("total-amount-twd").textContent = `$${totalTWD.toLocaleString()}`;
  document.getElementById("total-amount-jpy").textContent = `約 ¥${Math.round(totalJPY).toLocaleString()} JPY`;

  // Calculate percentages and animate chart bars
  Object.keys(slides).forEach(key => {
    const value = slides[key];
    const percentage = totalTWD > 0 ? ((value / totalTWD) * 100).toFixed(1) : 0;
    
    // Update labels
    const pctLabel = document.getElementById(`pct-${key}`);
    if (pctLabel) pctLabel.textContent = `${percentage}%`;

    // Animate bar width
    const fillBar = document.getElementById(`bar-${key}`);
    if (fillBar) {
      fillBar.style.width = `${percentage}%`;
    }
  });
}

/* ==========================================================================
   4. GOURMET CHALLENGER WIDGET
   ========================================================================== */
function initGourmetChallenge() {
  const btn = document.getElementById("btn-challenge");
  if (btn) {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("accepted")) {
        // Reset state
        btn.classList.remove("accepted");
        btn.style.background = "linear-gradient(135deg, var(--accent-purple) 0%, var(--primary-sakura) 100%)";
        btn.textContent = "點擊接受挑戰！";
        alert("已取消馬肉挑戰，但您仍然可以在熊本體驗著名的赤牛丼喔！");
      } else {
        // Accept challenge
        btn.classList.add("accepted");
        btn.style.background = "linear-gradient(135deg, var(--accent-green) 0%, #059669 100%)";
        btn.textContent = "已接受挑戰 🐎 (已將熊本菅乃屋加入您的探店清單)";
        
        // Show success alert
        alert("🐎【熊本馬肉挑戰已接受！】\n\n太有勇氣了！我們已為您在 Day 3 熊本晚間行程中秘密新增了熊本馬肉老字號名店「菅乃屋」或「馬櫻」的地址！\n馬肉刺身油脂極嫩滑，口感如霜降牛肉般甘甜，期待您的品嚐回報！");
      }
    });
  }
}

/* ==========================================================================
   5. PACKING & PRE-TRIP CHECKLIST (LOCAL STORAGE)
   ========================================================================== */
const defaultPretrip = [
  { id: "p1", text: "預訂 JR Pass 北九州 3 日鐵路周遊券", checked: false, badge: "交通" },
  { id: "p2", text: "線上劃位預約熱門「由布院之森」座席 (乘車日前一個月開放)", checked: false, badge: "極重要" },
  { id: "p3", text: "提前訂購 eSIM卡 / 隨身 WiFi分享器", checked: false, badge: "網路" },
  { id: "p4", text: "完成入境登錄 Visit Japan Web 填報 (通關僅需掃碼)", checked: false, badge: "過關" },
  { id: "p5", text: "訂好由布院高 CP 值溫泉旅館的一泊二食方案", checked: false, badge: "住宿" },
  { id: "p6", text: "準備好護照影本與旅遊醫療險證明", checked: false, badge: "安全" }
];

const defaultPacking = [
  { id: "c1", text: "護照實體正本 (確認效期 6 個月以上)", checked: false, badge: "必備" },
  { id: "c2", text: "日圓現金、備用信用卡 (部分路邊屋台與小店僅收現金)", checked: false, badge: "金流" },
  { id: "c3", text: "JR Pass 兌換實體票憑證 (MCO 電子憑證)", checked: false, badge: "乘車" },
  { id: "c4", text: "手機/相機充電線 & 行動電源 (一日漫步必備)", checked: false, badge: "電量" },
  { id: "c5", text: "萬國轉接插頭 (日本為雙平腳 A 型，與台灣通用，但三腳電器需轉接)", checked: false, badge: "電源" },
  { id: "c6", text: "舒適好走的休閒慢跑鞋 (適合別府地獄與阿蘇火山健走)", checked: false, badge: "鞋子" },
  { id: "c7", text: "個人隨身常備胃藥與感冒藥 (以備享受太多九州美食時需要)", checked: false, badge: "醫藥" }
];

function initChecklists() {
  // Load or Save defaults
  let pretripData = JSON.parse(localStorage.getItem("kyushu_pretrip")) || defaultPretrip;
  let packingData = JSON.parse(localStorage.getItem("kyushu_packing")) || defaultPacking;

  const pretripList = document.getElementById("list-pretrip");
  const packingList = document.getElementById("list-packing");

  function saveChecklist() {
    localStorage.setItem("kyushu_pretrip", JSON.stringify(pretripData));
    localStorage.setItem("kyushu_packing", JSON.stringify(packingData));
    updateProgress();
  }

  function renderList(targetEl, dataArray) {
    if (!targetEl) return;
    targetEl.innerHTML = "";

    dataArray.forEach(item => {
      const li = document.createElement("li");
      li.className = `checklist-item ${item.checked ? "checked" : ""}`;
      li.setAttribute("data-id", item.id);
      
      li.innerHTML = `
        <div class="checklist-checkbox">✓</div>
        <span class="checklist-text">${item.text}</span>
        <span class="checklist-badge">${item.badge}</span>
      `;

      li.addEventListener("click", () => {
        item.checked = !item.checked;
        li.classList.toggle("checked");
        saveChecklist();
      });

      targetEl.appendChild(li);
    });
  }

  function updateProgress() {
    // Pretrip progress
    const pretripTotal = pretripData.length;
    const pretripChecked = pretripData.filter(d => d.checked).length;
    const pretripPct = pretripTotal > 0 ? (pretripChecked / pretripTotal) * 100 : 0;
    const pretripBar = document.getElementById("progress-pretrip");
    if (pretripBar) pretripBar.style.width = `${pretripPct}%`;

    // Packing progress
    const packingTotal = packingData.length;
    const packingChecked = packingData.filter(d => d.checked).length;
    const packingPct = packingTotal > 0 ? (packingChecked / packingTotal) * 100 : 0;
    const packingBar = document.getElementById("progress-packing");
    if (packingBar) packingBar.style.width = `${packingPct}%`;
  }

  renderList(pretripList, pretripData);
  renderList(packingList, packingData);
  updateProgress();
}

/* ==========================================================================
   6. TRAVEL PHRASEBOOK (DYNAMIC LISTS & VOICE SYNTHESIS)
   ========================================================================== */
const phrases = [
  {
    jp: "切符売り場はどこですか？",
    romaji: "Kippu uriba wa doko desu ka?",
    zh: "售票處在哪裡？",
    pronounce: "key-pu 嗚力吧 哇 多口 爹斯卡？",
    cat: "jr"
  },
  {
    jp: "指定席を予約したいです。",
    romaji: "Shiteiseki o yoyaku shitai desu.",
    zh: "我想預訂對號座（劃位）。",
    pronounce: "洗 tei- say-ki 歐 喲呀庫 洗泰 爹斯。",
    cat: "jr"
  },
  {
    jp: "由布院の森の空席はありますか？",
    romaji: "Yufuin no Mori no kuuseki wa arimasu ka?",
    zh: "由布院之森列車還有空位嗎？",
    pronounce: "油夫因 弄 某力 弄 空say-ki 哇 阿里馬斯卡？",
    cat: "jr"
  },
  {
    jp: "これ、博多に行きますか？",
    romaji: "Kore, Hakata ni ikimasu ka?",
    zh: "這班車有開往博多嗎？",
    pronounce: "口雷、哈卡打 膩 一key馬斯 卡？",
    cat: "jr"
  },
  {
    jp: "すみません、注文をお願いします。",
    romaji: "Sumimasen, chuumon o onegaishimasu.",
    zh: "不好意思，我要點餐。",
    pronounce: "酥咪嘛謝，秋夢 歐 歐捏該 洗馬斯。",
    cat: "dine"
  },
  {
    jp: "おすすめはどれですか？",
    romaji: "Osusume wa dore desu ka?",
    zh: "推薦的招牌菜是哪一個？",
    pronounce: "歐酥酥咩 哇 多口 爹斯卡？",
    cat: "dine"
  },
  {
    jp: "これ、明太子が入っていますか？",
    romaji: "Kore, mentaiko ga haitteimasu ka?",
    zh: "這個裡面有加明太子嗎？",
    pronounce: "口雷、門台口 嘎 嗨 tei 馬斯卡？",
    cat: "dine"
  },
  {
    jp: "お会計をお願いします。",
    romaji: "Okaikei o onegaishimasu.",
    zh: "買單，麻煩您。",
    pronounce: "歐開k 歐 歐捏該 洗馬斯。",
    cat: "dine"
  },
  {
    jp: "免税にできますか？",
    romaji: "Menzei ni dekimasu ka?",
    zh: "可以辦理免稅退稅嗎？",
    pronounce: "門賊 膩 爹key馬斯卡？",
    cat: "shop"
  },
  {
    jp: "カードは使えますか？",
    romaji: "Kaado wa tsukaemasu ka?",
    zh: "可以刷信用卡嗎？",
    pronounce: "卡豆 哇 茲卡A馬斯卡？",
    cat: "shop"
  },
  {
    jp: "写真を撮っていただけますか？",
    romaji: "Shashin o totte itadakemasu ka?",
    zh: "能幫我拍張照片嗎？",
    pronounce: "夏心 歐 托te 一打打給馬斯卡？",
    cat: "shop"
  },
  {
    jp: "トイレはどこですか？",
    romaji: "Toire wa doko desu ka?",
    zh: "洗手間在哪裡？",
    pronounce: "偷以類 哇 多口 爹斯卡？",
    cat: "emergency"
  },
  {
    jp: "助けてください！",
    romaji: "Tasukete kudasai!",
    zh: "請幫幫我！(緊急情況)",
    pronounce: "他酥給得 苦打塞！",
    cat: "emergency"
  }
];

function initPhrasebook() {
  const phraseGrid = document.getElementById("phrase-grid");
  const tabs = document.querySelectorAll(".phrase-tab");

  function renderPhrases(filterCat = "all") {
    if (!phraseGrid) return;
    phraseGrid.innerHTML = "";

    const filtered = filterCat === "all" ? phrases : phrases.filter(p => p.cat === filterCat);

    filtered.forEach(p => {
      const card = document.createElement("div");
      card.className = "phrase-card glass-panel";
      
      card.innerHTML = `
        <div class="phrase-zh">${p.zh}</div>
        <div class="phrase-jp">${p.jp}</div>
        <div class="phrase-romaji">${p.romaji}</div>
        <div class="phrase-pronounce">📢 諧音：${p.pronounce}</div>
      `;

      // Interactive Voice Synthesis on click
      card.addEventListener("click", () => {
        // Animation feedback
        card.classList.add("playing");
        setTimeout(() => card.classList.remove("playing"), 600);

        // TTS voice synthesis
        if ('speechSynthesis' in window) {
          // Cancel active synthesis first
          window.speechSynthesis.cancel();
          
          const utterance = new SpeechSynthesisUtterance(p.jp);
          utterance.lang = 'ja-JP';
          utterance.rate = 0.85; // slightly slower for learning
          window.speechSynthesis.speak(utterance);
        }
      });

      phraseGrid.appendChild(card);
    });
  }

  // Bind Tab filters
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const category = tab.getAttribute("data-cat");
      renderPhrases(category);
    });
  });

  // Render all initially
  renderPhrases();
}
