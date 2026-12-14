# DocuBase — Document-to-Database Agent Workbench

**Capstone Project · IBM SkillsBuild x Hacktiv8 University Education (Track Data)**  
**Use Case:** Document to Database AI · **Tools:** IBM Bob (3-Layer Prompting & Targeted Refinement)

---

## Ringkasan
**DocuBase** adalah workbench Agentic AI berbasis web yang mengubah dokumen bisnis tidak terstruktur (Invoice Komersial, CV Kandidat, Laporan Feedback Pelanggan) maupun data tabular/semi-terstruktur (CSV RFC-4180 & JSON) menjadi skema database relasional yang tervalidasi, lengkap dengan eksekutor SQL langsung di browser, visualisasi ERD, dan audit privasi PII.

## Kapabilitas Teknis
- **4-Stage Agent Pipeline:**
  1. **Classifier & Schema Planner** — mendeteksi tipe dokumen dan menormalisasi relasi (mis. `invoices` 1:N `invoice_items`).
  2. **Entity Extractor & Type Inference** — mengekstrak entitas, sentimen ulasan, skor confidence, serta menginferensi tipe SQL (`INT`, `DECIMAL`, `DATE`, `VARCHAR`, `TEXT`) untuk CSV/JSON.
  3. **Guardrail Validator & PII Masking** — menyamarkan NIK, NPWP, email, nomor HP, dan rekening bank secara otomatis, memverifikasi konsistensi aritmetika invoice (`Subtotal + PPN = Total`), dan mencatat seluruh temuan ke **Audit & PII Log**.
  4. **SQL Compiler & In-Browser Query Engine** — menghasilkan skrip migrasi DDL/DML (`PostgreSQL`, `MySQL`, `SQLite`) sekaligus menyediakan **Interactive SQL Console** (`SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `COUNT/SUM/AVG/MIN/MAX`, `LIMIT`).
- **Relational Database Explorer + Inline Editing:** Klik sel tabel untuk koreksi *human-in-the-loop*; perubahan otomatis menyinkronkan skrip SQL dan tercatat sebagai `MANUAL_OVERRIDE` pada Audit Log.
- **Schema & ERD View:** Menampilkan struktur kolom, tipe data, `PK`, `FK`, dan relasi antar-tabel.
- **Grounded Agent Playground:** Tanya jawab analitik yang terikat langsung pada data aktif, dilengkapi tombol **Run in SQL Console** pada query yang dihasilkan serta dukungan opsional Google Gemini API.

## Menjalankan Secara Lokal
Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python -m http.server 8000
# lalu buka http://localhost:8000
```

## Struktur Proyek
```text
├── index.html                       # Workbench UI (6 view modular)
├── style.css                        # Carbon-inspired engineering stylesheet
├── script.js                        # Multi-Agent pipeline, SQL engine, ERD & Playground
├── samples/
│   ├── sample_invoice.txt
│   ├── sample_cv.txt
│   ├── sample_feedback.txt
│   └── sample_sales.csv
├── prompts/
│   └── ibm_bob_master_prompt.md     # Master Prompt 3-Layer & Enhancement Prompt
├── CAPSTONE_SUBMISSION.md           # Jawaban lengkap Form Submission Capstone
└── README.md
```
