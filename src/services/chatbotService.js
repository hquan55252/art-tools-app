import { getArtTools } from "../api/api";
import { geminiServiceSimple } from "./geminiServiceSimple";

/**
 * ChatbotService - AI chatbot xử lý câu hỏi về art tools
 * Ưu tiên sử dụng Gemini AI (Simple mode)
 * Fallback về rule-based logic nếu Gemini không khả dụng
 */

class ChatbotService {
  constructor() {
    this.products = [];
    this.initialized = false;
    this.useGemini = false; // ❌ TẮT GEMINI - API key không hoạt động
    this.geminiAvailable = false;
  }

  /**
   * Khởi tạo và load data sản phẩm
   */
  async initialize() {
    if (!this.initialized) {
      try {
        this.products = await getArtTools();
        this.initialized = true;

        // Thử khởi tạo Gemini
        if (this.useGemini) {
          try {
            geminiServiceSimple.initialize();
            this.geminiAvailable = true;
            console.log("✅ Gemini AI initialized successfully");
          } catch (geminiError) {
            console.warn("⚠️ Gemini not available, using fallback logic");
            console.warn(geminiError.message);
            this.geminiAvailable = false;
          }
        }
      } catch (error) {
        console.error("Chatbot init error:", error);
        throw error;
      }
    }
  }

  /**
   * Xử lý câu hỏi từ user và trả về response
   */
  async processMessage(userMessage) {
    await this.initialize();

    // Nếu Gemini khả dụng, sử dụng Gemini
    if (this.geminiAvailable && this.useGemini) {
      try {
        const response = await geminiServiceSimple.processChat(userMessage);

        // Log (for debugging)
        console.log("🤖 Gemini response received");

        return response;
      } catch (geminiError) {
        console.error("Gemini error, falling back to rule-based:", geminiError);
        // Fallback về rule-based logic
      }
    }

    // Rule-based logic (fallback)

    const msg = userMessage.toLowerCase().trim();

    // Xử lý chào hỏi
    if (this._isGreeting(msg)) {
      return this._getGreetingResponse();
    }

    // Tìm sản phẩm theo tên
    if (this._isSearchQuery(msg)) {
      return this._searchProducts(msg);
    }

    // Hỏi về giá
    if (this._isPriceQuery(msg)) {
      return this._getPriceInfo(msg);
    }

    // Hỏi về thương hiệu
    if (this._isBrandQuery(msg)) {
      return this._getBrandInfo(msg);
    }

    // Hỏi về giảm giá
    if (this._isDiscountQuery(msg)) {
      return this._getDiscountInfo();
    }

    // Hỏi về đánh giá
    if (this._isReviewQuery(msg)) {
      return this._getReviewInfo(msg);
    }

    // Gợi ý sản phẩm
    if (this._isRecommendationQuery(msg)) {
      return this._getRecommendations(msg);
    }

    // Thống kê
    if (this._isStatsQuery(msg)) {
      return this._getStats();
    }

    // Mặc định
    return this._getDefaultResponse();
  }

  // === Helper Methods - Detect Intent ===

  _isGreeting(msg) {
    const greetings = [
      "xin chào",
      "chào",
      "hello",
      "hi",
      "hey",
      "chào bạn",
      "halo",
    ];
    return greetings.some((g) => msg.includes(g));
  }

  _isSearchQuery(msg) {
    const keywords = ["tìm", "có", "search", "find", "show", "hiển thị", "xem"];
    return keywords.some((k) => msg.includes(k));
  }

  _isPriceQuery(msg) {
    return (
      msg.includes("giá") ||
      msg.includes("price") ||
      msg.includes("bao nhiêu") ||
      msg.includes("cost")
    );
  }

  _isBrandQuery(msg) {
    return (
      msg.includes("thương hiệu") ||
      msg.includes("brand") ||
      msg.includes("hãng") ||
      msg.includes("nhãn hiệu")
    );
  }

  _isDiscountQuery(msg) {
    return (
      msg.includes("giảm giá") ||
      msg.includes("discount") ||
      msg.includes("sale") ||
      msg.includes("khuyến mãi") ||
      msg.includes("deal")
    );
  }

  _isReviewQuery(msg) {
    return (
      msg.includes("đánh giá") ||
      msg.includes("review") ||
      msg.includes("feedback") ||
      msg.includes("nhận xét") ||
      msg.includes("rating")
    );
  }

  _isRecommendationQuery(msg) {
    return (
      msg.includes("gợi ý") ||
      msg.includes("recommend") ||
      msg.includes("đề xuất") ||
      msg.includes("nên mua") ||
      msg.includes("suggest")
    );
  }

  _isStatsQuery(msg) {
    return (
      msg.includes("thống kê") ||
      msg.includes("stats") ||
      msg.includes("tổng") ||
      msg.includes("có bao nhiêu")
    );
  }

  // === Response Generators ===

