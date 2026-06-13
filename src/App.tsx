import React, { useState, useEffect } from 'react';
import {
  ActiveTab,
  SummarizeHistory,
  ReminderHistory,
  FAQHistory,
  EmailHistory,
  MaterialItem
} from './types';

// Component Imports
import SummarizeView from './components/SummarizeView';
import ReminderView from './components/ReminderView';
import FAQView from './components/FAQView';
import EmailView from './components/EmailView';
import OrganizeView from './components/OrganizeView';

// Icon Imports
import {
  GraduationCap,
  FileText,
  Calendar,
  HelpCircle,
  Mail,
  Database,
  Layers,
  ChevronRight,
  Sparkles,
  Github,
  User,
  Clock,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initial material database seed data to look beautiful on first load
const SEED_MATERIALS: MaterialItem[] = [
  {
    id: "seed-1",
    dateAdded: "12/06/2026",
    mataKuliah: "Struktur Data & Algoritma",
    mingguKe: "Minggu ke-1",
    jenisMateri: "PPT",
    namaMateri: "Pengantar Notasi Asimtotik & Kompleksitas Larik (Big O)",
    linkAkses: "drive.google.com/sda-m1-intro"
  },
  {
    id: "seed-2",
    dateAdded: "12/06/2026",
    mataKuliah: "Basis Data",
    mingguKe: "Minggu ke-3",
    jenisMateri: "Reading",
    namaMateri: "Buku Silberschatz Bab 2: Desain Model Relasional",
    linkAkses: "drive.google.com/db-silber-c2"
  },
  {
    id: "seed-3",
    dateAdded: "12/06/2026",
    mataKuliah: "Sistem Operasi",
    mingguKe: "Minggu ke-4",
    jenisMateri: "Tugas",
    namaMateri: "Laporan Praktikum Simulasi Penjadwalan CPU (Thread & Process)",
    linkAkses: "gclassroom.univ.ac.id/assign/so-m4"
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('summarize');

  // Database / Storage states
  const [summarizeHistory, setSummarizeHistory] = useState<SummarizeHistory[]>([]);
  const [reminderHistory, setReminderHistory] = useState<ReminderHistory[]>([]);
  const [faqHistory, setFAQHistory] = useState<FAQHistory[]>([]);
  const [emailHistory, setEmailHistory] = useState<EmailHistory[]>([]);
  const [materialItems, setMaterialItems] = useState<MaterialItem[]>([]);

  // Time tracker for academic workspace feel
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load from local storage
  useEffect(() => {
    // 1. Notulen
    const savedSummaries = localStorage.getItem('pj_summaries');
    if (savedSummaries) setSummarizeHistory(JSON.parse(savedSummaries));

    // 2. Reminders
    const savedReminders = localStorage.getItem('pj_reminders');
    if (savedReminders) setReminderHistory(JSON.parse(savedReminders));

    // 3. FAQ
    const savedFAQs = localStorage.getItem('pj_faqs');
    if (savedFAQs) setFAQHistory(JSON.parse(savedFAQs));

    // 4. Emails
    const savedEmails = localStorage.getItem('pj_emails');
    if (savedEmails) setEmailHistory(JSON.parse(savedEmails));

    // 5. Materials
    const savedMaterials = localStorage.getItem('pj_materials');
    if (savedMaterials) {
      setMaterialItems(JSON.parse(savedMaterials));
    } else {
      // Use premium seed materials if none exists
      setMaterialItems(SEED_MATERIALS);
      localStorage.setItem('pj_materials', JSON.stringify(SEED_MATERIALS));
    }

    // Time ticker
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync helpers to localStorage
  const handleSaveSummary = (item: SummarizeHistory) => {
    const updated = [item, ...summarizeHistory];
    setSummarizeHistory(updated);
    localStorage.setItem('pj_summaries', JSON.stringify(updated));
  };
  const handleDeleteSummary = (id: string) => {
    const updated = summarizeHistory.filter(x => x.id !== id);
    setSummarizeHistory(updated);
    localStorage.setItem('pj_summaries', JSON.stringify(updated));
  };

  const handleSaveReminder = (item: ReminderHistory) => {
    const updated = [item, ...reminderHistory];
    setReminderHistory(updated);
    localStorage.setItem('pj_reminders', JSON.stringify(updated));
  };
  const handleDeleteReminder = (id: string) => {
    const updated = reminderHistory.filter(x => x.id !== id);
    setReminderHistory(updated);
    localStorage.setItem('pj_reminders', JSON.stringify(updated));
  };

  const handleSaveFAQ = (item: FAQHistory) => {
    const updated = [item, ...faqHistory];
    setFAQHistory(updated);
    localStorage.setItem('pj_faqs', JSON.stringify(updated));
  };
  const handleDeleteFAQ = (id: string) => {
    const updated = faqHistory.filter(x => x.id !== id);
    setFAQHistory(updated);
    localStorage.setItem('pj_faqs', JSON.stringify(updated));
  };

  const handleSaveEmail = (item: EmailHistory) => {
    const updated = [item, ...emailHistory];
    setEmailHistory(updated);
    localStorage.setItem('pj_emails', JSON.stringify(updated));
  };
  const handleDeleteEmail = (id: string) => {
    const updated = emailHistory.filter(x => x.id !== id);
    setEmailHistory(updated);
    localStorage.setItem('pj_emails', JSON.stringify(updated));
  };

  const handleAddMaterials = (newItems: MaterialItem[]) => {
    const updated = [...newItems, ...materialItems];
    setMaterialItems(updated);
    localStorage.setItem('pj_materials', JSON.stringify(updated));
  };
  const handleDeleteMaterial = (id: string) => {
    const updated = materialItems.filter(x => x.id !== id);
    setMaterialItems(updated);
    localStorage.setItem('pj_materials', JSON.stringify(updated));
  };
  const handleClearMaterials = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua baris materi dari database?')) {
      setMaterialItems([]);
      localStorage.setItem('pj_materials', JSON.stringify([]));
    }
  };

  // Sidebar task cards setup
  const TABS_CONFIG = [
    {
      id: 'summarize' as ActiveTab,
      title: 'Notulensi Rapat',
      desc: 'Rangkum chat & diskusi kelompok',
      icon: FileText,
      badge: summarizeHistory.length > 0 ? `${summarizeHistory.length} Sesi` : null,
      color: 'border-l-indigo-500 text-indigo-600 bg-indigo-50/40'
    },
    {
      id: 'reminders' as ActiveTab,
      title: 'Pengingat Tugas',
      desc: 'Automasi H-3, H-1, & Hari-H',
      icon: Calendar,
      badge: reminderHistory.length > 0 ? `${reminderHistory.length} Tugas` : 'Deadline',
      color: 'border-l-amber-500 text-amber-600 bg-amber-50/30'
    },
    {
      id: 'faq' as ActiveTab,
      title: 'Template FAQ',
      desc: 'Jawaban instan ramah & rapi',
      icon: HelpCircle,
      badge: faqHistory.length > 0 ? `${faqHistory.length} Shortcut` : null,
      color: 'border-l-teal-500 text-teal-600 bg-teal-50/30'
    },
    {
      id: 'email' as ActiveTab,
      title: 'Surel Formal Dosen',
      desc: 'Izin sakit, susulan, & jadwal',
      icon: Mail,
      badge: emailHistory.length > 0 ? `${emailHistory.length} Draf` : 'Baku',
      color: 'border-l-rose-500 text-rose-600 bg-rose-50/30'
    },
    {
      id: 'organize' as ActiveTab,
      title: 'Materi Belajar',
      desc: 'Simpan file, silabus, & link drive',
      icon: Database,
      badge: `${materialItems.length} File`,
      color: 'border-l-emerald-500 text-emerald-600 bg-emerald-50/30'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Academic Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100/80 backdrop-blur-md px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-left">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-200">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Asisten Administrasi PJ Kelas</h1>
              <p className="text-xs text-slate-500 font-medium">Ruang Kerja Koordinator Akademik & Kelompok Mahasiswa</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 self-start md:self-auto">
            {/* Widget Jam Kuliah */}
            <div className="bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-lg text-slate-600 text-xs font-mono flex items-center space-x-2">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
              </span>
            </div>

            {/* Role indicator widget */}
            <div className="bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg text-indigo-700 text-xs font-semibold flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5" />
              <span>Akun PJ Kelas</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Kolom Kiri: Sidebar Bento Tab Selectors */}
          <div className="col-span-1 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Menu Kerja Administrasi</p>
              
              <div className="space-y-1.5">
                {TABS_CONFIG.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border-l-4 border-transparent hover:bg-slate-50 text-left transition-all group ${
                        isActive
                          ? `bg-slate-800 text-white border-l-indigo-600 block shadow-sm`
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`p-1.5 rounded-lg transition-colors ${
                          isActive ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-xs font-bold leading-tight">{tab.title}</p>
                          <p className={`text-[10px] mt-0.5 leading-none ${
                            isActive ? 'text-slate-300' : 'text-slate-400'
                          }`}>
                            {tab.desc}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        {tab.badge && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                            isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {tab.badge}
                          </span>
                        )}
                        <ChevronRight className={`w-3.5 h-3.5 text-slate-300 transition-transform ${
                          isActive ? 'text-slate-100 transform translate-x-0.5' : 'group-hover:translate-x-0.5'
                        }`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Tips Widget */}
            <div className="bg-linear-to-br from-indigo-900 to-indigo-800 text-indigo-100 rounded-2xl p-5 shadow-sm text-left">
              <div className="flex items-center space-x-2 text-amber-400 mb-2">
                <Sparkles className="w-4 h-4" />
                <h4 className="font-bold text-xs uppercase tracking-wider">Tips Otomasi AI</h4>
              </div>
              <p className="text-[11px] leading-relaxed text-indigo-200">
                Gunakan asisten di sebelah kanan untuk menyederhanakan tugas administrasi berulang Anda. Setelah hasil draf keluar, klik tombol <strong>Salin</strong> lalu bagikan langsung lewat grup WhatsApp kelas Anda atau kirim surel ke dosen.
              </p>
              <div className="mt-4 pt-3 border-t border-indigo-700/50 flex justify-between items-center text-[10px] text-indigo-300">
                <span>Model: Gemini 3.5 Flash</span>
                <span className="bg-indigo-700/60 text-indigo-200 px-1.5 py-0.5 rounded">Otomatis Aktif</span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Panel Kerja Aktif */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                {activeTab === 'summarize' && (
                  <SummarizeView
                    onSave={handleSaveSummary}
                    savedItems={summarizeHistory}
                    onDeleteHistory={handleDeleteSummary}
                  />
                )}

                {activeTab === 'reminders' && (
                  <ReminderView
                    onSave={handleSaveReminder}
                    savedItems={reminderHistory}
                    onDeleteHistory={handleDeleteReminder}
                  />
                )}

                {activeTab === 'faq' && (
                  <FAQView
                    onSave={handleSaveFAQ}
                    savedItems={faqHistory}
                    onDeleteHistory={handleDeleteFAQ}
                  />
                )}

                {activeTab === 'email' && (
                  <EmailView
                    onSave={handleSaveEmail}
                    savedItems={emailHistory}
                    onDeleteHistory={handleDeleteEmail}
                  />
                )}

                {activeTab === 'organize' && (
                  <OrganizeView
                    items={materialItems}
                    onAddItems={handleAddMaterials}
                    onDelete={handleDeleteMaterial}
                    onClearAll={handleClearMaterials}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Asisten Administrasi PJ Kelas. Penyelesaian administrasi kelas secara instan.</p>
          <div className="flex items-center space-x-1.5 font-medium text-slate-500">
            <span>Ditenagai oleh</span>
            <span className="bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] px-1.5 py-0.5 rounded font-mono">
              @google/genai (3.5-flash)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
