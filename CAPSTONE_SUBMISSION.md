# Jawaban Form Submission Capstone Project — IBM SkillsBuild x Hacktiv8 (Track Data)

---

## 1. Judul Topic Use Case mu
`Document to Database AI`

## 2. Tools yang digunakan
`IBM Bob`

## 3. Judul Capstone Project
**DocuBase: Multi-Agent Document-to-Database Workbench dengan Interactive SQL Console & PII Guardrail**

---

## 4. Ringkasan Project
**DocuBase** adalah workbench Agentic AI berbasis web untuk mengonversi dokumen bisnis tidak terstruktur (invoice komersial, CV kandidat, laporan feedback pelanggan) serta file semi-terstruktur (CSV dan JSON) menjadi tabel database relasional siap pakai. Project ini menjawab permasalahan entri data manual yang lambat, rawan kesalahan hitung/input, serta berisiko meloloskan data pribadi sensitif (PII) ke database analitik.

Target pengguna utama DocuBase adalah Data Analyst, Junior Data Engineer, tim Finance/Admin, dan HR/Operations. Sistem bekerja melalui 4 agen berurutan—*Classifier & Schema Planner*, *Entity Extractor & Type Inference*, *Guardrail Validator & PII Masking*, serta *SQL Compiler & Query Engine*—yang dilengkapi **Interactive SQL Console** untuk menjalankan query analitik langsung di browser, **Schema & ERD Viewer**, koreksi manual (*human-in-the-loop*) pada sel tabel, serta **Agent Playground** untuk tanya jawab berbasis data.

---

## 5. Problem Statement
Di banyak tim operasional dan analitik, data bisnis penting masih tersebar dalam format tidak terstruktur seperti invoice vendor, CV pelamar, dan log keluhan pelanggan. Saat ini, staf finance, HR, maupun analis data harus menyalin isi dokumen secara manual ke spreadsheet atau database, menentukan tipe kolom sendiri, lalu menulis ulang skrip SQL untuk setiap batch dokumen baru.

Permasalahan ini krusial karena proses manual menyita waktu kerja berulang setiap minggu, rentan *human error* (misalnya selisih perhitungan Subtotal + PPN pada invoice atau format tanggal/angka yang tidak seragam), dan memperlambat analisis bisnis. Jika tidak ditangani, penumpukan data (*backlog*) membuat keluhan pelanggan kritis maupun invoice mendekati jatuh tempo terlambat ditindaklanjuti, sekaligus meningkatkan risiko kebocoran PII (NIK, NPWP, email, nomor HP, rekening bank) yang tidak disamarkan sebelum masuk ke lingkungan analitik.

---

## 6. Target Users
1. **Data Analyst & Junior Data Engineer:** Membutuhkan ekstraksi cepat ke tabel ternormalisasi dengan inferensi tipe SQL otomatis (`INT`, `DECIMAL`, `DATE`, `VARCHAR`), visualisasi relasi PK/FK (ERD), dan kemampuan langsung menguji query `SELECT`/`GROUP BY` sebelum migrasi ke database produksi.
2. **Tim Finance & Administrasi:** Memerlukan ekstraksi otomatis rincian layanan invoice (relasi 1:N `invoices` → `invoice_items`), validasi aritmetika (`Subtotal + PPN = Total`), serta pengawasan status jatuh tempo.
3. **Tim HR & Customer Operations:** Membutuhkan ekstraksi terstruktur dari CV kandidat yang formatnya beragam serta klasifikasi sentimen otomatis (`Positive`, `Neutral`, `Negative`) untuk memprioritaskan tiket keluhan pelanggan, dengan perlindungan privasi PII secara default.

---

## 7. Arsitektur Prompt (Prompt Layering)
Pengembangan **DocuBase** di IBM Bob menggunakan **3-Layer Prompt Architecture** yang modular:

1. **Layer 1 — Role & Context:** Menetapkan peran IBM Bob sebagai *Senior Data Engineer & Agentic AI Architect* pada domain Document-to-Database ETL dengan batasan teknologi HTML5, CSS3, dan Vanilla JavaScript (`index.html`, `style.css`, `script.js`) tanpa dependensi framework eksternal agar ringan dan deterministik.
2. **Layer 2 — Task & Requirements:** Mendefinisikan orkestrasi 4 agen berurutan (*Classifier & Schema Planner* → *Entity Extractor & Type Inference* → *Guardrail Validator & PII Masking* → *SQL Compiler & Loader*), ditambah **Interactive SQL Console**, **Schema & ERD Viewer**, inline cell editing, **Audit & PII Log**, dan **Agent Playground** (mendukung Local Engine offline serta integrasi opsional Gemini API).
3. **Layer 3 — Constraints, Guardrails & Output:** Mewajibkan prinsip *anti-hallucination* (field kosong diisi `NULL`, tidak boleh dikarang), masking PII otomatis untuk NIK/NPWP/email/HP/rekening, validasi aritmetika finansial, pencatatan audit untuk setiap redaksi PII dan koreksi manual (`MANUAL_OVERRIDE`), serta desain antarmuka bergaya IBM Carbon yang rapi dan responsif.

---

## 8. Iterasi Prompt
Penyempurnaan dilakukan dengan pendekatan **Targeted Refinement** (merevisi satu layer spesifik untuk setiap temuan evaluasi):

- **Iterasi 1 (`v1.0` — Baseline ke 3-Layer):** Prompt awal menghasilkan tabel HTML generik tanpa pemisahan agen dan mengekspos NIK/NPWP secara mentah. Prompt dipecah menjadi 3 layer terpisah agar klasifikasi, ekstraksi, dan output SQL terstruktur.
- **Iterasi 2 (`v2.0` — Revisi Layer 2):** Menambahkan **Interactive SQL Console** (eksekusi nyata `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, agregasi `SUM/AVG/COUNT`), **Schema & ERD Viewer** (menampilkan PK/FK), dukungan parser **CSV RFC-4180 & JSON** dengan inferensi tipe SQL otomatis, serta tombol *Run in SQL Console* langsung dari **Agent Playground**.
- **Iterasi 3 (`v3.0` — Revisi Layer 3):** Saat pengujian ditemukan dua edge case: (1) regex `Subtotal` sempat menangkap subtotal item baris pertama, dan (2) nomor rekening bertanda hubung (`829-019-2831`) belum terdeteksi sebagai PII. Dilakukan perbaikan line-anchor regex, normalisasi digit PII, penambahan **Audit & PII Compliance Log**, serta fitur **inline human-in-the-loop editing** yang langsung menyinkronkan skrip SQL.

---

## 9. Potensi Pengembangan Lanjutan (Opsional)
1. **Multimodal OCR & PDF Ingestion:** Integrasi *Document Intelligence / Vision LLM* untuk membaca invoice scan PDF, struk foto, dan dokumen bertanda tangan.
2. **Konektor Database Produksi & Approval Workflow:** Koneksi langsung ke PostgreSQL/BigQuery/Snowflake dengan tahap persetujuan (*human-in-the-loop*) sebelum eksekusi `UPSERT`.
3. **Orkestrasi Otomatis (IBM watsonx Orchestrate / n8n):** Memproses lampiran email atau folder Google Drive secara otomatis dan mengirim peringatan anomali ke Slack/Microsoft Teams.
4. **Ide Use Case Lanjutan:** *AI 3-Way Invoice Matching & Audit Copilot* untuk mencocokkan otomatis Invoice, Purchase Order, dan Goods Receipt guna mendeteksi duplikasi tagihan.
