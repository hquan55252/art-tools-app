import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation";
import { FavoritesProvider } from "./src/context/FavoritesContext";
import Toast from "react-native-toast-message";

export default function App() {
  return (
    <PaperProvider>
      <FavoritesProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        <Toast />
      </FavoritesProvider>
    </PaperProvider>
  );
}
