import { useAppContext } from "../context/AppContext";
import { CurrencyCard } from "./CurrencyCard";

export function CurrencyGrid() {
  const { selectedCurrencies } = useAppContext();

  return (
    <section className="currency-section" aria-labelledby="currency-heading">
      <div className="section-heading">
        <h2 id="currency-heading">Currency Converter</h2>
      </div>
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
