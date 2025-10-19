import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FavoritesContext = createContext();
const FAVORITES_KEY = "favorites_list";

export function FavoritesProvider({ children }) {
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [isReady, setIsReady] = useState(false);

  // Load favorites từ AsyncStorage khi app start
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const stored = await AsyncStorage.getItem(FAVORITES_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setFavoriteItems(parsed);
        }
      } catch (error) {
        console.warn("Failed to load favorites:", error);
      } finally {
        setIsReady(true);
      }
    };
    loadFavorites();
  }, []);

  // Save favorites vào AsyncStorage mỗi khi thay đổi
  useEffect(() => {
    if (isReady) {
      const saveFavorites = async () => {
        try {
          await AsyncStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favoriteItems)
          );
        } catch (error) {
          console.warn("Failed to save favorites:", error);
        }
      };
      saveFavorites();
    }
  }, [favoriteItems, isReady]);

  const addToFavorites = useCallback((product) => {
    setFavoriteItems((prevItems) => {
      const exists = prevItems.find((item) => item.id === product.id);
      if (!exists) {
        return [...prevItems, product];
      }
      return prevItems;
    });
  }, []);

  const removeFromFavorites = useCallback((id) => {
    setFavoriteItems((prevItems) => {
      return prevItems.filter((item) => item.id !== id);
    });
  }, []);

  const isFavorite = useCallback(
    (id) => favoriteItems.some((item) => item.id === id),
    [favoriteItems]
  );

  const removeMultiFavorites = useCallback((ids) => {
    const idSet = ids instanceof Set ? ids : new Set(ids);
    setFavoriteItems((prevItems) =>
      prevItems.filter((item) => !idSet.has(item.id))
    );
  }, []);

  const clearFavorites = useCallback(() => {
    setFavoriteItems([]);
  }, []);

  const toggleFavorite = useCallback((item) => {
    setFavoriteItems((prevItems) => {
      const exists = prevItems.find((i) => i.id === item.id);
      if (exists) {
        return prevItems.filter((i) => i.id !== item.id);
      } else {
        return [...prevItems, item];
      }
    });
  }, []);

  const value = useMemo(
    () => ({
      favoriteItems,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      removeMultiFavorites,
      clearFavorites,
      toggleFavorite,
    }),
    [
      favoriteItems,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      removeMultiFavorites,
      clearFavorites,
      toggleFavorite,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
