import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

/**
 * Custom hook để monitor trạng thái mạng
 * @returns {Object} { isOnline: boolean, isLoading: boolean }
 */
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Kiểm tra trạng thái mạng hiện tại
    const unsubscribe = NetInfo.addEventListener((state) => {
      const hasResolvedReachability = state.isInternetReachable !== null;
      const online = hasResolvedReachability
        ? Boolean(state.isConnected && state.isInternetReachable)
        : Boolean(state.isConnected);

      setIsOnline(online);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { isOnline, isLoading };
};
