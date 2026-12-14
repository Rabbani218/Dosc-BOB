/**
 * DocuBase v2.0 — Document-to-Database Agent Workbench
 * Architecture:
 *   1. Classifier & Schema Planner Agent (Multi-format: Invoice, CV, Feedback, CSV, JSON, Generic)
 *   2. Entity Extractor & SQL Type Inference Agent
 *   3. Guardrail Validator & PII Masking Agent + Structured Compliance Audit Log
 *   4. SQL Compiler (PostgreSQL / MySQL / SQLite), In-Browser SQL Query Engine & ERD Visualizer
 */

/* ==========================================================================
   1. CURATED SAMPLES & APPLICATION STATE
   ========================================================================== */
const SAMPLES = {
  invoice: `INVOICE KOMERSIAL - PT NUSANTARA LOGISTIK DIGITAL
Nomor Invoice: INV-2026-0842
Tanggal Terbit: 12 Desember 2026
Jatuh Tempo: 26 Desember 2026
Status Pembayaran: Belum Lunas (Pending)

Tagihan Kepada:
Nama Perusahaan: PT Sinar Karya Mandiri
PIC: Budi Santoso
Email: budi.santoso@sinarkarya.co.id
Telepon: +62 812-3456-7890
NPWP: 01.234.567.8-091.000
Alamat: Jl. Jenderal Sudirman Kav. 52, Jakarta Selatan

Rincian Layanan:
1. Cloud Data Warehouse Setup (Qty: 1, Harga Satuan: Rp 12.500.000, Subtotal: Rp 12.500.000)
2. Integrasi API ERP & Pipeline ETL (Qty: 2, Harga Satuan: Rp 4.250.000, Subtotal: Rp 8.500.000)
3. Pelatihan Tim Data Analyst (Qty: 5, Harga Satuan: Rp 750.000, Subtotal: Rp 3.750.000)

Subtotal: Rp 24.750.000
PPN (11%): Rp 2.722.500
Total Tagihan: Rp 27.472.500

Catatan: Mohon cantumkan nomor invoice INV-2026-0842 pada berita transfer BCA 829-019-2831 a.n. PT Nusantara Logistik Digital.`,

  cv: `CURRICULUM VITAE
Nama Lengkap: Nadia Putri Maharani
Posisi Dilamar: Junior Data Engineer
Domisili: Bandung, Jawa Barat
Email: nadia.maharani@email.com
No. HP: 0857-9988-1122
NIK: 3273014506990004
LinkedIn: linkedin.com/in/nadiaputri-data

RINGKASAN PROFIL
Lulusan Teknik Informatika dengan pengalaman 2 tahun membangun pipeline data berbasis Python, SQL, dan BigQuery untuk kebutuhan analitik e-commerce.

PENGALAMAN KERJA
- Data Engineer Intern di PT Retail Cerdas Indonesia (Jan 2025 - Des 2025): Mengotomasi 15 pipeline ETL harian dan memangkas waktu pelaporan sebesar 40%.
- Asisten Laboratorium Basis Data di Institut Teknologi Nusantara (Agu 2023 - Des 2024): Membimbing 80 mahasiswa praktikum PostgreSQL dan pemodelan relasional.

PENDIDIKAN
S1 Teknik Informatika, Institut Teknologi Nusantara (2020 - 2024), IPK: 3.82/4.00

KEAHLIAN TEKNIS
Python, SQL, PostgreSQL, Apache Airflow, dbt, Docker, Looker Studio, Git

SERTIFIKASI
- IBM SkillsBuild: Getting Started with Data (2026)
- Google Cloud Associate Data Practitioner (2025)`,

  feedback: `LAPORAN FEEDBACK PELANGGAN E-COMMERCE - DESEMBER 2026
Sumber: CS Ticket & Review Aplikasi

[Ticket #FB-101] Pelanggan: Andi Wijaya (andi.w@mail.com) | Produk: SmartWatch Pro X2 | Rating: 5/5 | Tanggal: 2026-12-10
Ulasan: Baterai sangat awet sampai 7 hari, desain layar AMOLED tajam banget, dan pengiriman cepat ke Surabaya. Sangat puas!

[Ticket #FB-102] Pelanggan: Rina Kartika (rina.k@mail.com) | Produk: SmartWatch Pro X2 | Rating: 2/5 | Tanggal: 2026-12-11
Ulasan: Kualitas jam bagus tapi packaging penyok saat diterima dan kurir terlambat 3 hari. Mohon evaluasi vendor pengiriman.

[Ticket #FB-103] Pelanggan: Dimas Pratama (dimas.p@mail.com) | Produk: Earbuds ANC Lite | Rating: 4/5 | Tanggal: 2026-12-11
Ulasan: Noise cancellation cukup oke di harga 400 ribuan, tapi mic agak kurang jernih kalau dipakai meeting di luar ruangan.

[Ticket #FB-104] Pelanggan: Siti Rahmawati (siti.r@mail.com) | Produk: Earbuds ANC Lite | Rating: 1/5 | Tanggal: 2026-12-12
Ulasan: Baru dipakai 2 hari sebelah kiri mati total! Sudah hubungi CS tapi balasan sangat lambat. Kecewa berat.

[Ticket #FB-105] Pelanggan: Hendra Gunawan (hendra.g@mail.com) | Produk: SmartWatch Pro X2 | Rating: 5/5 | Tanggal: 2026-12-13
Ulasan: Fitur monitoring detak jantung akurat dan sinkronisasi ke HP mulus. Value for money terbaik di kelasnya.`,

  sales: `order_id,order_date,region,category,product_name,quantity,unit_price_idr,discount_pct,customer_email
ORD-901,2026-12-01,Jakarta,Electronics,SmartWatch Pro X2,2,1450000,5,arif.hidayat@corp.id
ORD-902,2026-12-02,Surabaya,Audio,Earbuds ANC Lite,4,420000,10,dewi.lestari@mail.com
ORD-903,2026-12-03,Bandung,Electronics,SmartWatch Pro X2,1,1450000,0,fajar.nugroho@tech.id
ORD-904,2026-12-05,Jakarta,Accessories,USB-C Hub 8-in-1,6,310000,5,maya.putri@studio.co.id
ORD-905,2026-12-07,Medan,Audio,Earbuds ANC Lite,3,420000,15,rizky.pratama@gmail.com
ORD-906,2026-12-09,Jakarta,Electronics,Mechanical Keyboard K8,2,890000,0,sinta.w@enterprise.id`
};

const appState = {
  docsProcessed: 0,
  piiProtectedCount: 0,
  confidences: [],
  auditEntries: [], // { timestamp, severity, category, table, field, detail }
  tables: {},       // { tableName: { columns: [{name, type, pk?, fk?}], rows: [obj] } }
  activeTable: null,
  tableSearch: "",
  dialect: "PostgreSQL",
  piiMasking: true,
  geminiApiKey: localStorage.getItem("docubase_gemini_key") || "",
  geminiModel: localStorage.getItem("docubase_gemini_model") || "gemini-2.5-flash"
};

/* ==========================================================================
   2. DOM REFERENCES
   ========================================================================== */
