# Chat — Trợ lý Học tập AI (Fullstack AI Chatbot)

Ứng dụng chatbot AI thông minh, hiện đại và tối ưu hóa cao dành cho học sinh, sinh viên; được xây dựng với kiến trúc Fullstack hoàn chỉnh:
- **Frontend**: React + Vite, CSS Variables (Chủ đề đỏ Crimson / Rose hiện đại, hỗ trợ chuyển đổi Light / Dark theme một chạm).
- **Backend**: Node.js + Express, tích hợp Google Gen AI SDK chính thức (`@google/genai`), in-memory rate limiting, input validation nghiêm ngặt.
- **Mô hình AI**: **Google Gemini** (`gemini-2.5-flash`), tận dụng gói API miễn phí mạnh mẽ từ Google AI Studio.
- **Tối ưu Mobile Web**: Tương thích hoàn hảo với màn hình điện thoại (Safe Area Insets, Dynamic Viewport `100dvh`, chống tự động zoom trên iOS Safari, touch targets lớn).
- **Triển khai**: Sẵn sàng triển khai Monolithic Serverless cả Frontend và Backend trên **Vercel** (`vercel.json` + `api/index.js`), hoặc tách rời linh hoạt (Vercel + Render/Railway).

---

## 🌟 Tính năng Nổi bật

### 🎓 1. Trợ lý Học tập Thông minh ("Chat")
- **Định danh nhất quán**: Chatbot tự nhận diện bản thân là **"Chat"** — người bạn đồng hành thông minh, nhiệt tình và thân thiện với học sinh, sinh viên.
- **Chuyên môn hỗ trợ học tập**:
  - 📖 Giải thích trực quan các khái niệm học thuật phức tạp (Toán, Lý, Hóa, Kinh tế, Triết học...).
  - 📝 Lập dàn ý bài luận, gợi ý cấu trúc tiểu luận và cải thiện văn phong.
  - 💻 Hỗ trợ viết, gỡ lỗi (debug) và giải thích mã nguồn (Python, C++, JS, SQL...).
  - 🌐 Dịch thuật học thuật và trau dồi ngoại ngữ tự nhiên.
- **Không lộ thông tin kỹ thuật**: Giao diện tập trung 100% vào trải nghiệm người học, loại bỏ hoàn toàn các thông tin kỹ thuật hoặc tên mô hình backend không cần thiết.

### 📱 2. Tối ưu hóa Chuyên sâu cho Mobile Web
- **Dynamic Viewport Height (`100dvh`)**: Không bị che khuất khung nhập liệu khi thanh địa chỉ URL của Chrome/Safari di động co giãn.
- **Tương thích Notch & Safe Area Insets**: Tự động căn chỉnh lề theo `env(safe-area-inset-top)` và `env(safe-area-inset-bottom)`, không bị cấn vào tai thỏ, Dynamic Island hay thanh Home bar.
- **Chống lỗi tự phóng to trên iOS Safari**: Cấu hình font chữ tiêu chuẩn $\ge 16$px cho ô nhập liệu trên mobile, ngăn chặn Safari tự động zoom làm lệch bố cục.
- **Thao tác chạm một tay mượt mà**:
  - Nút bấm tạo đoạn chat mới (`+`) ngay trên thanh Header di động.
  - Ngăn kéo Sidebar dạng Drawer trượt mượt mà với hiệu ứng làm mờ nền (backdrop blur).
  - Vùng bấm cảm ứng (Touch Target) đạt chuẩn $\ge 40$px, loại bỏ vệt nhấp nháy xám mặc định (`-webkit-tap-highlight-color: transparent`).
  - Tự động ẩn chú thích phím để tiết kiệm diện tích tối đa khi bàn phím ảo mở lên.

### 🎨 3. Giao diện Đỏ Crimson / Rose & Đổi Theme Tức thì
- Hỗ trợ cả 2 chế độ **Light Mode** và **Dark Mode** với tông màu đỏ Crimson sang trọng, tương phản cao, dễ nhìn và êm mắt khi học ban đêm.
- Chuyển đổi giao diện chỉ với 1 cú nhấp chuột trên Header hoặc Sidebar.

