import React, { useState } from 'react';
import { Calendar, Copy, Check, Sparkles, Trash2, History, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ReminderHistory } from '../types';

interface ReminderViewProps {
  onSave: (item: ReminderHistory) => void;
  savedItems: ReminderHistory[];
  onDeleteHistory: (id: string) => void;
}

const SAMPLE_TASKS = [
  {
    subject: "Struktur Data & Algoritma",
    taskName: "Pembuatan Program Binary Search Tree",
    deadline: "Senin, 15 Juni 2026 jam 23:59 WIB",
    link: "https://gclassroom.univ.ac.id/assign/sda-bst-04",
    notes: "Pengumpulan dalam bentuk file ZIP berisi kode sumber .cpp dan laporan PDF."
  },
  {
    subject: "Bahasa Inggris Akademik",
    taskName: "Ulasan Jurnal Internasional (Review)",
    deadline: "Kamis, 18 Juni 2026 jam 13:00 WIB",
    link: "-",
    notes: "Review minimal 3 halaman. Dikumpulkan lewat perwakilan kelas (email PJ)."
  }
];

export default function ReminderView({ onSave, savedItems, onDeleteHistory }: ReminderViewProps) {
  const [subject, setSubject] = useState('');
  const [taskName, setTaskName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [link, setLink] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  
  const [copiedH3, setCopiedH3] = useState(false);
  const [copiedH1, setCopiedH1] = useState(false);
  const [copiedH0, setCopiedH0] = useState(false);

  const handleGenerate = async () => {
    if (!subject.trim() || !taskName.trim() || !deadline.trim()) {
      setError('Mohon masukkan nama mata kuliah, nama tugas, dan tenggat waktu.');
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
          type: 'reminders',
          payload: { subject, taskName, deadline, link: link || '-', notes }
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data.text);
        
        onSave({
          id: Date.now().toString(),
          date: new Date().toLocaleString('id-ID'),
          subject,
          taskName,
          deadline,
          link,
          notes,
          result: data.text
        });
      } else {
        setError(data.error || 'Gagal membuat pesan pengingat.');
      }
    } catch (err: any) {
      setError('Terjadi kesalahan jaringan.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (sample: typeof SAMPLE_TASKS[0]) => {
    setSubject(sample.subject);
    setTaskName(sample.taskName);
    setDeadline(sample.deadline);
    setLink(sample.link);
    setNotes(sample.notes);
  };

  // Helper to extract H-3, H-1, Hari-H blocks
  const parseResult = () => {
    if (!result) return { h3: '', h1: '', h0: '' };
    
    const parts = result.split(/=== PENGINGAT (?:H-3|H-1|HARI-H) ===/i);
    // Usually parts would be: [empty/intro, H3 content, H1 content, H0 content]
    // Let's do a safer search mapping.
    
    let h3 = '';
    let h1 = '';
    let h0 = '';

    const matchH3 = result.match(/=== PENGINGAT H-3 ===\s*([\s\S]*?)(?==== PENGINGAT H-1 ===|=== PENGINGAT HARI-H ===|$)/i);
    const matchH1 = result.match(/=== PENGINGAT H-1 ===\s*([\s\S]*?)(?==== PENGINGAT H-3 ===|=== PENGINGAT HARI-H ===|$)/i);
    const matchH0 = result.match(/=== PENGINGAT HARI-H ===\s*([\s\S]*?)(?==== PENGINGAT H-3 ===|=== PENGINGAT H-1 ===|$)/i);

    if (matchH3) h3 = matchH3[1].trim();
    if (matchH1) h1 = matchH1[1].trim();
    if (matchH0) h0 = matchH0[1].trim();

    // Fallback if formatting was not exactly matching patterns
    if (!h3 && !h1 && !h0) {
      h3 = result; // put all in H3 box
    }

    return { h3, h1, h0 };
  };

  const { h3, h1, h0 } = parseResult();

  const handleCopyText = (text: string, setCopiedState: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kanan: Inputs */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <Calendar className="w-5 h-5 bg-indigo-50 p-1 rounded-sm" />
            <h2 className="text-lg font-semibold text-slate-800 font-sans">2. Pelacak Teenggat & Penyusun Pengingat</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Buat otomatis draf pengingat untuk disebarkan ke grup kelas berupa draf H-3, H-1, dan Hari-H sesuai aturan kesopanan mahasiswa namun tetap tegas menegakkan kedisiplinan tenggat tugas.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                placeholder="Misal: Keamanan Jaringan"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Deskripsi / Nama Tugas *
              </label>
              <input
                type="text"
                placeholder="Misal: Laporan Praktikum Modul 3"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tenggat Pengumpulan (Tanggal & Jam) *
              </label>
              <input
                type="text"
                placeholder="Misal: Jumat, 12 Juni 2026 jam 23:59 WIB"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tautan / Link Pengumpulan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Misal: https://e-learning.univ.ac.id/..."
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Catatan / Instruksi Khusus Tambahan (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Misal: File diunggah dengan format PDF_NIM_Nama. Max size 10MB..."
              className="w-full text-sm p-4 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Tombol Load Sample */}
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="text-xs text-slate-400 self-center">Muat Contoh Tugas:</span>
            {SAMPLE_TASKS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadSample(sample)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg transition"
              >
                {sample.subject}
              </button>
            ))}
          </div>

          {error && (
            <div className="text-xs text-rose-500 bg-rose-50 p-3 rounded-lg border border-rose-100 mb-4">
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
            <span>{loading ? 'Menyusun Pengingat...' : 'Susun 3 Versi Pengingat'}</span>
          </button>
        </div>

        {/* Hasil Pengingat */}
        {result && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Hasil Pengingat Rapi WhatsApp</h3>
            
            <div className="grid grid-cols-1 gap-6">
              {/* Box H-3 */}
              {h3 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-50 rounded-2xl border border-slate-200 p-5 shadow-xs"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-amber-100 text-amber-800 font-semibold px-2.5 py-1 rounded-md text-xs">
                      1. Pengingat H-3 (3 Hari Sebelum)
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyText(h3, setCopiedH3)}
                        className="flex items-center space-x-1 text-xs bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        {copiedH3 ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedH3 ? 'Tersalin' : 'Salin Pesan'}</span>
                      </button>
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(h3)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        <Send className="w-3 h-3" />
                        <span>Kirim WA</span>
                      </a>
                    </div>
                  </div>
                  <div className="text-sm bg-white rounded-lg p-4 border border-slate-100 text-slate-700 whitespace-pre-wrap font-sans block select-all">
                    {h3}
                  </div>
                </motion.div>
              )}

              {/* Box H-1 */}
              {h1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-50 rounded-2xl border border-slate-200 p-5 shadow-xs"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-orange-100 text-orange-800 font-semibold px-2.5 py-1 rounded-md text-xs">
                      2. Pengingat H-1 (1 Hari Sebelum)
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyText(h1, setCopiedH1)}
                        className="flex items-center space-x-1 text-xs bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        {copiedH1 ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedH1 ? 'Tersalin' : 'Salin Pesan'}</span>
                      </button>
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(h1)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        <Send className="w-3 h-3" />
                        <span>Kirim WA</span>
                      </a>
                    </div>
                  </div>
                  <div className="text-sm bg-white rounded-lg p-4 border border-slate-100 text-slate-700 whitespace-pre-wrap font-sans block select-all">
                    {h1}
                  </div>
                </motion.div>
              )}

              {/* Box Hari-H */}
              {h0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-50 rounded-2xl border border-slate-200 p-5 shadow-xs"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-rose-100 text-rose-800 font-semibold px-2.5 py-1 rounded-md text-xs">
                      3. Pengingat Hari-H (Tenggat Pengumpulan)
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleCopyText(h0, setCopiedH0)}
                        className="flex items-center space-x-1 text-xs bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        {copiedH0 ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedH0 ? 'Tersalin' : 'Salin Pesan'}</span>
                      </button>
                      <a
                        href={`https://api.whatsapp.com/send?text=${encodeURIComponent(h0)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition font-medium"
                      >
                        <Send className="w-3 h-3" />
                        <span>Kirim WA</span>
                      </a>
                    </div>
                  </div>
                  <div className="text-sm bg-white rounded-lg p-4 border border-slate-100 text-slate-700 whitespace-pre-wrap font-sans block select-all">
                    {h0}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Kolom Kiri: Riwayat */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-800 mb-4 pb-2 border-b border-slate-50">
            <History className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-sm">Riwayat Pengingat</h3>
          </div>

          {savedItems.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-xs">Belum ada tugas terdaftar dalam pengingat.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-100 group transition text-left"
                >
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-xs text-indigo-700 line-clamp-1">{item.subject}</p>
                    <button
                      onClick={() => onDeleteHistory(item.id)}
                      className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition p-0.5"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-medium text-[11px] text-slate-600 line-clamp-1 mt-0.5">{item.taskName}</p>
                  <span className="text-[10px] text-slate-400 block mt-1">Tenggat: {item.deadline}</span>
                  <button
                    onClick={() => {
                      setSubject(item.subject);
                      setTaskName(item.taskName);
                      setDeadline(item.deadline);
                      setLink(item.link);
                      setNotes(item.notes);
                      setResult(item.result);
                    }}
                    className="mt-2 text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                  >
                    Muat Data & Pesan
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