const dom = {
  docInput: document.getElementById("docInput"),
  fileInput: document.getElementById("fileInput"),
  dropzone: document.getElementById("dropzone"),
  fileNameLabel: document.getElementById("fileNameLabel"),
  dialectSelect: document.getElementById("dialectSelect"),
  piiToggle: document.getElementById("piiToggle"),
  runAgentBtn: document.getElementById("runAgentBtn"),
  clearDbBtn: document.getElementById("clearDbBtn"),
  loadAllSamplesBtn: document.getElementById("loadAllSamplesBtn"),
  traceTotalTime: document.getElementById("traceTotalTime"),
  kpiDocs: document.getElementById("kpiDocs"),
  kpiTables: document.getElementById("kpiTables"),
  kpiRecords: document.getElementById("kpiRecords"),
  kpiConfidence: document.getElementById("kpiConfidence"),
  kpiPii: document.getElementById("kpiPii"),
  navTableCount: document.getElementById("navTableCount"),
  navAuditCount: document.getElementById("navAuditCount"),
  chatWindow: document.getElementById("chatWindow"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  clearChatBtn: document.getElementById("clearChatBtn"),
  tablePills: document.getElementById("tablePills"),
  tableContainer: document.getElementById("tableContainer"),
  tableSearchInput: document.getElementById("tableSearchInput"),
  sqlQueryInput: document.getElementById("sqlQueryInput"),
  runSqlBtn: document.getElementById("runSqlBtn"),
  sqlExecMeta: document.getElementById("sqlExecMeta"),
  sqlResultContainer: document.getElementById("sqlResultContainer"),
  sqlOutput: document.getElementById("sqlOutput"),
  sqlTitle: document.getElementById("sqlTitle"),
  copySqlBtn: document.getElementById("copySqlBtn"),
  downloadSqlBtn: document.getElementById("downloadSqlBtn"),
  exportJsonBtn: document.getElementById("exportJsonBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  erdContainer: document.getElementById("erdContainer"),
  auditContainer: document.getElementById("auditContainer"),
  engineBadgeBtn: document.getElementById("engineBadgeBtn"),
  engineStatusDot: document.getElementById("engineStatusDot"),
  engineStatusText: document.getElementById("engineStatusText"),
  apiModal: document.getElementById("apiModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  geminiKeyInput: document.getElementById("geminiKeyInput"),
  geminiModelSelect: document.getElementById("geminiModelSelect"),
  saveApiKeyBtn: document.getElementById("saveApiKeyBtn"),
  clearApiKeyBtn: document.getElementById("clearApiKeyBtn")
};

/* ==========================================================================
   3. UTILITIES & PARSERS
   ========================================================================== */
const nowTime = () => new Date().toLocaleTimeString("id-ID", { hour12: false });

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseRupiah(str) {
  if (!str) return null;
  const cleaned = String(str).replace(/[^0-9]/g, "");
  return cleaned ? Number(cleaned) : null;
}

function formatRupiah(num) {
  if (typeof num !== "number" || Number.isNaN(num)) return "NULL";
  return "Rp " + num.toLocaleString("id-ID");
}

function matchField(text, regex) {
  const m = text.match(regex);
  return m && m[1] ? m[1].trim() : null;
}

function pushAudit(severity, category, table, field, detail) {
  appState.auditEntries.unshift({
    timestamp: nowTime(),
    severity,
    category,
    table,
    field,
    detail
  });
}

function setStepState(stepNum, state, statusText, detailText) {
  const el = document.getElementById(`step-${stepNum}`);
  const statusEl = document.getElementById(`step-${stepNum}-status`);
  const detailEl = document.getElementById(`step-${stepNum}-detail`);
  if (!el) return;
  el.dataset.state = state;
  if (statusText) statusEl.textContent = statusText;
  if (detailText) detailEl.textContent = detailText;
}

function resetPipelineUI() {
  dom.traceTotalTime.textContent = "0 ms";
  setStepState(1, "idle", "Idle", "Klasifikasi dokumen & normalisasi skema tabel relasional.");
  setStepState(2, "idle", "Idle", "Ekstraksi entitas kunci, relasi 1:N, tipe kolom, & skor confidence.");
  setStepState(3, "idle", "Idle", "Validasi aritmetika, deteksi anomali, & redaksi PII sensitif.");
  setStepState(4, "idle", "Idle", "Kompilasi DDL/DML sesuai dialek & pemuatan ke in-memory DB.");
}

/** RFC-4180 compliant CSV line parser (handles quoted commas & escaped quotes). */
function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/** Infer SQL column type from sample string values. */
function inferSqlType(values) {
  const nonEmpty = values.filter((v) => v !== null && v !== undefined && v !== "" && v !== "NULL");
  if (nonEmpty.length === 0) return "VARCHAR(120)";
  if (nonEmpty.every((v) => /^-?\d+$/.test(String(v)))) {
    const maxVal = Math.max(...nonEmpty.map((v) => Math.abs(Number(v))));
    return maxVal > 2147483647 ? "BIGINT" : "INT";
  }
  if (nonEmpty.every((v) => /^-?\d+(\.\d+)?$/.test(String(v)))) return "DECIMAL(12,2)";
  if (nonEmpty.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v)))) return "DATE";
  const maxLen = Math.max(...nonEmpty.map((v) => String(v).length));
  return maxLen > 120 ? "TEXT" : "VARCHAR(120)";
}

function coerceValue(val, colType) {
  if (val === "" || val === null || val === undefined || val === "NULL") return "NULL";
  if (colType.includes("INT") || colType.includes("DECIMAL")) {
    const n = Number(val);
    return Number.isNaN(n) ? val : n;
  }
  return val;
}

/* ==========================================================================
   4. AGENT 1: CLASSIFIER & SCHEMA PLANNER
   ========================================================================== */
function agentClassifyDocument(rawText) {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();

  // JSON array / object
  if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
    try {
      JSON.parse(trimmed);
      return {
        docType: "json_dataset",
        label: "JSON Structured Payload",
        targetTables: ["imported_json_records"],
        reasoning: "Valid JSON terdeteksi; skema kolom & tipe SQL diinferensi secara otomatis."
      };
    } catch {
      // fall through
    }
  }

  if (lower.includes("invoice") || lower.includes("tagihan") || lower.includes("faktur")) {
    return {
      docType: "commercial_invoice",
      label: "Commercial Invoice",
      targetTables: ["invoices", "invoice_items"],
      reasoning: "Terdeteksi struktur invoice komersial; dinormalisasi ke relasi 1:N (invoices -> invoice_items)."
    };
  }

  if (lower.includes("curriculum vitae") || lower.includes("posisi dilamar") || lower.includes("keahlian teknis")) {
    return {
      docType: "candidate_cv",
      label: "Candidate CV / Resume",
      targetTables: ["candidates"],
      reasoning: "Terdeteksi profil kandidat HR; dipetakan ke tabel ternormalisasi `candidates`."
    };
  }

  if (lower.includes("ticket #") || (lower.includes("ulasan:") && lower.includes("rating:"))) {
    return {
      docType: "customer_feedback",
      label: "Customer Feedback Batch",
      targetTables: ["customer_feedback"],
      reasoning: "Terdeteksi batch ulasan pelanggan; dipetakan ke `customer_feedback` + klasifikasi sentimen."
    };
  }

  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  if (lines.length >= 2 && lines[0].includes(",") && lines[1].includes(",")) {
    const isSales = lines[0].toLowerCase().includes("order_id") || lines[0].toLowerCase().includes("region");
    const target = isSales ? "sales_orders" : "imported_csv_records";
    return {
      docType: "csv_dataset",
      label: isSales ? "Sales Order CSV" : "Tabular CSV Dataset",
      targetTables: [target],
      reasoning: `Format CSV RFC-4180 terdeteksi (${lines.length - 1} baris); inferensi tipe data otomatis ke \`${target}\`.`
    };
  }

  return {
    docType: "generic_document",
    label: "Unstructured Business Document",
    targetTables: ["extracted_documents"],
    reasoning: "Dokumen bebas terdeteksi; ekstraksi pasangan key-value & ringkasan ke `extracted_documents`."
  };
}

/* ==========================================================================
   5. AGENT 2: ENTITY EXTRACTOR & TYPE INFERENCE
   ========================================================================== */
function classifySentiment(rating, reviewText) {
  const lower = (reviewText || "").toLowerCase();
  if (rating !== null) {
    if (rating >= 4) return "Positive";
    if (rating === 3) return "Neutral";
    return "Negative";
  }
  const neg = ["kecewa", "buruk", "rusak", "lambat", "mati", "penyok", "terlambat"].filter((w) => lower.includes(w)).length;
  const pos = ["puas", "bagus", "awet", "cepat", "akurat", "terbaik", "mulus"].filter((w) => lower.includes(w)).length;
  return neg > pos ? "Negative" : pos > neg ? "Positive" : "Neutral";
}

