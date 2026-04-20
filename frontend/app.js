const API_BASE = "http://127.0.0.1:8000";

let currentSymbol = null;
let currentDays = 30;
let mainChart = null;
let compareSymbol = null;
let cachedData = {};

// Chart.js global defaults for dark theme
Chart.defaults.color = "#94a3b8";
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.borderColor = "#334155";

document.addEventListener('DOMContentLoaded', init);

async function init() {
  await loadCompanies();
  setupEventListeners();
  
  // Calculate top movers if we have companies
  await calculateTopMovers();
}

async function loadCompanies() {
  try {
    const res = await fetch(`${API_BASE}/companies`);
    const companies = await res.json();
    
    const btnContainer = document.getElementById("company-btns");
    const compareSelect = document.getElementById("compare-select");
    
    companies.forEach((c, i) => {
      // Sidebar button
      const btn = document.createElement("button");
      btn.className = "company-btn";
      btn.innerHTML = `<span>${c}</span> <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>`;
      btn.onclick = () => selectCompany(c);
      btn.dataset.symbol = c;
      btnContainer.appendChild(btn);

      // Compare dropdown option
      const opt = document.createElement("option");
      opt.value = c;
      opt.innerText = c;
      compareSelect.appendChild(opt);

      // Auto-select first company
      if (i === 0) {
        selectCompany(c);
      }
    });
  } catch (error) {
    console.error("Failed to load companies:", error);
  }
}

function setupEventListeners() {
  // Days filters
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentDays = parseInt(e.target.dataset.days);
      if (currentSymbol) {
        loadStockData(currentSymbol);
      }
    });
  });

  // Compare select
  document.getElementById('compare-select').addEventListener('change', (e) => {
    compareSymbol = e.target.value;
    if (currentSymbol) {
      loadStockData(currentSymbol);
    }
  });
}

function selectCompany(symbol) {
  currentSymbol = symbol;
  
  // Update UI active states
  document.querySelectorAll('.company-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.symbol === symbol);
  });
  
  // Update header title
  document.getElementById('current-symbol-title').innerText = symbol;
  document.getElementById('controls-container').style.display = 'flex';
  document.getElementById('current-price-container').style.display = 'flex';
  document.getElementById('insights-grid').style.display = 'grid';

  // Load data
  loadStockData(symbol);
  loadInsights(symbol);
}

function showLoader(show) {
  const loader = document.getElementById('chart-loader');
  if (show) loader.classList.add('active');
  else loader.classList.remove('active');
}

async function loadStockData(symbol) {
  showLoader(true);
  try {
    const res = await fetch(`${API_BASE}/data/${symbol}?days=${currentDays}`);
    const data = await res.json();
    
    if (data.error) throw new Error(data.error);

    let compareData = null;
    if (compareSymbol && compareSymbol !== symbol) {
      const cmpRes = await fetch(`${API_BASE}/data/${compareSymbol}?days=${currentDays}`);
      const cmpJson = await cmpRes.json();
      if (!cmpJson.error) compareData = cmpJson;
    }

    renderChart(symbol, data, compareData);
    updateCurrentPrice(data);
  } catch (error) {
    console.error("Failed to load data:", error);
  } finally {
    showLoader(false);
  }
}

function renderChart(symbol, data, compareData) {
  const ctx = document.getElementById('main-chart').getContext('2d');
  
  const labels = data.map(d => new Date(d.Date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}));
  const prices = data.map(d => d.Close);

  const ma7 = data.map(d => d["7MA"]);

  if (mainChart) {
    mainChart.destroy();
  }

  // Create gradient for main line
  let gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(59, 130, 246, 0.5)');   
  gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

  const datasets = [
    {
      label: `${symbol} Price`,
      data: prices,
      borderColor: '#60a5fa',
      backgroundColor: gradient,
      borderWidth: 3,
      tension: 0.4,
      fill: true,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: '#60a5fa',
      pointHoverBorderWidth: 2,
      pointHitRadius: 10
    },
    {
      label: `${symbol} 7D MA`,
      data: ma7,
      borderColor: 'rgba(52, 211, 153, 0.8)',
      borderWidth: 2,
      borderDash: [5, 5],
      tension: 0.4,
      pointRadius: 0,
      fill: false
    }
  ];

  if (compareData) {
    const cmpPrices = compareData.map(d => d.Close);
    datasets.push({
      label: `${compareSymbol} Price`,
      data: cmpPrices,
      borderColor: '#a855f7',
      backgroundColor: 'transparent',
      borderWidth: 2,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
      fill: false
    });
  }

  mainChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, boxWidth: 6, color: '#fff', font: { family: "'Inter', sans-serif" } }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          titleColor: '#fff',
          bodyColor: '#e2e8f0',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          padding: 12,
          backdropFilter: 'blur(10px)'
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { color: 'rgba(255, 255, 255, 0.5)' }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
          ticks: { color: 'rgba(255, 255, 255, 0.5)' },
          beginAtZero: false
        }
      }
    }
  });
}

