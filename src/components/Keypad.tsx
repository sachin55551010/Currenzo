import { useAppContext } from "../context/AppContext";

const gridAreas: Record<string, string> = {
  "7": "seven",
  "8": "eight",
  "9": "nine",
  "4": "four",
  "5": "five",
  "6": "six",
  "1": "one",
  "2": "two",
  "3": "three",
  ".": "decimal",
  "0": "zero",
};

function BackspaceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 5H20V19H9L3 12L9 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 9L17 15M17 9L12 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Keypad() {
  const { appendDigit, appendDecimal, clearAmount, deleteDigit } = useAppContext();
  const renderNumberKey = (key: string) => (
    <button
      className={`key key--${gridAreas[key]}`}
      key={key}
      type="button"
      onClick={() => (key === "." ? appendDecimal() : appendDigit(key))}
    >
      {key}
    </button>
  );

  return (
    <section className="keypad-section" aria-label="Amount keypad">
      <div className="keypad">
        {["7", "8", "9"].map(renderNumberKey)}
        <button
          className="key key--utility key--delete"
          type="button"
          onClick={deleteDigit}
          aria-label="Delete last digit"
        >
          <BackspaceIcon />
        </button>
        {["4", "5", "6"].map(renderNumberKey)}
        {["1", "2", "3"].map(renderNumberKey)}
        <button
          className="key key--utility key--clear"
          type="button"
          onClick={clearAmount}
          aria-label="Clear amount"
        >
          C
        </button>
        {renderNumberKey("0")}
        {renderNumberKey(".")}
      </div>
    </section>
  );
}
