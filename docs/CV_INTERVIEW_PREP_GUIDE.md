# 🎯 Tóm Tắt Nhanh Phỏng Vấn CV — Smart HR System

> **Stack trên CV**: `React, NestJS, Vite, TypeScript, Tailwind CSS` (+ MongoDB, Gemini/OpenAI, Tesseract OCR, Swagger).  
> **Giới thiệu 20s**: *"Smart HR là hệ thống sàng lọc CV và hỗ trợ phỏng vấn bằng AI. Hệ thống bóc tách CV (PDF/DOCX/ảnh) bằng OCR + LLM, chấm điểm tương thích CV–JD theo mô hình Hybrid 4 trụ cột có giải thích (XAI), quản lý phễu tuyển dụng Kanban 7 bước và dùng RAG sinh câu hỏi phỏng vấn cá nhân hóa kèm thang điểm STAR."*

---

## 1. Bullet 1: *"Built an AI-powered system to extract structured candidate information from PDF/DOCX resumes using LLMs."*

- **Luồng 3 bước**:
  1. **Đọc file (Strategy Pattern — `OcrService`)**: PDF thường dùng `pdf-parse`, DOCX dùng `mammoth`, ảnh/PDF scan dùng `tesseract.js` (hỗ trợ Anh + Việt).
  2. **Bóc tách JSON (`AiService`)**: Gọi **Gemini 2.0 Flash** với `responseMimeType: 'application/json'`, `responseSchema` và `temperature: 0.1` để ép đúng format; lỗi thì tự fallback sang **OpenAI** → **Mock heuristic** để không sập app.
  3. **Hậu xử lý (`CandidateSanitizerUtil`)**: Chuẩn hóa tên kỹ năng qua từ điển đồng nghĩa (`reactjs` → `React`, `postgres` → `PostgreSQL`), tính điểm tin cậy (`confidenceScore`), và khử trùng ứng viên theo `email` trong MongoDB.
- **Hay bị hỏi**:
  - *PDF scan ảnh thì sao?* → Tự động detect và đẩy qua `tesseract.js` OCR trước khi gửi LLM.
  - *LLM trả sai JSON hoặc lỗi API?* → Ép schema bằng `responseSchema` + `temperature: 0.1` + fallback provider + vẫn lưu file gốc để bấm `reExtract` sau.

---

## 2. Bullet 2: *"Developed a semantic matching engine to evaluate candidate-job compatibility."*

- **Mô hình Hybrid 4 trụ cột (`MatchingEngineService`)**:
  $$S_{\text{total}} = w_{\text{sem}} S_{\text{sem}} + w_{\text{skill}} S_{\text{skill}} + w_{\text{exp}} S_{\text{exp}} + w_{\text{edu}} S_{\text{edu}}$$
  - **Trọng số động theo cấp bậc**: Fresher ưu tiên học vấn (25%), Senior ưu tiên kinh nghiệm (40%).
  - **Semantic ($S_{\text{sem}}$)**: Dùng vector embedding (`text-embedding-004`) + **Cosine Similarity** quy đổi về thang 0–100.
  - **Skill 5 tầng (`SkillTaxonomyService`)**: `Exact (1.0)` → `Alias Map O(1)` (`k8s` = `Kubernetes`, `1.0`) → `Fuzzy Levenshtein` bắt sai chính tả (`dockr` = `Docker`, `1.0`) → `Semantic vector` cho công nghệ mới (`LangChain` vs `LlamaIndex`, `1.0`) → `Related` cùng họ (`MySQL` vs `PostgreSQL`, `0.5`).
  - **Hard-Gate Penalty + XAI**: Thiếu >50% kỹ năng bắt buộc sẽ bị phạt nặng (chống viết văn hoa mỹ ăn gian điểm) + tự sinh lời giải thích chi tiết (XAI).
  - **Đo chất lượng xếp hạng**: Kiểm chứng bằng **Precision@K, Recall@K, NDCG@K**.
- **Hay bị hỏi**:
  - *Sao không đưa thẳng CV+JD cho ChatGPT chấm?* → Thuần LLM không nhất quán (mỗi lần 1 điểm), khó giải thích (black-box), tốn tiền & chậm khi chấm hàng loạt.

---

## 3. Bullet 3: *"Implemented automated candidate evaluation and personalized interview question generation."*

- **Đánh giá & Pipeline tự động**:
  - **AI JD Parser (`JobsModule`)**: Tự bóc JD thô thành `requiredSkills`, `minExperienceYears` và vector embedding.
  - **Kanban 7 cột (`ApplicationsModule`)**: `NEW → SCREENING → SHORTLISTED → INTERVIEW → OFFER → HIRED / REJECTED` có lưu lịch sử (Audit Trail) + lý do từ chối/Offer.
  - **Analytics & Blind Hiring**: Dashboard thống kê phễu 7 vòng, phân bố điểm (`<50%`, `50–75%`, `>75%`), Top 5 Skill Gaps; có cờ `anonymized` ẩn tên/email để giảm thiên vị.
- **Sinh câu hỏi cá nhân hóa bằng RAG (`InterviewsService` + `QuestionBankService`)**:
  - Lấy mẫu câu hỏi chuẩn từ `QuestionBankService` + ghép ngữ cảnh dự án thật trong CV (`contextFromCV`) + danh sách **Skill Gaps** của ứng viên.
  - Sinh 4 nhóm câu hỏi: **Clarification** (làm rõ CV), **Technical Deep-Dive**, **Skill Gap** (đánh vào kỹ năng thiếu), **Behavioral STAR**.
  - Kèm checklist `expectedKeyPoints` + **Rubric 3 mức** (`poor`, `acceptable`, `excellent`), hỗ trợ chỉnh sửa/chấm điểm và export Markdown/Text/JSON.
  - **Caching DB**: Lưu kết quả theo `applicationId` để lần sau trả ngay (`isCached: true`), tiết kiệm token.

---

## 4. Điểm Cộng Backend, Frontend & Cách Trả Lời Khi Project Chưa Xong Hết

- **Tối ưu hiệu năng Backend đã làm**:
  - MongoDB **Compound Indexes** (tránh `COLLSCAN`) + **`.lean()`** (giảm RAM).
  - Refactor tra cứu từ điển kỹ năng & Analytics sang **`Map` $O(1)$** (bỏ vòng lặp lồng $O(N \times M)$).
  - Bật **Gzip compression** + **`LoggingInterceptor`** cảnh báo request chậm >200ms.
  - Viết **Swagger OpenAPI 3.0**, **Postman Collection** và **241/241 automated test cases PASS**.
- **Frontend (`React, Vite, TypeScript, Tailwind CSS`)**:
  - Vite dev nhanh + TypeScript đồng bộ type với NestJS; Tailwind xây Dark Slate UI (22 màn hình trên Figma: Candidate 360° Split-View PDF + XAI, Kanban 7 cột, AI Job Builder, RBAC 4 vai trò `ADMIN`, `HR_MANAGER`, `RECRUITER`, `HIRING_MANAGER`).
- **Nếu bị hỏi "Project xong chưa / cho xem demo?"**:
  - Trả lời thẳng & chuyên nghiệp: *"Backend lõi (11 modules, 36 APIs, 241 tests, Swagger/Postman) và thiết kế 22 màn hình Figma đã hoàn thiện; phần Frontend React đang trong giai đoạn tích hợp API."*
  - Show ngay: **Swagger UI / Postman**, chạy terminal `test:matching` & `test:interview`, và mở **Figma**.
