# Custom Instructions cho dự án Art Tool App

Chào mừng bạn đến với dự án "Art Tool App"! Vui lòng tuân thủ các hướng dẫn dưới đây để đảm bảo code được nhất quán, chất lượng và đáp ứng đúng yêu cầu của sản phẩm.

**Luôn luôn phản hồi bằng tiếng Việt.**

## 1. Tổng quan dự án

Mục tiêu của dự án là xây dựng một ứng dụng di động cho phép người dùng xem, tìm kiếm và quản lý danh sách các dụng cụ mỹ thuật yêu thích của họ.

- **Nền tảng:** React Native (Expo)
- [cite_start]**Lưu trữ cục bộ:** Sử dụng `@react-native-async-storage/async-storage` để lưu danh sách yêu thích trên thiết bị của người dùng[cite: 1, 26].
- **API:** Dữ liệu về sản phẩm được lấy từ MockAPI. Link API phải được lưu trong file môi trường (`.env`) và được gọi bằng `axios`.

## 2. Yêu cầu kỹ thuật và thư viện

Dự án phải được phát triển bằng các thư viện đã được chỉ định. **Luôn tuân thủ file detailed design** khi phát triển giao diện và luồng hoạt động của ứng dụng.

### Stack công nghệ chính:

- **React Native & Expo:**
  - `expo`: "~54.0.13"
  - `expo-status-bar`: "~3.0.8"
- **Navigation:**
  - `@react-navigation/native`: "^7.1.18"
  - [cite_start]`@react-navigation/bottom-tabs`: "^7.4.8" [cite: 24]
  - `@react-navigation/native-stack`: "^7.3.27"
- **API Client:**
  - `axios`: "^1.12.2"
- **Local Storage:**
  - `@react-native-async-storage/async-storage`: "^2.2.0"
- **Icons:**
  - `@expo/vector-icons`: "^15.0.2"
- **UI Components:**
  - [cite_start]Ưu tiên sử dụng các thư viện UI như React Native Elements, Native Base, hoặc React Native Paper để đảm bảo giao diện chuyên nghiệp và nhất quán[cite: 20].

## 3. Cấu trúc và chức năng các màn hình

### [cite_start]Task 1: Xây dựng các màn hình cơ bản [cite: 19]

#### a. Màn hình `Home`

- **Chức năng:**
  - [cite_start]Hiển thị danh sách tất cả các dụng cụ mỹ thuật (`art tools`) lấy từ MockAPI[cite: 21].
  - [cite_start]Hiển thị các thông tin chính: `artName`, `price`, `limitedTimeDeal`[cite: 22].
  - [cite_start]Cho phép người dùng lọc sản phẩm theo thương hiệu (`brand`)[cite: 22].
  - [cite_start]**Làm nổi bật** giá trị `limitedTimeDeal` (hiển thị dưới dạng phần trăm giảm giá)[cite: 23].
  - [cite_start]Hiển thị trạng thái "yêu thích" của từng sản phẩm (ví dụ: bằng một icon trái tim)[cite: 23]. [cite_start]Người dùng có thể thêm/xóa khỏi danh sách yêu thích ngay tại đây[cite: 34].
- [cite_start]**Thành phần UI:** Sử dụng `FlatList` để hiển thị danh sách sản phẩm một cách hiệu quả[cite: 20].

#### b. Màn hình `Favorites List`

- **Chức năng:**
  - [cite_start]Hiển thị tất cả các dụng cụ đã được người dùng thêm vào danh sách yêu thích[cite: 9, 36].
  - [cite_start]Dữ liệu được lấy từ `AsyncStorage`[cite: 26].
  - [cite_start]Cho phép người dùng xóa một hoặc xóa tất cả các sản phẩm khỏi danh sách này[cite: 10, 15].
  - [cite_start]Hỗ trợ chức năng tìm kiếm trong danh sách yêu thích[cite: 14, 35].

#### c. Cấu trúc Navigation

- [cite_start]Sử dụng `Bottom Tabs` để chuyển đổi qua lại giữa hai màn hình chính: `Home` và `Favorites List`[cite: 24].
- [cite_start]Phải đảm bảo việc chuyển đổi giữa các màn hình diễn ra nhanh chóng và mượt mà[cite: 12, 37].

### [cite_start]Task 2: Màn hình `Detail` [cite: 28]

- **Chức năng:**
  - Hiển thị đầy đủ thông tin chi tiết của một dụng cụ mỹ thuật khi người dùng chọn từ màn hình `Home`.
  - Hiển thị mục đánh giá (`feedbacks`):
    - [cite_start]Số lượng sao đánh giá (`rating`) được hiển thị dưới dạng các ngôi sao[cite: 29].
    - [cite_start]Các bình luận (`comment`) được hiển thị rõ ràng, kèm thông tin tác giả (`author`) và ngày tháng (`date`)[cite: 29].
    - [cite_start]Nhóm các đánh giá theo số sao để người dùng dễ dàng tham khảo[cite: 30].
  - [cite_start]Người dùng có thể thêm/xóa sản phẩm vào danh sách yêu thích từ màn hình này[cite: 34].

