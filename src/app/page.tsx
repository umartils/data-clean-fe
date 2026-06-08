"use client";
import Image from "next/image";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  Loader2,
  X,
  ChevronRight,
  Sparkles,
  BarChart3,
  Filter,
  Trash2,
  Clock,
  ChevronDown,
  CaseSensitive,
} from "lucide-react";
import { analyzeFile, cleanFile, AnalyzeResult, CleanResult } from "@/lib/api";

type Step = "upload" | "configure" | "result";

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);
  const [cleanResult, setCleanResult] = useState<CleanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Clean options
  const [normalizeColNames, setNormalizeColNames] = useState(false);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [dedupTimeColumn, setDedupTimeColumn] = useState<string>("");
  const [dedupSubset, setDedupSubset] = useState<string[]>([]);
  const [removeNulls, setRemoveNulls] = useState(true);
  const [filterColumn, setFilterColumn] = useState<string>("");
  const [filterValues, setFilterValues] = useState<string[]>([]);
  const [outputFormat, setOutputFormat] = useState<"csv" | "xlsx">("xlsx");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (f: File) => {
    const name = f.name.toLowerCase();
    if (!name.endsWith(".csv") && !name.endsWith(".xlsx") && !name.endsWith(".xls")) {
      setError("Format tidak didukung. Gunakan file CSV atau Excel (.xlsx).");
      return;
    }
    setFile(f);
    setError(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeFile(f);
      setAnalyzeResult(result);
      setStep("configure");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Gagal membaca file");
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleClean = async () => {
    if (!file) return;
    setIsCleaning(true);
    setError(null);
    try {
      const result = await cleanFile({
        file,
        normalizeColNames,
        removeDuplicates,
        dedupTimeColumn: dedupTimeColumn || null,
        dedupSubset,
        removeNulls,
        filterColumn: filterColumn || null,
        filterValues,
        outputFormat,
      });
      setCleanResult(result);
      setStep("result");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Gagal memproses file");
    } finally {
      setIsCleaning(false);
    }
  };

  const handleDownload = () => {
    if (!cleanResult) return;
    const url = URL.createObjectURL(cleanResult.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = cleanResult.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setStep("upload");
    setFile(null);
    setAnalyzeResult(null);
    setCleanResult(null);
    setError(null);
    setFilterColumn("");
    setFilterValues([]);
    setNormalizeColNames(false);
    setRemoveDuplicates(true);
    setDedupTimeColumn("");
    setDedupSubset([]);
    setRemoveNulls(true);
    setOutputFormat("csv");
  };

  const toggleFilterValue = (val: string) => {
    setFilterValues((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  };

  const selectedColumn = analyzeResult?.columns.find((c) => c.name === filterColumn);
  const removedRows = cleanResult ? cleanResult.originalRows - cleanResult.finalRows : 0;
  const removalPercent = cleanResult
    ? Math.round((removedRows / cleanResult.originalRows) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <header className="border-b border-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm flex items-center justify-center">
              <Image 
                src="/assets/cropped-logo-masjid-nusantara.png"
                alt="Logo"
                width={32}
                height={32}
              />
            </div>
            <span className="hidden sm:inline font-display font-700 text-xl tracking-tight text-ink">
              DataScrub YMN
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted font-body">
            {["Upload", "Konfigurasi", "Hasil"].map((label, i) => {
              const steps: Step[] = ["upload", "configure", "result"];
              const active = step === steps[i];
              const done =
                (step === "configure" && i === 0) ||
                (step === "result" && i < 2);
              return (
                <div key={label} className="flex items-center gap-2">
                  {i > 0 && (
                    <ChevronRight className="w-3 h-3 text-border" />
                  )}
                  <span
                    className={`font-medium transition-colors ${
                      active
                        ? "text-accent"
                        : done
                        ? "text-ink"
                        : "text-border"
                    }`}
                  >
                    {done && !active ? "✓ " : ""}
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* ── STEP 1: UPLOAD ── */}
        {step === "upload" && (
          <div className="animate-slide-up">
            <div className="mb-10">
              <h1 className="font-display text-5xl font-800 text-ink leading-tight mb-3">
                Bersihkan data<br />
                <span className="text-accent">tanpa ribet.</span>
              </h1>
              <p className="font-body text-muted text-lg max-w-md">
                Upload file CSV atau Excel, pilih operasi pembersihan, dan unduh
                hasilnya dalam hitungan detik.
              </p>
            </div>

            {/* Drop zone */}
            <div
              className={`relative border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer ${
                isDragging
                  ? "border-accent bg-accent/5 scale-[1.01]"
                  : "border-border hover:border-ink bg-cream"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
              <div className="py-20 flex flex-col items-center gap-4">
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-12 h-12 text-accent animate-spin" />
                    <p className="font-display font-600 text-lg text-ink">
                      Menganalisis file...
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-ink/5 border border-border flex items-center justify-center">
                      <Upload className="w-7 h-7 text-ink/50" />
                    </div>
                    <div className="text-center">
                      <p className="font-display font-600 text-xl text-ink mb-1">
                        {isDragging ? "Lepaskan file di sini" : "Drag & drop file"}
                      </p>
                      <p className="font-body text-muted text-sm">
                        atau{" "}
                        <span className="text-accent font-medium underline underline-offset-2">
                          klik untuk browse
                        </span>
                      </p>
                      <p className="font-mono text-xs text-border mt-3">
                        CSV · XLSX · XLS
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="font-body text-sm">{error}</p>
              </div>
            )}

            {/* Feature pills */}
            <div className="mt-8 flex gap-3 flex-wrap">
              {[
                { icon: Trash2, label: "Hapus Duplikat" },
                { icon: Filter, label: "Filter Kategori" },
                { icon: BarChart3, label: "Preview Data" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 px-4 py-2 bg-cream border border-border rounded-full text-sm font-body text-muted"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 2: CONFIGURE ── */}
        {step === "configure" && analyzeResult && (
          <div className="animate-slide-up">
            <div className="flex items-start justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-700 text-ink mb-1">
                  Konfigurasi Pembersihan
                </h2>
                <p className="font-body text-muted text-sm">
                  {file?.name}
                </p>
              </div>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors font-body"
              >
                <X className="w-3.5 h-3.5" />
                Ganti file
              </button>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Total Baris", value: analyzeResult.total_rows.toLocaleString() },
                { label: "Total Kolom", value: analyzeResult.total_columns },
                {
                  label: "Baris Duplikat",
                  value: analyzeResult.duplicate_rows.toLocaleString(),
                  highlight: analyzeResult.duplicate_rows > 0,
                },
              ].map(({ label, value, highlight }) => (
                <div
                  key={label}
                  className="bg-cream border border-border rounded-xl p-4"
                >
                  <p className="font-mono text-xs text-muted uppercase tracking-wide mb-1">
                    {label}
                  </p>
                  <p
                    className={`font-display text-2xl font-700 ${
                      highlight ? "text-accent" : "text-ink"
                    }`}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: Cleaning options */}
              <div className="space-y-4">
                <h3 className="font-display font-600 text-ink text-sm uppercase tracking-wider">
                  Operasi Pembersihan
                </h3>

                {/* Normalize column names */}
                <div className={`border rounded-xl transition-all ${normalizeColNames ? "border-ink bg-cream" : "border-border bg-cream"}`}>
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      className="custom-checkbox mt-0.5"
                      checked={normalizeColNames}
                      onChange={(e) => setNormalizeColNames(e.target.checked)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <p className="font-display font-600 text-ink text-sm">
                          Normalisasi Nama Kolom
                        </p>
                        <span className="font-mono text-[10px] bg-accent/10 text-accent px-1.5 py-0.5 rounded">
                          snake_case
                        </span>
                      </div>
                      <p className="font-body text-muted text-xs">
                        Ubah semua nama kolom ke huruf kecil dengan underscore
                      </p>
                    </div>
                  </label>

                  {/* Preview tabel rename */}
                  {normalizeColNames && analyzeResult.normalize_preview.length > 0 && (
                    <div className="border-t border-border px-4 pb-4 pt-3 animate-fade-in">
                      <p className="font-body text-xs text-muted mb-2 flex items-center gap-1.5">
                        <CaseSensitive className="w-3 h-3" />
                        Preview perubahan nama kolom
                      </p>
                      <div className="max-h-36 overflow-y-auto space-y-1">
                        {analyzeResult.normalize_preview.map((r) => (
                          <div key={r.before} className="flex items-center gap-2 font-mono text-xs">
                            <span className="text-muted bg-paper border border-border rounded px-2 py-0.5 truncate max-w-[45%]">
                              {r.before}
                            </span>
                            <span className="text-border flex-shrink-0">→</span>
                            <span className="text-success bg-success/5 border border-success/20 rounded px-2 py-0.5 truncate max-w-[45%]">
                              {r.after}
                            </span>
                          </div>
                        ))}
                      </div>
                      {analyzeResult.normalize_preview.length === 0 && (
                        <p className="text-xs text-muted font-body">
                          Semua nama kolom sudah dalam format snake_case ✓
                        </p>
                      )}
                    </div>
                  )}

                  {normalizeColNames && analyzeResult.normalize_preview.length === 0 && (
                    <div className="border-t border-border px-4 pb-3 pt-2 animate-fade-in">
                      <p className="text-xs text-success font-body flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        Semua nama kolom sudah dalam format snake_case
                      </p>
                    </div>
                  )}
                </div>

                {/* Remove duplicates */}
                <div className={`border rounded-xl transition-all ${removeDuplicates ? "border-ink bg-cream" : "border-border bg-cream"}`}>
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      className="custom-checkbox mt-0.5"
                      checked={removeDuplicates}
                      onChange={(e) => {
                        setRemoveDuplicates(e.target.checked);
                        if (!e.target.checked) setDedupTimeColumn("");
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-600 text-ink text-sm">
                        Hapus Duplikat
                      </p>
                      <p className="font-body text-muted text-xs mt-0.5">
                        Menghapus baris yang memiliki data identik
                        {analyzeResult.duplicate_rows > 0 && (
                          <span className="text-accent font-medium">
                            {" "}· {analyzeResult.duplicate_rows} baris terdeteksi
                          </span>
                        )}
                      </p>
                    </div>
                  </label>

                  {/* Sub-opsi: keep latest by time column */}
                  {removeDuplicates && (
                    <div className="border-t border-border px-4 pb-4 pt-3 space-y-3 animate-fade-in">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Clock className="w-3 h-3 text-accent" />
                          <p className="font-body text-xs font-medium text-ink">
                            Pertahankan data terbaru berdasarkan kolom waktu
                          </p>
                        </div>

                        {analyzeResult.datetime_columns.length > 0 ? (
                          <div className="relative">
                            <select
                              className="w-full appearance-none bg-paper border border-border rounded-lg px-3 py-2 pr-8 text-sm font-mono text-ink focus:outline-none focus:border-ink"
                              value={dedupTimeColumn}
                              onChange={(e) => setDedupTimeColumn(e.target.value)}
                            >
                              <option value="">— Tidak pakai (hapus duplikat biasa) —</option>
                              {analyzeResult.datetime_columns.map((col) => (
                                <option key={col.name} value={col.name}>
                                  {col.name}
                                  {col.resolution === "second" ? " · presisi detik" :
                                   col.resolution === "minute" ? " · presisi menit" : " · hanya tanggal"}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                          </div>
                        ) : (
                          <p className="text-xs font-body text-muted bg-paper border border-border rounded-lg px-3 py-2">
                            Tidak ada kolom waktu terdeteksi di file ini
                          </p>
                        )}

                        {dedupTimeColumn && (
                          <p className="mt-1.5 text-xs font-body text-muted">
                            Contoh nilai:{" "}
                            <span className="font-mono text-ink">
                              {analyzeResult.datetime_columns.find(c => c.name === dedupTimeColumn)?.sample}
                            </span>
                          </p>
                        )}
                      </div>

                      {/* Kolom kunci subset (opsional) */}
                      {dedupTimeColumn && (
                        <div className="animate-fade-in">
                          <p className="font-body text-xs font-medium text-ink mb-1.5">
                            Kolom kunci duplikat{" "}
                            <span className="text-muted font-normal">(opsional — kosong = semua kolom non-waktu)</span>
                          </p>
                          <div className="max-h-32 overflow-y-auto border border-border rounded-lg bg-paper p-2 space-y-1">
                            {analyzeResult.columns
                              .filter(c => c.name !== dedupTimeColumn)
                              .map(col => (
                                <label key={col.name} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-cream cursor-pointer transition-colors">
                                  <input
                                    type="checkbox"
                                    className="custom-checkbox"
                                    checked={dedupSubset.includes(col.name)}
                                    onChange={() =>
                                      setDedupSubset(prev =>
                                        prev.includes(col.name)
                                          ? prev.filter(c => c !== col.name)
                                          : [...prev, col.name]
                                      )
                                    }
                                  />
                                  <span className="font-mono text-xs text-ink truncate">{col.name}</span>
                                </label>
                              ))}
                          </div>
                          {dedupSubset.length > 0 && (
                            <p className="mt-1 text-xs text-accent font-body">{dedupSubset.length} kolom dipilih sebagai kunci</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Remove nulls */}
                <label className="flex items-start gap-3 p-4 bg-cream border border-border rounded-xl cursor-pointer hover:border-ink transition-colors">
                  <input
                    type="checkbox"
                    className="custom-checkbox mt-0.5"
                    checked={removeNulls}
                    onChange={(e) => setRemoveNulls(e.target.checked)}
                  />
                  <div>
                    <p className="font-display font-600 text-ink text-sm">
                      Hapus Baris Kosong
                    </p>
                    <p className="font-body text-muted text-xs mt-0.5">
                      Menghapus baris yang memiliki nilai null atau kosong
                    </p>
                  </div>
                </label>

                {/* Output format */}
                <div className="p-4 bg-cream border border-border rounded-xl">
                  <p className="font-display font-600 text-ink text-sm mb-3">
                    Format Output
                  </p>
                  <div className="flex gap-2">
                    {(["csv", "xlsx"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setOutputFormat(fmt)}
                        className={`flex-1 py-2 rounded-lg text-sm font-mono font-500 transition-all border ${
                          outputFormat === fmt
                            ? "bg-ink text-paper border-ink"
                            : "bg-paper text-muted border-border hover:border-ink"
                        }`}
                      >
                        .{fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Filter */}
              <div className="space-y-4">
                <h3 className="font-display font-600 text-ink text-sm uppercase tracking-wider">
                  Filter Kategori
                </h3>

                <div className="p-4 bg-cream border border-border rounded-xl">
                  <p className="font-body text-muted text-xs mb-2">
                    Pilih kolom untuk difilter
                  </p>
                  <select
                    className="w-full bg-paper border border-border rounded-lg px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-ink"
                    value={filterColumn}
                    onChange={(e) => {
                      setFilterColumn(e.target.value);
                      setFilterValues([]);
                    }}
                  >
                    <option value="">— Tidak ada filter —</option>
                    {analyzeResult.columns
                      .filter((c) => c.unique_values && c.unique_values.length > 0)
                      .map((col) => (
                        <option key={col.name} value={col.name}>
                          {col.name} ({col.unique_count} nilai unik)
                        </option>
                      ))}
                  </select>
                </div>

                {filterColumn && selectedColumn?.unique_values && (
                  <div className="p-4 bg-cream border border-border rounded-xl animate-fade-in">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-body text-muted text-xs">
                        Pilih nilai yang{" "}
                        <span className="font-medium text-ink">disimpan</span>
                      </p>
                      <button
                        onClick={() =>
                          setFilterValues(
                            filterValues.length === selectedColumn.unique_values!.length
                              ? []
                              : [...selectedColumn.unique_values!]
                          )
                        }
                        className="text-xs text-accent hover:underline font-body"
                      >
                        {filterValues.length === selectedColumn.unique_values.length
                          ? "Kosongkan semua"
                          : "Pilih semua"}
                      </button>
                    </div>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {selectedColumn.unique_values.map((val) => (
                        <label
                          key={val}
                          className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-paper cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            className="custom-checkbox"
                            checked={filterValues.includes(val)}
                            onChange={() => toggleFilterValue(val)}
                          />
                          <span className="font-mono text-xs text-ink truncate">
                            {val || "(kosong)"}
                          </span>
                        </label>
                      ))}
                    </div>
                    {filterValues.length > 0 && (
                      <p className="mt-2 text-xs text-accent font-body">
                        {filterValues.length} nilai dipilih
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Preview table */}
            <div className="mt-8">
              <h3 className="font-display font-600 text-ink text-sm uppercase tracking-wider mb-3">
                Preview Data (5 baris pertama)
              </h3>
              <div className="border border-border rounded-xl overflow-hidden overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      {analyzeResult.columns.map((col) => (
                        <th key={col.name}>{col.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analyzeResult.preview.map((row, i) => (
                      <tr key={i}>
                        {analyzeResult.columns.map((col) => (
                          <td key={col.name}>
                            {row[col.name] === null || row[col.name] === ""
                              ? <span className="text-border italic">null</span>
                              : String(row[col.name])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="font-body text-sm">{error}</p>
              </div>
            )}

            {/* CTA */}
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleClean}
                disabled={isCleaning || (!normalizeColNames && !removeDuplicates && !removeNulls && !filterColumn)}
                className="flex items-center gap-2.5 px-8 py-3.5 bg-ink text-paper rounded-xl font-display font-600 text-sm hover:bg-accent transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isCleaning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Bersihkan Data
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: RESULT ── */}
        {step === "result" && cleanResult && (
          <div className="animate-slide-up max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-success/10 border-2 border-success/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>

            <h2 className="font-display text-4xl font-700 text-ink mb-2">
              Data berhasil dibersihkan!
            </h2>
            <p className="font-body text-muted mb-10">
              File siap untuk diunduh
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8 text-left">
              <div className="bg-cream border border-border rounded-xl p-4">
                <p className="font-mono text-xs text-muted uppercase tracking-wide mb-1">
                  Sebelum
                </p>
                <p className="font-display text-2xl font-700 text-ink">
                  {cleanResult.originalRows.toLocaleString()}
                </p>
                <p className="font-body text-xs text-muted mt-0.5">baris</p>
              </div>
              <div className="bg-cream border border-border rounded-xl p-4">
                <p className="font-mono text-xs text-muted uppercase tracking-wide mb-1">
                  Sesudah
                </p>
                <p className="font-display text-2xl font-700 text-success">
                  {cleanResult.finalRows.toLocaleString()}
                </p>
                <p className="font-body text-xs text-muted mt-0.5">baris</p>
              </div>
              <div className="bg-cream border border-border rounded-xl p-4">
                <p className="font-mono text-xs text-muted uppercase tracking-wide mb-1">
                  Dihapus
                </p>
                <p className="font-display text-2xl font-700 text-accent">
                  {removedRows.toLocaleString()}
                </p>
                <p className="font-body text-xs text-muted mt-0.5">
                  {removalPercent}% dari total
                </p>
              </div>
            </div>

            {/* Steps log */}
            {cleanResult.stepsLog.length > 0 && (
              <div className="bg-ink rounded-xl p-5 mb-8 text-left">
                <p className="font-display font-600 text-paper text-xs uppercase tracking-wider mb-3">
                  Log Proses
                </p>
                <ul className="space-y-1.5">
                  {cleanResult.stepsLog.map((log, i) => (
                    <li key={i} className="flex items-start gap-2.5 font-mono text-xs text-paper/70">
                      <span className="text-accent mt-0.5">›</span>
                      {log}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleDownload}
                className="flex items-center gap-2.5 px-8 py-3.5 bg-ink text-paper rounded-xl font-display font-600 text-sm hover:bg-accent transition-all"
              >
                <Download className="w-4 h-4" />
                Unduh {cleanResult.filename}
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-2.5 px-6 py-3.5 bg-cream border border-border rounded-xl font-display font-600 text-sm text-ink hover:border-ink transition-all"
              >
                <FileSpreadsheet className="w-4 h-4" />
                File Baru
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