function agentExtractEntities(rawText, plan) {
  const extracted = [];

  if (plan.docType === "commercial_invoice") {
    const invoiceNo = matchField(rawText, /Nomor Invoice\s*:\s*(.+)/i) || `INV-${Date.now().toString().slice(-4)}`;
    const vendor = matchField(rawText, /INVOICE KOMERSIAL\s*-\s*(.+)/i) || "NULL";
    const issueDate = matchField(rawText, /Tanggal Terbit\s*:\s*(.+)/i) || "NULL";
    const dueDate = matchField(rawText, /Jatuh Tempo\s*:\s*(.+)/i) || "NULL";
    const status = matchField(rawText, /Status Pembayaran\s*:\s*(.+)/i) || "Pending";
    const client = matchField(rawText, /Nama Perusahaan\s*:\s*(.+)/i) || "NULL";
    const pic = matchField(rawText, /PIC\s*:\s*(.+)/i) || "NULL";
    const email = matchField(rawText, /Email\s*:\s*(.+)/i) || "NULL";
    const phone = matchField(rawText, /Telepon\s*:\s*(.+)/i) || "NULL";
    const npwp = matchField(rawText, /NPWP\s*:\s*(.+)/i) || "NULL";
    const subtotal = parseRupiah(matchField(rawText, /^Subtotal\s*:\s*(Rp[\s0-9.,]+)/im));
    const tax = parseRupiah(matchField(rawText, /^PPN.*?:\s*(Rp[\s0-9.,]+)/im));
    const total = parseRupiah(matchField(rawText, /^Total Tagihan\s*:\s*(Rp[\s0-9.,]+)/im));
    const bankAcc = matchField(rawText, /(BCA\s+[0-9-]+)/i) || "NULL";

    extracted.push({
      table: "invoices",
      columns: [
        { name: "invoice_no", type: "VARCHAR(40)", pk: true },
        { name: "vendor_name", type: "VARCHAR(120)" },
        { name: "client_company", type: "VARCHAR(120)" },
        { name: "pic_name", type: "VARCHAR(80)" },
        { name: "pic_email", type: "VARCHAR(120)" },
        { name: "pic_phone", type: "VARCHAR(40)" },
        { name: "npwp", type: "VARCHAR(40)" },
        { name: "issue_date", type: "VARCHAR(40)" },
        { name: "due_date", type: "VARCHAR(40)" },
        { name: "subtotal_idr", type: "BIGINT" },
        { name: "tax_idr", type: "BIGINT" },
        { name: "total_idr", type: "BIGINT" },
        { name: "payment_status", type: "VARCHAR(40)" },
        { name: "bank_account", type: "VARCHAR(60)" },
        { name: "confidence", type: "VARCHAR(10)" }
      ],
      rows: [
        {
          invoice_no: invoiceNo,
          vendor_name: vendor,
          client_company: client,
          pic_name: pic,
          pic_email: email,
          pic_phone: phone,
          npwp,
          issue_date: issueDate,
          due_date: dueDate,
          subtotal_idr: subtotal ?? 0,
          tax_idr: tax ?? 0,
          total_idr: total ?? 0,
          payment_status: status,
          bank_account: bankAcc,
          confidence: "97%"
        }
      ],
      confidenceNum: 97
    });

    const itemRegex = /^\d+\.\s*(.+?)\s*\(Qty:\s*(\d+),\s*Harga Satuan:\s*Rp\s*([\d.,]+),\s*Subtotal:\s*Rp\s*([\d.,]+)\)/gm;
    const itemRows = [];
    let m;
    let idx = 1;
    while ((m = itemRegex.exec(rawText)) !== null) {
      itemRows.push({
        item_id: `${invoiceNo}-L${idx++}`,
        invoice_no: invoiceNo,
        service_name: m[1].trim(),
        quantity: Number(m[2]),
        unit_price_idr: parseRupiah(m[3]),
        line_subtotal_idr: parseRupiah(m[4]),
        confidence: "96%"
      });
    }

    if (itemRows.length > 0) {
      extracted.push({
        table: "invoice_items",
        columns: [
          { name: "item_id", type: "VARCHAR(50)", pk: true },
          { name: "invoice_no", type: "VARCHAR(40)", fk: "invoices.invoice_no" },
          { name: "service_name", type: "VARCHAR(160)" },
          { name: "quantity", type: "INT" },
          { name: "unit_price_idr", type: "BIGINT" },
          { name: "line_subtotal_idr", type: "BIGINT" },
          { name: "confidence", type: "VARCHAR(10)" }
        ],
        rows: itemRows,
        confidenceNum: 96
      });
    }
  } else if (plan.docType === "candidate_cv") {
    extracted.push({
      table: "candidates",
      columns: [
        { name: "candidate_id", type: "VARCHAR(30)", pk: true },
        { name: "full_name", type: "VARCHAR(100)" },
        { name: "target_role", type: "VARCHAR(100)" },
        { name: "location", type: "VARCHAR(100)" },
        { name: "email", type: "VARCHAR(120)" },
        { name: "phone", type: "VARCHAR(40)" },
        { name: "national_id_nik", type: "VARCHAR(32)" },
        { name: "education", type: "VARCHAR(180)" },
        { name: "gpa", type: "DECIMAL(4,2)" },
        { name: "technical_skills", type: "TEXT" },
        { name: "confidence", type: "VARCHAR(10)" }
      ],
      rows: [
        {
          candidate_id: `CND-${Math.floor(1000 + Math.random() * 9000)}`,
          full_name: matchField(rawText, /Nama Lengkap\s*:\s*(.+)/i) || "NULL",
          target_role: matchField(rawText, /Posisi Dilamar\s*:\s*(.+)/i) || "NULL",
          location: matchField(rawText, /Domisili\s*:\s*(.+)/i) || "NULL",
          email: matchField(rawText, /Email\s*:\s*(.+)/i) || "NULL",
          phone: matchField(rawText, /No\.\s*HP\s*:\s*(.+)/i) || matchField(rawText, /Telepon\s*:\s*(.+)/i) || "NULL",
          national_id_nik: matchField(rawText, /NIK\s*:\s*([0-9]+)/i) || "NULL",
          education: matchField(rawText, /PENDIDIKAN\s*\n(.+)/i) || "NULL",
          gpa: Number(matchField(rawText, /IPK\s*:\s*([0-9.]+)/i)) || "NULL",
          technical_skills: matchField(rawText, /KEAHLIAN TEKNIS\s*\n(.+)/i) || "NULL",
          confidence: "95%"
        }
      ],
      confidenceNum: 95
    });
  } else if (plan.docType === "customer_feedback") {
    const blocks = rawText.split(/(?=\[Ticket\s*#)/i).filter((b) => b.trim().startsWith("[Ticket"));
    const rows = blocks.map((block, i) => {
      const ratingStr = matchField(block, /Rating:\s*(\d)/i);
      const rating = ratingStr ? Number(ratingStr) : null;
      const review = matchField(block, /Ulasan:\s*(.+)/i) || block.trim();
      return {
        ticket_id: matchField(block, /\[Ticket\s*#([^\]]+)\]/i) || `FB-${i + 1}`,
        customer_name: matchField(block, /Pelanggan:\s*([^|(]+?)(?:\s*\(|\s*\|)/i) || "Anonim",
        customer_email: matchField(block, /\(([^)]+@[^)]+)\)/i) || "NULL",
        product_name: matchField(block, /Produk:\s*([^|\n]+)/i) || "NULL",
        rating: rating ?? 0,
        sentiment: classifySentiment(rating, review),
        review_date: matchField(block, /Tanggal:\s*([^\n|]+)/i) || "NULL",
        review_text: review,
        confidence: "94%"
      };
    });

    extracted.push({
      table: "customer_feedback",
      columns: [
        { name: "ticket_id", type: "VARCHAR(30)", pk: true },
        { name: "customer_name", type: "VARCHAR(100)" },
        { name: "customer_email", type: "VARCHAR(120)" },
        { name: "product_name", type: "VARCHAR(120)" },
        { name: "rating", type: "INT" },
        { name: "sentiment", type: "VARCHAR(20)" },
        { name: "review_date", type: "DATE" },
        { name: "review_text", type: "TEXT" },
        { name: "confidence", type: "VARCHAR(10)" }
      ],
      rows,
      confidenceNum: 94
    });
  } else if (plan.docType === "csv_dataset") {
    const lines = rawText.trim().split(/\r?\n/).filter(Boolean);
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9_]+/g, "_"));
    const rawMatrix = lines.slice(1).map((l) => parseCsvLine(l));

    const columns = headers.map((h, colIdx) => {
      const colVals = rawMatrix.map((r) => r[colIdx]);
      return {
        name: h,
        type: inferSqlType(colVals),
        pk: colIdx === 0 && h.endsWith("_id")
      };
    });
    columns.push({ name: "confidence", type: "VARCHAR(10)" });

    const rows = rawMatrix.map((vals) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = coerceValue(vals[idx], columns[idx].type);
      });
      obj.confidence = "98%";
      return obj;
    });

    extracted.push({
      table: plan.targetTables[0],
      columns,
      rows,
      confidenceNum: 98
    });
  } else if (plan.docType === "json_dataset") {
    const parsed = JSON.parse(rawText.trim());
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const keySet = new Set();
    arr.forEach((item) => {
      if (item && typeof item === "object") Object.keys(item).forEach((k) => keySet.add(k));
    });
    const keys = Array.from(keySet);
    const columns = keys.map((k, idx) => ({
      name: k.toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
      type: inferSqlType(arr.map((r) => r[k])),
      pk: idx === 0 && k.toLowerCase().includes("id")
    }));
    const rows = arr.map((item) => {
      const obj = {};
      keys.forEach((k, idx) => {
        const val = item[k];
        obj[columns[idx].name] = typeof val === "object" && val !== null ? JSON.stringify(val) : coerceValue(val, columns[idx].type);
      });
      return obj;
    });
    extracted.push({
      table: "imported_json_records",
      columns,
      rows,
      confidenceNum: 98
    });
  } else {
    const lines = rawText.trim().split(/\r?\n/).filter(Boolean);
    const kv = {};
    lines.forEach((line) => {
      const m = line.match(/^([^:]{2,40}):\s*(.+)$/);
      if (m) kv[m[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")] = m[2].trim();
    });
    extracted.push({
      table: "extracted_documents",
      columns: [
        { name: "doc_id", type: "VARCHAR(30)", pk: true },
        { name: "detected_fields", type: "INT" },
        { name: "extracted_json", type: "TEXT" },
        { name: "summary_excerpt", type: "TEXT" },
        { name: "confidence", type: "VARCHAR(10)" }
      ],
      rows: [
        {
          doc_id: `DOC-${Math.floor(1000 + Math.random() * 9000)}`,
          detected_fields: Object.keys(kv).length,
          extracted_json: JSON.stringify(kv),
          summary_excerpt: rawText.trim().slice(0, 180) + (rawText.length > 180 ? "..." : ""),
          confidence: "88%"
        }
      ],
      confidenceNum: 88
    });
  }

  return extracted;
}

/* ==========================================================================
   6. AGENT 3: GUARDRAIL VALIDATOR & PII MASKING
   ========================================================================== */
const maskEmail = (v) => v.replace(/([a-zA-Z0-9._%+-]{2})[a-zA-Z0-9._%+-]*(@[a-zA-Z0-9.-]+)/g, "$1***$2");
const maskPhone = (v) => v.replace(/(\+?\d[\d\s-]{4,})(\d{3})/g, "***-****-$2");
const maskDigitsKeepLast4 = (v) => {
  const digits = v.replace(/\D/g, "");
  return digits.length < 8 ? v : "***-***-" + digits.slice(-4);
};

function agentValidateAndGuardrail(bundles, enableMasking) {
  let piiCount = 0;
  let checksCount = 0;

  bundles.forEach((bundle) => {
    bundle.rows.forEach((row) => {
      Object.keys(row).forEach((key) => {
        const val = row[key];
        if (typeof val !== "string" || val === "NULL") return;
        const lk = key.toLowerCase();

        if (lk.includes("email") && val.includes("@")) {
          piiCount++;
          if (enableMasking) row[key] = maskEmail(val);
          pushAudit("PII", "EMAIL_MASK", bundle.table, key, enableMasking ? `Disamarkan -> ${row[key]}` : "Terdeteksi (masking nonaktif)");
        } else if (lk.includes("phone") && val.replace(/\D/g, "").length >= 7) {
          piiCount++;
          if (enableMasking) row[key] = maskPhone(val);
          pushAudit("PII", "PHONE_MASK", bundle.table, key, enableMasking ? `Disamarkan -> ${row[key]}` : "Terdeteksi (masking nonaktif)");
        } else if ((lk.includes("nik") || lk.includes("npwp") || lk.includes("bank")) && val.replace(/\D/g, "").length >= 8) {
          piiCount++;
          if (enableMasking) row[key] = maskDigitsKeepLast4(val);
          pushAudit("PII", `${lk.toUpperCase()}_MASK`, bundle.table, key, enableMasking ? `Disamarkan -> ${row[key]}` : "Terdeteksi (masking nonaktif)");
        }
      });

      if (bundle.table === "invoices") {
        checksCount++;
        const expected = (row.subtotal_idr || 0) + (row.tax_idr || 0);
        if (row.total_idr && expected === row.total_idr) {
          pushAudit("PASS", "ARITHMETIC_CHECK", "invoices", row.invoice_no, `Subtotal + PPN cocok (${formatRupiah(row.total_idr)}).`);
        } else if (row.total_idr) {
          pushAudit("CRIT", "ARITHMETIC_MISMATCH", "invoices", row.invoice_no, `Subtotal+PPN (${formatRupiah(expected)}) != Total (${formatRupiah(row.total_idr)}).`);
        }
      }

      if (bundle.table === "customer_feedback" && row.rating > 0 && row.rating <= 2) {
        checksCount++;
        pushAudit("CRIT", "CRITICAL_FEEDBACK", "customer_feedback", row.ticket_id, `${row.product_name} (Rating ${row.rating}/5): "${row.review_text.slice(0, 70)}..."`);
      }
    });
  });

  return { piiCount, checksCount };
}

/* ==========================================================================
   7. AGENT 4: SQL COMPILER & IN-BROWSER SQL QUERY ENGINE
   ========================================================================== */
function mapSqlType(colType, dialect) {
  if (dialect === "SQLite") {
    if (colType.includes("INT")) return "INTEGER";
    if (colType.includes("DECIMAL")) return "REAL";
    return "TEXT";
  }
  return colType;
}

function sqlLiteral(val) {
  if (val === null || val === undefined || val === "NULL") return "NULL";
  if (typeof val === "number") return String(val);
  return `'${String(val).replace(/'/g, "''")}'`;
}

function generateFullSql(dialect) {
  const names = Object.keys(appState.tables);
  if (names.length === 0) return `-- Belum ada tabel. Jalankan pipeline di Workbench (${dialect}).`;

  const out = [
    `-- DocuBase Auto-Generated Schema & Seed (${dialect})`,
    `-- PII Masking: ${appState.piiMasking ? "ENABLED" : "DISABLED"} | Generated: ${new Date().toISOString()}\n`
  ];

  names.forEach((tName) => {
    const tbl = appState.tables[tName];
    out.push(`CREATE TABLE IF NOT EXISTS ${tName} (`);
    const defs = tbl.columns.map((c) => {
      const pk = c.pk ? " PRIMARY KEY" : "";
      return `  ${c.name} ${mapSqlType(c.type, dialect)}${pk}`;
    });
    tbl.columns
      .filter((c) => c.fk)
      .forEach((c) => {
        const [refTable, refCol] = c.fk.split(".");
        defs.push(`  FOREIGN KEY (${c.name}) REFERENCES ${refTable}(${refCol})`);
      });
    out.push(defs.join(",\n"));
    out.push(`);\n`);

    const colNames = tbl.columns.map((c) => c.name).join(", ");
    tbl.rows.forEach((row) => {
      const vals = tbl.columns.map((c) => sqlLiteral(row[c.name])).join(", ");
      out.push(`INSERT INTO ${tName} (${colNames}) VALUES (${vals});`);
    });
    out.push("");
  });

  return out.join("\n");
}

function loadIntoDatabase(bundles) {
  let count = 0;
  bundles.forEach((b) => {
    if (!appState.tables[b.table]) {
      appState.tables[b.table] = { columns: b.columns, rows: [] };
    }
    b.rows.forEach((r) => {
      appState.tables[b.table].rows.push(r);
      count++;
    });
    appState.activeTable = b.table;
    appState.confidences.push(b.confidenceNum);
  });
  return count;
}

/**
 * Lightweight In-Browser SQL Query Executor:
 * Supports SELECT (columns, *, COUNT/SUM/AVG/MIN/MAX with AS aliases),
 * FROM, WHERE (=, !=, >, >=, <, <=, LIKE, AND/OR), GROUP BY, ORDER BY, LIMIT.
 */
function executeSqlQuery(queryStr) {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const clean = queryStr.replace(/--.*$/gm, "").replace(/;\s*$/, "").trim();
  const match = clean.match(
    /^SELECT\s+([\s\S]+?)\s+FROM\s+([a-zA-Z0-9_]+)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+GROUP\s+BY\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([\s\S]+?))?(?:\s+LIMIT\s+(\d+))?$/i
  );

  if (!match) {
    throw new Error("Sintaks tidak dikenali. Gunakan format: SELECT <kolom> FROM <tabel> [WHERE ...] [GROUP BY ...] [ORDER BY ...] [LIMIT n]");
  }

  const [, selectPart, tableName, wherePart, groupPart, orderPart, limitPart] = match;
  const tbl = appState.tables[tableName];
  if (!tbl) {
    const avail = Object.keys(appState.tables);
    throw new Error(`Tabel "${tableName}" tidak ditemukan. Tabel tersedia: ${avail.length ? avail.join(", ") : "(kosong)"}`);
  }

  let rows = [...tbl.rows];

  // WHERE evaluation
  if (wherePart) {
    rows = rows.filter((row) => evaluateWhere(row, wherePart));
  }

  // Parse SELECT expressions
  const rawCols = selectPart.split(",").map((s) => s.trim());
  const hasAgg = rawCols.some((c) => /^(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(c));

  let resultRows = [];
  let resultHeaders = [];

  if (groupPart || hasAgg) {
    const groupCols = groupPart ? groupPart.split(",").map((g) => g.trim()) : [];
    const groups = new Map();

    rows.forEach((r) => {
      const key = groupCols.length ? groupCols.map((g) => String(r[g] ?? "")).join("||") : "__ALL__";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    });

    groups.forEach((grpRows) => {
      const outRow = {};
      rawCols.forEach((expr) => {
        const aliasMatch = expr.match(/^([\s\S]+?)\s+AS\s+([a-zA-Z0-9_]+)$/i);
        const core = aliasMatch ? aliasMatch[1].trim() : expr;
        const label = aliasMatch ? aliasMatch[2].trim() : core;

        const aggMatch = core.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*([^)]+)\s*\)$/i);
        if (aggMatch) {
          const fn = aggMatch[1].toUpperCase();
          const arg = aggMatch[2].trim();
          if (fn === "COUNT") {
            outRow[label] = arg === "*" ? grpRows.length : grpRows.filter((r) => r[arg] !== "NULL" && r[arg] != null).length;
          } else {
            const nums = grpRows.map((r) => Number(r[arg])).filter((n) => !Number.isNaN(n));
            if (fn === "SUM") outRow[label] = nums.reduce((a, b) => a + b, 0);
            else if (fn === "AVG") outRow[label] = nums.length ? Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)) : 0;
            else if (fn === "MIN") outRow[label] = nums.length ? Math.min(...nums) : null;
            else if (fn === "MAX") outRow[label] = nums.length ? Math.max(...nums) : null;
          }
        } else {
          outRow[label] = grpRows[0][core] ?? "NULL";
        }
      });
      resultRows.push(outRow);
    });
    resultHeaders = resultRows.length ? Object.keys(resultRows[0]) : rawCols;
  } else {
    if (rawCols.length === 1 && rawCols[0] === "*") {
      resultHeaders = tbl.columns.map((c) => c.name);
      resultRows = rows.map((r) => ({ ...r }));
    } else {
      resultRows = rows.map((r) => {
        const out = {};
        rawCols.forEach((expr) => {
          const aliasMatch = expr.match(/^([a-zA-Z0-9_]+)\s+AS\s+([a-zA-Z0-9_]+)$/i);
          const src = aliasMatch ? aliasMatch[1] : expr;
          const dst = aliasMatch ? aliasMatch[2] : expr;
          out[dst] = r[src] ?? "NULL";
        });
        return out;
      });
      resultHeaders = resultRows.length ? Object.keys(resultRows[0]) : rawCols;
    }
  }

  // ORDER BY
  if (orderPart) {
    const [ordCol, ordDir] = orderPart.trim().split(/\s+/);
    const desc = (ordDir || "ASC").toUpperCase() === "DESC";
    resultRows.sort((a, b) => {
      const av = a[ordCol];
      const bv = b[ordCol];
      if (typeof av === "number" && typeof bv === "number") return desc ? bv - av : av - bv;
      return desc ? String(bv ?? "").localeCompare(String(av ?? "")) : String(av ?? "").localeCompare(String(bv ?? ""));
    });
  }

  // LIMIT
  if (limitPart) {
    resultRows = resultRows.slice(0, Number(limitPart));
  }

  const elapsed = ((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0).toFixed(2);
  return { headers: resultHeaders, rows: resultRows, elapsed };
}

