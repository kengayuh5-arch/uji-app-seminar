import React, { useState } from 'react';
import { HelpCircle, Copy, Check, Sparkles, Trash2, History, Bookmark } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FAQHistory } from '../types';

interface FAQViewProps {
  onSave: (item: FAQHistory) => void;
  savedItems: FAQHistory[];
  onDeleteHistory: (id: string) => void;
}

const SAMPLE_FAQS = [
  {
    question: "Tugas Struktur Data dikumpul di mana dan format namanya apa ya?",
    reference: "Di Google Classroom paling lambat malam ini jam 23.59. Format file: [SDA_Tugas4_NIM_NamaSurat].pdf"
  },
  {
    question: "Link rekaman Zoom kuliah Statistika kemarin ada di mana?",
    reference: "Google Drive kelas subfolder 'Statistika_RekamanZoom'. Tautannya: https://drive.google.com/drive/folders/rec-stat-univ"
  },
  {
    question: "Bagaimana cara kalau mau izin susulan ujian tengah semester karena sakit?",
    reference: "Sesuai silabus bab 3 halaman 4: harus mengirim email formal ke dosen pengaku dengan lampiran surat sakit dokter maksimal 3 hari sejak ujian berlangsung, lalu cc ke PJ Kelas."
  }
];

export default function FAQView({ onSave, savedItems, onDeleteHistory }: FAQViewProps) {
  const [question, setQuestion] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!question.trim()) {
      setError('Mohon masukkan pertanyaan teman kelas terlebih dahulu.');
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
          type: 'faq',
          payload: { question, reference }
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data.text);
        
        onSave({
          id: Date.now().toString(),
          date: new Date().toLocaleString('id-ID'),
          question,
          reference,
          result: data.text
        });
      } else {
        setError(data.error || 'Gagal menyusun template jawaban FAQ.');
      }
    } catch (err: any) {
      setError('Terjadi masalah koneksi ke server.');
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri: Input */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <HelpCircle className="w-5 h-5 bg-indigo-50 p-1 rounded-sm" />
            <h2 className="text-lg font-semibold text-slate-800">3. Pembuat Jawaban FAQ (Shortcut Kelas)</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Lelah menjawab pertanyaan berulang yang sama di grup angkatan atau japri? Susun jawaban cepat (shortcut) berstruktur: <strong>Jawaban Langsung</strong> + <strong>Ulasan Dokumen Pendukung</strong> + <strong>Penutup Sopan</strong> untuk Anda simpan sebagai bank jawaban siap pakai.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pertanyaan Berulang dari Chat/Teman (Masukan) *
              </label>
              <input
                type="text"
                placeholder="Misal: Format penamaan tugas apa?"
                className="w-full text-sm px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Referensi Pendukung / Kebijakan Sebenarnya (Aturan/Link) *
              </label>
              <textarea
                rows={3}
                placeholder="Sebutkan aturan sebenarnya, format nama file, link Google Drive, atau letak file di grup agar template jawaban akurat..."
                className="w-full text-sm p-4 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-xs text-slate-400 self-center">Pertanyaan Umum:</span>
              {SAMPLE_FAQS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setQuestion(sample.question);
                    setReference(sample.reference);
                  }}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition font-medium"
                >
                  Contoh {idx + 1}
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
              <span>{loading ? 'Menyusun Jawaban...' : 'Buat Jawaban Template Rapi'}</span>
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
              className="bg-slate-900 text-slate-100 rounded-2xl p-6 shadow-lg border border-slate-800 text-left"
            >
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <Bookmark className="w-4 h-4 text-emerald-400" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Template / Shortcut Tersusun</p>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition font-medium"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin' : 'Salin Template'}</span>
                </button>
              </div>

              <div className="space-y-4 text-sm whitespace-pre-wrap leading-relaxed font-sans">
                {result}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Kolom Kanan: Shortcut Bank */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-800 mb-4 pb-2 border-b border-slate-50">
            <Bookmark className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-sm">Penyimpanan Balasan FAQ</h3>
          </div>

          {savedItems.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-xs">Belum ada template balasan disimpan.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-100 group transition text-left"
                >
                  <div className="flex justify-between items-start">
                    <p className="font-medium text-xs text-slate-800 line-clamp-2 pr-1">Q: {item.question}</p>
                    <button
                      onClick={() => onDeleteHistory(item.id)}
                      className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition p-0.5 shrink-0"
                      title="Hapus template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">{item.date}</span>
                  <button
                    onClick={() => {
                      setQuestion(item.question);
                      setReference(item.reference);
                      setResult(item.result);
                    }}
                    className="mt-2 text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Gunakan & Copy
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
