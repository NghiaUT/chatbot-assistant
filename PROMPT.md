# PROMPT.md --- Xây dựng AI Chatbot từ đầu bằng Antigravity

> **Cách dùng:** Mở thư mục dự án trong Antigravity, đưa toàn bộ nội dung này vào. AI sẽ chỉ thực hiện Phase 1 trước. Chỉ chuyển sang Phase 2 sau khi đã chạy, kiểm tra và chấp nhận giao diện Phase 1. Yêu cầu Antigravity đọc toàn bộ repository hiện có trước khi chỉnh sửa.

---

## Nguyên tắc chung cho cả hai phase

Bạn là một Senior Full-stack Engineer. Hãy xây dựng một ứng dụng chatbot AI tối giản nhưng có chất lượng tốt, dễ hiểu, dễ bảo trì và có thể deploy.

### Mục tiêu sản phẩm

- Người dùng nhập tin nhắn, gửi và nhận phản hồi từ một mô hình AI thông qua API.
- Sử dụng cơ chế phản hồi JSON tiêu chuẩn (non-streaming) để giữ kiến trúc MVP đơn giản, dễ kiểm soát trạng thái và xử lý lỗi.
- Giao diện có lịch sử hội thoại trong phiên hiện tại (in-memory state), trạng thái đang xử lý, xử lý lỗi và khả năng tạo/chuyển đổi cuộc trò chuyện.
- Không xây dựng đăng nhập, database, RAG, vector database, agent hay các tính năng ngoài phạm vi MVP.
- Không tự huấn luyện mô hình. Dùng API của nhà cung cấp mô hình.
- Mặc định sử dụng **React + Vite** cho frontend, **Node.js + Express** cho backend và **OpenAI SDK** để gọi OpenAI API.
- Dùng JavaScript nếu không có lý do kỹ thuật rõ ràng để chọn TypeScript. Nếu chọn TypeScript, áp dụng nhất quán cho toàn dự án.
- Tổ chức cấu trúc thư mục ngay từ Phase 1 sao cho khi sang Phase 2 có thể thêm backend (ví dụ: thư mục `server/` hoặc `api/`) mà không cần di chuyển lại toàn bộ source code frontend.
- Thiết kế để có thể deploy frontend và backend cùng một ứng dụng trên Vercel (sử dụng serverless/Express adapter kèm `vercel.json`) nếu phù hợp; nếu không, đề xuất cách deploy đơn giản nhất và giải thích ngắn gọn.

### Quy tắc làm việc

1. Trước khi code, kiểm tra repository, các file hiện có, phiên bản Node.js và công cụ đang dùng. Không xóa hoặc ghi đè file hiện có khi chưa kiểm tra.
2. Làm đúng **phase được yêu cầu**, không tự chuyển sang phase tiếp theo.
3. Trước khi thực hiện thay đổi lớn, đưa ra kế hoạch ngắn gọn và danh sách file dự kiến tạo/sửa.
4. Ưu tiên giải pháp đơn giản, ít dependency, không over-engineer.
5. Không để API key, secret hoặc thông tin nhạy cảm trong frontend, Git hoặc source code.
6. Không bịa kết quả kiểm thử. Hãy chạy các lệnh thực tế có thể chạy được và báo rõ lệnh nào đã chạy, kết quả ra sao.
7. Nếu có lựa chọn chưa được chỉ định, hãy chọn phương án phổ biến, tối giản và ghi lại giả định; chỉ hỏi khi thiếu thông tin thực sự chặn tiến độ.
8. Sau mỗi phase, cung cấp: những gì đã hoàn thành, cấu trúc file quan trọng, cách chạy, kết quả kiểm thử, vấn đề còn lại và bước tiếp theo.
9. Không chỉ viết code minh họa hoặc pseudocode. Hãy tạo và chỉnh sửa các file thực tế trong workspace.

---

# PHASE 1 --- Frontend UI (chưa tích hợp backend)

## Mục tiêu

Xây dựng giao diện chatbot hoàn chỉnh bằng React + Vite với dữ liệu phản hồi giả lập. Trong phase này **không gọi API model, không tạo backend và không cần API key**. Giao diện phải có thể chạy độc lập.

## Yêu cầu giao diện

Tạo giao diện chatbot hiện đại, gọn gàng, ưu tiên trải nghiệm sử dụng thực tế; tránh cảm giác như một template AI chung chung.

### Bố cục