function evaluateWhere(row, clause) {
  const orGroups = clause.split(/\s+OR\s+/i);
  return orGroups.some((group) => {
    const andConds = group.split(/\s+AND\s+/i);
    return andConds.every((cond) => {
      const m = cond.trim().match(/^([a-zA-Z0-9_]+)\s*(=|!=|<>|>=|<=|>|<|LIKE)\s*(.+)$/i);
      if (!m) return true;
      const [, col, op, rawVal] = m;
      const val = rawVal.trim().replace(/^['"]|['"]$/g, "");
      const cell = row[col];
      const upperOp = op.toUpperCase();
      if (upperOp === "LIKE") {
        const re = new RegExp("^" + val.replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
        return re.test(String(cell ?? ""));
      }
      const numCell = Number(cell);
      const numVal = Number(val);
      const bothNum = !Number.isNaN(numCell) && !Number.isNaN(numVal) && val !== "";
      if (upperOp === "=") return bothNum ? numCell === numVal : String(cell ?? "").toLowerCase() === val.toLowerCase();
      if (upperOp === "!=" || upperOp === "<>") return bothNum ? numCell !== numVal : String(cell ?? "").toLowerCase() !== val.toLowerCase();
      if (upperOp === ">") return numCell > numVal;
      if (upperOp === ">=") return numCell >= numVal;
      if (upperOp === "<") return numCell < numVal;
      if (upperOp === "<=") return numCell <= numVal;
      return true;
    });
  });
}

/* ==========================================================================
   8. PIPELINE ORCHESTRATOR
   ========================================================================== */
async function runAgenticPipeline(rawText, silent = false) {
  const text = (rawText || "").trim();
  if (!text) {
    appendChat("agent", "Input dokumen kosong. Pilih salah satu sampel atau unggah file terlebih dahulu.");
    return;
  }

  const startMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  dom.runAgentBtn.disabled = true;

  // Stage 1
  const s1 = performance.now();
  setStepState(1, "running", "Running", "Mengklasifikasikan dokumen & merancang skema...");
  const plan = agentClassifyDocument(text);
  setStepState(1, "done", `${(performance.now() - s1).toFixed(1)} ms`, `[${plan.label}] ${plan.reasoning}`);

  // Stage 2
  const s2 = performance.now();
  setStepState(2, "running", "Running", "Mengekstrak entitas & inferensi tipe kolom...");
  const bundles = agentExtractEntities(text, plan);
  const extractedCount = bundles.reduce((s, b) => s + b.rows.length, 0);
  setStepState(2, "done", `${(performance.now() - s2).toFixed(1)} ms`, `${extractedCount} record diekstrak ke ${bundles.map((b) => b.table).join(", ")}.`);

  // Stage 3
  const s3 = performance.now();
  setStepState(3, "running", "Running", "Menjalankan validasi integritas & redaksi PII...");
  const audit = agentValidateAndGuardrail(bundles, appState.piiMasking);
  appState.piiProtectedCount += audit.piiCount;
  setStepState(3, "done", `${(performance.now() - s3).toFixed(1)} ms`, `${audit.piiCount} field PII diamankan; ${audit.checksCount} validasi domain tercatat.`);

  // Stage 4
  const s4 = performance.now();
  setStepState(4, "running", "Running", `Mengompilasi SQL (${appState.dialect}) & memuat database...`);
  const loaded = loadIntoDatabase(bundles);
  appState.docsProcessed += 1;
  setStepState(4, "done", `${(performance.now() - s4).toFixed(1)} ms`, `${loaded} record dimuat & skrip ${appState.dialect} siap dieksekusi.`);

  const totalElapsed = ((typeof performance !== "undefined" ? performance.now() : Date.now()) - startMs).toFixed(1);
  dom.traceTotalTime.textContent = `${totalElapsed} ms`;

  updateAllViews();

  if (!silent) {
    appendChat(
      "agent",
      `Pipeline selesai dalam **${totalElapsed} ms** untuk **${plan.label}**.\n` +
      `• Tabel: ${bundles.map((b) => `\`${b.table}\` (${b.rows.length} baris)`).join(", ")}\n` +
      `• PII Masking: ${audit.piiCount} field ${appState.piiMasking ? "disamarkan otomatis" : "terdeteksi (raw)"}.\n` +
      `Buka tab **Tables & Edit**, **SQL Console**, atau ajukan pertanyaan analitik di sini.`
    );
  }

  dom.runAgentBtn.disabled = false;
}

/* ==========================================================================
   9. RENDERERS (METRICS, TABLES, ERD, AUDIT, SQL, PLAYGROUND)
   ========================================================================== */
function updateAllViews() {
  const tableNames = Object.keys(appState.tables);
  const totalRecords = Object.values(appState.tables).reduce((s, t) => s + t.rows.length, 0);
  const avgConf = appState.confidences.length
    ? `${Math.round(appState.confidences.reduce((a, b) => a + b, 0) / appState.confidences.length)}%`
    : "—";

  dom.kpiDocs.textContent = appState.docsProcessed;
  dom.kpiTables.textContent = tableNames.length;
  dom.kpiRecords.textContent = totalRecords;
  dom.kpiConfidence.textContent = avgConf;
  dom.kpiPii.textContent = appState.piiProtectedCount;
  dom.navTableCount.textContent = tableNames.length;
  dom.navAuditCount.textContent = appState.auditEntries.length;

  renderTablePills();
  renderActiveTable();
  renderErd();
  renderAuditLog();

  dom.sqlTitle.textContent = `Generated DDL & DML (${appState.dialect})`;
  dom.sqlOutput.textContent = generateFullSql(appState.dialect);
}

function renderTablePills() {
  const names = Object.keys(appState.tables);
  if (names.length === 0) {
    dom.tablePills.innerHTML = `<span class="muted-note">Belum ada tabel. Jalankan pipeline pada menu Workbench terlebih dahulu.</span>`;
    return;
  }
  dom.tablePills.innerHTML = names
    .map((n) => `<button type="button" class="table-pill ${n === appState.activeTable ? "active" : ""}" data-table="${n}">${n} (${appState.tables[n].rows.length})</button>`)
    .join("");

  dom.tablePills.querySelectorAll(".table-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      appState.activeTable = btn.dataset.table;
      renderTablePills();
      renderActiveTable();
    });
  });
}

function renderActiveTable() {
  const tName = appState.activeTable;
  if (!tName || !appState.tables[tName]) {
    dom.tableContainer.innerHTML = `<div class="empty-box">Tabel hasil ekstraksi akan muncul di sini.</div>`;
    return;
  }
  const tbl = appState.tables[tName];
  const filter = appState.tableSearch.toLowerCase();

  const indexedRows = tbl.rows
    .map((row, idx) => ({ row, idx }))
    .filter(({ row }) => !filter || Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(filter)));

  const thead = `<thead><tr>${tbl.columns.map((c) => `<th>${escapeHtml(c.name)}</th>`).join("")}</tr></thead>`;
  const tbody = indexedRows
    .map(({ row, idx }) => {
      const cells = tbl.columns
        .map((c) => {
          const val = row[c.name];
          if (c.name === "sentiment") {
            const cls = val === "Positive" ? "tag-positive" : val === "Negative" ? "tag-negative" : "tag-neutral";
            return `<td><span class="tag ${cls}">${escapeHtml(val)}</span></td>`;
          }
          return `<td contenteditable="true" data-row="${idx}" data-col="${c.name}" title="Klik untuk edit manual (human-in-the-loop)">${escapeHtml(val)}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  dom.tableContainer.innerHTML = `<table class="data-table">${thead}<tbody>${tbody}</tbody></table>`;

  // Bind inline editing
  dom.tableContainer.querySelectorAll('td[contenteditable="true"]').forEach((cell) => {
    cell.addEventListener("blur", () => {
      const rIdx = Number(cell.dataset.row);
      const colName = cell.dataset.col;
      const colMeta = tbl.columns.find((c) => c.name === colName);
      const oldVal = tbl.rows[rIdx][colName];
      const newVal = coerceValue(cell.textContent.trim(), colMeta ? colMeta.type : "TEXT");
      if (String(oldVal) !== String(newVal)) {
        tbl.rows[rIdx][colName] = newVal;
        pushAudit("WARN", "MANUAL_OVERRIDE", tName, colName, `Row #${rIdx + 1} diubah manual: "${oldVal}" -> "${newVal}"`);
        dom.sqlOutput.textContent = generateFullSql(appState.dialect);
        dom.navAuditCount.textContent = appState.auditEntries.length;
        renderAuditLog();
      }
    });
  });
}

function renderErd() {
  const names = Object.keys(appState.tables);
  if (names.length === 0) {
    dom.erdContainer.innerHTML = `<div class="empty-box">Skema relasional &amp; diagram entitas akan terbentuk otomatis setelah dokumen diproses.</div>`;
    return;
  }

  dom.erdContainer.innerHTML = names
    .map((tName) => {
      const tbl = appState.tables[tName];
      const colsHtml = tbl.columns
        .map((c) => {
          const badge = c.pk ? `<span class="erd-key">PK</span>` : c.fk ? `<span class="erd-key erd-fk">FK</span>` : "";
          return `<li class="erd-col"><span>${badge}${escapeHtml(c.name)}</span><span class="erd-type">${escapeHtml(mapSqlType(c.type, appState.dialect))}</span></li>`;
        })
        .join("");
      const fks = tbl.columns.filter((c) => c.fk);
      const relHtml = fks.length
        ? `<div class="erd-rel-note">${fks.map((c) => `REL 1:N → ${c.name} REFERENCES ${c.fk}`).join("<br />")}</div>`
        : "";
      return `
        <article class="erd-card">
          <div class="erd-card-head">
            <strong>${escapeHtml(tName)}</strong>
            <span class="erd-card-rows">${tbl.rows.length} rows</span>
          </div>
          <ul class="erd-col-list">${colsHtml}</ul>
          ${relHtml}
        </article>`;
    })
    .join("");
}

function renderAuditLog() {
  if (appState.auditEntries.length === 0) {
    dom.auditContainer.innerHTML = `<div class="empty-box">Belum ada catatan audit. Proses dokumen untuk melihat log validasi dan redaksi PII.</div>`;
    return;
  }
  const rowsHtml = appState.auditEntries
    .map((e) => {
      const cls = e.severity === "PII" ? "tag-pii" : e.severity === "PASS" ? "tag-pass" : e.severity === "CRIT" ? "tag-crit" : "tag-warn";
      return `<tr>
        <td><code>${e.timestamp}</code></td>
        <td><span class="tag ${cls}">${e.severity}</span></td>
        <td><code>${escapeHtml(e.category)}</code></td>
        <td><code>${escapeHtml(e.table)}.${escapeHtml(e.field)}</code></td>
        <td>${escapeHtml(e.detail)}</td>
      </tr>`;
    })
    .join("");

  dom.auditContainer.innerHTML = `
    <table class="data-table">
      <thead><tr><th>Time</th><th>Level</th><th>Rule</th><th>Target</th><th>Detail</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>`;
}

function renderSqlResult(queryStr) {
  try {
    const res = executeSqlQuery(queryStr);
    dom.sqlExecMeta.textContent = `OK · ${res.rows.length} rows returned in ${res.elapsed} ms (${appState.dialect} engine)`;
    if (res.rows.length === 0) {
      dom.sqlResultContainer.innerHTML = `<div class="empty-box">Query berhasil dijalankan — 0 baris cocok.</div>`;
      return;
    }
    const thead = `<thead><tr>${res.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>`;
    const tbody = res.rows
      .map((r) => `<tr>${res.headers.map((h) => `<td>${escapeHtml(r[h])}</td>`).join("")}</tr>`)
      .join("");
    dom.sqlResultContainer.innerHTML = `<table class="data-table">${thead}<tbody>${tbody}</tbody></table>`;
  } catch (err) {
    dom.sqlExecMeta.textContent = `ERROR · ${err.message}`;
    dom.sqlResultContainer.innerHTML = `<div class="empty-box" style="color:var(--red);">${escapeHtml(err.message)}</div>`;
  }
}

/* ==========================================================================
   10. AGENT PLAYGROUND (GROUNDED LOCAL + OPTIONAL GEMINI LIVE)
   ========================================================================== */
function formatChatMarkdown(text) {
  const sqlBlocks = [];
  let html = escapeHtml(text);
  html = html.replace(/```sql\n([\s\S]*?)```/gi, (_, code) => {
    const idx = sqlBlocks.length;
    sqlBlocks.push(code.trim());
    return `<pre>${code.trim()}</pre><button type="button" class="run-sql-inline" data-sql-idx="${idx}">Run in SQL Console →</button>`;
  });
  html = html.replace(/```\n?([\s\S]*?)```/g, "<pre>$1</pre>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  return { html, sqlBlocks };
}

function appendChat(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role === "user" ? "msg-user" : "msg-agent"}`;
  const { html, sqlBlocks } = formatChatMarkdown(text);
  div.innerHTML = `
    <div class="msg-head">
      <span>${role === "user" ? "User" : "DocuBase Agent"}</span>
      <span>${nowTime()}</span>
    </div>
    <div class="msg-body">${html}</div>
  `;

  div.querySelectorAll(".run-sql-inline").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sql = sqlBlocks[Number(btn.dataset.sqlIdx)];
      if (!sql) return;
      // Pick first executable statement if multiple
      const firstStmt = sql.split(";").map((s) => s.trim()).filter(Boolean)[0] + ";";
      dom.sqlQueryInput.value = firstStmt;
      switchView("sql");
      renderSqlResult(firstStmt);
    });
  });

  dom.chatWindow.appendChild(div);
  dom.chatWindow.scrollTop = dom.chatWindow.scrollHeight;
}

function localAgentAnswer(question) {
  const q = question.toLowerCase();
  const names = Object.keys(appState.tables);
  if (names.length === 0) {
    return "Database aktif masih kosong. Jalankan **Run Agent Pipeline** atau **Batch Run (4)** terlebih dahulu.";
  }

  if (q.includes("sql") || q.includes("query")) {
    let stmt = `SELECT * FROM ${names[0]} LIMIT 10;`;
    if (appState.tables.customer_feedback) {
      stmt = `SELECT product_name, sentiment, COUNT(*) AS total_reviews, AVG(rating) AS avg_rating\nFROM customer_feedback\nGROUP BY product_name, sentiment\nORDER BY avg_rating ASC;`;
    } else if (appState.tables.sales_orders) {
      stmt = `SELECT region, COUNT(*) AS orders, SUM(quantity) AS total_qty\nFROM sales_orders\nGROUP BY region\nORDER BY total_qty DESC;`;
    } else if (appState.tables.invoices) {
      stmt = `SELECT invoice_no, client_company, total_idr, payment_status\nFROM invoices\nWHERE payment_status LIKE '%Pending%';`;
    }
    return `Berikut query SQL analitik (${appState.dialect}) yang terikat pada skema aktif — klik tombol di bawah untuk langsung mengeksekusinya di **SQL Console**:\n\`\`\`sql\n${stmt}\n\`\`\``;
  }

  if (q.includes("audit") || q.includes("anomali") || q.includes("pii") || q.includes("kritis")) {
    const crits = appState.auditEntries.filter((e) => e.severity === "CRIT");
    const passes = appState.auditEntries.filter((e) => e.severity === "PASS");
    const lines = [
      `**Audit Responsible AI & Integritas Data:**`,
      `• **PII Masking:** ${appState.piiMasking ? "AKTIF" : "NONAKTIF"} (${appState.piiProtectedCount} field sensitif terlindungi).`,
      `• **Validasi Lulus:** ${passes.length} pemeriksaan.`,
      `• **Temuan Kritis:** ${crits.length} item.`
    ];
    if (crits.length) {
      lines.push("\n**Daftar Temuan Kritis:**");
      crits.slice(0, 5).forEach((c) => lines.push(`- \`${c.table}.${c.field}\`: ${c.detail}`));
    }
    return lines.join("\n");
  }

  if (q.includes("rekomendasi") || q.includes("action") || q.includes("tindak")) {
    const items = [];
    if (appState.tables.invoices) {
      const inv = appState.tables.invoices.rows[0];
      items.push(`1. **Finance (AR):** Follow-up pembayaran \`${inv.invoice_no}\` (${inv.client_company}, ${formatRupiah(inv.total_idr)}) sebelum ${inv.due_date}.`);
    }
    if (appState.tables.customer_feedback) {
      const neg = appState.tables.customer_feedback.rows.filter((r) => r.sentiment === "Negative").length;
      items.push(`2. **Product & Ops:** Eskalasi ${neg} tiket negatif (investigasi QC *Earbuds ANC Lite* & SLA kurir *SmartWatch Pro X2*).`);
    }
    if (appState.tables.sales_orders) {
      const res = executeSqlQuery("SELECT region, SUM(quantity) AS qty FROM sales_orders GROUP BY region ORDER BY qty DESC LIMIT 1;");
      if (res.rows[0]) items.push(`3. **Sales & Inventory:** Prioritaskan stok di region **${res.rows[0].region}** (${res.rows[0].qty} unit terjual — permintaan tertinggi).`);
    }
    if (appState.tables.candidates) {
      const c = appState.tables.candidates.rows[0];
      items.push(`4. **HR:** Lanjutkan kandidat **${c.full_name}** (${c.target_role}, IPK ${c.gpa}) ke sesi *Technical Interview*.`);
    }
    return `**Prioritas Tindak Lanjut Berbasis Database:**\n\n${items.join("\n\n")}\n\n*Catatan: Keputusan finansial & rekrutmen tetap memerlukan verifikasi human-in-the-loop.*`;
  }

  const summary = [`**Ringkasan Database Aktif (${appState.docsProcessed} dokumen, ${names.length} tabel):**\n`];
  names.forEach((n) => {
    const rows = appState.tables[n].rows;
    if (n === "invoices") {
      const total = rows.reduce((s, r) => s + (Number(r.total_idr) || 0), 0);
      summary.push(`• \`invoices\` (${rows.length} baris) — Total tagihan: **${formatRupiah(total)}**.`);
    } else if (n === "customer_feedback") {
      const avg = (rows.reduce((s, r) => s + (Number(r.rating) || 0), 0) / rows.length).toFixed(2);
      const neg = rows.filter((r) => r.sentiment === "Negative").length;
      summary.push(`• \`customer_feedback\` (${rows.length} baris) — Avg rating **${avg}/5**, ${neg} ulasan negatif.`);
    } else if (n === "sales_orders") {
      const qty = rows.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
      summary.push(`• \`sales_orders\` (${rows.length} baris) — Total unit terjual: **${qty} unit**.`);
    } else {
      summary.push(`• \`${n}\` (${rows.length} baris) — Siap di-query & diekspor.`);
    }
  });
  summary.push(`\n• **Perlindungan PII:** ${appState.piiProtectedCount} field telah disamarkan.`);
  return summary.join("\n");
}

async function queryGeminiPlayground(question) {
  const snapshot = JSON.stringify(appState.tables).slice(0, 12000);
  const sys = [
    "LAYER 1 (ROLE): Anda adalah DocuBase AI, Senior Data Engineer.",
    "LAYER 2 (TASK): Jawab pertanyaan pengguna dalam Bahasa Indonesia secara ringkas berdasarkan JSON database.",
    "LAYER 3 (GUARDRAIL): Dilarang mengarang angka di luar JSON. Jika membuat SQL, bungkus dengan ```sql."
  ].join("\n");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${appState.geminiModel}:generateContent?key=${encodeURIComponent(appState.geminiApiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: "user", parts: [{ text: `Database JSON:\n${snapshot}\n\nPertanyaan:\n${question}` }] }]
    })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || localAgentAnswer(question);
}

