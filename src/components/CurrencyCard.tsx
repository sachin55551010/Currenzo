import { useAppContext, type Currency } from "../context/AppContext";
import { CurrencyPicker } from "./CurrencyPicker";

type CurrencyCardProps = {
  currency: Currency;
  index: number;
};

function formatAmount(value: number) {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";

  // Trim the decimal text before formatting so the displayed amount never rounds up.
  const isNegative = value < 0;
  const [coefficient, exponentText] = Math.abs(value).toString().toLowerCase().split("e");
  const exponent = Number(exponentText ?? 0);
  const [wholePart, decimalPart = ""] = coefficient.split(".");
  const digits = `${wholePart}${decimalPart}`;
  const decimalPosition = wholePart.length + exponent;

  let integerPart: string;
  let fractionPart: string;
  if (decimalPosition <= 0) {
    integerPart = "0";
    fractionPart = `${"0".repeat(-decimalPosition)}${digits}`;
  } else if (decimalPosition >= digits.length) {
    integerPart = `${digits}${"0".repeat(decimalPosition - digits.length)}`;
    fractionPart = "";
  } else {
    integerPart = digits.slice(0, decimalPosition);
    fractionPart = digits.slice(decimalPosition);
  }

  const groupedInteger = (integerPart.replace(/^0+(?=\d)/, "") || "0").replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );
  const twoDecimals = fractionPart.padEnd(2, "0").slice(0, 2);
  return `${isNegative ? "-" : ""}${groupedInteger}.${twoDecimals}`;
}

export function CurrencyCard({ currency, index }: CurrencyCardProps) {
  const { activeIndex, activeCurrency, amount, selectActiveSlot, convert } = useAppContext();
  const isActive = activeIndex === index;
  const convertedAmount = convert(Number(amount || 0), activeCurrency.code, currency.code);

  const activateAmount = () => {
    selectActiveSlot(index);
  };

  return (
    <article className={`currency-card${isActive ? " currency-card--active" : ""}`}>
      <CurrencyPicker currency={currency} index={index} />

      {isActive ? (
        <output
          className="currency-card__amount"
          aria-label={`Amount in ${currency.name}: ${amount || "0"}`}
        >
          {amount || "0"}
        </output>
      ) : (
        <button
          className="currency-card__amount currency-card__amount--button"
          type="button"
          onClick={activateAmount}
          aria-label={`Edit amount in ${currency.name}; ${formatAmount(convertedAmount)} ${currency.code}`}
        >
          {formatAmount(convertedAmount)}
        </button>
      )}
      <span className="currency-card__country">{currency.name}</span>
    </article>
  );
}
