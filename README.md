# Sổ từ tiếng Trung

Web tĩnh học từ vựng (flashcard), ngữ pháp và ngữ âm tiếng Trung. Đọc mẫu và chấm phát âm bằng Web Speech API.

Thêm từ mới: sửa `data.js`, mỗi dòng `chủ đề|chữ Hán|pinyin|nghĩa|ghi chú`.

`vendor/pinyin-pro.js`: thư viện [pinyin-pro](https://github.com/zh-lx/pinyin-pro) (MIT).

## Tài khoản và đồng bộ tiến độ (tối đa 2 người)

1. Tạo dự án tại https://console.firebase.google.com (gói miễn phí).
2. Authentication → Sign-in method → bật **Email/Password**.
3. Firestore Database → Create database (production mode) → tab **Rules**: dán nội dung `firestore.rules` → Publish.
4. Project settings: lấy **Project ID** và **Web API Key**, điền vào `config.js`.

Quên mật khẩu hoặc muốn đổi người: xóa tài khoản trong Authentication **và** xóa tài liệu `slots/1` hoặc `slots/2` tương ứng trong Firestore.
