import React, { useState } from 'react';
import { Mail, Copy, Check, Sparkles, Trash2, History, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EmailHistory } from '../types';

interface EmailViewProps {
  onSave: (item: EmailHistory) => void;
  savedItems: EmailHistory[];
  onDeleteHistory: (id: string) => void;
}

const TEMPLATE_INTENTS = [
  {
    label: "Izin Sakit",
    purpose: "Saya ingin memohon izin tidak mengikuti perkuliahan karena kondisi kesehatan saya menurun (demam tinggi) sejak kemarin malam dan diharuskan istirahat oleh dokter.",
    hasAttachment: true
  },
  {
    label: "Menanyakan Jadwal",
    purpose: "Sebagai koordinator kelas, saya bermaksud menanyakan konfirmasi jadwal kuliah pengganti untuk kelas yang kosong pada Senin kemarin.",
    hasAttachment: false
  },
  {
    label: "Perpanjangan Tugas",
    purpose: "Memohon perpanjangan waktu pengumpulan proyek akhir kelompok karena server repositori kampus terdeteksi mengalami pemeliharaan (downtime) mendadak tadi sore.",
    hasAttachment: true
  }
];

export default function EmailView({ onSave, savedItems, onDeleteHistory }: EmailViewProps) {
  const [purpose, setPurpose] = useState('');
  const [studentName, setStudentName] = useState('');
  const [nim, setNim] = useState('');
  const [lecturerName, setLecturerName] = useState('');
  const [subject, setSubject] = useState('');
  const [hasAttachment, setHasAttachment] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!purpose.trim()) {
      setError('Mohon tuliskan inti pesan/maksud email Anda terlebih dahulu.');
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
          type: 'email',
          payload: {
            purpose,
            studentName: studentName || undefined,
            nim: nim || undefined,
            lecturerName: lecturerName || undefined,
            subject: subject || undefined,
            hasAttachment
          }
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data.text);
        
        onSave({
          id: Date.now().toString(),
          date: new Date().toLocaleString('id-ID'),
          purpose,
          studentName,
          nim,
          lecturerName,
          subject,
          hasAttachment,
          result: data.text
        });
      } else {
        setError(data.error || 'Gagal menyusun draf email formal.');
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

  const applyIntent = (intent: typeof TEMPLATE_INTENTS[0]) => {
    setPurpose(intent.purpose);
    setHasAttachment(intent.hasAttachment);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Kolom Kiri: Form */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <Mail className="w-5 h-5 bg-indigo-50 p-1 rounded-sm" />
            <h2 className="text-lg font-semibold text-slate-800">4. Penyusun Draf Email Formal ke Dosen</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Dosen sangat menghargai kesopanan dan tata krama komunikasi. Susun draf email formal Anda dengan tata bahasa baku Bahasa Indonesia (EYD) yang diakui dengan mencakup <strong>Salam pembuka</strong>, <strong>Tujuan & Identitas</strong>, <strong>Detail Maksud</strong>, serta <strong>Penutup Santun</strong>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Mahasiswa / PJ (Identitas)
              </label>
              <input
                type="text"
                placeholder="Misal: Bagas Rahardjo"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Induk Mahasiswa (NIM)
              </label>
              <input
                type="text"
                placeholder="Misal: 10121098"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Dosen Pengampu & Gelar
              </label>
              <input
                type="text"
                placeholder="Misal: Prof. Dr. Ir. Budi Santoso, M.T."
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={lecturerName}
                onChange={(e) => setLecturerName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Mata Kuliah Terkait
              </label>
              <input
                type="text"
                placeholder="Misal: Jaringan Komputer Lanskap"
                className="w-full text-sm px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Inti / Maksud Mengirim Email (Tulis Sedetail Mungkin) *
            </label>
            <textarea
              rows={4}
              placeholder="Tulis alasan, misalnya: izin sakit dari dokter karena demam, menanyakan kelas kosong, meminta perpanjangan pengumpulan tugas karena kendala tim..."
              className="w-full text-sm p-4 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 mb-5">
            <span className="text-xs text-slate-400 self-center">Kasus Pembuka:</span>
            {TEMPLATE_INTENTS.map((intent, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyIntent(intent)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition font-medium"
              >
                {intent.label}
              </button>
            ))}
          </div>

          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="hasAttachment"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              checked={hasAttachment}
              onChange={(e) => setHasAttachment(e.target.checked)}
            />
            <label htmlFor="hasAttachment" className="ml-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
              Menghubungkan Berkas Lampiran (Pesan pembantu seperti lampiran surat sakit, foto kendala sistem, dll)
            </label>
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
            <span>{loading ? 'Menyusun Surat Elektronik...' : 'Buat Draf Email Formal'}</span>
          </button>
        </div>

        {/* Hasil Draf */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl p-6 shadow-lg text-left"
            >
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="p-1.5 bg-slate-800 rounded-md">
                    <Mail className="w-4 h-4 text-indigo-400" />
                  </span>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Draf Surel Siap Kirim</p>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition font-medium"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin' : 'Salin Draf'}</span>
                </button>
              </div>

              <div className="prose prose-invert max-w-none text-slate-100 text-sm whitespace-pre-wrap font-sans leading-relaxed">
                {result}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Kolom Kanan: Penyimpanan Riwayat */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-800 mb-4 pb-2 border-b border-slate-50">
            <History className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-sm">Riwayat Email Draf</h3>
          </div>

          {savedItems.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-xs">Belum ada email yang diarsipkan.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-100 group transition text-left"
                >
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-xs text-slate-800 line-clamp-1">Maksud: {item.purpose}</p>
                    <button
                      onClick={() => onDeleteHistory(item.id)}
                      className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition p-0.5 shrink-0"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Dosen: {item.lecturerName || 'Tidak ditentukan'}</p>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{item.date}</span>
                  <button
                    onClick={() => {
                      setPurpose(item.purpose);
                      setStudentName(item.studentName);
                      setNim(item.nim);
                      setLecturerName(item.lecturerName);
                      setSubject(item.subject);
                      setHasAttachment(item.hasAttachment);
                      setResult(item.result);
                    }}
                    className="mt-2 text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer animate-fade-in"
                  >
                    Muat Ulang Form & Draf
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
