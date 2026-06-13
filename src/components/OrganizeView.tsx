import React, { useState } from 'react';
import { Database, Plus, Search, Filter, Sparkles, Trash2, Download, ExternalLink, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MaterialItem } from '../types';

interface OrganizeViewProps {
  items: MaterialItem[];
  onAddItems: (newItems: MaterialItem[]) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const SAMPLE_MESSY_INPUTS = [
  {
    label: "Pesan Koordinator Group Chat",
    text: "Halo kelas, ini kumpulan bahan Kemjar minggu 4 ya: ppt materi bisa ke https://drive.univ.ac.id/kemjar-m4-ppt , terus buku referensi bab 5 di https://drive.univ.ac.id/kemjar-refbook-c5 , sama draf latihan kuis di https://quizizz.univ.ac.id/kemjar-quiz-4. Jangan lupa tugas 1 dikumpul minggu depan link https://gclass.univ.ac.id/kemjar-tugas1"
  },
  {
    label: "Catatan Kasar Papan Tulis",
    text: "Struktur Data Pertemuan 1:\n- Slide pendahuluan: sda-ppt-p1.zip di Drive kelas\n- Tugas rancang pohon keputusan biner dikumpul minggu 2 link gclass/sda-tgs-pohon\n- Reading list: karangan Robert Lafore bab 1 kumpul di drive rujukan"
  }
];

export default function OrganizeView({ items, onAddItems, onDelete, onClearAll }: OrganizeViewProps) {
  // Extraction State
  const [messyInput, setMessyInput] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  // Manual Add State
  const [showManualForm, setShowManualForm] = useState(false);
  const [mataKuliah, setMataKuliah] = useState('');
  const [mingguKe, setMingguKe] = useState('');
  const [jenisMateri, setJenisMateri] = useState('PPT');
  const [namaMateri, setNamaMateri] = useState('');
  const [linkAkses, setLinkAkses] = useState('');

  // Search/Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCourse, setFilterCourse] = useState('Semua');
  const [filterType, setFilterType] = useState('Semua');

  // Load sample messy text
  const loadMessySample = (text: string) => {
    setMessyInput(text);
  };

  // Run AI Extraction Call
  const handleAIExtract = async () => {
    if (!messyInput.trim()) {
      setExtractError('Mohon masukkan teks kasar atau tautan berantakan terlebih dahulu.');
      return;
    }
    setExtractError('');
    setExtracting(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'organize',
          payload: { input: messyInput }
        })
      });

      const data = await response.json();
      if (response.ok && data.json && Array.isArray(data.json)) {
        const parsedItems: MaterialItem[] = data.json.map((x: any) => ({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          dateAdded: new Date().toLocaleDateString('id-ID'),
          mataKuliah: x.mataKuliah || 'Mata Kuliah Umum',
          mingguKe: x.mingguKe || 'Minggu tidak ditentukan',
          jenisMateri: x.jenisMateri || 'Lain-lain',
          namaMateri: x.namaMateri || 'Materi Belajar',
          linkAkses: x.linkAkses || '-'
        }));

        if (parsedItems.length === 0) {
          setExtractError('AI tidak dapat mengidentifikasi materi belajar di dalam teks Anda. Cobalah teks yang memiliki info materi dan link.');
        } else {
          onAddItems(parsedItems);
          setMessyInput('');
          setExtractError('');
        }
      } else {
        setExtractError(data.error || 'Ekstraksi AI gagal. Mohon periksa kembali teks masukan Anda.');
      }
    } catch (err) {
      console.error(err);
      setExtractError('Terjadi kesalahan koneksi saat memproses ekstraksi.');
    } finally {
      setExtracting(false);
    }
  };

  // Submit manual addition
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mataKuliah.trim() || !namaMateri.trim()) {
      alert('Mata kuliah dan nama materi wajib diisi!');
      return;
    }

    const newItem: MaterialItem = {
      id: Date.now().toString(),
      dateAdded: new Date().toLocaleDateString('id-ID'),
      mataKuliah,
      mingguKe: mingguKe || 'Minggu tidak ditentukan',
      jenisMateri,
      namaMateri,
      linkAkses: linkAkses || '-'
    };

    onAddItems([newItem]);
    
    // Reset Form
    setMataKuliah('');
    setMingguKe('');
    setJenisMateri('PPT');
    setNamaMateri('');
    setLinkAkses('');
    setShowManualForm(false);
  };

  // Get unique courses for filter dropdown
  const courses = ['Semua', ...Array.from(new Set(items.map((x) => x.mataKuliah)))];
  // Get unique material types
  const materialTypes = ['Semua', 'PPT', 'Tugas', 'Reading', 'Video', 'Catatan', 'Lain-lain'];

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.namaMateri.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mataKuliah.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mingguKe.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCourse = filterCourse === 'Semua' || item.mataKuliah === filterCourse;
    const matchesType = filterType === 'Semua' || item.jenisMateri.toLowerCase() === filterType.toLowerCase() || (filterType === 'Lain-lain' && !['PPT', 'Tugas', 'Reading', 'Video', 'Catatan'].includes(item.jenisMateri));

    return matchesSearch && matchesCourse && matchesType;
  });

  // Export to CSV helper
  const handleExportCSV = () => {
    if (items.length === 0) return;
    const headers = ['Mata Kuliah', 'Minggu ke-X', 'Jenis Materi', 'Nama Materi', 'Link Akses', 'Tanggal Ditambahkan'];
    const rows = items.map((x) => [
      x.mataKuliah,
      x.mingguKe,
      x.jenisMateri,
      x.namaMateri,
      x.linkAkses,
      x.dateAdded
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Database_Materi_Kuliah_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      {/* Kolom Kanan: Pengolah AI & Tambah */}
      <div className="lg:col-span-1 space-y-6">
        {/* Box Ekstraksi AI */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex items-center space-x-2 text-indigo-600 mb-4">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-sm text-slate-800">Ekstraksi Tautan AI (Cepat)</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Tempel tumpukan chat berisi tautan Google Drive, catatan materi acak, atau silabus berantakan. AI akan menguraikan dan membaginya ke baris database materi secara otomatis.
          </p>

          <div className="space-y-4">
            <textarea
              rows={5}
              placeholder="Jawabannya di link drive.google.com/test-sda, PPT bab 1 di drive.univ.ac.id/slide-1..."
              className="w-full text-xs p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-sans transition"
              value={messyInput}
              onChange={(e) => setMessyInput(e.target.value)}
            />

            {/* Presets */}
            <div className="flex flex-wrap gap-2">
              <span className="text-[10px] text-slate-400 self-center">Contoh Kebutuhan:</span>
              {SAMPLE_MESSY_INPUTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadMessySample(sample.text)}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded transition"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {extractError && (
              <div className="text-[11px] text-rose-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                {extractError}
              </div>
            )}

            <button
              type="button"
              disabled={extracting}
              onClick={handleAIExtract}
              className={`w-full flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-white font-medium text-xs transition-all shadow-xs ${
                extracting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{extracting ? 'Memproses Ekstraksi AI...' : 'Ekstrak & Tambahkan Otomatis'}</span>
            </button>
          </div>
        </div>

        {/* Box Input Manual */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-slate-800">Input Manual Baris Materi</h3>
            <button
              onClick={() => setShowManualForm(!showManualForm)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {showManualForm ? 'Tutup' : 'Buka Form'}
            </button>
          </div>

          {showManualForm && (
            <form onSubmit={handleManualSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-0.5">
                  Nama Mata Kuliah *
                </label>
                <input
                  type="text"
                  placeholder="Misal: Statistika Industri"
                  required
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                  value={mataKuliah}
                  onChange={(e) => setMataKuliah(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-0.5">
                    Minggu Pertemuan
                  </label>
                  <input
                    type="text"
                    placeholder="Minggu ke-X"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                    value={mingguKe}
                    onChange={(e) => setMingguKe(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-0.5">
                    Jenis Materi
                  </label>
                  <select
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 cursor-pointer transition select-none"
                    value={jenisMateri}
                    onChange={(e) => setJenisMateri(e.target.value)}
                  >
                    <option value="PPT">PPT</option>
                    <option value="Tugas">Tugas / Lab</option>
                    <option value="Reading">Reading / Buku</option>
                    <option value="Video">Video Rekaman</option>
                    <option value="Catatan">Catatan / Link Drive</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-0.5">
                  Judul / Deskripsi Materi *
                </label>
                <input
                  type="text"
                  placeholder="Misal: Log Pendayagunaan Distribusi Normal"
                  required
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                  value={namaMateri}
                  onChange={(e) => setNamaMateri(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-0.5">
                  Tautan / Link Akses
                </label>
                <input
                  type="text"
                  placeholder="drive.google.com/..."
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 transition"
                  value={linkAkses}
                  onChange={(e) => setLinkAkses(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-xl text-white font-medium text-xs bg-indigo-600 hover:bg-indigo-700 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Baris Materi</span>
              </button>
            </form>
          )}
          {!showManualForm && (
            <button
              onClick={() => setShowManualForm(true)}
              className="w-full py-2 border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl text-xs font-semibold text-slate-500 hover:text-indigo-600 flex items-center justify-center space-x-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Baris Manual</span>
            </button>
          )}
        </div>
      </div>

      {/* Kolom Kiri: Tabel Database */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          {/* Header Tabel */}
          <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-indigo-900">
              <Database className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-bold">Database & Pengorganisasian Materi Belajar</h2>
              <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                {items.length} Entri
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {items.length > 0 && (
                <>
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center space-x-1 text-xs bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition font-medium"
                    title="Export ke Excel / CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </button>
                  <button
                    onClick={onClearAll}
                    className="flex items-center space-x-1 text-xs bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Semua</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Cari & Filter Kontrol */}
          <div className="p-4 bg-white border-b border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari materi, matkul, minggu..."
                className="w-full text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Matkul */}
            <div className="flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-700 transition"
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
              >
                {courses.map((course, idx) => (
                  <option key={idx} value={course}>Matkul: {course}</option>
                ))}
              </select>
            </div>

            {/* Filter Jenis */}
            <div className="flex items-center space-x-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-700 transition"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                {materialTypes.map((type, idx) => (
                  <option key={idx} value={type}>Jenis: {type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabel Konten real */}
          <div className="overflow-x-auto">
            {filteredItems.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Database className="w-10 h-10 mx-auto text-slate-200 mb-2" />
                <p className="text-xs font-semibold">Tabel Database Kosong</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {items.length === 0
                    ? 'Masukkan materi pertama Anda secara manual atau pakai Ekstraksi AI.'
                    : 'Tidak ada data materi yang cocok dengan pencarian / filter.'}
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 uppercase text-[10px] font-bold tracking-wider text-slate-500 border-b border-slate-100">
                    <th className="py-3 px-4">Mata Kuliah</th>
                    <th className="py-3 px-4">Minggu</th>
                    <th className="py-3 px-4">Jenis</th>
                    <th className="py-3 px-4">Nama / Judul Materi</th>
                    <th className="py-3 px-4">Tautan</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-indigo-50/20 transition">
                      <td className="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">
                        {item.mataKuliah}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {item.mingguKe}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                            item.jenisMateri.toLowerCase() === 'ppt'
                              ? 'bg-amber-100 text-amber-800'
                              : item.jenisMateri.toLowerCase() === 'tugas'
                              ? 'bg-rose-100 text-rose-800'
                              : item.jenisMateri.toLowerCase() === 'reading'
                              ? 'bg-sky-100 text-sky-800'
                              : item.jenisMateri.toLowerCase() === 'video'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {item.jenisMateri}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate" title={item.namaMateri}>
                        {item.namaMateri}
                      </td>
                      <td className="py-3.5 px-4">
                        {item.linkAkses && item.linkAkses !== '-' ? (
                          <a
                            href={item.linkAkses.startsWith('http') ? item.linkAkses : `https://${item.linkAkses}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center space-x-1"
                          >
                            <span>Akses</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onDelete(item.id)}
                          className="text-slate-400 hover:text-rose-500 p-1 rounded-md transition"
                          title="Hapus baris ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
