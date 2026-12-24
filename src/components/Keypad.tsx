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
  const { activeCurrency, appendDigit, appendDecimal, clearAmount, deleteDigit } = useAppContext();

  return (
    <section className="keypad-section" aria-labelledby="keypad-heading">
      <div className="section-heading keypad-heading">
        <div>
          <p className="eyebrow">Enter amount</p>
          <h2 id="keypad-heading">Number pad</h2>
        </div>
        <span className="keypad-heading__currency">Editing {activeCurrency.code}</span>
      </div>

      <div className="keypad" aria-label="Amount keypad">
        <button className="key key--utility" type="button" onClick={clearAmount}>C</button>
        <button className="key key--utility" type="button" onClick={deleteDigit} aria-label="Delete last digit">
          <BackspaceIcon />
        </button>
        <span className="keypad__spacer" aria-hidden="true" />
        {["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0"].map((key) => (
          <button
            className={`key${key === "0" ? " key--zero" : ""}`}
            key={key}
            type="button"
            onClick={() => (key === "." ? appendDecimal() : appendDigit(key))}
          >
            {key}
          </button>
        ))}
        <span className="keypad__spacer" aria-hidden="true" />
      </div>
    </section>
  );
}
