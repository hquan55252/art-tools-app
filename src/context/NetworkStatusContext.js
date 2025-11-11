import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNetworkStatus } from "../hooks/useNetworkStatus";

const NetworkStatusContext = createContext();

export function NetworkStatusProvider({ children }) {
  const { isOnline } = useNetworkStatus();
  const [showBadge, setShowBadge] = useState(false);
  const badgeTimer = useRef(null);
  const previousConnectionStatus = useRef(null);

  // Helper function to show badge with timeout
  const showBadgeWithTimeout = () => {
    if (badgeTimer.current) {
      clearTimeout(badgeTimer.current);
    }

    setShowBadge(true);
    badgeTimer.current = setTimeout(() => {
      setShowBadge(false);
      badgeTimer.current = null;
    }, 3000);
  };

  // Monitor network status changes
  useEffect(() => {
    if (previousConnectionStatus.current === null) {
      // Lần đầu tiên → lưu lại trạng thái, không hiển thị badge
      previousConnectionStatus.current = isOnline;
      return;
    }

    // Nếu trạng thái thay đổi → hiển thị badge
    if (previousConnectionStatus.current !== isOnline) {
      showBadgeWithTimeout();
      previousConnectionStatus.current = isOnline;
    }
  }, [isOnline]);

  // Cleanup badge timer on unmount
  useEffect(() => {
    return () => {
      if (badgeTimer.current) {
        clearTimeout(badgeTimer.current);
      }
    };
  }, []);

  const value = {
    isOnline,
    showBadge,
  };

  return (
    <NetworkStatusContext.Provider value={value}>
      {children}
    </NetworkStatusContext.Provider>
  );
}

export const useNetworkStatusContext = () => {
  const context = useContext(NetworkStatusContext);
  if (!context) {
    throw new Error(
      "useNetworkStatusContext must be used within NetworkStatusProvider"
    );
  }
  return context;
};
