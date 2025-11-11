import { PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation";
import { FavoritesProvider } from "./src/context/FavoritesContext";
import { NetworkStatusProvider } from "./src/context/NetworkStatusContext";
import NetworkStatusBadge from "./src/components/NetworkStatusBadge";
import Toast from "react-native-toast-message";
import { useEffect, useState } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { initDatabase } from "./src/services/database";

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    const setupDatabase = async () => {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        console.error("Failed to setup database:", error);
        // Vẫn cho phép app chạy ngay cả khi database fail
        setDbReady(true);
      }
    };

    setupDatabase();
  }, []);

  if (!dbReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12, fontSize: 16 }}>
          Initializing database...
        </Text>
      </View>
    );
  }

  return (
    <PaperProvider>
      <NetworkStatusProvider>
        <FavoritesProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
          {/* Global Network Status Badge */}
          <NetworkStatusBadge />
          <Toast />
        </FavoritesProvider>
      </NetworkStatusProvider>
    </PaperProvider>
  );
}
