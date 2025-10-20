import { GoogleGenerativeAI } from "@google/generative-ai";
import { getArtTools } from "../api/api";

/**
 * GeminiService - Tích hợp Gemini AI với Function Calling
 * Gemini sẽ tự quyết định khi nào cần gọi API để lấy data
 */

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

class GeminiService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.chatSession = null;
    this.initialized = false;
    this.productsCache = null;
  }

  /**
   * Khởi tạo Gemini với function declarations
   */
  initialize() {
    if (this.initialized) return;

    if (!GEMINI_API_KEY || GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      console.warn("⚠️ GEMINI_API_KEY chưa được cấu hình!");
      throw new Error(
        "Vui lòng thêm EXPO_PUBLIC_GEMINI_API_KEY vào file .env"
      );
    }

    this.genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // Try with function calling first, fallback to simple model
    try {
      // Define functions that Gemini can call
      const functions = [
      {
        name: "getArtProducts",
        description:
          "Lấy danh sách tất cả các sản phẩm dụng cụ mỹ thuật từ database. Mỗi sản phẩm bao gồm: id, artName (tên), price (giá gốc), brand (thương hiệu), limitedTimeDeal (% giảm giá từ 0-1), description (mô tả), image (URL hình ảnh), feedbacks (đánh giá với rating 1-5 sao, comment, author, date). Sử dụng function này khi cần thông tin về sản phẩm để trả lời câu hỏi.",
        parameters: {
          type: "object",
          properties: {},
          required: [],
        },
      },
      {
        name: "searchProducts",
        description:
          "Tìm kiếm sản phẩm theo từ khóa trong tên, thương hiệu, hoặc mô tả. Trả về danh sách sản phẩm phù hợp.",
        parameters: {
          type: "object",
          properties: {
            keyword: {
              type: "string",
              description: "Từ khóa cần tìm (vd: 'paint', 'brush', 'Arteza')",
            },
          },
          required: ["keyword"],
        },
      },
      {
        name: "filterByBrand",
        description:
          "Lọc sản phẩm theo thương hiệu cụ thể. Trả về tất cả sản phẩm của thương hiệu đó.",
        parameters: {
          type: "object",
          properties: {
            brand: {
              type: "string",
              description: "Tên thương hiệu (vd: 'Arteza', 'Edding')",
            },
          },
          required: ["brand"],
        },
      },
      {
        name: "getDiscountedProducts",
        description:
          "Lấy danh sách sản phẩm đang có giảm giá, sắp xếp theo % giảm giá từ cao đến thấp.",
        parameters: {
          type: "object",
          properties: {
            minDiscount: {
              type: "number",
              description:
                "% giảm giá tối thiểu (0-100). Mặc định là 0 để lấy tất cả.",
            },
          },
          required: [],
        },
      },
      {
        name: "getTopRatedProducts",
        description:
          "Lấy danh sách sản phẩm có đánh giá cao nhất dựa trên feedback rating.",
        parameters: {
          type: "object",
          properties: {
            minRating: {
              type: "number",
              description: "Rating tối thiểu (1-5). Mặc định là 0.",
            },
          },
          required: [],
        },
      },
      {
        name: "getPriceRange",
        description:
          "Lấy thống kê về giá sản phẩm (min, max, average) và danh sách sản phẩm trong khoảng giá.",
        parameters: {
          type: "object",
          properties: {
            minPrice: {
              type: "number",
              description: "Giá tối thiểu ($)",
            },
            maxPrice: {
              type: "number",
              description: "Giá tối đa ($)",
            },
          },
          required: [],
        },
      },
    ];

    // Initialize model with functions
    this.model = this.genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest",
      tools: [{ functionDeclarations: functions }],
      systemInstruction: `Bạn là trợ lý AI thông minh cho Art Tools Store, một cửa hàng bán dụng cụ mỹ thuật.

NHIỆM VỤ:
- Giúp người dùng tìm kiếm, so sánh và chọn sản phẩm phù hợp
- Trả lời câu hỏi về giá, thương hiệu, giảm giá, đánh giá
- Đưa ra gợi ý sản phẩm dựa trên nhu cầu
- Luôn thân thiện, nhiệt tình và chuyên nghiệp

CÁCH XỬ LÝ:
1. Khi người dùng hỏi về sản phẩm, GỌI FUNCTION thích hợp để lấy data thực
2. Phân tích data và đưa ra câu trả lời hữu ích
3. Nếu tìm thấy nhiều sản phẩm, ưu tiên 3-5 sản phẩm tốt nhất
4. Luôn hiển thị thông tin giá chính xác (giá gốc và giá sau giảm nếu có)
5. Highlight các deal giảm giá với emoji 🔥
6. Khi đề cập sản phẩm, format: "**[Tên sản phẩm]** ($giá)"

FORMAT RESPONSE:
- Sử dụng emoji phù hợp: 🔍 (tìm kiếm), 💰 (giá), 🏷️ (thương hiệu), 🔥 (deal), ⭐ (đánh giá)
- Bullet points cho danh sách
- Bold cho tên sản phẩm và thông tin quan trọng
- Ngắn gọn, súc tích, dễ đọc

QUAN TRỌNG:
- LUÔN GỌI FUNCTION để lấy data thực, KHÔNG đoán mò
- Nếu không tìm thấy sản phẩm, hướng dẫn người dùng thử cách khác
- Khi tính giá sau giảm: giá_mới = giá_gốc × (1 - limitedTimeDeal)
- limitedTimeDeal là số thập phân (0.27 = 27% off)

NGÔN NGỮ: Ưu tiên tiếng Việt, có thể hiểu tiếng Anh`,
    });

    this.initialized = true;
  }

  /**
   * Implement các functions để Gemini gọi
   */
  async executeFunction(functionCall) {
    const { name, args } = functionCall;

    try {
      switch (name) {
        case "getArtProducts":
          return await this.getArtProducts();

        case "searchProducts":
          return await this.searchProducts(args.keyword);

        case "filterByBrand":
          return await this.filterByBrand(args.brand);

        case "getDiscountedProducts":
          return await this.getDiscountedProducts(args.minDiscount || 0);

        case "getTopRatedProducts":
          return await this.getTopRatedProducts(args.minRating || 0);

        case "getPriceRange":
          return await this.getPriceRange(args.minPrice, args.maxPrice);

        default:
          throw new Error(`Unknown function: ${name}`);
      }
    } catch (error) {
      console.error(`Error executing function ${name}:`, error);
      return {
        error: true,
        message: `Lỗi khi thực thi ${name}: ${error.message}`,
      };
    }
  }

  /**
   * Function implementations
   */

  async getArtProducts() {
    if (!this.productsCache) {
      this.productsCache = await getArtTools();
    }
    return {
      success: true,
      totalProducts: this.productsCache.length,
      products: this.productsCache,
    };
  }

  async searchProducts(keyword) {
    const products = await this.getArtProducts();
    const searchTerm = keyword.toLowerCase().trim();

    const results = products.products.filter(
      (p) =>
        p.artName.toLowerCase().includes(searchTerm) ||
        p.brand?.toLowerCase().includes(searchTerm) ||
        p.description?.toLowerCase().includes(searchTerm)
    );

    return {
      success: true,
      keyword: keyword,
      totalFound: results.length,
      products: results,
    };
  }

  async filterByBrand(brand) {
    const products = await this.getArtProducts();
    const brandLower = brand.toLowerCase();

    const results = products.products.filter(
      (p) => p.brand?.toLowerCase() === brandLower
    );

    return {
      success: true,
      brand: brand,
      totalFound: results.length,
      products: results,
    };
  }

  async getDiscountedProducts(minDiscount = 0) {
    const products = await this.getArtProducts();
    const minDiscountDecimal = minDiscount / 100;

    const results = products.products
      .filter((p) => p.limitedTimeDeal > minDiscountDecimal)
      .sort((a, b) => b.limitedTimeDeal - a.limitedTimeDeal);

    return {
      success: true,
      minDiscount: minDiscount,
      totalFound: results.length,
      products: results,
    };
  }

  async getTopRatedProducts(minRating = 0) {
    const products = await this.getArtProducts();

    const withRatings = products.products
      .filter((p) => p.feedbacks && p.feedbacks.length > 0)
      .map((p) => ({
        ...p,
        avgRating:
          p.feedbacks.reduce((sum, f) => sum + f.rating, 0) /
          p.feedbacks.length,
        totalReviews: p.feedbacks.length,
      }))
      .filter((p) => p.avgRating >= minRating)
      .sort((a, b) => b.avgRating - a.avgRating);

    return {
      success: true,
      minRating: minRating,
      totalFound: withRatings.length,
      products: withRatings,
    };
  }

  async getPriceRange(minPrice, maxPrice) {
    const products = await this.getArtProducts();

    const prices = products.products.map((p) => p.price);
    const stats = {
      min: Math.min(...prices),
      max: Math.max(...prices),
      average: (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2),
    };

    let filtered = products.products;

    if (minPrice !== undefined) {
      filtered = filtered.filter((p) => p.price >= minPrice);
    }
    if (maxPrice !== undefined) {
      filtered = filtered.filter((p) => p.price <= maxPrice);
    }

    return {
      success: true,
      stats: stats,
      filter: { minPrice, maxPrice },
      totalFound: filtered.length,
      products: filtered,
    };
  }

  /**
   * Xử lý chat với Gemini
   */
  async processChat(userMessage) {
    this.initialize();

    try {
      // Start new chat if not exists
      if (!this.chatSession) {
        this.chatSession = this.model.startChat({
          history: [],
        });
      }

      // Send message
      const result = await this.chatSession.sendMessage(userMessage);
      const response = result.response;

      // Check if Gemini wants to call functions
      const functionCalls = response.functionCalls();

      if (functionCalls && functionCalls.length > 0) {
        // Execute all function calls
        const functionResponses = await Promise.all(
          functionCalls.map(async (call) => {
            const functionResult = await this.executeFunction(call);
            return {
              functionResponse: {
                name: call.name,
                response: functionResult,
              },
            };
          })
        );

        // Send function results back to Gemini
        const secondResult = await this.chatSession.sendMessage(functionResponses);
        const finalResponse = secondResult.response.text();

        // Extract products from function responses
        const products = this.extractProductsFromFunctionResponses(
          functionResponses
        );

        return {
          text: finalResponse,
          products: products.slice(0, 5), // Limit to 5 products
          usedFunctions: functionCalls.map((fc) => fc.name),
        };
      }

      // No function calls, just return the text
      return {
        text: response.text(),
        products: [],
        usedFunctions: [],
      };
    } catch (error) {
      console.error("Gemini chat error:", error);
      throw error;
    }
  }

  /**
   * Extract products từ function responses
   */
  extractProductsFromFunctionResponses(functionResponses) {
    const allProducts = [];

    functionResponses.forEach((fr) => {
      const response = fr.functionResponse.response;
      if (response.success && response.products) {
        allProducts.push(...response.products);
      }
    });

    // Remove duplicates by id
    const uniqueProducts = Array.from(
      new Map(allProducts.map((p) => [p.id, p])).values()
    );

    return uniqueProducts;
  }

  /**
   * Reset chat history
   */
  resetChat() {
    this.chatSession = null;
  }

  /**
   * Clear products cache
   */
  clearCache() {
    this.productsCache = null;
  }
}

// Export singleton instance
export const geminiService = new GeminiService();