  _getGreetingResponse() {
    return {
      text: `Xin chào! 👋 Tôi là trợ lý AI của Art Tools Store.\n\nTôi có thể giúp bạn:\n• 🔍 Tìm kiếm sản phẩm\n• 💰 So sánh giá\n• 🏷️ Tìm sản phẩm theo thương hiệu\n• 🔥 Xem các deal giảm giá\n• ⭐ Kiểm tra đánh giá\n• 💡 Gợi ý sản phẩm phù hợp\n\nBạn muốn tìm gì hôm nay?`,
      products: [],
    };
  }

  _searchProducts(msg) {
    // Tìm kiếm theo keyword trong tên sản phẩm
    const searchTerms = msg
      .replace(/tìm|có|search|find|show|hiển thị|xem/gi, "")
      .trim();

    if (!searchTerms || searchTerms.length < 2) {
      return {
        text: "Bạn muốn tìm sản phẩm nào? Vui lòng cho tôi biết tên hoặc loại sản phẩm nhé! 🔍",
        products: [],
      };
    }

    const results = this.products.filter(
      (p) =>
        p.artName.toLowerCase().includes(searchTerms.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchTerms.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerms.toLowerCase())
    );

    if (results.length === 0) {
      return {
        text: `Không tìm thấy sản phẩm nào với từ khóa "${searchTerms}" 😢\n\nBạn có thể thử:\n• Tìm theo thương hiệu: "tìm Arteza"\n• Xem giảm giá: "sản phẩm giảm giá"\n• Gợi ý: "gợi ý sản phẩm tốt"`,
        products: [],
      };
    }

    const text =
      results.length === 1
        ? `Tìm thấy 1 sản phẩm phù hợp với "${searchTerms}": ✨`
        : `Tìm thấy ${results.length} sản phẩm phù hợp với "${searchTerms}": ✨`;

    return {
      text,
      products: results.slice(0, 5), // Giới hạn 5 kết quả
    };
  }

  _getPriceInfo(msg) {
    // Tìm sản phẩm cụ thể hoặc thống kê giá
    const hasProductName = this.products.some((p) =>
      msg.includes(p.artName.toLowerCase().substring(0, 10))
    );

    if (hasProductName) {
      const product = this.products.find((p) =>
        msg.includes(p.artName.toLowerCase().substring(0, 10))
      );

      if (product) {
        const discountPrice =
          product.limitedTimeDeal > 0
            ? (product.price * (1 - product.limitedTimeDeal)).toFixed(2)
            : product.price;

        const discountText =
          product.limitedTimeDeal > 0
            ? `\n🔥 Đang giảm giá ${Math.round(
                product.limitedTimeDeal * 100
              )}%! Giá sau giảm: $${discountPrice}`
            : "";

        return {
          text: `💰 Giá của "${product.artName}":\nGiá gốc: $${product.price}${discountText}`,
          products: [product],
        };
      }
    }

    // Thống kê giá chung
    const prices = this.products.map((p) => p.price);
    const avgPrice = (
      prices.reduce((a, b) => a + b, 0) / prices.length
    ).toFixed(2);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    const cheapProducts = this.products
      .filter((p) => p.price <= 15)
      .slice(0, 3);

    return {
      text: `💰 Thống kê giá sản phẩm:\n• Giá trung bình: $${avgPrice}\n• Giá thấp nhất: $${minPrice}\n• Giá cao nhất: $${maxPrice}\n\nDưới đây là các sản phẩm giá tốt (≤ $15):`,
      products: cheapProducts,
    };
  }

  _getBrandInfo(msg) {
    // Lấy danh sách thương hiệu
    const brands = [
      ...new Set(this.products.map((p) => p.brand).filter(Boolean)),
    ];

    // Kiểm tra có hỏi về thương hiệu cụ thể không
    const mentionedBrand = brands.find((b) => msg.includes(b.toLowerCase()));

    if (mentionedBrand) {
      const brandProducts = this.products.filter(
        (p) => p.brand === mentionedBrand
      );
      return {
        text: `🏷️ Thương hiệu ${mentionedBrand} có ${brandProducts.length} sản phẩm trong cửa hàng:`,
        products: brandProducts.slice(0, 5),
      };
    }

    // Liệt kê tất cả thương hiệu
    const brandStats = brands
      .map((brand) => {
        const count = this.products.filter((p) => p.brand === brand).length;
        return `• ${brand}: ${count} sản phẩm`;
      })
      .join("\n");

    return {
      text: `🏷️ Các thương hiệu trong cửa hàng:\n\n${brandStats}\n\nBạn muốn xem sản phẩm của thương hiệu nào?`,
      products: [],
    };
  }

