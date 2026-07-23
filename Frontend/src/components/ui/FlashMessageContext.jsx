import { createContext, useContext, useMemo, useState, useEffect, useRef } from "react";
import StatusMessage from "./StatusMessage";

const FlashMessageContext = createContext(null);

export function FlashMessageProvider({ children }) {
  const [flash, setFlash] = useState({ message: "", type: "info" });

  const showFlash = (message, type = "info") => {
    setFlash({ message, type });
  };

  const clearFlash = () => {
    setFlash({ message: "", type: "info" });
  };

  const value = useMemo(
    () => ({ flash, showFlash, clearFlash }),
    [flash]
  );

  // Auto-dismiss flash (default 3 seconds)
  const AUTO_DISMISS = 3000;
  const timerRef = useRef(null);
  useEffect(() => {
    if (flash.message) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setFlash({ message: "", type: "info" });
        timerRef.current = null;
      }, AUTO_DISMISS);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [flash.message]);

  return (
    <FlashMessageContext.Provider value={value}>
      {flash.message ? (
        <div className="flash-message-shell">
          <StatusMessage
            type={flash.type}
            message={flash.message}
            onClose={clearFlash}
            duration={AUTO_DISMISS}
          />
        </div>
      ) : null}
      {children}
    </FlashMessageContext.Provider>
  );
}

export function useFlash() {
  const context = useContext(FlashMessageContext);
  if (!context) {
    throw new Error("useFlash must be used within a FlashMessageProvider");
  }
  return context;
}
