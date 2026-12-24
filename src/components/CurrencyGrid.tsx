import { useAppContext } from "../context/AppContext";
import { CurrencyCard } from "./CurrencyCard";

export function CurrencyGrid() {
  const { selectedCurrencies } = useAppContext();

  return (
    <section className="currency-section" aria-labelledby="currency-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your currencies</p>
          <h2 id="currency-heading">Choose a starting currency</h2>
        </div>
        <p className="section-heading__hint">Choose a flag to change its country and currency</p>
      </div>
      <div className="currency-grid">
        {selectedCurrencies.map((currency, index) => (
          <CurrencyCard currency={currency} index={index} key={`slot-${index}`} />
        ))}
      </div>
    </section>
  );
}