async function handleChatSubmit(q) {
  const text = q.trim();
  if (!text) return;
  appendChat("user", text);
  dom.chatInput.value = "";
  if (appState.geminiApiKey) {
    try {
      appendChat("agent", await queryGeminiPlayground(text));
      return;
    } catch (err) {
      appendChat("agent", `*(Fallback ke Local Engine: ${err.message})*\n\n${localAgentAnswer(text)}`);
      return;
    }
  }
  appendChat("agent", localAgentAnswer(text));
}

/* ==========================================================================
   11. NAVIGATION, EXPORTS & EVENT BINDING
   ========================================================================== */
function switchView(viewName) {
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".view-section").forEach((s) => s.classList.toggle("active", s.id === `view-${viewName}`));
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function updateEngineBadge() {
  if (appState.geminiApiKey) {
    dom.engineStatusText.textContent = `Gemini (${appState.geminiModel})`;
    dom.engineStatusDot.style.background = "#0f62fe";
  } else {
    dom.engineStatusText.textContent = "Local Engine";
    dom.engineStatusDot.style.background = "#42be65";
  }
}

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.querySelectorAll("[data-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sample;
    dom.docInput.value = SAMPLES[key];
    dom.fileNameLabel.textContent = `Loaded: sample_${key}.${key === "sales" ? "csv" : "txt"}`;
  });
});

