import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import {
  CommonActions,
  getFocusedRouteNameFromRoute,
} from "@react-navigation/native";

// Screens
import HomeScreen from "../screens/HomeScreen";
import DetailScreen from "../screens/DetailScreen";
import FavoritesScreen from "../screens/FavoritesScreen";

// --- Create navigators ---
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// --- Home stack with Home -> Detail flow ---
function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Hoang Hong Quan - SE173369" }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={({ navigation }) => ({
          title: "Chi tiết sản phẩm",
          headerLeft: () => (
            <MaterialIcons
              name="arrow-back"
              size={24}
              color="#000"
              onPress={() => navigation.goBack()}
              style={{ marginLeft: 12 }}
            />
          ),
        })}
      />
    </Stack.Navigator>
  );
}

// --- Favorites stack with Favorites -> Detail flow ---
function FavoritesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="FavoritesList"
        component={FavoritesScreen}
        options={{ title: "Hoang Hong Quan - SE173369" }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={({ navigation }) => ({
          title: "Chi tiết sản phẩm",
          headerLeft: () => (
            <MaterialIcons
              name="arrow-back"
              size={24}
              color="#000"
              onPress={() => navigation.goBack()}
              style={{ marginLeft: 12 }}
            />
          ),
        })}
      />
    </Stack.Navigator>
  );
}

// --- Root tab navigator ---
export default function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabelStyle: { fontSize: 12 },
        // Ẩn tab bar khi ở trang Detail (lấy từ nested stack)
        tabBarStyle: {
          display:
            getFocusedRouteNameFromRoute(route) === "Detail" ? "none" : "flex",
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        listeners={({ navigation, route }) => ({
          tabPress: (e) => {
            // Reset về Home screen khi tap vào Home tab
            if (route.state && route.state.index > 0) {
              e.preventDefault();
              navigation.navigate("HomeTab", { screen: "Home" });
            }
          },
        })}
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Favorites"
        component={FavoritesStack}
        listeners={({ navigation, route }) => ({
          tabPress: (e) => {
            // Reset về FavoritesList screen khi tap vào Favorites tab
            if (route.state && route.state.index > 0) {
              e.preventDefault();
              navigation.navigate("Favorites", { screen: "FavoritesList" });
            }
          },
        })}
        options={{
          headerShown: false,
          title: "Favorites",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="favorite" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