- Sidebar bên trái có tên ứng dụng, nút **New chat** và danh sách các cuộc hội thoại trong phiên hiện tại (khởi tạo sẵn 1–2 hội thoại mẫu để dễ kiểm tra UI).
- Khu vực chat chính hiển thị lời chào ban đầu (empty state) khi cuộc trò chuyện hiện tại chưa có tin nhắn.
- Tin nhắn người dùng và AI có kiểu trình bày phân biệt rõ ràng, dễ đọc.
- Ô nhập tin nhắn nằm ở cuối khu vực chat; nút gửi dễ nhận biết.
- Trên màn hình nhỏ, sidebar có thể đóng/mở (drawer/overlay) phù hợp.
- Có thể dùng tên sản phẩm tạm thời **Chatbox**; không cần tạo logo phức tạp.

### Hành vi

- Quản lý danh sách hội thoại trong state của phiên làm việc: người dùng có thể bấm vào từng hội thoại trên Sidebar để chuyển đổi qua lại.
- Nút **New chat** tạo một cuộc hội thoại trống mới (hoặc giữ nguyên nếu hội thoại hiện tại đang trống) và chuyển sang hội thoại đó.
- Người dùng nhập tin nhắn và gửi bằng nút Send hoặc phím Enter.
- `Shift + Enter` tạo dòng mới trong ô nhập.
- Hiển thị tin nhắn người dùng ngay sau khi gửi.
- Dùng phản hồi giả lập có độ trễ ngắn (khoảng 600ms–1000ms) để thể hiện trạng thái đang trả lời; nội dung ghi rõ đây là mock response, không giả vờ đã gọi AI thật.
- Hỗ trợ kiểm thử trạng thái lỗi ngay trên UI: nếu người dùng nhập tin nhắn có nội dung `/error` (hoặc có một nút toggle nhỏ gọn), hãy giả lập lỗi phản hồi và hiển thị thông báo lỗi kèm nút **Thử lại (Retry)** hoạt động thực tế.
- Tự động cuộn xuống tin nhắn mới nhất khi gửi/nhận tin nhắn, nhưng không làm giật vị trí nếu người dùng đang chủ động cuộn lên đọc nội dung cũ.
- Không gửi tin nhắn rỗng hoặc chỉ chứa khoảng trắng.
- Vô hiệu hóa việc gửi tin nhắn mới trong lúc đang chờ phản hồi để tránh gửi trùng.
- Mọi nút và điều khiển hiển thị trên giao diện phải hoạt động thật, không tạo các thành phần trang trí vô tác dụng.

### Thiết kế và khả năng truy cập

- Responsive tốt cho desktop, tablet và mobile.
- Có trạng thái hover, focus, disabled và loading rõ ràng.
- Dùng HTML semantic, `label`/`aria-*` phù hợp và hỗ trợ thao tác bằng bàn phím.
- Đảm bảo độ tương phản, khoảng cách và cỡ chữ dễ đọc.
- Có thể dùng CSS thuần hoặc thư viện UI nhỏ nếu thực sự cần; tránh cài quá nhiều package.
- Không cần animation phức tạp. Ưu tiên giao diện nhanh, sạch, nhất quán.
- Markdown trong phản hồi AI có thể được hỗ trợ ở mức cơ bản nếu thêm dependency gọn nhẹ; nếu chưa có thì hiển thị nội dung an toàn dưới dạng text có giữ định dạng xuống dòng (`whitespace: pre-wrap`).

## Yêu cầu kỹ thuật

- Tổ chức component rõ ràng, ví dụ: `App`, `Sidebar`, `ChatWindow`, `MessageList`, `MessageBubble`, `ChatInput`.
- Tách dữ liệu hội thoại mẫu, mock service và logic UI hợp lý; tránh gom toàn bộ ứng dụng vào một component lớn.
- Không đưa API key hoặc logic gọi model thật vào frontend.
- Không cần database; dữ liệu nằm trong state của ứng dụng.
- Tạo `README.md` với hướng dẫn cài đặt, cách chạy frontend và cách test thử luồng bình thường / luồng lỗi (`/error`).
- Kiểm tra các script có trong `package.json`; thêm hoặc sửa script tối thiểu cần thiết (`dev`, `build`, `lint` nếu có).

## Tiêu chí nghiệm thu Phase 1

1. `npm install`, `npm run dev` và `npm run build` hoạt động không lỗi.
2. Giao diện hiển thị tốt trên cả desktop và mobile.
3. Có thể gửi tin nhắn, nhận mock response, xem trạng thái loading, kích hoạt lỗi giả lập + bấm Retry, tạo chat mới và chuyển đổi giữa các hội thoại trên Sidebar.
4. `Enter` và `Shift + Enter` hoạt động đúng.
5. Không có lỗi runtime hoặc lỗi console nghiêm trọng trong các luồng cơ bản.
6. Chưa có bất kỳ API call thật nào tới nhà cung cấp mô hình.

## Kết thúc Phase 1

