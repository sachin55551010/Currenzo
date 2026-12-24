import { CurrencyGrid } from "./components/CurrencyGrid";
import { Keypad } from "./components/Keypad";
import { useAppContext } from "./context/AppContext";
import "./App.css";

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 7V3M20 7H16M20 7C18.6 4.6 15.9 3 13 3C8.6 3 5 6.6 5 11M4 17V21M4 17H8M4 17C5.4 19.4 8.1 21 11 21C15.4 21 19 17.4 19 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="3.7" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 2.8V5M12 19V21.2M21.2 12H19M5 12H2.8M18.5 5.5L17 7M7 17L5.5 18.5M18.5 18.5L17 17M7 7L5.5 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8a8.6 8.6 0 1 0 11.4 11.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function App() {
  const { activeCurrency, rates, rateSource, rateDate, isRefreshing, refreshRates, theme, toggleTheme } = useAppContext();
  const quoteCurrency = activeCurrency.code === "EUR" ? "USD" : "EUR";
  const exchangeRate = rates[quoteCurrency] / rates[activeCurrency.code];
  const rateDescription = rateSource === "live"
    ? `Reference rates${rateDate ? ` · ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${rateDate}T12:00:00`))}` : ""}`
    : rateSource === "backup"
      ? "Backup reference rates"
      : "Getting today’s rates";

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Ratewise home">
          <span className="brand__mark" aria-hidden="true">
            <span>$</span><span>€</span>
          </span>
          <span className="brand__name">ratewise</span>
        </a>
        <div className="topbar__actions">
          <div className="topbar__note"><span className="status-dot" /> Simple, clear currency conversion</div>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <ThemeIcon theme={theme} />
          </button>
        </div>
      </header>

      <section className="intro" id="top">
        <div className="intro__copy">
          <p className="eyebrow intro__eyebrow">A little more worldwide</p>
          <h1>Every currency,<br /><span>one clear view.</span></h1>
          <p className="intro__description">Pick a currency, enter an amount, and see the rest fall into place.</p>
        </div>
        <div className="rate-pill" aria-live="polite">
          <span className="rate-pill__icon" aria-hidden="true">↗</span>
          <span className="rate-pill__content">
            <span className="rate-pill__value">1 {activeCurrency.code} <span>=</span> {Number.isFinite(exchangeRate) ? exchangeRate.toLocaleString("en-US", { maximumFractionDigits: 4 }) : "—"} {quoteCurrency}</span>
            <span className="rate-pill__caption">{rateDescription}</span>
          </span>
          <button className="refresh-button" type="button" onClick={() => void refreshRates()} disabled={isRefreshing} aria-label="Refresh exchange rates" title="Refresh exchange rates">
            <RefreshIcon />
          </button>
        </div>
      </section>

      <div className="converter-panel">
        <CurrencyGrid />
        <div className="panel-divider" />
        <Keypad />
      </div>

      <footer className="app-footer">
        <span>Rates are indicative and may differ from your bank.</span>
        <span>Made for going places <span aria-hidden="true">✳</span></span>
      </footer>
    </main>
  );
}

export default App;