dom.loadAllSamplesBtn.addEventListener("click", async () => {
  dom.loadAllSamplesBtn.disabled = true;
  for (const key of ["invoice", "cv", "feedback", "sales"]) {
    dom.docInput.value = SAMPLES[key];
    await runAgenticPipeline(SAMPLES[key], true);
  }
  const totalRecs = Object.values(appState.tables).reduce((s, t) => s + t.rows.length, 0);
  appendChat(
    "agent",
    `Batch selesai: **4 dokumen** (Invoice, CV, Feedback, Sales CSV) dikonversi menjadi **${Object.keys(appState.tables).length} tabel** (${totalRecs} baris) dengan **${appState.piiProtectedCount} field PII** ter-masking.\n\nCoba klik **Generate SQL** di bawah atau buka menu **SQL Console** & **Schema & ERD**.`
  );
  dom.loadAllSamplesBtn.disabled = false;
});

dom.dropzone.addEventListener("click", () => dom.fileInput.click());
dom.dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dom.dropzone.classList.add("dragover"); });
dom.dropzone.addEventListener("dragleave", () => dom.dropzone.classList.remove("dragover"));
dom.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dom.dropzone.classList.remove("dragover");
  if (e.dataTransfer.files[0]) readUploadedFile(e.dataTransfer.files[0]);
});
dom.fileInput.addEventListener("change", (e) => { if (e.target.files[0]) readUploadedFile(e.target.files[0]); });

function readUploadedFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    dom.docInput.value = reader.result;
    dom.fileNameLabel.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  };
  reader.readAsText(file);
}

dom.docInput.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runAgenticPipeline(dom.docInput.value);
  }
});

dom.runAgentBtn.addEventListener("click", () => runAgenticPipeline(dom.docInput.value));
dom.clearDbBtn.addEventListener("click", () => {
  appState.docsProcessed = 0;
  appState.piiProtectedCount = 0;
  appState.confidences = [];
  appState.auditEntries = [];
  appState.tables = {};
  appState.activeTable = null;
  resetPipelineUI();
  updateAllViews();
  appendChat("agent", "State database & audit log direset.");
});

dom.clearChatBtn.addEventListener("click", () => { dom.chatWindow.innerHTML = ""; });
dom.dialectSelect.addEventListener("change", () => { appState.dialect = dom.dialectSelect.value; updateAllViews(); });
dom.piiToggle.addEventListener("change", () => {
  appState.piiMasking = dom.piiToggle.checked;
  pushAudit("WARN", "POLICY_CHANGE", "system", "pii_masking", `PII Masking diubah menjadi ${appState.piiMasking ? "ENABLED" : "DISABLED"}.`);
  updateAllViews();
});

dom.tableSearchInput.addEventListener("input", () => { appState.tableSearch = dom.tableSearchInput.value; renderActiveTable(); });
dom.chatForm.addEventListener("submit", (e) => { e.preventDefault(); handleChatSubmit(dom.chatInput.value); });
document.querySelectorAll(".preset-btn").forEach((b) => b.addEventListener("click", () => handleChatSubmit(b.dataset.prompt)));