- Chạy các kiểm tra thực tế (như `npm run build` / `lint`).
- Sửa các lỗi phát hiện được trước khi kết thúc.
- Tóm tắt các file đã tạo/sửa và hướng dẫn cách chạy.
- **Dừng lại hoàn toàn và chờ tôi xác nhận trước khi bắt đầu Phase 2.**

---

# PHASE 2 --- Backend, API call đến model và tích hợp frontend

## Mục tiêu

Sau khi Phase 1 đã được duyệt, hãy tích hợp backend Node.js + Express để frontend gửi tin nhắn tới backend; backend gọi OpenAI API và trả lời cho frontend. Giữ nguyên giao diện và trải nghiệm đã duyệt ở Phase 1, chỉ thay thế phần mock service bằng API thật.

## Backend

- Tạo backend Node.js + Express, tổ chức tối giản, tách biệt rõ ràng và dễ bảo trì.
- Tạo health endpoint `GET /api/health` trả về trạng thái hoạt động (ví dụ: `{ "status": "ok" }`).
- Tạo endpoint `POST /api/chat` nhận request body có cấu trúc rõ ràng:

  ```json
  {
    "messages": [{ "role": "user", "content": "Xin chào" }]
  }
  ```

- Kiểm tra dữ liệu đầu vào (validation) phía server:
  - `messages` phải là mảng không rỗng.
  - Chỉ chấp nhận các `role` hợp lệ là `user` và `assistant`.
  - Nội dung (`content`) phải là chuỗi không rỗng sau khi trim.
  - Giới hạn số lượng message tối đa trong một request (ví dụ: tối đa 20 messages gần nhất) và giới hạn độ dài mỗi message (ví dụ: tối đa 4000 ký tự) để kiểm soát chi phí.
- Gọi model thông qua **OpenAI SDK chính thức** (`openai` package), sử dụng chuẩn Chat Completions (`openai.chat.completions.create`) với `stream: false`.
- Đọc cấu hình từ biến môi trường phía server:
  - `OPENAI_API_KEY`: Bắt buộc (nếu thiếu khi gọi API, trả lỗi cấu hình rõ ràng, an toàn).
  - `OPENAI_MODEL`: Tên model sử dụng (fallback mặc định về `gpt-4o-mini` nếu không được khai báo).
- Đặt timeout hợp lý cho request tới OpenAI và bắt đầy đủ các lỗi: thiếu API key, lỗi xác thực (401), vượt hạn mức/rate limit từ OpenAI (429), lỗi mạng/timeout, và request không hợp lệ (400).
- Trả status code HTTP phù hợp kèm cấu trúc JSON lỗi nhất quán, thân thiện; tuyệt đối không trả API key, stack trace nội bộ hoặc thông tin nhạy cảm về frontend.
- Không ghi log API key hoặc toàn bộ nội dung hội thoại riêng tư của người dùng ra console/file.
- Chỉ bật CORS cho origin cần thiết khi frontend và backend deploy tách biệt. Nếu chạy cùng origin (hoặc qua Vite proxy lúc dev), tránh cấu hình CORS dư thừa (`*`).
- Tạo `.env.example` chứa tên các biến môi trường và giá trị minh họa không nhạy cảm. Không tạo file `.env` chứa secret thật.
- Cập nhật `.gitignore` để loại trừ `.env`, `.env.*` (trừ `.env.example`), `node_modules`, `dist` và các file nhạy cảm.
- Không thêm database, authentication, Redis, RAG hoặc framework agent.

## Tích hợp frontend

- Thay thế mock response bằng request thực tế tới `POST /api/chat`.
- Khi chạy ở môi trường local development, cấu hình **Vite Proxy** trong `vite.config.*` để chuyển tiếp các request `/api/*` sang Express server, giúp frontend gọi `/api/chat` mượt mà không bị lỗi CORS. Hỗ trợ biến `VITE_API_BASE_URL` (tùy chọn) phòng trường hợp deploy tách rời frontend và backend.
- Giữ lịch sử hội thoại trong state của frontend và gửi ngữ cảnh (các lượt message `user` / `assistant` trước đó trong cuộc trò chuyện hiện tại) lên backend để AI hiểu mạch hội thoại.
- Chỉ gửi các trường cần thiết (`role`, `content`) và tự động cắt bớt nếu lịch sử quá dài để khớp với giới hạn của backend.
- Giữ nguyên trạng thái loading khi đang chờ phản hồi và chặn gửi liên tiếp trong lúc chờ.
- Khi API trả về lỗi hoặc mất kết nối, hiển thị thông báo lỗi thân thiện trên giao diện và cho phép người dùng bấm **Thử lại (Retry)** cho tin nhắn vừa gửi mà không làm mất lịch sử chat.

