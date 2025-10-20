import { GoogleGenerativeAI } from "@google/generative-ai";
import { getArtTools } from "../api/api";

/**
 * GeminiService - Simplified version without function calling
 * Sử dụng Gemini AI để chat thông minh về sản phẩm
 */

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

class GeminiServiceSimple {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.chatSession = null;
    this.initialized = false;
    this.productsData = null;
  }

  /**
   * Khởi tạo Gemini (without function calling)
   */
  initialize() {
    if (this.initialized) return;

    if (!GEMINI_API_KEY || GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      console.warn("⚠️ GEMINI_API_KEY chưa được cấu hình!");
      throw new Error("Vui lòng thêm EXPO_PUBLIC_GEMINI_API_KEY vào file .env");
    }

    this.genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // Use the most stable and available model
    // gemini-1.5-flash is the recommended free model
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    this.initialized = true;
    console.log("✅ Gemini AI (Simple mode) initialized with gemini-1.5-flash");
  }

  /**
   * Load products data để include trong prompt
   */
  async loadProductsData() {
    if (!this.productsData) {
      this.productsData = await getArtTools();
    }
    return this.productsData;
  }

  /**
   * Tạo context về sản phẩm để gửi cho Gemini
   */
  async createProductContext() {
    const products = await this.loadProductsData();

    // Tạo summary của products
    const productsSummary = products
      .map((p) => {
        return `- ${p.artName} | Brand: ${p.brand || "N/A"} | Price: $${
          p.price
        } | Discount: ${Math.round((p.limitedTimeDeal || 0) * 100)}% | ID: ${
          p.id
        }`;
      })
      .join("\n");

    return `
Danh sách sản phẩm trong cửa hàng:
${productsSummary}

Nhiệm vụ của bạn:
- Trợ lý AI thông minh cho Art Tools Store
- Giúp tìm kiếm, so sánh sản phẩm
- Trả lời về giá, thương hiệu, giảm giá, đánh giá
- Gợi ý sản phẩm phù hợp
- Thân thiện, nhiệt tình

Format response:
- Dùng emoji: 🔍 💰 🏷️ 🔥 ⭐
- Ngắn gọn, dễ đọc
- Khi đề cập sản phẩm, nhớ nêu tên và giá

Ngôn ngữ: Ưu tiên tiếng Việt
`;
  }

  /**
   * Chat với Gemini (simplified)
   */
  async processChat(userMessage) {
    this.initialize();

    try {
      // Tạo context với product data
      const context = await this.createProductContext();

      // Start chat hoặc dùng existing
      if (!this.chatSession) {
        this.chatSession = this.model.startChat({
          history: [
            {
              role: "user",
              parts: [{ text: context }],
            },
            {
              role: "model",
              parts: [
                {
                  text: "Xin chào! Tôi đã nắm được danh sách sản phẩm. Bạn muốn tìm gì hôm nay?",
                },
              ],
            },
          ],
        });
      }

      // Send user message
      const result = await this.chatSession.sendMessage(userMessage);
      const responseText = result.response.text();

      // Parse response để extract product IDs nếu có
      const productIds = this.extractProductIds(responseText);
      const products = this.getProductsByIds(productIds);

      return {
        text: responseText,
        products: products.slice(0, 5), // Max 5 products
        usedFunctions: [], // Simple mode không dùng functions
      };
    } catch (error) {
      console.error("Gemini chat error:", error);
      throw error;
    }
  }

  /**
   * Extract product IDs từ response
   */
  extractProductIds(text) {
    const ids = [];
    // Match "ID: 1" or "id: 1" hoặc "[1]"
    const matches = text.matchAll(/(?:ID:\s*(\d+)|id:\s*(\d+)|\[(\d+)\])/gi);
    for (const match of matches) {
      const id = match[1] || match[2] || match[3];
      if (id && !ids.includes(id)) {
        ids.push(id);
      }
    }
    return ids;
  }

  /**
   * Get products by IDs
   */
  getProductsByIds(ids) {
    if (!this.productsData || ids.length === 0) return [];
    return ids
      .map((id) => this.productsData.find((p) => String(p.id) === String(id)))
      .filter(Boolean);
  }

  /**
   * Reset chat
   */
  resetChat() {
    this.chatSession = null;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.productsData = null;
  }
}

// Export singleton
export const geminiServiceSimple = new GeminiServiceSimple();
