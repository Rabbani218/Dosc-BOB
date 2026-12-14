# IBM Bob Master Prompt (3-Layer Architecture) — DocuBase AI

Gunakan prompt di bawah ini pada **IBM Bob (Mode: Agent)** untuk mendemonstrasikan arsitektur **Prompt Layering** (Layer 1, Layer 2, Layer 3) dan mengambil **Screenshot Prompt pada IBM Bob**.

---

## Master Prompt (Final — Iterasi 3)

### [LAYER 1: ROLE & CONTEXT]
Anda adalah seorang Senior Data Engineer dan Agentic AI Architect yang membangun solusi **DocuBase AI** (*Agentic Document-to-Database Intelligence*) untuk IBM SkillsBuild x Hacktiv8 University Education Capstone Project (Track Data). Konteks pengguna adalah tim Data Analyst, Finance, dan HR di Indonesia yang membutuhkan konversi dokumen bisnis tidak terstruktur (Invoice Komersial, CV Kandidat, dan Laporan Feedback Pelanggan) menjadi tabel database relasional siap pakai. Batasan teknologi: gunakan HTML5 semantik, CSS3 modern, dan Vanilla JavaScript modular yang dipisahkan ke dalam 3 file (`index.html`, `style.css`, `script.js`) tanpa framework eksternal agar ringan dan dapat langsung dijalankan di browser.

### [LAYER 2: TASK & REQUIREMENTS]
Bangun aplikasi web **DocuBase AI** dengan arsitektur **Multi-Agent Chaining (4 Tahap)** yang transparan dan interaktif:
1. **Document Ingestion Panel:** Dukungan upload/drag-and-drop file (`.txt`, `.csv`, `.md`, `.json`), textarea input teks bebas, pemilih dialek SQL (`PostgreSQL`, `MySQL`, `SQLite`), serta 3 tombol sampel cepat (*Invoice Komersial*, *CV Kandidat*, *Feedback Pelanggan*) dan tombol batch *Proses Semua (3)*.
2. **Multi-Agent Orchestration Trace (4 Agen Berurutan):**
   - **Agent 1 (Classifier & Schema Planner):** Mengklasifikasikan tipe dokumen secara otomatis dan merancang skema tabel relasional ternormalisasi (contoh: `invoices` 1:N `invoice_items`, `candidates`, `customer_feedback`).
   - **Agent 2 (Structured Entity Extractor):** Mengekstrak entitas kunci, line-items, klasifikasi sentimen (`Positive`, `Neutral`, `Negative`), serta skor confidence per record.
   - **Agent 3 (Responsible AI Guardrail & Validator):** Melakukan validasi konsistensi aritmetika invoice (`Subtotal + PPN = Total`), mendeteksi keluhan kritis (rating ≤ 2), serta menerapkan toggle **PII Masking** otomatis untuk data sensitif (NIK, NPWP, email, nomor HP, rekening bank).
   - **Agent 4 (SQL Generator & Database Loader):** Menghasilkan skrip DDL (`CREATE TABLE`) & DML (`INSERT INTO`) sesuai dialek SQL yang dipilih dan memuat data ke database lokal aktif.
3. **KPI Summary Cards:** Menampilkan Total Dokumen Diproses, Total Record Database, Rata-rata Confidence (%), dan Jumlah Field PII Terlindungi.
4. **4-Tab Output Studio:**
   - **Tab 1 — Agent Playground:** Antarmuka chat interaktif antara user dan AI Agent untuk meringkas database, membuat query SQL analitik, mengecek anomali/PII, dan menghasilkan rekomendasi aksi bisnis. Sediakan tombol *quick prompt* serta dukungan opsional Google Gemini API Key dengan fallback otomatis ke Local Agent Engine.
   - **Tab 2 — Database Tables:** Tabel relasional interaktif dengan badge sentimen dan tombol ekspor JSON/CSV.
   - **Tab 3 — SQL Output:** Viewer skrip SQL dengan tombol Salin SQL dan Unduh `.sql`.
   - **Tab 4 — Prompt Layering:** Ringkasan visual 3-Layer Prompt Architecture dan riwayat iterasi.

### [LAYER 3: CONSTRAINTS, GUARDRAILS & OUTPUT]
- **Responsible AI & Anti-Halusinasi:** Jangan pernah mengarang nilai field yang tidak tersedia di dokumen; gunakan `NULL` jika data kosong. Tampilkan banner disclaimer *human-in-the-loop* dan aktifkan PII Masking secara default.
- **Reliabilitas & Edge-Case Handling:** Tangani input kosong, format dokumen tak dikenal (fallback ke ekstraksi key-value generik), serta kegagalan API secara graceful tanpa error konsol.
- **Standar UI & Kode:** Gunakan tema enterprise bersih (warna utama `#0f62fe`, aksen `#007d79`, kontras WCAG AA, card design dengan `border-radius: 12px` dan soft shadow), layout responsif, CSS custom properties, dan komentar kode modular pada setiap agen di `script.js`.

---

## Enhancement Prompt (Contoh Iterasi Targeted Refinement pada IBM Bob)

> **Revisi Layer 3 (Responsible AI Guardrail & Validation):**
> Perbarui Agent 3 pada `script.js` dan header pada `index.html` untuk menambahkan toggle interaktif **Responsible AI: PII Masking** yang secara otomatis menyamarkan NIK, NPWP, email, nomor telepon, dan nomor rekening sebelum data dimuat ke tabel database dan skrip SQL. Tambahkan juga validasi aritmetika invoice (`Subtotal + PPN = Total`) serta deteksi keluhan kritis (rating ≤ 2) agar muncul di ringkasan Agent Playground, tanpa mengubah struktur layout 2 kolom maupun fitur yang sudah berjalan.
