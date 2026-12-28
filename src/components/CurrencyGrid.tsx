import { useAppContext } from "../context/AppContext";
import { CurrencyCard } from "./CurrencyCard";

export function CurrencyGrid() {
  const { selectedCurrencies, rateSource, rateUpdatedAt } = useAppContext();

  const updateLabel = rateUpdatedAt
    ? /^\d{4}-\d{2}-\d{2}$/.test(rateUpdatedAt)
      ? new Date(`${rateUpdatedAt}T12:00:00`).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : new Date(rateUpdatedAt).toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        })
    : null;

  const rateMessage = rateSource === "loading"
    ? "Loading exchange rates…"
    : rateSource === "live"
      ? `Live market rates · Yahoo Finance${updateLabel ? ` · Updated ${updateLabel}` : ""}`
      : rateSource === "mixed"
        ? `Market and reference rates${updateLabel ? ` · Updated ${updateLabel}` : ""}`
        : rateSource === "reference"
          ? `Daily reference rates${updateLabel ? ` · ${updateLabel}` : ""}`
          : "Offline fallback rates · approximate";

  return (
    <section className="currency-section" aria-labelledby="currency-heading">
      <div className="section-heading">
        <h2 id="currency-heading">Currency Converter</h2>
      </div>
      <p className="rate-status" aria-live="polite">{rateMessage}</p>
      <div className="currency-grid">
        {selectedCurrencies.map((currency, index) => (
          <CurrencyCard
            currency={currency}
            index={index}
            key={`slot-${index}`}
          />
        ))}
      </div>
    </section>
  );
}