## Bảo mật và kiểm soát chi phí

- Tuyệt đối không gọi OpenAI API trực tiếp từ trình duyệt và không dùng biến `VITE_*` để chứa secret key.
- Kiểm tra input nghiêm ngặt ở phía server; không tin tưởng hoàn toàn dữ liệu từ frontend.
- Nêu rõ phương án rate limiting tối thiểu (ví dụ sử dụng `express-rate-limit` theo IP hoặc giới hạn của nền tảng deploy). Nếu dùng in-memory rate limit trên serverless, hãy ghi chú rõ đặc thù và giới hạn của nó trong `README.md`.
- Cảnh báo rõ trong tài liệu về nguy cơ phát sinh chi phí nếu mở public URL mà không có lớp bảo vệ/rate limit.

## Cấu hình môi trường

Tạo `.env.example` phù hợp với kiến trúc thực tế, ví dụ:

```dotenv
OPENAI_API_KEY=replace_with_your_key
OPENAI_MODEL=gpt-4o-mini
PORT=3001
# VITE_API_BASE_URL=http://localhost:3001 (Chỉ cần nếu không dùng proxy hoặc deploy tách biệt)
```

Không yêu cầu người dùng cung cấp API key thật vào khung chat và không ghi secret thật vào bất kỳ file nào.

## Deploy

Ưu tiên hướng dẫn triển khai ít bước nhất và khớp hoàn toàn với code thực tế:

- Nếu cấu hình chạy chung trên **Vercel**, hãy thiết lập cấu trúc `/api` và `vercel.json` để Express/API routes hoạt động đúng chuẩn Serverless Functions của Vercel cùng với static build của Vite.
- Nếu chọn tách riêng frontend (Vercel/Cloudflare Pages) và backend (Render/Railway), hãy giải thích ngắn gọn lý do và hướng dẫn cách cấu hình `VITE_API_BASE_URL` cùng CORS.
- Không tự ý chạy lệnh deploy lên tài khoản của tôi. Chỉ chuẩn bị sẵn toàn bộ code, file cấu hình và hướng dẫn chi tiết.
- Cung cấp checklist sau deploy để kiểm tra `GET /api/health` và gửi tin nhắn thử nghiệm.

## Kiểm thử và nghiệm thu Phase 2

1. Frontend build (`npm run build`) thành công.
2. Backend khởi động thành công.
3. `GET /api/health` trả về HTTP 200 và trạng thái hoạt động.
4. Các request gửi tới `POST /api/chat` bị thiếu dữ liệu, sai `role`, nội dung rỗng hoặc vượt quá giới hạn ký tự đều bị chặn và trả về HTTP 400 kèm thông báo rõ ràng.
5. Khi chưa có `OPENAI_API_KEY` thật, server vẫn xử lý lỗi an toàn (không bị crash ứng dụng) và trả thông báo hợp lý về frontend.
6. Khi có `OPENAI_API_KEY` hợp lệ, request hợp lệ được chuyển tới OpenAI API và trả câu trả lời về hiển thị đúng trên giao diện.
7. API key chỉ tồn tại ở môi trường server, không xuất hiện trong bundle của frontend, Git diff hay source code.
8. Báo cáo trung thực những kiểm thử nào đã chạy tự động (health check, validation lỗi, xử lý thiếu key) và kiểm thử nào cần người dùng tự điền `OPENAI_API_KEY` thật để xác minh lần cuối.

## Kết thúc Phase 2

- Chạy build, lint và các kiểm thử thực tế với endpoint (dùng `curl` hoặc script test); sửa mọi lỗi phát hiện được.
- Đưa ví dụ request/response thực tế cho `GET /api/health` và `POST /api/chat`.
- Liệt kê cấu trúc thư mục cuối cùng của toàn dự án.
- Hướng dẫn chạy local từ đầu (cách cấu hình `.env`, lệnh chạy frontend và backend).
- Hướng dẫn từng bước cách deploy đúng với kiến trúc đã thiết kế.
- Nêu rõ các giới hạn còn lại của phiên bản MVP (lưu trữ hội thoại in-memory mất khi tải lại trang, giới hạn của rate limiting, kiểm soát chi phí).
- Không tự ý mở rộng sang tính năng ngoài phạm vi nếu chưa được yêu cầu.

---

## Lệnh bắt đầu

**Khi bắt đầu, CHỈ thực hiện Phase 1.** Hãy kiểm tra workspace hiện tại, đưa ra kế hoạch ngắn gọn cùng cấu trúc file dự kiến, sau đó triển khai hoàn chỉnh giao diện frontend theo đúng yêu cầu của Phase 1. Tuyệt đối không thực hiện Phase 2 cho đến khi tôi kiểm tra và xác nhận.
