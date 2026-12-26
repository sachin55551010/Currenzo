/* eslint react-refresh/only-export-components: off */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { countryCurrencies } from "../data/countryCurrencies";

export type Currency = {
  code: string;
  country: string;
  name: string;
  flag: string;
};

// Shared currency data and conversion state live together here.
export const defaultCurrencies: Currency[] = [
  { code: "USD", country: "United States", name: "US Dollar", flag: "🇺🇸" },
  { code: "GBP", country: "United Kingdom", name: "British Pound", flag: "🇬🇧" },
  { code: "CAD", country: "Canada", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "INR", country: "India", name: "Indian Rupee", flag: "🇮🇳" },
  { code: "EUR", country: "Eurozone", name: "Euro", flag: "🇪🇺" },
  { code: "QAR", country: "Qatar", name: "Qatari Riyal", flag: "🇶🇦" },
  { code: "AED", country: "United Arab Emirates", name: "UAE Dirham", flag: "🇦🇪" },
  { code: "CNY", country: "China", name: "Chinese Yuan", flag: "🇨🇳" },
  { code: "CHF", country: "Switzerland", name: "Swiss Franc", flag: "🇨🇭" },
  { code: "AUD", country: "Australia", name: "Australian Dollar", flag: "🇦🇺" },
];

const backupUsdRates: Record<string, number> = {
  USD: 1,
  GBP: 0.74,
  CAD: 1.37,
  INR: 89,
  EUR: 0.86,
  QAR: 3.64,
  AED: 3.67,
  CNY: 7.1,
  CHF: 0.89,
  AUD: 1.55,
};

type RateSource = "loading" | "live" | "backup";
type Theme = "light" | "dark";
type ThemePreference = Theme | "system";

type AppContextValue = {
  selectedCurrencies: Currency[];
  availableCurrencies: Currency[];
  activeIndex: number;
  activeCurrency: Currency;
  amount: string;
  rates: Record<string, number>;
  rateSource: RateSource;
  rateDate: string | null;
  isRefreshing: boolean;
  theme: Theme;
  toggleTheme: () => void;
  selectCurrency: (index: number, currency: Currency) => void;
  selectActiveSlot: (index: number) => void;
  setAmount: (value: string) => void;
  appendDigit: (digit: string) => void;
  appendDecimal: () => void;
  clearAmount: () => void;
  deleteDigit: () => void;
  refreshRates: () => Promise<void>;
  convert: (value: number, from: string, to: string) => number;
};

const AppContext = createContext<AppContextValue | null>(null);

