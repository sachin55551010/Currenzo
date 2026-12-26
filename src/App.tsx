import { useEffect, useRef, useState } from "react";
import { CurrencyGrid } from "./components/CurrencyGrid";
import { Keypad } from "./components/Keypad";
import { useAppContext } from "./context/AppContext";
import "./App.css";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 7V3M20 7H16M20 7C18.6 4.6 15.9 3 13 3C8.6 3 5 6.6 5 11M4 17V21M4 17H8M4 17C5.4 19.4 8.1 21 11 21C15.4 21 19 17.4 19 13"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InstallIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3V14M12 14L8 10M12 14L16 10M5 16V20H19V16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="3.7"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path
          d="M12 2.8V5M12 19V21.2M21.2 12H19M5 12H2.8M18.5 5.5L17 7M7 17L5.5 18.5M18.5 18.5L17 17M7 7L5.5 5.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8a8.6 8.6 0 1 0 11.4 11.4Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function App() {
  const {
    isRefreshing,
    refreshRates,
    theme,
    toggleTheme,
  } = useAppContext();
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const installHelpCloseRef = useRef<HTMLButtonElement>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    const isAppleStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return isStandalone || isAppleStandalone;
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      setShowInstallHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showInstallHelp) return;

    installHelpCloseRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowInstallHelp(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showInstallHelp]);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstallHelp(true);
      return;
    }

    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") setIsInstalled(true);
    } catch {
      setShowInstallHelp(true);
    } finally {
      setInstallPrompt(null);
    }
  };

  const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  return (
    <>
      <main className="app-shell">
        <header className="topbar">
          <a className="brand" href="#top" aria-label="Ratewise home">
            <span className="brand__mark" aria-hidden="true">
              <span>$</span>
              <span>€</span>
            </span>
            <span className="brand__name">ratewise</span>
          </a>
          <div className="topbar__actions">
            {!isInstalled && (
              <button
                className="install-button"
                type="button"
                onClick={() => void handleInstall()}
                aria-label="Install Ratewise on this device"
                title="Install Ratewise"
              >
                <InstallIcon />
                <span>Install</span>
              </button>
            )}
            <button
              className="refresh-button"
              type="button"
              onClick={() => void refreshRates()}
              disabled={isRefreshing}
              aria-label="Refresh exchange rates"
              title="Refresh exchange rates"
            >
              <RefreshIcon />
            </button>
            <button
              className="theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              <ThemeIcon theme={theme} />
            </button>
          </div>
        </header>

        <div className="converter-panel">
          <CurrencyGrid />
          <div className="panel-divider" />
          <Keypad />
        </div>
      </main>

      {showInstallHelp && (
        <div className="install-help-layer">
          <button
            className="install-help-backdrop"
            type="button"
            aria-label="Close install instructions"
            onClick={() => setShowInstallHelp(false)}
          />
          <section className="install-help" role="dialog" aria-modal="true" aria-labelledby="install-help-title">
            <div className="install-help__heading">
              <div>
                <p className="eyebrow">Use Ratewise anywhere</p>
                <h2 id="install-help-title">Install Ratewise</h2>
              </div>
              <button
                className="currency-picker__close"
                type="button"
                ref={installHelpCloseRef}
                aria-label="Close install instructions"
                onClick={() => setShowInstallHelp(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="install-help__copy">
              {isAppleMobile
                ? "In Safari, tap Share, then choose Add to Home Screen."
                : "Open your browser menu and choose Install Ratewise or Add to Home screen."}
            </p>
          </section>
        </div>
      )}
    </>
  );
}

export default App;
