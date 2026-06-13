import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // Initialize Gemini AI securely
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API router goes here FIRST
  app.post("/api/generate", async (req, res) => {
    try {
      const { type, payload } = req.body;

      if (!type || !payload) {
        return res.status(400).json({ error: "Missing type or payload" });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is not defined on the server" });
      }

      const systemInstruction = "Anda adalah asisten cerdas untuk Penanggung Jawab (PJ) Kelas dan Koordinator Kelompok di Universitas di Indonesia. Anda ramah, formal, adaptif, dan selalu mematuhi instruksi penulisan Bahasa Indonesia dengan sangat baik.";
      let prompt = "";

      if (type === "summarize") {
        prompt = `Anda adalah seorang asisten Penanggung Jawab (PJ) Kelas berkemampuan tinggi. Tugas Anda adalah merangkum teks masukan (notulensi kasar, chat grup, transkrip) menjadi rangkuman rapat atau diskusi kelompok yang sangat rapi dan formal.

Gunakan struktur output di bawah ini secara persis dan ketat (hindari tambahan kalimat pengantar atau penutup selain bagian ini):

[Keputusan]
- (Daftar keputusan yang diambil selama rapat/diskusi)

[Tugas]
- (Daftar tugas/action items yang harus dikerjakan lengkap dengan siapa penanggung jawabnya jika ada)

[Deadline]
- (Daftar batas waktu penting dari masing-masing tugas)

Aturan:
1. Harus menggunakan bahasa Indonesia formal yang baku dan runtut. Hindari bahasa gaul, santai, atau slang.
2. Sampaikan dalam bentuk poin-poin ringkas dan jelas.
3. Jika informasi tertentu tidak ditemukan (misal: tidak ada deadline), tulis "-" di bawah kategori tersebut. Jangan menghilangkan kategori tersebut.

Masukan teks kasar:
"${payload.input}"`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction
          }
        });

        return res.json({ text: response.text });

      } else if (type === "reminders") {
        prompt = `Anda adalah asisten Penanggung Jawab (PJ) Kelas. Tolong buatkan konsep pengingat tugas (deadline tracking) berdasarkan jadwal atau catatan tugas dari dosen untuk disebarkan di grup kelas (seperti grup WhatsApp).

Anda harus menghasilkan 3 draf pesan sekaligus:
1. Pengingat H-3 (3 Hari Sebelum Batas Waktu)
2. Pengingat H-1 (1 Hari Sebelum Batas Waktu)
3. Pengingat Hari-H (Hari Pengumpulan)

Gunakan struktur output di bawah ini secara persis (ganti yang di dalam kurung siku dengan informasi sesuai konteks):

=== PENGINGAT H-3 ===
[Isi pesan pengingat 3 hari sebelum deadline. Nada bicara sopan namun tegas. Cantumkan info mata kuliah, rincian tugas secara jelas, batas pengumpulan, dan tautan pengumpulan jika ada.]

=== PENGINGAT H-1 ===
[Isi pesan pengingat 1 hari sebelum deadline. Nada bicara sopan, mengingatkan waktu yang tersisa sudah terbatas, memacu teman-teman agar segera menyelesaikan, dan cantumkan tautan pengumpulan jika ada.]

=== PENGINGAT HARI-H ===
[Isi pesan pengingat hari pengumpulan. Nada bicara sopan namun tegas, mengingatkan bahwa hari ini adalah tenggat pengumpulan terakhir beserta jamnya, ajak untuk segera mengumpulkan sebelum terlambat, dan cantumkan tautan pengumpulan jika ada.]

Aturan:
- Gunakan Bahasa Indonesia yang sopan namun tegas.
- Jika ada tautan pengumpulan yang disertakan dalam masukan, lampirkan kembali tautan tersebut di setiap draf pesan.
- Rinci nama mata kuliah, jenis tugas, dan jam batas pengumpulan dengan jelas.

Masukan:
Nama Mata Kuliah: ${payload.subject || "Tidak ditentukan"}
Nama Tugas: ${payload.taskName || "Tidak ditentukan"}
Tenggat Waktu (Tanggal & Jam): ${payload.deadline || "Tidak ditentukan"}
Tautan Pengumpulan (bila ada): ${payload.link || "Tidak ditentukan"}
Catatan/Pesan Tambahan: ${payload.notes || "Tidak ada"}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction
          }
        });

        return res.json({ text: response.text });

      } else if (type === "faq") {
        prompt = `Anda adalah asisten Penanggung Jawab (PJ) Kelas. Anda sering ditanyakan pertanyaan berulang (FAQ) oleh teman sekelas Anda. Buat draf jawaban template instan (shortcut) yang ramah dan informatif.

Jawaban harus memiliki struktur persis sebagai berikut:
1. Jawaban Langsung (Menjawab inti pertanyaan secara lugas namun ramah)
2. Referensi Dokumen Pendukung (Sebutkan berkas pendukung, link Drive, silabus, atau file PDF terkait jika ada sebagai panduan)
3. Penutup Sopan (Ucapan terima kasih atau kalimat penutup ramah khas mahasiswa/PJ kelas)

Aturan:
- Gunakan bahasa yang ramah, hangat, komunikatif namun tetap informatif dan jelas.
- Simpan dalam format template siap pakai dengan placeholders bila diperlukan (misal: [Nama Anda], [Link Drive], dll).

Masukan:
Pertanyaan: "${payload.question}"
Referensi/Detail Pendukung (silabus, tautan, atau format nama file): "${payload.reference || "Tidak ditentukan"}"`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction
          }
        });

        return res.json({ text: response.text });

      } else if (type === "email") {
        prompt = `Anda adalah asisten Penanggung Jawab (PJ) Kelas. Buat draf email formal yang sangat terstruktur dalam Bahasa Indonesia yang baku dan sopan untuk dikirimkan kepada dosen pengampu.

Email harus menggunakan struktur persis sebagai berikut:
- **Subjek**: (Rekomendasi subjek email yang padat dan jelas)
- **Salam**: (Salam pembuka formal yang ditujukan kepada dosen dengan gelar)
- **Tujuan**: (Paragraf pembuka yang menyatakan identitas pengirim secara sopan disertai Nama Lengkap dan NIM)
- **Detail**: (Paragraf penjelasan maksud utama secara jelas, terperinci, dan logis, misalnya izin sakit, menanyakan jadwal kulian, minta perpanjangan waktu pengumpulan)
- **Penutup**: (Kalimat penutup yang menyampaikan harapan dan ucapan terima kasih yang tinggi)

Aturan:
- Selalu gunakan Bahasa Indonesia yang baku (sesuai EYD).
- Nada tulisan harus sangat santun dan penuh rasa hormat kepada dosen.
- Berikan penanda yang jelas untuk informasi yang perlu diisi manual oleh pengguna (misal: [Nama Dosen], [Nama Mahasiswa], [NIM], [Mata Kuliah], [Nama Lampiran] jika ada).

Masukan:
Maksud/Inti Pesan: "${payload.purpose}"
Nama Pengguna (Mahasiswa/PJ): "${payload.studentName || "[Nama Pengirim]"}"
NIM Pengguna: "${payload.nim || "[NIM Pengirim]"}"
Nama Dosen (bila tahu): "${payload.lecturerName || "[Nama Dosen]"}"
Mata Kuliah: "${payload.subject || "[Nama Mata Kuliah]"}"
Apakah menyertakan lampiran? ${payload.hasAttachment ? "Ya" : "Tidak"}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction
          }
        });

        return res.json({ text: response.text });

      } else if (type === "organize") {
        prompt = `Kategorikan informasi materi belajar berikut menjadi data terstruktur (dalam list array objek JSON). 
Ekstrak semua mata kuliah, minggu pertemuan, jenis materi (seperti PPT, Tugas, Reading, Buku, Tautan, dll), nama/deskripsi materi, dan link akses/tautan dari teks masukan di bawah ini.

Teks masukan:
"${payload.input}"`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  mataKuliah: { type: Type.STRING, description: "Nama Mata Kuliah (misal: 'Struktur Data')" },
                  mingguKe: { type: Type.STRING, description: "Minggu pertemuan ke-X (misal: 'Minggu ke-1', 'Minggu ke-5'). Jika tidak terdeteksi, isikan 'Minggu tidak ditentukan'" },
                  jenisMateri: { type: Type.STRING, description: "Jenis materi (misal: 'PPT', 'Tugas', 'Reading', 'Catatan', 'Link Drive', 'Lain-lain')" },
                  namaMateri: { type: Type.STRING, description: "Judul atau nama dari materi atau tugas tersebut secara deskriptif" },
                  linkAkses: { type: Type.STRING, description: "Link URL akses jika ditemukan di teks, atau '-' jika tidak ada" }
                },
                required: ["mataKuliah", "mingguKe", "jenisMateri", "namaMateri", "linkAkses"]
              }
            }
          }
        });

        return res.json({ json: JSON.parse(response.text || "[]") });
      } else {
        return res.status(400).json({ error: "Invalid type specified" });
      }
    } catch (error: any) {
      console.error("Error generating text with Gemini:", error);
      return res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // Setup Vite middleware for local development, handle output for static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for non-matched routes (Single Page App routing)
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
