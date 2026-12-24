import { useEffect, useMemo, useRef, useState } from "react";
import { useAppContext, type Currency } from "../context/AppContext";

type CurrencyPickerProps = {
  currency: Currency;
  index: number;
};

export function CurrencyPicker({ currency, index }: CurrencyPickerProps) {
  const {
    availableCurrencies,
    selectCurrency,
  } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    searchRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const filteredCurrencies = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    if (!search) return availableCurrencies;
    return availableCurrencies.filter((option) =>
      `${option.country} ${option.code} ${option.name}`.toLocaleLowerCase().includes(search),
    );
  }, [availableCurrencies, query]);

  const close = () => {
    setIsOpen(false);
    setQuery("");
  };

  return (
    <>
      <button
        className="currency-card__select"
        type="button"
        aria-label={`Choose country or currency for ${currency.country}`}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <span className="currency-card__flag" aria-hidden="true">{currency.flag}</span>
        <span className="currency-card__identity">
          <span className="currency-card__country-name">{currency.country}</span>
          <span className="currency-card__code">{currency.code}</span>
        </span>
        <span className="currency-card__chevron"><ChevronDown /></span>
      </button>

      {isOpen && (
        <div className="currency-picker-layer">
          <button
            className="currency-picker-backdrop"
            type="button"
            aria-label="Close country and currency list"
            onClick={close}
          />
          <section
            className="currency-picker"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`currency-picker-title-${index}`}
          >
            <header className="currency-picker__header">
              <div>
                <p className="eyebrow">Explore the world</p>
                <h2 id={`currency-picker-title-${index}`}>Choose a country or currency</h2>
                <p className="currency-picker__subtitle">Search by country name, currency, or code.</p>
              </div>
              <button className="currency-picker__close" type="button" aria-label="Close list" onClick={close}>
                <CloseIcon />
              </button>
            </header>

            <label className="currency-picker__search">
              <SearchIcon />
              <span className="sr-only">Search countries or currencies</span>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Japan, yen, or JPY"
                autoComplete="off"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  <CloseIcon />
                </button>
              )}
            </label>

            <div className="currency-picker__list-heading">
              <span>{query ? "Search results" : "Countries and currencies"}</span>
              <span>{filteredCurrencies.length}</span>
            </div>

            <div className="currency-picker__list" role="listbox" aria-label="Countries and currencies">
              {filteredCurrencies.map((option) => {
                const isSelected = option.country === currency.country && option.code === currency.code;
                return (
                  <button
                    className={`currency-option${isSelected ? " currency-option--selected" : ""}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    key={`${option.country}-${option.code}`}
                    onClick={() => {
                      selectCurrency(index, option);
                      close();
                    }}
                  >
                    <span className="currency-option__flag" aria-hidden="true">{option.flag}</span>
                    <span className="currency-option__details">
                      <span className="currency-option__country">{option.country}</span>
                      <span className="currency-option__name">{option.name}</span>
                    </span>
                    <span className="currency-option__code">{option.code}</span>
                  </button>
                );
              })}
              {filteredCurrencies.length === 0 && (
                <p className="currency-picker__message">No country or currency matches “{query}”.</p>
              )}
            </div>
            <p className="currency-picker__footer">Currency availability and rates depend on current reference data.</p>
          </section>
        </div>
      )}
    </>
  );
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.2 13.2L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