## Hướng dẫn nhanh cho AI coding agent — Art Tool App (Expo + React Native)

Luôn trả lời bằng tiếng Việt. Tập trung vào các pattern và file thực tế trong repo.

1. Kiến trúc & luồng chính

- UI: màn hình chính nằm trong `src/screens` (HomeScreen, DetailScreen, FavoritesScreen).
- Navigation: `src/navigation/index.js` dùng Bottom Tabs (Home, Favorites) và một Stack cho Home -> Detail.
- API: `src/api/api.js` gọi `http` từ `src/lib/http.js` (axios wrapper). Endpoint chính: GET /arts via `getArtTools()`.
- State/local favorites: `src/context/FavoritesContext.js` (Context + hooks: `useFavorites`) quản lý danh sách yêu thích trong runtime. AsyncStorage logic có thể nằm trong `storage/` hoặc module riêng (dự kiến `favoriteManager.js`).

2. Chạy & debug

- Các script trong `package.json`:
  - `npm start` (expo start)
  - `npm run android` / `npm run ios` / `npm run web`
- Cấu hình API base URL: `EXPO_PUBLIC_API_URL` (được đọc trong `src/lib/http.js` via `process.env.EXPO_PUBLIC_API_URL`). Khi debug, export/define biến môi trường trong `.env` hoặc đặt trong Expo run config.

3. Các convention và patterns cụ thể

- HTTP wrapper: `src/lib/http.js` tạo instance axios với timeout 10s và interceptor lỗi (console.warn). Các hàm API trong `src/api/api.js` trả về `res.data`. Example: `const items = await getArtTools();`.
- Favorites context API: dùng `FavoritesProvider` và hook `useFavorites()`; cung cấp: `favoriteItems`, `addToFavorites`, `removeFromFavorites`, `isFavorite`, `removeMultiFavorites`, `toggleFavorite` (lưu ý: file hiện có một số tên hàm tham chiếu không nhất quán như `toggleFavorite`/`addFavorite` — giữ nguyên tên trong refactor).
- UI components: `src/components/ProductCard.js`, `ChipBar.js`, `Ribbon.js`. `ProductCard`:
  - Sử dụng `useFavorites()` để kiểm tra và thêm favorite.
  - Hiển thị badge giảm giá: `limitedTimeDeal` được hiển thị như `Math.round(item.limitedTimeDeal * 100) + '% OFF'`.
  - Hiện toast qua `react-native-toast-message` khi thêm.
- Data-derived UI: `HomeScreen` tính `derivedBrands` từ `data` để hiển thị chip filter; filter so sánh `brand.toLowerCase()`.

4. Code-style & small rules (observable from repo)

- Prefer hooks and small pure components. Keep side-effects inside useEffect.
- Key filenames to modify: `src/api/api.js`, `src/lib/http.js`, `src/context/FavoritesContext.js`, `src/screens/*`, `src/components/*`.
- Error handling: API calls catch errors and show `Alert` or `console.warn`. Preserve this UX pattern.

5. Examples snippets (use these exact files/props):

- Call API: `import { getArtTools } from '../api/api'; const items = await getArtTools();`
- Use favorites: `const { addToFavorites, isFavorite } = useFavorites(); addToFavorites(item);`
- Navigation to detail: `navigation.navigate('Detail', { id: item.id })` or pass `artTool` object.

6. Things to watch / gotchas

- Env var: ensure `EXPO_PUBLIC_API_URL` is set. If missing, axios baseURL becomes undefined and requests fail.
- FavoritesContext contains a few inconsistent helper names (e.g., `toggleFavorite` references `favorites`/`addFavorite` which don't exist). When editing, keep behavior but fix naming consistently and add unit tests if possible.
- Keys: `FlatList` keyExtractor sometimes returns `String(item.id)` — preserve string conversion when IDs might be numbers.

7. Developer workflow suggestions (explicit commands)

- Start dev server and open Android emulator: `npm run android` (Windows + WSL: ensure Expo CLI has access to device/emulator).
- Run web preview: `npm run web`.

8. Minimal tasks AI might be asked to do (and where to edit):

- Add AsyncStorage persistence for favorites: edit/create `storage/favoriteManager.js` and integrate in `FavoritesContext.js`.
- Fix toggle logic in `FavoritesContext.js`: reconcile `toggleFavorite` implementation with `addToFavorites`/`removeFromFavorites`.
- Add loading/error UI around API calls: edit `HomeScreen.js` and `DetailScreen.js` (they already follow the pattern).

9. Files to reference when producing code or tests

- `src/lib/http.js` (axios config & interceptors)
- `src/api/api.js` (api functions)
- `src/context/FavoritesContext.js` (context API)
- `src/screens/HomeScreen.js`, `DetailScreen.js`, `FavoritesScreen.js` (flows)
- `src/components/ProductCard.js`, `ChipBar.js`, `Ribbon.js` (UI building blocks)

Nếu có chỗ nào không rõ (ví dụ vn env file location, hay ý định cụ thể về persistence format), cho biết để tôi cập nhật hướng dẫn. Xin cho feedback ngắn (1-2 điểm) để tôi điều chỉnh nội dung nếu cần.
