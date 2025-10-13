import { View, Text, StyleSheet } from "react-native";

// Ribbon trái-trên kiểu CSS bạn gửi
export default function RibbonLT({
  label, // chữ hiển thị (vd: "-27%")
  color = "#F07818", // màu dải chính
  bg = "#fff", // màu nền của card (để “cắt” notch cho đúng)
  textColor = "#fff", // màu chữ
  offsetX = -52, // tinh chỉnh vị trí theo trục X (đã xoay)
  offsetY = 16, // tinh chỉnh vị trí theo trục Y (đã xoay)
  width = 190, // độ dài dải
  height = 34, // độ dày dải
}) {
  return (
    // wrap: khung bám vào góc, xoay -45° để tạo dải chéo
    <View
      style={{
        position: "absolute", // bám theo card (card phải relative)
        left: offsetX, // đẩy trái để dải vắt đúng góc
        top: offsetY, // hạ xuống một chút
        width, // dài dải (sẽ chứa strip)
        height, // dày dải
        transform: [{ rotate: "-45deg" }], // xoay -45° (giống transform CSS)
        zIndex: 2, // nổi trên nội dung card
      }}
    >
      <View
        style={{
          position: "absolute",
          right: -10, // ló ra một chút phía phải
          top: height - 6, // nằm dưới mép strip
          width: 0,
          height: 0,
          borderLeftWidth: 12,
          borderRightWidth: 0,
          borderTopWidth: 12,
          borderLeftColor: "transparent",
          borderRightColor: "transparent",
          borderTopColor: darken(color, 0.45), // màu nâu đậm
          zIndex: 1, // nằm dưới strip
        }}
      />

      {/* strip: thân ribbon (hình chữ nhật) */}
      <View
        style={{
          flex: 1,
          backgroundColor: color, // màu chính #F07818
          borderTopLeftRadius: 6, // bo tròn như CSS
          borderTopRightRadius: 6,
          alignItems: "center", // canh giữa chữ theo ngang
          justifyContent: "center", // canh giữa chữ theo dọc
          shadowColor: "#000", // bóng nhẹ thay thế gradient
          shadowOpacity: 0.12,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }}
      >
        <Text
          style={{
            color: textColor, // chữ trắng
            fontWeight: "700", // đậm
            fontSize: 16, // mobile ~16–18 là hợp lý (web 28px nhìn quá to)
            lineHeight: 20,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>

      {/* notch: ô vuông xoay 45° màu nền card để "cắt góc" dải */}
      <View
        style={{
          position: "absolute",
          right: -8, // tràn ra ngoài một chút
          bottom: -8, // nằm ngay mép dưới strip
          width: 16,
          height: 16,
          backgroundColor: bg, // dùng màu nền card để tạo cảm giác bị cắt
          transform: [{ rotate: "45deg" }],
          zIndex: 3, // nằm trên strip để cắt góc
          borderRadius: 2,
        }}
      />
    </View>
  );
}

// làm màu đậm hơn (thay cho gradient/border-image trên web)
function darken(hex, amt = 0.2) {
  const h = hex.replace("#", "");
  const num =
    h.length === 3
      ? parseInt(
          h
            .split("")
            .map((c) => c + c)
            .join(""),
          16
        )
      : parseInt(h, 16);
  let r = (num >> 16) & 255,
    g = (num >> 8) & 255,
    b = num & 255;
  r = Math.max(0, Math.floor(r * (1 - amt)));
  g = Math.max(0, Math.floor(g * (1 - amt)));
  b = Math.max(0, Math.floor(b * (1 - amt)));
  const toHex = (v) => v.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
