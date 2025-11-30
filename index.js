// Category: task - momentum trade risk calculator

document.addEventListener("DOMContentLoaded", () => {
  const rewardMultiple = 2; // 2:1 reward:risk assumption
  const STORAGE_KEY = 'momentum-calculator-data';

  const root = document.getElementById("app") || document.body;

  // Apply dark theme to body
  document.body.style.backgroundColor = "#1a1a1a";
  document.body.style.color = "#f8fafc";
  document.body.style.margin = "0";
  document.body.style.minHeight = "100vh";
  document.body.style.padding = "2rem 1rem";

  root.innerHTML = `
    <div style="max-width: 1400px; margin: 0 auto; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6;">
      <h1 style="text-align:center; margin-bottom: 1rem; color: #ffffff; font-size: 2rem; font-weight: 700;">Momentum Trade Risk Calculator</h1>
      <p style="font-size: 1.05rem; color: #cbd5e1; margin-bottom: 2.5rem; text-align: center;">
        Based on: stop-loss % → max risk per trade → position size → share size.
      </p>

      <form id="risk-form">
        <!-- Top Row: 3 fields spanning full width -->
        <div style="display: grid; grid-template-columns: 1fr 200px 200px; gap: 1.5rem; margin-bottom: 2rem;">
          <label style="display: flex; flex-direction: column; font-size: 1rem; color: #f1f5f9; font-weight: 500;">
            Account Size ($):
            <input
              id="accountSize"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g. 1000"
              required
              style="padding: 0.75rem; margin-top: 0.5rem; background: #2a2a2a; border: 2px solid #404040; border-radius: 6px; color: #ffffff; font-size: 1rem;"
            />
          </label>

          <label style="display: flex; flex-direction: column; font-size: 1rem; color: #f1f5f9; font-weight: 500;">
            Max Risk %:
            <input
              id="riskPercent"
              type="number"
              step="0.01"
              min="0"
              max="99"
              value="2"
              placeholder="2"
              required
              style="padding: 0.75rem; margin-top: 0.5rem; background: #2a2a2a; border: 2px solid #404040; border-radius: 6px; color: #ffffff; font-size: 1rem; text-align: center;"
            />
          </label>

          <label style="display: flex; flex-direction: column; font-size: 1rem; color: #f1f5f9; font-weight: 500;">
            Stop-Loss %:
            <input
              id="stopLossPercent"
              type="number"
              step="0.01"
              min="0"
              max="99"
              value="4"
              placeholder="4"
              required
              style="padding: 0.75rem; margin-top: 0.5rem; background: #2a2a2a; border: 2px solid #404040; border-radius: 6px; color: #ffffff; font-size: 1rem; text-align: center;"
            />
          </label>
        </div>

        <!-- Bottom Row: Results on left, Entry Price on right -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
          <!-- Left Column: Results -->
          <div>
            <div id="results" style="
              border: 2px solid #404040;
              border-radius: 8px;
              padding: 1.5rem;
              background: #2a2a2a;
              font-size: 1rem;
              min-height: 500px;
            ">
              <h2 style="margin-top: 0; font-size: 1.4rem; color: #ffffff; margin-bottom: 1.25rem;">Results</h2>

              <p style="color: #ffffff; font-size: 1.1rem; font-weight: 600; margin-bottom: 0.75rem;">Core Risk Numbers:</p>
              <div id="coreRiskContent" style="color: #e2e8f0; margin-bottom: 1.5rem;">
                <ul style="line-height: 1.8;">
                  <li>Max loss per trade: <strong style="color: #ef4444;">$0.00</strong></li>
                  <li>Position size (capital in this trade): <strong style="color: #ffffff;">$0.00</strong></li>
                  <li>Max shares to buy: <strong style="color: #60a5fa;">0</strong> shares</li>
                  <li>Stop-loss price: <strong style="color: #ef4444;">$0.00</strong> (exit if price hits this)</li>
                  <li>Risk per share: <strong style="color: #ffffff;">$0.00</strong></li>
                </ul>
              </div>

              <p style="color: #ffffff; font-size: 1.1rem; font-weight: 600; margin-bottom: 0.75rem;">Optional 2:1 Reward:Risk Example:</p>
              <div id="rewardRiskContent" style="color: #e2e8f0; margin-bottom: 1.5rem;">
                <ul style="line-height: 1.8;">
                  <li>Target price (approx 2:1 R:R): <strong style="color: #34d399;">$0.00</strong></li>
                  <li>Projected profit at target (before fees): <strong style="color: #34d399;">$0.00</strong></li>
                </ul>
              </div>

              <p id="explanationText" style="font-size: 0.95rem; color: #94a3b8; line-height: 1.6; padding-top: 1rem; border-top: 1px solid #404040;">
                This calculator follows the method in your document:
                choose a stop-loss %, cap risk per trade as a % of your account,
                then derive position size and share count so max loss stays within that limit.
                It assumes you respect your stop-loss every time.
              </p>
            </div>
          </div>

          <!-- Right Column: Entry Price (Large) -->
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            <label style="display: flex; flex-direction: column; font-size: 1.2rem; color: #f1f5f9; font-weight: 600;">
              Entry Price ($):
              <input
                id="entryPrice"
                type="text"
                inputmode="numeric"
                placeholder="Type: 457 = $4.57"
                required
                style="padding: 1.5rem; margin-top: 0.75rem; background: #2a2a2a; border: 3px solid #3b82f6; border-radius: 8px; color: #ffffff; font-size: 2rem; text-align: center; font-weight: 600;"
              />
            </label>

            <button
              type="submit"
              style="
                padding: 1.5rem 2rem;
                border: none;
                border-radius: 8px;
                background: #3b82f6;
                color: white;
                font-weight: 600;
                font-size: 1.3rem;
                cursor: pointer;
                transition: background 0.2s;
              "
              onmouseover="this.style.background='#2563eb'"
              onmouseout="this.style.background='#3b82f6'"
            >
              Calculate
            </button>

            <div id="error" style="color: #ef4444; font-size: 1rem; font-weight: 500; text-align: center;"></div>
          </div>
        </div>
      </form>
    </div>
  `;

  const form = document.getElementById("risk-form");
  const errorDiv = document.getElementById("error");
  const coreRiskContent = document.getElementById("coreRiskContent");
  const rewardRiskContent = document.getElementById("rewardRiskContent");

  // Load saved form data from localStorage
  function loadFormData() {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const data = JSON.parse(savedData);

        if (data.accountSize) document.getElementById("accountSize").value = data.accountSize;
        if (data.riskPercent) document.getElementById("riskPercent").value = data.riskPercent;
        if (data.stopLossPercent) document.getElementById("stopLossPercent").value = data.stopLossPercent;
        if (data.entryPrice) document.getElementById("entryPrice").value = data.entryPrice;
      }
    } catch (error) {
      console.log('Could not load saved data:', error);
    }
  }

  // Save form data to localStorage
  function saveFormData() {
    const data = {
      accountSize: document.getElementById("accountSize").value,
      riskPercent: document.getElementById("riskPercent").value,
      stopLossPercent: document.getElementById("stopLossPercent").value,
      entryPrice: document.getElementById("entryPrice").value
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.log('Could not save data:', error);
    }
  }

  // Load data on page load
  loadFormData();

  // Auto-format entry price with decimal (like a cash register)
  const entryPriceInput = document.getElementById("entryPrice");
  let entryPriceValue = "";

  entryPriceInput.addEventListener("keydown", (e) => {
    // Allow: backspace, delete, tab, escape, enter, and keyboard shortcuts
    if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter'].includes(e.key) ||
        // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
        (e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase()))) {

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        entryPriceValue = entryPriceValue.slice(0, -1);
        updateEntryPriceDisplay();
      }
      return;
    }

    // Only allow number keys (0-9)
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      return;
    }

    e.preventDefault();

    // Add to our value string
    entryPriceValue += e.key;

    // Limit to reasonable length (e.g., 10 digits = $99,999,999.99)
    if (entryPriceValue.length > 10) {
      entryPriceValue = entryPriceValue.slice(0, 10);
    }

    updateEntryPriceDisplay();
  });

  function updateEntryPriceDisplay() {
    if (entryPriceValue === "") {
      entryPriceInput.value = "";
      return;
    }

    // Convert to number and divide by 100 to get cents as decimal
    const numValue = parseInt(entryPriceValue, 10) / 100;
    entryPriceInput.value = numValue.toFixed(2);
  }

  // Initialize entry price value from saved data
  if (entryPriceInput.value) {
    const savedPrice = parseFloat(entryPriceInput.value);
    if (!isNaN(savedPrice)) {
      entryPriceValue = Math.round(savedPrice * 100).toString();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorDiv.textContent = "";

    const accountSize = parseFloat(document.getElementById("accountSize").value);
    const riskPercent = parseFloat(document.getElementById("riskPercent").value);
    const stopLossPercent = parseFloat(document.getElementById("stopLossPercent").value);
    const entryPrice = parseFloat(document.getElementById("entryPrice").value);

    if (
      [accountSize, riskPercent, stopLossPercent, entryPrice].some(
        (v) => Number.isNaN(v) || v <= 0
      )
    ) {
      errorDiv.textContent = "Please enter valid positive numbers for all fields.";
      return;
    }

    if (riskPercent > 5) {
      errorDiv.textContent =
        "Warning: Risk per trade is high (>5%). The document recommends 1–2%. Proceed at your own risk.";
    }

    // --- Core calculations ---

    // 1) Max loss (risk) per trade in dollars
    const maxRiskDollar = accountSize * (riskPercent / 100);

    // 2) Position size in dollars (how much capital to put into the trade)
    //    maxRiskDollar / (stop-loss fraction)
    const stopLossFraction = stopLossPercent / 100;
    const positionSizeDollar = maxRiskDollar / stopLossFraction;

    // 3) Maximum number of shares you can buy at this entry price
    const maxShares = Math.floor(positionSizeDollar / entryPrice);

    // 4) Stop-loss price (where you bail out)
    const stopLossPrice = entryPrice * (1 - stopLossFraction);

    // 5) Per-share risk in dollars
    const perShareRiskDollar = entryPrice - stopLossPrice;

    // 6) Projected 2:1 target (optional, based on the doc's 2:1 R:R idea)
    const targetPrice = entryPrice + perShareRiskDollar * rewardMultiple;

    // 7) Projected profit at that target (approx)
    const projectedProfit = (targetPrice - entryPrice) * maxShares;

    // --- Output formatting ---
    const fmt = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    coreRiskContent.innerHTML = `
      <ul style="color: #e2e8f0; line-height: 1.8;">
        <li>Max loss per trade: <strong style="color: #ef4444;">$${fmt(maxRiskDollar)}</strong></li>
        <li>Position size (capital in this trade): <strong style="color: #ffffff;">$${fmt(positionSizeDollar)}</strong></li>
        <li>Max shares to buy: <strong style="color: #60a5fa;">${maxShares}</strong> shares</li>
        <li>Stop-loss price: <strong style="color: #ef4444;">$${fmt(stopLossPrice)}</strong> (exit if price hits this)</li>
        <li>Risk per share: <strong style="color: #ffffff;">$${fmt(perShareRiskDollar)}</strong></li>
      </ul>
    `;

    rewardRiskContent.innerHTML = `
      <ul style="color: #e2e8f0; line-height: 1.8;">
        <li>Target price (approx ${rewardMultiple}:1 R:R): <strong style="color: #34d399;">$${fmt(targetPrice)}</strong></li>
        <li>Projected profit at target (before fees): <strong style="color: #34d399;">$${fmt(projectedProfit)}</strong></li>
      </ul>
    `;

    // Save form data after successful calculation
    saveFormData();
  });
});
