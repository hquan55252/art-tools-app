import { useEffect, useState, useRef } from "react";
import { useNetworkStatus } from "./useNetworkStatus";

/**
 * Custom hook để quản lý network status badge
 * Tự động hiển thị badge khi trạng thái mạng thay đổi (online/offline)
 * Badge sẽ ẩn sau 3 giây
 *
 * @returns {Object} { isOnline, showBadge }
 */
export const useNetworkStatusBadge = () => {
  const { isOnline } = useNetworkStatus();
  const [showBadge, setShowBadge] = useState(false);
  const badgeTimer = useRef(null);
  const previousConnectionStatus = useRef(null);

  // Helper function to show badge with timeout
  const showBadgeWithTimeout = () => {
    // Clear previous timer if exists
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

  return { isOnline, showBadge };
};
