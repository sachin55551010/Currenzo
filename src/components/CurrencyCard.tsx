import { useAppContext, type Currency } from "../context/AppContext";
import { CurrencyPicker } from "./CurrencyPicker";

type CurrencyCardProps = {
  currency: Currency;
  index: number;
};

function formatAmount(value: number) {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export function CurrencyCard({ currency, index }: CurrencyCardProps) {
  const { activeIndex, activeCurrency, amount, selectActiveSlot, setAmount, convert } = useAppContext();
  const isActive = activeIndex === index;
  const convertedAmount = convert(Number(amount || 0), activeCurrency.code, currency.code);

  return (
    <article className={`currency-card${isActive ? " currency-card--active" : ""}`}>
      <CurrencyPicker currency={currency} index={index} />

      {isActive ? (
        <label className="currency-card__amount-label">
            <span className="sr-only">Amount in {currency.name}</span>
          <input
            className="currency-card__amount currency-card__amount--input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onFocus={() => selectActiveSlot(index)}
            onChange={(event) => setAmount(event.target.value)}
            aria-label={`Amount in ${currency.name}`}
          />
        </label>
      ) : (
        <output
          className="currency-card__amount"
          aria-label={`${formatAmount(convertedAmount)} ${currency.code}`}
        >
          {formatAmount(convertedAmount)}
        </output>
      )}
      <span className="currency-card__country">{currency.name}</span>
    </article>
  );
}
