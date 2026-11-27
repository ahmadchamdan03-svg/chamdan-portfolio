"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  Scale,
  Coins,
  BookOpen,
  CheckCircle2,
  Copy,
  Info,
} from "lucide-react";

export default function FaraidhCalculatorPage() {
  const [activeTab, setActiveTab] = useState<"faraidh" | "zakat">("faraidh");

  const [totalTirkah, setTotalTirkah] = useState<number>(100000000);
  const [debtTirkah, setDebtTirkah] = useState<number>(0);
  const [wasiatTirkah, setWasiatTirkah] = useState<number>(0);

  const [spouse, setSpouse] = useState<"none" | "husband" | "wife">("wife");
  const [numWives, setNumWives] = useState<number>(1);
  const [numSons, setNumSons] = useState<number>(1);
  const [numDaughters, setNumDaughters] = useState<number>(2);
  const [hasFather, setHasFather] = useState<boolean>(true);
  const [hasMother, setHasMother] = useState<boolean>(true);

  const [goldPrice, setGoldPrice] = useState<number>(1500000);
  const [cashAsset, setCashAsset] = useState<number>(150000000);
  const [businessAsset, setBusinessAsset] = useState<number>(0);
  const [goldAssetGrams, setGoldAssetGrams] = useState<number>(0);
  const [shortTermDebt, setShortTermDebt] = useState<number>(0);

  const [copied, setCopied] = useState(false);

  const netTirkah = Math.max(
    0,
    totalTirkah - debtTirkah - Math.min(wasiatTirkah, (totalTirkah - debtTirkah) / 3)
  );
  const hasChild = numSons > 0 || numDaughters > 0;

  interface ShareResult {
    waris: string;
    furudh: string;
    nominal: number;
    notes: string;
  }

  const shares: ShareResult[] = [];
  let allocatedAmount = 0;

  if (spouse === "husband") {
    const fraction = hasChild ? 1 / 4 : 1 / 2;
    const furudhStr = hasChild ? "1/4" : "1/2";
    const amount = netTirkah * fraction;
    allocatedAmount += amount;
    shares.push({
      waris: "Suami",
      furudh: furudhStr,
      nominal: amount,
      notes: hasChild
        ? "Karena mayit memiliki keturunan (furu')"
        : "Karena mayit tidak memiliki anak",
    });
  } else if (spouse === "wife") {
    const fraction = hasChild ? 1 / 8 : 1 / 4;
    const furudhStr = hasChild ? "1/8" : "1/4";
    const amount = netTirkah * fraction;
    allocatedAmount += amount;
    shares.push({
      waris: numWives > 1 ? `Istri (${numWives} orang)` : "Istri",
      furudh: furudhStr,
      nominal: amount,
      notes: `${numWives > 1 ? `Dibagi rata ${numWives} orang. ` : ""}${
        hasChild ? "Karena mayit memiliki keturunan" : "Karena tanpa keturunan"
      }`,
    });
  }

  if (hasMother) {
    const fraction = hasChild ? 1 / 6 : 1 / 3;
    const furudhStr = hasChild ? "1/6" : "1/3";
    const amount = netTirkah * fraction;
    allocatedAmount += amount;
    shares.push({
      waris: "Ibu",
      furudh: furudhStr,
      nominal: amount,
      notes: hasChild
        ? "Mendapat 1/6 karena ada anak"
        : "Mendapat 1/3 (tanpa anak/jamak saudara)",
    });
  }

  if (hasFather) {
    if (numSons > 0) {
      const amount = netTirkah * (1 / 6);
      allocatedAmount += amount;
      shares.push({
        waris: "Ayah",
        furudh: "1/6",
        nominal: amount,
        notes: "Mendapat 1/6 (bersama anak laki-laki)",
      });
    } else if (numDaughters > 0) {
      const amount = netTirkah * (1 / 6);
      allocatedAmount += amount;
      shares.push({
        waris: "Ayah",
        furudh: "1/6 + Sisa",
        nominal: amount,
        notes: "1/6 furudh dan menerima sisa jika masih ada",
      });
    } else {
      const remainingForFather = Math.max(0, netTirkah - allocatedAmount);
      allocatedAmount += remainingForFather;
      shares.push({
        waris: "Ayah",
        furudh: "Ashobah (Sisa)",
        nominal: remainingForFather,
        notes: "Menerima seluruh sisa harta (karena tidak ada anak)",
      });
    }
  }

  const remainingTirkah = Math.max(0, netTirkah - allocatedAmount);

  if (numSons > 0) {
    const totalSharesCount = numSons * 2 + numDaughters;
    const unitShare = remainingTirkah / totalSharesCount;

    const sonTotal = unitShare * 2 * numSons;
    shares.push({
      waris: `Anak Laki-laki (${numSons} orang)`,
      furudh: "Ashobah bil-Ghoir",
      nominal: sonTotal,
      notes: `Masing-masing @ Rp ${(unitShare * 2).toLocaleString("id-ID")}`,
    });

    if (numDaughters > 0) {
      const daughterTotal = unitShare * numDaughters;
      shares.push({
        waris: `Anak Perempuan (${numDaughters} orang)`,
        furudh: "Ashobah bil-Ghoir (1:2)",
        nominal: daughterTotal,
        notes: `Masing-masing @ Rp ${unitShare.toLocaleString("id-ID")}`,
      });
    }
  } else if (numDaughters > 0) {
    const fraction = numDaughters === 1 ? 1 / 2 : 2 / 3;
    const furudhStr = numDaughters === 1 ? "1/2" : "2/3";
    const amount = Math.min(remainingTirkah, netTirkah * fraction);
    shares.push({
      waris:
        numDaughters === 1
          ? "Anak Perempuan (Tunggal)"
          : `Anak Perempuan (${numDaughters} orang)`,
      furudh: furudhStr,
      nominal: amount,
      notes:
        numDaughters === 1
          ? "Separuh harta"
          : `Dua pertiga dibagi rata ${numDaughters} orang`,
    });
  }

  const nisabGoldGrams = 85;
  const nisabNominal = nisabGoldGrams * goldPrice;
  const totalZakatAsset =
    cashAsset + businessAsset + goldAssetGrams * goldPrice - shortTermDebt;
  const isZakatObligatory = totalZakatAsset >= nisabNominal;
  const zakatToPay = isZakatObligatory ? totalZakatAsset * 0.025 : 0;

  const handleCopySummary = () => {
    let summaryText = "";
    if (activeTab === "faraidh") {
      summaryText = `*RINGKASAN PERHITUNGAN FARAIDH (WARIS ISLAM)*\nWebsite: www.chamdan.site/tools/faraidh\n\n`;
      summaryText += `Harta Bersih: Rp ${netTirkah.toLocaleString("id-ID")}\n`;
      summaryText += `Hasil Pembagian:\n`;
      shares.forEach((s) => {
        summaryText += `- ${s.waris} [${s.furudh}]: Rp ${s.nominal.toLocaleString("id-ID")} (${s.notes})\n`;
      });
      summaryText += `\n_Dihitung berdasar kaidah Turats Fiqh Syafi'iyyah (Matan Ar-Rohabiyyah)_`;
    } else {
      summaryText = `*RINGKASAN PERHITUNGAN ZAKAT MAL*\nWebsite: www.chamdan.site/tools/faraidh\n\n`;
      summaryText += `Nisab (85g Emas): Rp ${nisabNominal.toLocaleString("id-ID")}\n`;
      summaryText += `Harta Wajib Zakat: Rp ${totalZakatAsset.toLocaleString("id-ID")}\n`;
      summaryText += `Status: ${isZakatObligatory ? "WAJIB ZAKAT" : "Belum Mencapai Nisab"}\n`;
      if (isZakatObligatory) {
        summaryText += `Zakat (2.5%): Rp ${zakatToPay.toLocaleString("id-ID")}\n`;
      }
    }

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold uppercase mb-6"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda Portofolio</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-[var(--border-ink)] pb-6">
            <div>
              <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
                UTILITAS SYARIAH
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif italic font-bold text-[var(--ink)]">
                Kalkulator Faraidh &amp; Zakat
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)] font-sans">
                Utilitas syariah berbasis kaidah klasik Turats (Matan Ar-Rahabiyyah &amp; Fathul Qorib).
              </p>
            </div>

            <div className="inline-flex p-1 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] self-start sm:self-auto gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("faraidh")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold transition-all ${
                  activeTab === "faraidh"
                    ? "bg-[#F2D68F] text-[#241A15] border border-[#241A15] shadow-[2px_2px_0_#241A15]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Waris (Faraidh)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("zakat")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold transition-all ${
                  activeTab === "zakat"
                    ? "bg-[#F2D68F] text-[#241A15] border border-[#241A15] shadow-[2px_2px_0_#241A15]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zakat Mal</span>
              </button>
            </div>
          </div>
        </div>

        {activeTab === "faraidh" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 retro-card space-y-5">
                <h2 className="text-base font-bold font-serif flex items-center gap-2 text-[var(--ink)]">
                  <Calculator className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                  <span>1. Harta Tirkah Peninggalan</span>
                </h2>

                <div>
                  <label htmlFor="total-tirkah" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Total Harta Kotor (Rp)
                  </label>
                  <input
                    id="total-tirkah"
                    type="number"
                    value={totalTirkah}
                    onChange={(e) => setTotalTirkah(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="debt-tirkah" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                      Hutang &amp; Tajhiz (Rp)
                    </label>
                    <input
                      id="debt-tirkah"
                      type="number"
                      value={debtTirkah}
                      onChange={(e) => setDebtTirkah(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-sm retro-input font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="wasiat-tirkah" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                      Wasiat Sah (Maks 1/3)
                    </label>
                    <input
                      id="wasiat-tirkah"
                      type="number"
                      value={wasiatTirkah}
                      onChange={(e) => setWasiatTirkah(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-sm retro-input font-mono"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] text-xs flex justify-between items-center">
                  <span className="font-mono font-bold">Tirkah Bersih yang Dibagi:</span>
                  <span className="font-mono font-bold text-sm">
                    Rp {netTirkah.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <div className="p-6 retro-card space-y-5">
                <h2 className="text-base font-bold font-serif flex items-center gap-2 text-[var(--ink)]">
                  <Scale className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                  <span>2. Ahli Waris yang Ada</span>
                </h2>

                <div>
                  <span className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-2">
                    Pasangan Hidup (Zawj / Zawjah)
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["wife", "husband", "none"] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSpouse(opt)}
                        className={`py-2 px-3 text-xs font-mono font-bold border-2 border-[var(--border-ink)] text-center transition-all ${
                          spouse === opt
                            ? "bg-[var(--terra)] text-[#FFFDF8] shadow-[2px_2px_0_var(--border-ink)]"
                            : "bg-[var(--bg-band)] text-[var(--ink)]"
                        }`}
                      >
                        {opt === "wife" ? "Istri" : opt === "husband" ? "Suami" : "Tidak Ada"}
                      </button>
                    ))}
                  </div>
                  {spouse === "wife" && (
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="text-xs text-[var(--ink-muted)] font-mono font-bold">
                        Jumlah Istri:
                      </span>
                      {[1, 2, 3, 4].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setNumWives(num)}
                          className={`w-8 h-8 text-xs font-mono font-bold border border-[var(--border-ink)] ${
                            numWives === num
                              ? "bg-[#F2D68F] text-[#241A15]"
                              : "bg-[var(--bg-band)] text-[var(--ink)]"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-2 p-3 border-2 border-[var(--border-ink)] bg-[var(--bg-band)]">
                    <input
                      type="checkbox"
                      checked={hasFather}
                      onChange={(e) => setHasFather(e.target.checked)}
                    />
                    <span className="text-xs font-mono font-bold">Ayah Kandung</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 border-2 border-[var(--border-ink)] bg-[var(--bg-band)]">
                    <input
                      type="checkbox"
                      checked={hasMother}
                      onChange={(e) => setHasMother(e.target.checked)}
                    />
                    <span className="text-xs font-mono font-bold">Ibu Kandung</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="num-sons" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                      Anak Laki-laki (Ibn)
                    </label>
                    <input
                      id="num-sons"
                      type="number"
                      min={0}
                      value={numSons}
                      onChange={(e) => setNumSons(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 text-sm retro-input font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="num-daughters" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                      Anak Perempuan (Bint)
                    </label>
                    <input
                      id="num-daughters"
                      type="number"
                      min={0}
                      value={numDaughters}
                      onChange={(e) => setNumDaughters(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-3 py-2 text-sm retro-input font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 retro-card space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-serif italic font-bold text-[var(--ink)]">
                    Hasil Pembagian Waris
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 retro-btn-mustard text-xs font-mono font-bold"
                  >
                    {copied ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? "Tersalin!" : "Salin Hasil"}</span>
                  </button>
                </div>

                <div className="divide-y-2 divide-dashed divide-[var(--border-ink)]/40">
                  {shares.map((sh, idx) => (
                    <div key={idx} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[var(--ink)]">{sh.waris}</span>
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
                            {sh.furudh}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">{sh.notes}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-bold text-[var(--terra)]">
                          Rp {Math.round(sh.nominal).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t-2 border-[var(--border-ink)] flex justify-between items-center text-xs font-mono">
                  <span className="font-bold text-[var(--ink-muted)]">Total Terbagi:</span>
                  <span className="font-bold text-[var(--ink)]">
                    Rp {shares.reduce((acc, s) => acc + s.nominal, 0).toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="p-4 retro-ticket text-xs text-[var(--ink)] flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[var(--terra)]" aria-hidden="true" />
                  <p>
                    Perhitungan didasarkan pada madzhab Syafi&apos;i. Untuk kasus khusus (Aul, Radd, Ghorrowain, Kalalah), disarankan bermusyawarah dengan asatidz ahli faraidh.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 retro-card space-y-5">
                <h2 className="text-base font-bold font-serif flex items-center gap-2 text-[var(--ink)]">
                  <Coins className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                  <span>1. Nisab &amp; Nilai Acuan Emas</span>
                </h2>

                <div>
                  <label htmlFor="gold-price" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Harga Emas Murni Saat Ini (Rp / Gram)
                  </label>
                  <input
                    id="gold-price"
                    type="number"
                    value={goldPrice}
                    onChange={(e) => setGoldPrice(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                  <p className="text-[11px] text-[var(--ink-muted)] mt-1.5 font-mono font-bold">
                    Nisab Zakat Mal (85 Gram Emas): Rp {nisabNominal.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="p-6 retro-card space-y-5">
                <h2 className="text-base font-bold font-serif flex items-center gap-2 text-[var(--ink)]">
                  <Coins className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                  <span>2. Harta Tabungan &amp; Usaha (1 Haul)</span>
                </h2>

                <div>
                  <label htmlFor="cash-asset" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Uang Tunai, Tabungan, Deposito (Rp)
                  </label>
                  <input
                    id="cash-asset"
                    type="number"
                    value={cashAsset}
                    onChange={(e) => setCashAsset(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="business-asset" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Aset Perniagaan / Nilai Barang Dagangan (Rp)
                  </label>
                  <input
                    id="business-asset"
                    type="number"
                    value={businessAsset}
                    onChange={(e) => setBusinessAsset(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="gold-grams" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Emas Simpanan Tidak Dipakai (Gram)
                  </label>
                  <input
                    id="gold-grams"
                    type="number"
                    value={goldAssetGrams}
                    onChange={(e) => setGoldAssetGrams(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="short-debt" className="block text-xs font-mono font-bold text-[var(--ink-muted)] mb-1">
                    Hutang Jatuh Tempo Tahun Ini (Pengurang) (Rp)
                  </label>
                  <input
                    id="short-debt"
                    type="number"
                    value={shortTermDebt}
                    onChange={(e) => setShortTermDebt(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm retro-input font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="p-6 retro-card space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-serif italic font-bold text-[var(--ink)]">
                    Hasil Kalkulasi Zakat Mal
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 retro-btn-mustard text-xs font-mono font-bold"
                  >
                    {copied ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? "Tersalin!" : "Salin Ringkasan"}</span>
                  </button>
                </div>

                <div className="p-4 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] space-y-3 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Nisab Acuan:</span>
                    <span className="font-bold text-[var(--ink)]">
                      Rp {nisabNominal.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Total Harta Kena Zakat:</span>
                    <span className="font-bold text-[var(--ink)]">
                      Rp {totalZakatAsset.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[var(--border-ink)]/40">
                    <span className="font-sans font-bold text-[var(--ink)]">Status Kewajiban:</span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold border border-[var(--border-ink)] ${
                        isZakatObligatory
                          ? "bg-[var(--petrol)] text-[#FFFDF8]"
                          : "bg-[#F2D68F] text-[#241A15]"
                      }`}
                    >
                      {isZakatObligatory ? "WAJIB ZAKAT" : "BELUM WAJIB ZAKAT"}
                    </span>
                  </div>
                </div>

                <div className="p-5 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] shadow-[4px_4px_0_#241A15] text-center space-y-1">
                  <span className="text-xs font-mono font-bold">
                    Besaran Zakat yang Harus Dikeluarkan (2.5%)
                  </span>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-[#241A15]">
                    Rp {Math.round(zakatToPay).toLocaleString("id-ID")}
                  </div>
                  {!isZakatObligatory && (
                    <p className="text-[11px] text-[#574337] pt-1 font-medium">
                      Harta belum memenuhi batas nisab 85 gram emas.
                    </p>
                  )}
                </div>

                <div className="p-4 retro-ticket text-xs text-[var(--ink)] space-y-1">
                  <div className="flex items-center gap-1.5 font-bold font-mono">
                    <Info className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                    <span>Ketentuan Syariah:</span>
                  </div>
                  <p className="text-[var(--ink-muted)]">
                    Zakat Mal dikeluarkan setelah harta dimiliki genap satu tahun hijriyah (Haul) dan berada di atas nisab menurut qaul mu&apos;tamad.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
