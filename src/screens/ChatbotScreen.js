import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { chatbotService } from "../services/chatbotService";
import { useFavorites } from "../context/FavoritesContext";
import Toast from "react-native-toast-message";

export default function ChatbotScreen({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const flatListRef = useRef(null);
  const { addToFavorites, isFavorite } = useFavorites();

  useEffect(() => {
    // Khởi tạo chatbot và hiển thị welcome message
    const init = async () => {
      try {
        await chatbotService.initialize();
        setMessages([
          {
            id: "welcome",
            type: "bot",
            text: "Xin chào! 👋 Tôi là trợ lý AI của Art Tools Store.\n\nTôi có thể giúp bạn:\n• 🔍 Tìm kiếm sản phẩm\n• 💰 So sánh giá\n• 🏷️ Tìm sản phẩm theo thương hiệu\n• 🔥 Xem các deal giảm giá\n• ⭐ Kiểm tra đánh giá\n• 💡 Gợi ý sản phẩm phù hợp\n\nBạn muốn tìm gì hôm nay?",
            products: [],
            timestamp: new Date(),
          },
        ]);
      } catch (error) {
        console.error("Chatbot init error:", error);
        setMessages([
          {
            id: "error",
            type: "bot",
            text: "Xin lỗi, có lỗi xảy ra khi khởi tạo chatbot 😢\nVui lòng thử lại sau.",
            products: [],
            timestamp: new Date(),
          },
        ]);
      } finally {
        setIsInitializing(false);
      }
    };

    init();
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: "user",
      text: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Simulate typing delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      const response = await chatbotService.processMessage(userMessage.text);

      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        text: response.text,
        products: response.products || [],
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chatbot error:", error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        text: "Xin lỗi, có lỗi xảy ra khi xử lý câu hỏi của bạn 😢",
        products: [],
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleProductPress = (product) => {
    navigation.navigate("Detail", { artTool: product });
  };

  const handleAddToFavorites = (product) => {
    if (isFavorite(product.id)) {
      Toast.show({
        type: "info",
        text1: "Sản phẩm đã có trong danh sách yêu thích",
      });
    } else {
      addToFavorites(product);
      Toast.show({
        type: "success",
        text1: "Đã thêm vào yêu thích",
        text2: product.artName,
      });
    }
  };

  const renderQuickActions = () => {
    const quickActions = [
      { icon: "local-offer", label: "Giảm giá", query: "sản phẩm giảm giá" },
      { icon: "star", label: "Đánh giá cao", query: "sản phẩm đánh giá tốt" },
      { icon: "attach-money", label: "Giá tốt", query: "sản phẩm giá rẻ" },
      { icon: "lightbulb", label: "Gợi ý", query: "gợi ý sản phẩm" },
    ];

    return (
      <View style={styles.quickActionsContainer}>
        {quickActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickActionButton}
            onPress={() => {
              setInputText(action.query);
            }}
          >
            <MaterialIcons name={action.icon} size={20} color="#007AFF" />
            <Text style={styles.quickActionText}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderProductCard = (product) => {
    const discountedPrice =
      product.limitedTimeDeal > 0
        ? (product.price * (1 - product.limitedTimeDeal)).toFixed(2)
        : null;

    const isLiked = isFavorite(product.id);

    return (
      <Pressable
        key={product.id}
        style={styles.productCard}
        onPress={() => handleProductPress(product)}
      >
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {product.artName}
          </Text>

          {product.brand && (
            <Text style={styles.productBrand}>{product.brand}</Text>
          )}

          <View style={styles.productPriceRow}>
            {discountedPrice ? (
              <>
                <Text style={styles.productPriceOld}>${product.price}</Text>
                <Text style={styles.productPrice}>${discountedPrice}</Text>
                {product.limitedTimeDeal > 0 && (
                  <View style={styles.productDiscountBadge}>
                    <Text style={styles.productDiscountText}>
                      -{Math.round(product.limitedTimeDeal * 100)}%
                    </Text>
                  </View>
                )}
              </>
            ) : (
              <Text style={styles.productPrice}>${product.price}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.productFavoriteButton}
          onPress={(e) => {
            e.stopPropagation();
            handleAddToFavorites(product);
          }}
        >
          <MaterialIcons
            name={isLiked ? "favorite" : "favorite-border"}
            size={22}
            color={isLiked ? "#ff4444" : "#999"}
          />
        </TouchableOpacity>
      </Pressable>
    );
  };

  const renderMessage = ({ item }) => {
    if (item.type === "user") {
      return (
        <View style={styles.userMessageContainer}>
          <View style={styles.userMessageBubble}>
            <Text style={styles.userMessageText}>{item.text}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.botMessageContainer}>
        <View style={styles.botAvatar}>
          <MaterialIcons name="smart-toy" size={20} color="#fff" />
        </View>
        <View style={styles.botMessageContent}>
          <View style={styles.botMessageBubble}>
            <Text style={styles.botMessageText}>{item.text}</Text>
          </View>

          {item.products && item.products.length > 0 && (
            <View style={styles.productsContainer}>
              {item.products.map((product) => renderProductCard(product))}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang khởi tạo chatbot...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <MaterialIcons name="smart-toy" size={24} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>AI Assistant</Text>
            <Text style={styles.headerSubtitle}>
              {isTyping ? "Đang trả lời..." : "Sẵn sàng hỗ trợ"}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      {/* Typing Indicator */}
      {isTyping && (
        <View style={styles.typingContainer}>
          <View style={styles.botAvatar}>
            <MaterialIcons name="smart-toy" size={20} color="#fff" />
          </View>
          <View style={styles.typingBubble}>
            <View style={styles.typingDots}>
              <View style={[styles.typingDot, styles.typingDot1]} />
              <View style={[styles.typingDot, styles.typingDot2]} />
              <View style={[styles.typingDot, styles.typingDot3]} />
            </View>
          </View>
        </View>
      )}

      {/* Quick Actions */}
      {messages.length <= 1 && renderQuickActions()}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Hỏi tôi về sản phẩm..."
          placeholderTextColor="#999"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            !inputText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <MaterialIcons
            name="send"
            size={22}
            color={inputText.trim() ? "#fff" : "#ccc"}
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },

  // Header
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },

  // Messages
  messagesContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  userMessageContainer: {
    alignItems: "flex-end",
    marginBottom: 16,
  },
  userMessageBubble: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    maxWidth: "75%",
  },
  userMessageText: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 20,
  },

  botMessageContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
    gap: 8,
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4,
  },
  botMessageContent: {
    flex: 1,
  },
  botMessageBubble: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    maxWidth: "85%",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  botMessageText: {
    color: "#111",
    fontSize: 15,
    lineHeight: 22,
  },

  // Typing Indicator
  typingContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  typingBubble: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderTopLeftRadius: 4,
    elevation: 1,
  },
  typingDots: {
    flexDirection: "row",
    gap: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#999",
  },
  typingDot1: {
    animation: "typing 1.4s infinite",
  },
  typingDot2: {
    animation: "typing 1.4s infinite 0.2s",
  },
  typingDot3: {
    animation: "typing 1.4s infinite 0.4s",
  },

  // Products
  productsContainer: {
    marginTop: 12,
    gap: 12,
  },
  productCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  productInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
    lineHeight: 18,
  },
  productBrand: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  productPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: "#007AFF",
  },
  productPriceOld: {
    fontSize: 13,
    color: "#999",
    textDecorationLine: "line-through",
  },
  productDiscountBadge: {
    backgroundColor: "#F07818",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  productDiscountText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  productFavoriteButton: {
    padding: 4,
  },

  // Quick Actions
  quickActionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  quickActionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  quickActionText: {
    fontSize: 13,
    color: "#007AFF",
    fontWeight: "500",
  },

  // Input
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: "#111",
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#f0f0f0",
  },
});