dom.runSqlBtn.addEventListener("click", () => renderSqlResult(dom.sqlQueryInput.value));
document.querySelectorAll(".sql-preset").forEach((b) => {
  b.addEventListener("click", () => {
    dom.sqlQueryInput.value = b.dataset.sql;
    renderSqlResult(b.dataset.sql);
  });
});

dom.copySqlBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(dom.sqlOutput.textContent);
    dom.copySqlBtn.textContent = "Copied";
    setTimeout(() => (dom.copySqlBtn.textContent = "Copy SQL"), 1400);
  } catch { /* ignore */ }
});
dom.downloadSqlBtn.addEventListener("click", () => downloadFile(`docubase_${appState.dialect.toLowerCase()}.sql`, dom.sqlOutput.textContent, "text/sql"));
dom.exportJsonBtn.addEventListener("click", () => {
  if (Object.keys(appState.tables).length) downloadFile("docubase_export.json", JSON.stringify(appState.tables, null, 2), "application/json");
});
dom.exportCsvBtn.addEventListener("click", () => {
  const tName = appState.activeTable;
  if (!tName || !appState.tables[tName]) return;
  const tbl = appState.tables[tName];
  const header = tbl.columns.map((c) => c.name).join(",");
  const body = tbl.rows.map((r) => tbl.columns.map((c) => `"${String(r[c.name] ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  downloadFile(`${tName}.csv`, `${header}\n${body}`, "text/csv");
});

dom.engineBadgeBtn.addEventListener("click", () => {
  dom.geminiKeyInput.value = appState.geminiApiKey;
  dom.geminiModelSelect.value = appState.geminiModel;
  dom.apiModal.classList.remove("hidden");
});
dom.closeModalBtn.addEventListener("click", () => dom.apiModal.classList.add("hidden"));
dom.apiModal.addEventListener("click", (e) => { if (e.target === dom.apiModal) dom.apiModal.classList.add("hidden"); });
dom.saveApiKeyBtn.addEventListener("click", () => {
  appState.geminiApiKey = dom.geminiKeyInput.value.trim();
  appState.geminiModel = dom.geminiModelSelect.value;
  localStorage.setItem("docubase_gemini_key", appState.geminiApiKey);
  localStorage.setItem("docubase_gemini_model", appState.geminiModel);
  updateEngineBadge();
  dom.apiModal.classList.add("hidden");
});
dom.clearApiKeyBtn.addEventListener("click", () => {
  appState.geminiApiKey = "";
  localStorage.removeItem("docubase_gemini_key");
  dom.geminiKeyInput.value = "";
  updateEngineBadge();
  dom.apiModal.classList.add("hidden");
});

updateEngineBadge();
updateAllViews();
