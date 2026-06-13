import React, { useState } from 'react';
import { FileText, Copy, Check, Sparkles, Trash2, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SummarizeHistory } from '../types';

interface SummarizeViewProps {
  onSave: (item: SummarizeHistory) => void;
  savedItems: SummarizeHistory[];
  onDeleteHistory: (id: string) => void;
}

const SAMPLE_INPUTS = [
  {
    label: "Diskusi Kelompok - Pembagian Tugas",
    text: "Rapat kelompok pemrog web 12 Juni. Andi bilang dia mau kerjain backend, Budi dapet tugas bikin frontend landing page sama login, trus Citra dapet bagian bikin database schema sama PPT persentasi minggu depan. Oiya, andi harus rampungin backend tgl 15. Budy target tgl 17. Desain database Citra paling lambat bsk tgl 13. Presentasi di kelas tgl 19 juni pagi jam 8. Kita sepakat pke react express postgresql."
  },
  {
    label: "Obrolan Grup Chat - Kerja Bakti & Atribut",
    text: "Soni: gaes bsk jam 9 kumpul di koridor ya kita bikin mading. Doni: ok siap, jgn lupa bawa karton asturo 3 warna, gunting, lem kertas. Ani: gw bsk telat dikit ya. Joni: buat lem sama gunting biar gw yg bawa. Rina: oiya madingnya hrus slesai bsk sabtu jam 5 sore kt asisten dosen. Anggarannya jgn lebih dr 50rb ya. Soni megang uang kas."
  }
];

export default function SummarizeView({ onSave, savedItems, onDeleteHistory }: SummarizeViewProps) {
  const [input, setInput] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) {
      setError('Mohon masukkan teks atau notulensi kasar terlebih dahulu.');
      return;
    }
    setError('');
    setLoading(true);
    setResult('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'summarize',
          payload: { input }
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data.text);
        
        // Auto generate title if empty
        const derivedTitle = title.trim() || `Notulen Rapat ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
        
        onSave({
          id: Date.now().toString(),
          date: new Date().toLocaleString('id-ID'),
          title: derivedTitle,
          rawInput: input,
          result: data.text
        });
      } else {
        setError(data.error || 'Gagal menghasilkan rangkuman. Silakan coba lagi.');
      }
    } catch (err: any) {
      setError('Terjadi kesalahan koneksi ke server.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = (text: string, label: string) => {
    setInput(text);
    setTitle(`Rangkuman: ${label}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri: Input */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <FileText className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-slate-800">1. Rangkum Notulensi Rapat / Diskusi</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Ubah rekaman teks kasar, hasil voice note (speech-to-text), atau chat obrolan kelompok kuliah Anda menjadi rangkuman terstruktur dengan format ketat <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">[Keputusan]</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">[Tugas]</code>, dan <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">[Deadline]</code>.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Judul Sesi Rapat / Diskusi (Opsional)
              </label>
              <input
                type="text"
                placeholder="Rapat Kelompok Pemrograman Web - Sprint 1"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Masukan Teks Kasar / Chat Log
              </label>
              <textarea
                rows={8}
                placeholder="Tempel catatan rapat berantakan atau salin chat dari grup WA di sini..."
                className="w-full text-sm p-4 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-sans transition"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </div>

            {/* Tombol Sample */}
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-400 self-center">Contoh Kasus:</span>
              {SAMPLE_INPUTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadSample(sample.text, sample.label)}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg transition"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="text-xs text-rose-500 bg-rose-50 p-3 rounded-lg border border-rose-100">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleGenerate}
              className={`w-full flex items-center justify-center space-x-2 py-3 rounded-xl text-white font-medium text-sm transition-all shadow-md ${
                loading
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/20'
              }`}
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>{loading ? 'Sedang Merangkum...' : 'Rangkum dengan AI'}</span>
            </button>
          </div>
        </div>

        {/* Hasil Output */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-lg border border-slate-800"
            >
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Hasil Rangkuman Terstruktur</p>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition font-medium"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin!' : 'Salin Hasil'}</span>
                </button>
              </div>

              <div className="prose prose-invert max-w-none text-slate-100 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                {result}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Kolom Kanan: Riwayat */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-800 mb-4 pb-2 border-b border-slate-50">
            <History className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-sm">Riwayat Rangkuman</h3>
          </div>

          {savedItems.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-xs">Belum ada riwayat rangkuman rapat.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-100 group transition text-left"
                >
                  <div className="flex justify-between items-start">
                    <p className="font-medium text-xs text-slate-800 line-clamp-1">{item.title}</p>
                    <button
                      onClick={() => onDeleteHistory(item.id)}
                      className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition p-0.5"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">{item.date}</span>
                  <button
                    onClick={() => {
                      setInput(item.rawInput);
                      setTitle(item.title);
                      setResult(item.result);
                    }}
                    className="mt-2 text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Muat Ulang Sesi & Hasil
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
