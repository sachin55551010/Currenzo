import { useAppContext } from "../context/AppContext";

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
      className={`key${key === "0" ? " key--zero" : ""}`}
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
        <button className="key key--utility" type="button" onClick={clearAmount}>C</button>
        {["4", "5", "6"].map(renderNumberKey)}
        <button className="key key--utility" type="button" onClick={deleteDigit} aria-label="Delete last digit">
          <BackspaceIcon />
        </button>
        {["1", "2", "3", "."].map(renderNumberKey)}
        <span className="keypad__spacer" aria-hidden="true" />
        {renderNumberKey("0")}
        <span className="keypad__spacer" aria-hidden="true" />
        <span className="keypad__spacer" aria-hidden="true" />
      </div>
    </section>
  );
}