function updateCurrentPrice(data) {
  if (data.length < 2) return;
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  
  const priceEl = document.getElementById('current-price-value');
  const changeEl = document.getElementById('current-price-change');
  
  const currentPrice = latest.Close;
  const changeAmt = currentPrice - previous.Close;
  const changePct = (changeAmt / previous.Close) * 100;

  priceEl.innerText = `$${currentPrice.toFixed(2)}`;
  
  const sign = changePct >= 0 ? '+' : '';
  changeEl.innerText = `${sign}${changePct.toFixed(2)}%`;
  changeEl.className = `price-change ${changePct >= 0 ? 'positive' : 'negative'}`;
}

async function loadInsights(symbol) {
  // Summary
  fetch(`${API_BASE}/summary/${symbol}`)
    .then(r => r.json())
    .then(data => {
      if(data.error) return;
      document.getElementById('val-high').innerText = `$${data['52_week_high'].toFixed(2)}`;
      document.getElementById('val-low').innerText = `$${data['52_week_low'].toFixed(2)}`;
      document.getElementById('val-avg').innerText = `$${data['average_close'].toFixed(2)}`;
    }).catch(console.error);

  // Prediction
  fetch(`${API_BASE}/predict/${symbol}`)
    .then(r => r.json())
    .then(data => {
      if(data.error) return;
      document.getElementById('val-pred').innerText = `$${data.prediction.toFixed(2)}`;
    }).catch(console.error);

  // Health
  fetch(`${API_BASE}/health/${symbol}`)
    .then(r => r.json())
    .then(data => {
      if(data.error) return;
      const score = data.health_score;
      const el = document.getElementById('val-health');
      const subEl = document.getElementById('val-health-sub');
      el.innerText = score;
      
      if (score === "Excellent" || score === "Good") {
         el.style.color = "var(--accent-green)";
         subEl.innerText = "Strong upward momentum";
      } else if (score === "Weak" || score === "Poor") {
         el.style.color = "var(--accent-red)";
         subEl.innerText = "Downward trend detected";
      } else {
         el.style.color = "var(--text-main)";
         subEl.innerText = "Neutral / Sideways";
      }
    }).catch(console.error);
}

// Extra feature: Calculate top gainers/losers across all tracked companies
async function calculateTopMovers() {
  try {
    const res = await fetch(`${API_BASE}/companies`);
    const companies = await res.json();
    
    let movers = [];
    
    for (const c of companies) {
      const dRes = await fetch(`${API_BASE}/data/${c}?days=2`);
      const data = await dRes.json();
      if (data && data.length >= 2) {
        const current = data[data.length - 1].Close;
        const prev = data[data.length - 2].Close;
        const pctChange = ((current - prev) / prev) * 100;
        movers.push({ symbol: c, change: pctChange });
      }
    }
    
    // Sort by absolute change to find biggest movers, or just sort descending
    movers.sort((a, b) => b.change - a.change);
    
    const container = document.getElementById('top-movers-container');
    container.innerHTML = '';
    
    movers.forEach(m => {
      const isGainer = m.change >= 0;
      const pill = document.createElement('div');
      pill.className = `company-btn`; // Reusing style but making it a display pill
      pill.style.cursor = 'default';
      
      pill.innerHTML = `
        <span class="symbol" style="color: ${isGainer ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight:600;">${m.symbol}</span>
        <span style="font-size: 0.875rem;">${isGainer ? '+' : ''}${m.change.toFixed(2)}%</span>
      `;
      container.appendChild(pill);
    });

  } catch(e) {
    console.error("Movers error:", e);
  }
}
