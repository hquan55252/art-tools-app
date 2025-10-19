import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  FlatList,
  Pressable,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

/**
 * Component hiển thị rating dạng ngôi sao
 */
function StarRating({ rating, size = 16 }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <MaterialIcons
        key={i}
        name={
          i <= rating ? "star" : i - rating < 1 ? "star-half" : "star-outline"
        }
        size={size}
        color="#FFB800"
        style={{ marginRight: 2 }}
      />
    );
  }
  return <View style={{ flexDirection: "row" }}>{stars}</View>;
}

/**
 * Component hiển thị một feedback
 */
function FeedbackItem({ feedback }) {
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <View style={localStyles.feedbackItem}>
      {/* Header: Author + Rating */}
      <View style={localStyles.feedbackHeader}>
        <View style={{ flex: 1 }}>
          <Text style={localStyles.authorName}>{feedback.author}</Text>
          <Text style={localStyles.feedbackDate}>
            {formatDate(feedback.date)}
          </Text>
        </View>
        <StarRating rating={feedback.rating} size={14} />
      </View>

      {/* Comment */}
      <Text style={localStyles.commentText}>{feedback.comment}</Text>
    </View>
  );
}

/**
 * Component chính hiển thị tất cả feedbacks
 */
export default function FeedbackSection({ feedbacks = [] }) {
  const groupedByRating = useMemo(() => {
    const groups = {
      5: [],
      4: [],
      3: [],
      2: [],
      1: [],
    };

    feedbacks.forEach((fb) => {
      const rating = Math.round(fb.rating);
      if (groups[rating]) {
        groups[rating].push(fb);
      }
    });

    return groups;
  }, [feedbacks]);

  // Tính toán thống kê
  const stats = useMemo(() => {
    if (feedbacks.length === 0) return { avg: 0, count: 0 };

    const sum = feedbacks.reduce((acc, fb) => acc + fb.rating, 0);
    const avg = (sum / feedbacks.length).toFixed(1);

    return {
      avg: parseFloat(avg),
      count: feedbacks.length,
      distribution: groupedByRating,
    };
  }, [feedbacks, groupedByRating]);

  if (feedbacks.length === 0) {
    return (
      <View style={localStyles.container}>
        <Text style={localStyles.sectionTitle}>Đánh Giá & Bình Luận</Text>
        <View style={localStyles.emptyState}>
          <MaterialIcons name="rate-review" size={48} color="#ccc" />
          <Text style={localStyles.emptyText}>Chưa có đánh giá nào</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={localStyles.container}>
      <Text style={localStyles.sectionTitle}>Đánh Giá & Bình Luận</Text>

      {/* Summary Stats */}
      <View style={localStyles.summaryCard}>
        <View style={localStyles.avgRatingBox}>
          <Text style={localStyles.avgNumber}>{stats.avg}</Text>
          <StarRating rating={Math.round(stats.avg)} size={18} />
          <Text style={localStyles.totalReviews}>{stats.count} đánh giá</Text>
        </View>

        {/* Rating Distribution */}
        <View style={localStyles.distributionBox}>
          {[5, 4, 3, 2, 1].map((rating) => (
            <RatingBar
              key={rating}
              rating={rating}
              count={stats.distribution[rating].length}
              total={stats.count}
            />
          ))}
        </View>
      </View>

      {/* Feedbacks List - Grouped by Rating (5 to 1) */}
      <FlatList
        scrollEnabled={false}
        data={feedbacks}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item }) => <FeedbackItem feedback={item} />}
        ListHeaderComponent={
          <Text style={localStyles.feedbacksLabel}>Tất cả bình luận:</Text>
        }
        contentContainerStyle={{ paddingBottom: 12 }}
      />
    </View>
  );
}

/**
 * Component hiển thị thanh rating distribution
 */
function RatingBar({ rating, count, total }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <View style={localStyles.ratingBarContainer}>
      <Text style={localStyles.ratingLabel}>{rating}⭐</Text>
      <View style={localStyles.barBackground}>
        <View style={[localStyles.barFill, { width: `${percentage}%` }]} />
      </View>
      <Text style={localStyles.ratingCount}>{count}</Text>
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
    marginTop: 12,
  },
  summaryCard: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
  },
  avgRatingBox: {
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    marginBottom: 12,
  },
  avgNumber: {
    fontSize: 32,
    fontWeight: "700",
    color: "#111",
  },
  totalReviews: {
    fontSize: 12,
    color: "#666",
    marginTop: 6,
  },
  distributionBox: {
    gap: 8,
  },
  ratingBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: "600",
    width: 30,
  },
  barBackground: {
    flex: 1,
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: "#FFB800",
    borderRadius: 3,
  },
  ratingCount: {
    fontSize: 12,
    color: "#666",
    width: 25,
    textAlign: "right",
  },
  feedbacksLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
    marginTop: 8,
    marginBottom: 12,
  },
  feedbackItem: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#fafafa",
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
    justifyContent: "space-between",
  },
  authorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
  },
  feedbackDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  commentText: {
    fontSize: 13,
    color: "#333",
    lineHeight: 18,
  },
});