  _getDiscountInfo() {
    const onSale = this.products
      .filter((p) => p.limitedTimeDeal > 0)
      .sort((a, b) => b.limitedTimeDeal - a.limitedTimeDeal)
      .slice(0, 5);

    if (onSale.length === 0) {
      return {
        text: "Hiện tại không có sản phẩm nào đang giảm giá 😢\nHãy quay lại sau nhé!",
        products: [],
      };
    }

    const maxDiscount = Math.round(onSale[0].limitedTimeDeal * 100);

    return {
      text: `🔥 Đang có ${onSale.length} sản phẩm giảm giá!\nGiảm mạnh nhất: ${maxDiscount}%\n\nDưới đây là các deal hot nhất:`,
      products: onSale,
    };
  }

  _getReviewInfo(msg) {
    // Tìm sản phẩm có feedback
    const withReviews = this.products.filter(
      (p) => p.feedbacks && p.feedbacks.length > 0
    );

    if (withReviews.length === 0) {
      return {
        text: "Hiện chưa có sản phẩm nào có đánh giá 😢",
        products: [],
      };
    }

    // Tính rating trung bình cho mỗi sản phẩm
    const productsWithAvgRating = withReviews.map((p) => ({
      ...p,
      avgRating:
        p.feedbacks.reduce((sum, f) => sum + f.rating, 0) / p.feedbacks.length,
    }));

    // Sắp xếp theo rating
    const topRated = productsWithAvgRating
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 5);

    return {
      text: `⭐ Top sản phẩm có đánh giá cao nhất:\n\n${topRated
        .map(
          (p, i) =>
            `${i + 1}. ${p.artName}\n   ⭐ ${p.avgRating.toFixed(1)}/5 (${
              p.feedbacks.length
            } đánh giá)`
        )
        .join("\n\n")}`,
      products: topRated,
    };
  }

  _getRecommendations(msg) {
    // Logic gợi ý thông minh

    // 1. Gợi ý sản phẩm có deal tốt
    if (
      msg.includes("rẻ") ||
      msg.includes("tiết kiệm") ||
      msg.includes("deal")
    ) {
      const bestDeals = this.products
        .filter((p) => p.limitedTimeDeal > 0)
        .sort((a, b) => b.limitedTimeDeal - a.limitedTimeDeal)
        .slice(0, 3);

      if (bestDeals.length > 0) {
        return {
          text: "💡 Gợi ý các deal tốt nhất cho bạn:",
          products: bestDeals,
        };
      }
    }

    // 2. Gợi ý sản phẩm có đánh giá cao
    if (msg.includes("tốt") || msg.includes("chất lượng")) {
      const topRated = this.products
        .filter((p) => p.feedbacks && p.feedbacks.length > 0)
        .map((p) => ({
          ...p,
          avgRating:
            p.feedbacks.reduce((sum, f) => sum + f.rating, 0) /
            p.feedbacks.length,
        }))
        .sort((a, b) => b.avgRating - a.avgRating)
        .slice(0, 3);

      if (topRated.length > 0) {
        return {
          text: "💡 Gợi ý các sản phẩm chất lượng cao:",
          products: topRated,
        };
      }
    }

    // 3. Gợi ý ngẫu nhiên
    const randomProducts = this.products
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    return {
      text: "💡 Một số sản phẩm bạn có thể quan tâm:",
      products: randomProducts,
    };
  }

  _getStats() {
    const totalProducts = this.products.length;
    const brands = [
      ...new Set(this.products.map((p) => p.brand).filter(Boolean)),
    ];
    const onSale = this.products.filter((p) => p.limitedTimeDeal > 0).length;
    const withReviews = this.products.filter(
      (p) => p.feedbacks && p.feedbacks.length > 0
    ).length;

    const avgPrice = (
      this.products.reduce((sum, p) => sum + p.price, 0) / totalProducts
    ).toFixed(2);

    return {
      text: `📊 Thống kê cửa hàng:\n\n• Tổng sản phẩm: ${totalProducts}\n• Số thương hiệu: ${brands.length}\n• Đang giảm giá: ${onSale} sản phẩm\n• Có đánh giá: ${withReviews} sản phẩm\n• Giá trung bình: $${avgPrice}\n\nBạn muốn xem chi tiết gì?`,
      products: [],
    };
  }

  _getDefaultResponse() {
    const suggestions = [
      "🔍 'Tìm paint' - Tìm kiếm sản phẩm",
      "💰 'Giá' - Xem thông tin giá",
      "🏷️ 'Thương hiệu' - Xem các thương hiệu",
      "🔥 'Giảm giá' - Xem deal hot",
      "⭐ 'Đánh giá' - Xem sản phẩm được đánh giá cao",
      "💡 'Gợi ý' - Nhận gợi ý sản phẩm",
    ];

    return {
      text: `Xin lỗi, tôi chưa hiểu câu hỏi của bạn 🤔\n\nBạn có thể thử các câu hỏi sau:\n\n${suggestions.join(
        "\n"
      )}`,
      products: [],
    };
  }
}

// Export singleton instance
export const chatbotService = new ChatbotService();