### ⚡ 4. Quản lý Hội thoại & Trải nghiệm Người dùng
- **Đa hội thoại (Multi-conversations)**: Tạo nhiều đoạn chat riêng biệt cho từng môn học hoặc chủ đề khác nhau.
- **Tự động đặt tên**: Đoạn chat tự động lấy nội dung câu hỏi đầu tiên làm tiêu đề.
- **Nhớ ngữ cảnh (Multi-turn Context)**: Gửi kèm tối đa 20 lượt thoại gần nhất để AI hiểu mạch thảo luận liền mạch.
- **Tự động cuộn thông minh**: Luôn cuộn xuống tin nhắn mới nhất, nhưng tự động giữ vị trí nếu người dùng đang chủ động cuộn lên đọc tài liệu cũ.
- **Xử lý lỗi an toàn & Nút Thử lại (Retry)**: Bắt trọn vẹn lỗi kết nối hoặc sự cố mạng, cho phép thử lại tin nhắn gửi lỗi mà không làm mất lịch sử hội thoại.

---

## 📁 Cấu trúc Thư mục Toàn dự án

```
basic-chatbot/
├── .env.example                      # File mẫu khai báo biến môi trường
├── .gitignore                        # Loại trừ node_modules, dist, .env*
├── README.md                         # Tài liệu hướng dẫn tổng thể dự án
├── package.json                      # Quản lý script và dependencies
├── vercel.json                       # Cấu hình routing monolithic cho Vercel Serverless
├── vite.config.js                    # Cấu hình Vite dev server kèm proxy /api
├── index.html                        # HTML entrypoint tối ưu meta mobile & viewport
├── test-backend.js                   # Kịch bản kiểm thử tự động 8 test cases backend
├── api/
│   └── index.js                      # Serverless Function adapter cho Vercel
├── server/
│   ├── app.js                        # Express app, middleware, CORS, Rate Limit
│   ├── index.js                      # Điểm khởi động Express server local (Port 3001)
│   ├── middleware/
│   │   ├── validateChat.js           # Kiểm tra dữ liệu đầu vào nghiêm ngặt
│   │   └── errorHandler.js           # Xử lý ngoại lệ an toàn cho Google Gemini API
│   └── routes/
│       ├── health.js                 # Endpoint GET /api/health
│       └── chat.js                   # Endpoint POST /api/chat tích hợp @google/genai
└── src/
    ├── main.jsx                      # React entrypoint
    ├── App.jsx                       # State quản lý hội thoại, New Chat, Theme & API
    ├── styles/
    │   ├── index.css                 # CSS variables Light/Dark, reset mobile viewport 100dvh
    │   └── chat.css                  # Bố cục chat, sidebar drawer, bong bóng tin nhắn, animations
    ├── data/
    │   └── initialConversations.js   # Khởi tạo danh sách hội thoại ban đầu
    ├── services/
    │   └── chatService.js            # Service gọi POST /api/chat kèm xử lý ngữ cảnh
    └── components/
        ├── Sidebar/
        │   ├── Sidebar.jsx           # Thanh bên quản lý danh sách đoạn chat & đổi theme
        │   └── ConversationItem.jsx  # Từng mục đoạn chat trong danh sách
        └── Chat/
            ├── ChatHeader.jsx        # Header chat, nút mở menu, nút New Chat di động & đổi theme
            ├── ChatWindow.jsx        # Khung chat chính tích hợp MessageList và ChatInput
            ├── MessageList.jsx       # Danh sách tin nhắn kèm auto-scroll & typing indicator
            ├── MessageBubble.jsx     # Bong bóng tin nhắn kèm nút Retry khi xảy ra lỗi
            ├── EmptyState.jsx        # Màn hình chào mừng với 4 gợi ý học tập thiết thực
            └── ChatInput.jsx         # Ô nhập tin nhắn tự co giãn (Enter gửi, Shift+Enter xuống dòng)
```

---

## 🚀 Hướng dẫn Cài đặt & Chạy Local

### 1. Yêu cầu Môi trường
- **Node.js**: Phiên bản 18+ (Đã kiểm thử mượt mà trên Node v22.x)
- **npm**: Phiên bản 9+

### 2. Cài đặt Dependencies
Mở terminal tại thư mục gốc của dự án:

```bash
npm install
```

*(Trên Windows PowerShell, nếu gặp cảnh báo chính sách thực thi `npm.ps1`, bạn có thể dùng lệnh `npm.cmd install`)*