function cleanAmount(value: string) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const [whole = "", ...decimalParts] = cleaned.split(".");
  const decimal = decimalParts.join("").slice(0, 2);
  const normalisedWhole = whole.replace(/^0+(?=\d)/, "").slice(0, 12);

  return decimalParts.length > 0
    ? `${normalisedWhole || "0"}.${decimal}`
    : normalisedWhole;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedCurrencies, setSelectedCurrencies] = useState(defaultCurrencies);
  const availableCurrencies = countryCurrencies;
  const [activeIndex, setActiveIndex] = useState(0);
  const [amount, setAmountState] = useState("1");
  const [rates, setRates] = useState(backupUsdRates);
  const [rateSource, setRateSource] = useState<RateSource>("loading");
  const [rateDate, setRateDate] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const savedTheme = window.localStorage.getItem("ratewise-theme");
      return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";
    } catch {
      return "system";
    }
  });
  const [systemTheme, setSystemTheme] = useState<Theme>(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );

  const refreshRates = useCallback(async () => {
    setIsRefreshing(true);

    try {
      const response = await fetch(
        "https://api.frankfurter.dev/v2/rates?base=USD",
      );
      if (!response.ok) throw new Error("Could not load exchange rates");

      const data = (await response.json()) as Array<{
        base: string;
        quote: string;
        rate: number;
        date: string;
      }>;
      const nextRates: Record<string, number> = { USD: 1 };
      data.forEach(({ quote, rate }) => {
        if (Number.isFinite(rate) && rate > 0) nextRates[quote] = rate;
      });

      setRates(nextRates);
      setRateDate(data[0]?.date ?? null);
      setRateSource("live");
    } catch {
      setRates(backupUsdRates);
      setRateSource("backup");
      setRateDate(null);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const initialFetch = window.setTimeout(() => void refreshRates(), 0);
    const interval = window.setInterval(() => void refreshRates(), 30 * 60 * 1000);
    return () => {
      window.clearTimeout(initialFetch);
      window.clearInterval(interval);
    };
  }, [refreshRates]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener("change", updateSystemTheme);
    return () => mediaQuery.removeEventListener("change", updateSystemTheme);
  }, []);

  const theme = themePreference === "system" ? systemTheme : themePreference;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#080808" : "#f4f6f3",
    );
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setThemePreference(nextTheme);
    try {
      window.localStorage.setItem("ratewise-theme", nextTheme);
    } catch {
      // The current session still keeps the selected theme if storage is disabled.
    }
  }, [theme]);

  const setAmount = useCallback((value: string) => setAmountState(cleanAmount(value)), []);

  const appendDigit = useCallback((digit: string) => {
    setAmountState((current) => {
      const value = current === "0" || current === "0.00" ? digit : `${current}${digit}`;
      return cleanAmount(value);
    });
  }, []);

  const appendDecimal = useCallback(() => {
    setAmountState((current) => (current.includes(".") ? current : `${current || "0"}.`));
  }, []);

  const clearAmount = useCallback(() => setAmountState("0"), []);

  const selectCurrency = useCallback(
    (index: number, currency: Currency) => {
      setSelectedCurrencies((current) =>
        current.map((item, itemIndex) => (itemIndex === index ? currency : item)),
      );
      setActiveIndex(index);
      if (!rates[currency.code]) void refreshRates();
    },
    [rates, refreshRates],
  );

  const deleteDigit = useCallback(() => {
    setAmountState((current) => {
      const next = current.slice(0, -1);
      return next === "" || next === "-" ? "0" : next;
    });
  }, []);

  const convert = useCallback(
    (value: number, from: string, to: string) => {
      if (!Number.isFinite(value)) return Number.NaN;
      if (from === to) return value;
      const sourceRate = rates[from];
      const targetRate = rates[to];
      if (!sourceRate || !targetRate) return Number.NaN;
      return (value / sourceRate) * targetRate;
    },
    [rates],
  );

  const activeCurrency = selectedCurrencies[activeIndex];

  const selectActiveSlot = useCallback(
    (index: number) => {
      if (index === activeIndex) return;

      const nextCurrency = selectedCurrencies[index];
      if (!nextCurrency) return;

      const convertedAmount = convert(
        Number(amount || 0),
        activeCurrency.code,
        nextCurrency.code,
      );
      if (Number.isFinite(convertedAmount)) {
        const nextAmount = cleanAmount(convertedAmount.toFixed(2));
        setAmountState(Number(nextAmount) === 0 ? "0" : nextAmount);
      }
      setActiveIndex(index);
    },
    [activeCurrency.code, activeIndex, amount, convert, selectedCurrencies],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      selectedCurrencies,
      availableCurrencies,
      activeIndex,
      activeCurrency,
      amount,
      rates,
      rateSource,
      rateDate,
      isRefreshing,
      theme,
      toggleTheme,
      selectCurrency,
      selectActiveSlot,
      setAmount,
      appendDigit,
      appendDecimal,
      clearAmount,
      deleteDigit,
      refreshRates,
      convert,
    }),
    [
      selectedCurrencies,
      availableCurrencies,
      activeIndex,
      activeCurrency,
      amount,
      rates,
      rateSource,
      rateDate,
      isRefreshing,
      theme,
      toggleTheme,
      selectCurrency,
      selectActiveSlot,
      setAmount,
      appendDigit,
      appendDecimal,
      clearAmount,
      deleteDigit,
      refreshRates,
      convert,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used inside AppProvider");
  return context;
}
