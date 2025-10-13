import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const [favoriteItems, setFavoriteItems] = useState([]);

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
    setFavoriteItems((prevItems) =>
      prevItems.filter((item) => !ids.has(item.id))
    );
  }, []);

  const toggleFavorite = (item) => {
        const exists = favorites.find(f => f.id === item.id);
        if (exists) removeFavorite(item.id);
        else addFavorite(item);
    };

  const value = useMemo(
    () => ({
      favoriteItems,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      removeMultiFavorites,
      toggleFavorite
    }),
    [
      favoriteItems,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      removeMultiFavorites,
      toggleFavorite
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