### 3. Lấy API Key Google Gemini (Miễn phí)
1. Truy cập [Google AI Studio](https://aistudio.google.com).
2. Đăng nhập bằng tài khoản Google.
3. Chọn **Get API key** -> Nhấn **Create API key** và sao chép chuỗi khóa.

### 4. Cấu hình Biến môi trường
Tạo file `.env` từ file mẫu `.env.example`:

```bash
# Trên Linux / macOS
cp .env.example .env

# Trên Windows PowerShell
Copy-Item .env.example .env
```

Mở file `.env` và điền thông tin:
```dotenv
GEMINI_API_KEY=AIzaSyYourActualGeminiApiKeyHere
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```

> ⚠️ **Lưu ý bảo mật:** File `.gitignore` đã được cấu hình tự động bỏ qua `.env`. Tuyệt đối không commit API Key lên GitHub hoặc chia sẻ công khai.

### 5. Khởi chạy Ứng dụng (Development)
Chạy đồng thời cả Express Backend và Vite Frontend chỉ với 1 câu lệnh:

```bash
npm run dev
```

- **Backend API**: Chạy tại `http://localhost:3001`
- **Frontend Web**: Khởi chạy tại `http://localhost:5173` (Vite tự động proxy các request `/api/*` về cổng 3001, tránh lỗi CORS).

Nếu muốn khởi động từng phần riêng biệt:
- Backend: `npm run dev:server`
- Frontend: `npm run dev:client`

---

## 🧪 Kiểm thử Hệ thống (Testing)

### 1. Bộ Kiểm thử Tự động Backend (Automated Tests)
Chạy bộ test tích hợp sẵn gồm 8 ca kiểm thử bảo mật, validation và xử lý ngoại lệ:

```bash
npm test
```

**8 kịch bản được kiểm thử tự động:**
1. ✅ `GET /api/health` trả về HTTP 200 `{ status: "ok" }`.
2. ✅ `POST /api/chat` chặn body rỗng (HTTP 400).
3. ✅ `POST /api/chat` chặn mảng `messages` rỗng (HTTP 400).
4. ✅ `POST /api/chat` chặn `role` không hợp lệ (HTTP 400).
5. ✅ `POST /api/chat` chặn nội dung rỗng hoặc chỉ có khoảng trắng (HTTP 400).
6. ✅ `POST /api/chat` chặn tin nhắn vượt quá giới hạn 4,000 ký tự (HTTP 400).
7. ✅ `POST /api/chat` xử lý an toàn khi thiếu API Key (HTTP 500, không làm crash server).
8. ✅ Kiểm tra endpoint không tồn tại trả về HTTP 404.

### 2. Kiểm thử API thủ công qua cURL
Kiểm tra sức khỏe hệ thống:
```bash
curl http://localhost:3001/api/health
```

Gửi yêu cầu chat:
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d "{\"messages\":[{\"role\":\"user\",\"content\":\"Chào bạn, giải thích giúp mình định luật Ohm với!\"}]}"
```

### 3. Kịch bản Kiểm thử Giao diện Người dùng
1. **Kiểm tra khi chưa có API Key**:
   - Để trống hoặc nhập key sai trong `.env`.
   - Gửi câu hỏi -> Giao diện hiển thị bong bóng tin nhắn màu đỏ báo lỗi cấu hình kèm nút **Thử lại**.
2. **Kiểm tra với API Key hợp lệ**:
   - Điền key chuẩn vào `.env`, khởi động lại server.
   - Bấm vào một trong các thẻ gợi ý (ví dụ: *Giải thích khái niệm*).
   - Hệ thống phản hồi chuẩn phong cách trợ lý học tập "Chat".
3. **Kiểm tra khả năng nhớ ngữ cảnh**:
   - Gửi: *"Mình là sinh viên năm nhất ngành Khoa học Máy tính"*
   - Gửi tiếp: *"Theo bạn mình nên bắt đầu học ngôn ngữ nào trước?"*
   - AI ghi nhớ chuyên ngành và đưa ra lộ trình phù hợp.
4. **Kiểm tra trên Mobile Web**:
   - Bật DevTools (F12) -> Chuyển sang Device Toolbar (iPhone/Pixel).
   - Kiểm tra mở/đóng Sidebar Drawer, gõ tin nhắn không bị zoom, và dùng nút `+` trên Header để mở chat mới.

---

## 📡 Chi tiết API Endpoints

### 1. `GET /api/health`
Kiểm tra trạng thái hoạt động của Backend server.
- **Response `200 OK`**:
  ```json
  {
    "status": "ok",
    "uptime": 12.34,
    "timestamp": "2026-10-14T16:30:00.000Z"
  }
  ```

### 2. `POST /api/chat`
Gửi danh sách tin nhắn hội thoại và nhận phản hồi từ Gemini AI.
- **Request Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "messages": [
      { "role": "user", "content": "Giải thích thuật toán Binary Search" },
      { "role": "assistant", "content": "Thuật toán tìm kiếm nhị phân..." },
      { "role": "user", "content": "Độ phức tạp thời gian của nó là bao nhiêu?" }
    ]
  }
  ```
- **Validation Rules**:
  - `messages`: Mảng chứa từ 1 đến 20 tin nhắn gần nhất.
  - `role`: Chỉ chấp nhận `"user"` hoặc `"assistant"`.
  - `content`: Chuỗi văn bản từ 1 đến 4,000 ký tự.
- **Response `200 OK`**:
  ```json
  {
    "message": {
      "role": "assistant",
      "content": "Độ phức tạp thời gian của Binary Search là O(log n)..."
    }
  }
  ```
- **Response Error (`400 / 429 / 500`)**:
  ```json
  {
    "error": "Thông báo lỗi chi tiết, an toàn cho người dùng"
  }
  ```

---

## 🌐 Hướng dẫn Triển khai (Deployment)

### Phương án 1: Triển khai Monolithic trên Vercel (Khuyên dùng)
Dự án đã được cấu hình sẵn file [vercel.json](file:///d:/Desktop/Repo/basic-chatbot/vercel.json) cùng adapter serverless [api/index.js](file:///d:/Desktop/Repo/basic-chatbot/api/index.js):

1. Đưa mã nguồn lên GitHub repository cá nhân.
2. Đăng nhập vào [Vercel](https://vercel.com) -> Chọn **Add New Project** -> Chọn repository này.
3. Trong phần **Environment Variables**, khai báo:
   - `GEMINI_API_KEY`: Mã khóa Google Gemini API của bạn.
   - `GEMINI_MODEL`: `gemini-2.5-flash`
4. Bấm **Deploy**. Vercel sẽ tự động:
   - Build giao diện frontend tĩnh từ `dist/`.
   - Chuyển `api/index.js` thành Serverless Function xử lý mọi route `/api/*`.

### Phương án 2: Triển khai Tách rời (Frontend: Vercel | Backend: Render)
1. **Backend (Render / Railway)**:
   - Tạo Web Service từ Git repo.
   - Build command: `npm install`, Start command: `npm start`.
   - Cài đặt Environment Variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `ALLOWED_ORIGIN=https://ten-mien-frontend-cua-ban.vercel.app`.
2. **Frontend (Vercel / Cloudflare Pages)**:
   - Thêm biến môi trường: `VITE_API_BASE_URL=https://ten-mien-backend-cua-ban.onrender.com`.
   - Build command: `npm run build`, Output directory: `dist`.

---

## 🔒 An toàn & Kiểm soát Chi phí

- **Bảo vệ Secret Tuyệt đối**: `GEMINI_API_KEY` chỉ nằm tại server-side, không bao giờ lộ ra trình duyệt hay xuất hiện trong code bundle.
- **Giới hạn Lượt gọi (Rate Limiting)**: Tích hợp sẵn `express-rate-limit` giới hạn tối đa 30 requests / 15 phút trên mỗi địa chỉ IP để ngăn chặn lạm dụng và spam.
- **Giới hạn Độ dài Tin nhắn**: Phía server tự động từ chối các tin nhắn dài quá 4,000 ký tự hoặc hội thoại dài hơn 20 tin nhắn để tối ưu hóa lượng token tiêu thụ.

---

## ⚙️ Các Giới hạn của Phiên bản MVP

1. **Bộ nhớ phiên (In-memory State)**: Các đoạn chat hiện được quản lý trong bộ nhớ phiên làm việc của trình duyệt (chưa kết nối cơ sở dữ liệu như PostgreSQL/MongoDB).
2. **Cơ chế phản hồi Non-streaming**: Phản hồi được trả về đầy đủ một lần (JSON tiêu chuẩn) giúp kiểm soát lỗi và trạng thái đơn giản, tin cậy.
3. **In-memory Rate Limit trên Serverless**: Khi chạy dạng Serverless trên Vercel, bộ nhớ cache có thể được khởi động lại theo vòng đời của serverless instance.
