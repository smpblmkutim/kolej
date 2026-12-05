# Panduan Instalasi Kolej — Koreksi Lembar Jawaban

SMP Budi Luhur Mandiri · versi 1.6.7

Kolej terdiri dari **dua bagian** yang dipasang terpisah:

| Bagian | Isi | Dipasang di |
|---|---|---|
| **Backend** | `Kode.gs` + `appsscript.json` | Google Apps Script (akun Google sekolah) |
| **Frontend** | isi ZIP `kolej-frontend.zip` | GitHub Pages (HTTPS, wajib untuk kamera) |

Urutannya: **backend dulu** (untuk mendapat URL `/exec`), lalu isi URL itu ke frontend, lalu unggah frontend.

---

## Yang baru di versi 1.6.7 — login lebih cepat & pilih nama tanpa mengetik

**Pilih nama guru:** kolom *Nama Guru* sekarang berupa tombol. Ketuk di mana saja (termasuk panah ▾) → muncul daftar nama guru dari bawah layar → ketuk nama Anda. Tidak perlu mengetik, keyboard tidak muncul. Nama yang sedang dipilih ditandai ✓, dan tombol **kembali** di HP menutup daftar.

**Login lebih cepat:**
- Begitu nama dipilih, server langsung **menyiapkan data guru itu** selagi password diketik — saat **Masuk** diketuk, server tinggal memeriksa password.
- Data layar disimpan di cache server per guru dan otomatis diperbarui bila ada perubahan data (tidak pernah basi).
- Tabel **Hasil** yang sudah ribuan baris tidak lagi dibaca seluruhnya saat login — hanya 6 kolom yang dibutuhkan.
- Bila server masih "bangun" (belum dipakai beberapa lama), muncul tulisan *"Menyiapkan data Anda, mohon tunggu…"*.

Hasil uji di simulator (600 siswa, 6.000 hasil scan): login berulang **±750 ms → ±90 ms** waktu kerja server. Catatan jujur: pembukaan pertama setelah server lama tidak dipakai tetap butuh beberapa detik — itu waktu Google menyalakan server, di luar kendali aplikasi; pemanasan saat memilih nama membantu menutupinya.

**Memperbarui — backend dulu:**
1. **Backend:** tempel `Kode.gs` baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan**. URL tetap sama.
2. **Frontend:** ZIP → `git add .` → `git commit -m "Kolej 1.6.7"` → `git push`.

---

## Yang baru di versi 1.6.6 — soal bonus (semua benar)

Bila ada soal yang **salah cetak/eror**, soal itu bisa dijadikan **soal bonus**: semua siswa dianggap **benar** di nomor itu — termasuk yang menjawab salah, ganda, atau kosong.

**Cara memakai:**
1. Buka **Kunci** → di baris soal yang eror, ketuk tombol **★** (paling kanan, setelah A B C D). Baris berubah kuning dan progres menampilkan *"★ 2 bonus"*.
2. Ketuk **Simpan Kunci**. Bila sudah ada hasil scan, pilih **Simpan & Hitung Ulang Semua** — nilai seluruh siswa langsung diperbarui tanpa scan ulang.
3. Untuk membatalkan, ketuk huruf kunci yang benar di nomor itu lalu simpan lagi.

**Tempel teks** juga mengenali bonus: tulis `BONUS` atau `*`, mis. `1.A 2.B 3.BONUS 4.D`.

| Di mana | Tampilannya |
|---|---|
| **Peta jawaban (detail hasil)** | Nomor bonus berwarna kuning dengan ★, keterangan *"★ Bonus (2)"* |
| **Layar hasil scan** | Soal bonus tidak masuk daftar *perlu dicek* |
| **Unduh Analisis Butir** | Kolom kunci berisi **BONUS** |

Minimal satu soal tetap harus punya kunci A–D (tidak bisa semuanya bonus).

**Perbaikan:** penanda *"sudah di-scan"* kadang hilang sesaat bila kunci disimpan lalu langsung memindai — kini tidak lagi.

**Memperbarui — backend dulu** (penting: server lama belum mengenal soal bonus):
1. **Backend:** tempel `Kode.gs` baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan**. URL tetap sama.
2. **Frontend:** ZIP → `git add .` → `git commit -m "Kolej 1.6.6"` → `git push`.

---

## Yang baru di versi 1.6.5 — batas bawah nilai

Admin dapat menentukan **batas bawah nilai** di **Pengaturan** (mis. **40**; kosongkan bila tidak dipakai). Siswa dengan nilai **di bawah** angka itu diberi tanda 🚩 merah:

| Di mana | Tandanya |
|---|---|
| **Hasil → Ringkasan** | Kotak **"Di Bawah 40"** berisi jumlah siswa + tautan *Lihat siswa*. Kartu tertinggi/terendah ikut memberi label. |
| **Hasil → Daftar Nilai** | Label merah **"Di bawah 40"** di tiap siswa + filter **"Di bawah 40"**. Di laptop baris tabel berwarna merah muda. |
| **Detail hasil & layar hasil scan** | Catatan **"Nilai di bawah batas bawah 40"**. |
| **Unduh Excel** | Kolom **Keterangan** = *DI BAWAH 40*, catatan batas di atas tabel, dan lembar tambahan **"Di Bawah 40"** berisi daftar siswanya. |
| **Unduh PDF** | Baris siswa di bawah batas **berwarna merah** + kolom Keterangan + catatan batas. |

Tampilan HP juga dirapikan: kotak angka di Ringkasan kini 2 kolom (tidak perlu digeser).

**Memperbarui — backend dulu:**
1. **Backend:** tempel `Kode.gs` baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan**. URL tetap sama.
2. **Frontend:** ZIP → `git add .` → `git commit -m "Kolej 1.6.5"` → `git push`.
3. Admin: **Pengaturan → Batas bawah nilai** → isi (mis. 40) → **Simpan**.

---

## Yang baru di versi 1.6.4

- Perbaikan tampilan kartu **Nilai Tertinggi & Terendah** di HP: nama siswa yang panjang kini turun ke baris kedua dan nilai tidak lagi terpotong di sisi kanan layar.

**Memperbarui:** cukup frontend (ZIP → `git add .` → `git commit -m "Kolej 1.6.4"` → `git push`).

---

## Yang baru di versi 1.6.3 — nilai tertinggi & terendah

Menu **Hasil → Ringkasan** (dan Dashboard admin) kini punya kartu **Nilai Tertinggi & Terendah**:
- **Tertinggi:** 3 siswa teratas dengan medali 🥇🥈🥉. Nilai sama mendapat peringkat sama.
- **Terendah:** 3 siswa terbawah beserta peringkatnya (mis. #28). Nilai di bawah KKM berwarna merah.
- Bila ada siswa lain dengan nilai yang sama, muncul keterangan "+N siswa lain juga bernilai …".
- Mengikuti filter ujian, mapel, dan kelas di atasnya. Ketuk nama untuk membuka detail hasil siswa.

**Memperbarui:** cukup frontend (ZIP → `git add .` → `git commit -m "Kolej 1.6.3"` → `git push`).

---

## Yang baru di versi 1.6.2 — ganti kertas tanpa harus diangkat dari kamera

Sebelumnya, setelah **Ganti Siswa** aplikasi menunggu lembar lama **keluar dari kamera** (keempat kotak hitam hilang). Bila lembar baru langsung ditaruh di tempat yang sama, kotak hitam tidak pernah hilang sehingga pesan **"Ganti dengan lembar …"** terus muncul.

Sekarang, selama menunggu, aplikasi **membaca isi lembar** yang terlihat. Bila jawabannya **berbeda** dari lembar sebelumnya, lembar itu dianggap lembar baru dan langsung di-scan. Lembar yang benar-benar sama tetap ditahan (agar tidak tersimpan dobel untuk siswa lain).

**Memperbarui:** cukup frontend (ZIP → `git add .` → `git commit -m "Kolej 1.6.2"` → `git push`).

---

## Yang baru di versi 1.6.1 — tombol "Ganti Siswa" di layar hasil

Di layar hasil scan (mode **Urut per siswa**), tombol **"Lanjut: nama siswa"** diganti **"Ganti Siswa"**. Ketuk → muncul daftar **"Pilih siswa berikutnya"** (yang belum di-scan di atas, bisa dicari) → pilih nama siapa saja sesuai lembar berikutnya di tangan → kamera langsung siap untuk siswa itu. Batal → tetap di layar hasil. Tombol **Ganti Siswa** di bawah kamera juga memakai daftar yang sama.

**Memperbarui:** cukup frontend (ZIP → `git add .` → `git commit -m "Kolej 1.6.1"` → `git push`).

---

## Yang baru di versi 1.6.0 — scan acak (urutan bebas)

Lembar jawaban tidak perlu lagi diurutkan sesuai daftar siswa. Di layar scan ada pilihan mode:

| Mode | Cara kerja |
|---|---|
| **Urut per siswa** | Seperti sebelumnya: siswa dipilih dulu, lalu lembarnya di-scan, lalu lanjut ke siswa berikutnya. |
| **Acak / bebas** | Scan lembar **mana saja** dari tumpukan. Setelah terbaca, muncul **"Lembar ini milik siapa?"** berisi potongan nama yang ditulis siswa di lembar, nilai sementara, dan daftar siswa (yang **belum di-scan** di atas, bisa dicari). Ketuk namanya, hasil langsung tersimpan. |

- Pilihan mode **diingat** untuk scan berikutnya.
- Memilih siswa yang **sudah punya nilai** → diminta konfirmasi *timpa*.
- Salah lembar / batal → ketuk ✕ atau tombol back HP, hasil **tidak disimpan** dan kamera siap lagi.
- Mengetuk nama siswa tertentu di halaman Scan tetap membuka mode urut untuk siswa itu.

**Memperbarui:** cukup frontend (ZIP baru → `git add .` → `git commit -m "Kolej 1.6.0"` → `git push`). URL server sudah terisi; backend tidak berubah.

---

## Yang baru di versi 1.5.3 — kamera lebih tangguh (Huawei, dll.)

Perbaikan untuk pesan **"Kamera tidak dapat dibuka: Could not start video source"** yang muncul di sebagian HP (mis. Huawei) setelah versi 1.5.1.

- **Coba ulang otomatis.** Kamera HP butuh jeda sesaat setelah dilepas. Kolej kini menunggu dan mencoba lagi (hingga 4×) sebelum menyerah.
- **Lensa yang tidak bisa dibuka dilupakan.** Bila lensa pilihan (tombol Ganti Kamera) atau lensa utama hasil pilihan otomatis gagal menyala, Kolej kembali ke kamera bawaan browser dan tidak mencobanya lagi.
- **Tanpa syarat resolusi** bila resolusi tinggi ditolak HP.
- **Tombol "Coba Lagi"** di layar scan bila kamera tetap gagal (mis. sedang dipakai aplikasi lain). Tombol ini juga mengembalikan ke kamera bawaan.

**Memperbarui:** cukup frontend (ZIP baru → `git add .` → `git commit -m "Kolej 1.5.3"` → `git push`). Mulai paket ini, `js/config.js` **sudah berisi URL server SMP Budi Luhur Mandiri**, jadi tidak perlu diisi ulang. Ganti hanya bila backend di-*deploy* ulang sebagai *New deployment* (URL berubah).

---

## Yang baru di versi 1.5.2 — perubahan URL server langsung terpakai

Sebelumnya, bila situs sempat dibuka saat `js/config.js` masih kosong (`GANTI_DENGAN_…`), HP menyimpan file kosong itu di cache. Akibatnya layar **"URL server belum diisi"** tetap muncul walau URL sudah diisi dan di-push ulang.

- `js/config.js` kini **selalu diambil dari server dulu** (cache hanya cadangan saat offline). Mengganti URL server tidak perlu menaikkan versi.
- Bila layar "URL server belum diisi" muncul padahal di GitHub sudah terisi, aplikasi **memeriksa ulang ke server, membersihkan cache, lalu memuat ulang sendiri**.

**Memperbarui:** cukup frontend (ZIP baru → **isi `GAS_URL` dulu** → `git add .` → `git commit -m "Kolej 1.5.2"` → `git push`).

---

## Yang baru di versi 1.5.1 — kamera tidak lagi ter-zoom di HP berkamera banyak

Di beberapa HP (Huawei, Samsung, Xiaomi, dll.) yang punya lebih dari satu kamera belakang, browser kadang membuka **lensa tele/zoom**. Akibatnya gambar kamera terlihat sangat dekat dan lembar jawaban tidak muat di layar.

| Perbaikan | Keterangan |
|---|---|
| **Pilih lensa utama otomatis** | Kolej mengenali kamera-kamera belakang dan memakai lensa utama (bukan tele/ultra-wide). |
| **Zoom kembali ke 1×** | Bila kamera terbuka dalam keadaan ter-zoom, zoom dikembalikan ke normal. |
| **Tombol Ganti Kamera** | Ikon kamera berputar di pojok kanan atas layar scan (muncul bila HP punya >1 kamera belakang). Ketuk sampai lembar terlihat utuh — **pilihan diingat** untuk scan berikutnya. |
| **Gambar tidak terpotong** | Bila kamera mengirim gambar mendatar saat HP tegak, gambar ditampilkan utuh (tidak dipotong sehingga terlihat seperti zoom). |

**Memperbarui dari 1.5.0:** cukup **frontend** (ZIP baru → isi `GAS_URL` → `git add .` → `git commit -m "Kolej 1.5.1"` → `git push`). Backend **tidak perlu** diubah. Di HP ketuk **Muat ulang** saat banner versi baru muncul.

---

## Yang baru di versi 1.5.0 — simpan instan

Semua tombol **Simpan** kini terasa seketika: perubahan langsung tampil di HP, lalu dikirim ke server di latar belakang. Selama pengiriman, di bawah layar muncul tanda kecil **"Mengirim N data…"**.

| Simpan | Sebelum (1.4) | Sekarang (1.5) |
|---|---|---|
| Tambah/ubah guru, mapel, kelas, siswa, reset password, tugas mengajar | ±3,8 dtk (2 panggilan server) | **±0,05 dtk** |
| Kunci jawaban, KKM, pengaturan, koreksi manual, hapus hasil | ±2,0–2,3 dtk | **±0,05 dtk** |
| Total panggilan server untuk 10 simpanan berturut-turut | 19 | **10** |

*Diukur di simulator dengan jeda jaringan ±1,3 dtk per panggilan, mirip Apps Script sungguhan.*

Cara kerjanya:
- **Satu panggilan, bukan dua.** Server mengirim data terbaru bersama jawaban simpan, jadi aplikasi tidak perlu memanggil server lagi untuk menyegarkan data.
- **Digabung.** Beberapa simpanan yang menumpuk (mis. saat sinyal lemah/offline, atau banyak hasil scan sekaligus) dikirim dalam **satu panggilan**.
- **Aman.** Antrean tersimpan di HP. Bila aplikasi ditutup atau sinyal hilang, pengiriman dilanjutkan saat aplikasi dibuka lagi/online. Tidak ada data dobel walau terkirim ulang.
- **Bila ditolak server** (mis. kelas yang dipilih sudah dihapus admin lain), muncul pesan **"Gagal menyimpan: … Perubahan dibatalkan."** dan data di HP otomatis dikembalikan sesuai server.
- **Server lebih ringan.** Menyimpan hasil scan/koreksi hanya membaca kolom kunci di sheet Hasil, dan versi cache dibaca sekaligus.
- Tetap **menunggu server** (dengan spinner) untuk tindakan yang perlu diperiksa dulu: **hapus data**, **impor Excel**, **ganti password**, dan **ganti ujian aktif**. Semuanya kini cukup 1 panggilan.

**Memperbarui dari 1.4.x — urutan penting: backend dulu.**
1. **Backend:** tempel `Kode.gs` baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan**. Tidak perlu `setupKolej` lagi; tidak ada sheet/kolom yang berubah.
2. **Frontend:** ganti isi repo dengan ZIP baru (isi ulang `GAS_URL`) → `git add .` → `git commit -m "Kolej 1.5.0"` → `git push`.
3. Di HP ketuk **Muat ulang** saat banner versi baru muncul → **Akun** menunjukkan **v1.5.0**.

Bila frontend terlanjur diperbarui sebelum backend, aplikasi tetap berjalan dengan cara lama (menunggu server) sampai backend diperbarui. Setelah itu simpan instan aktif otomatis.

---

## Yang baru di versi 1.4.0

| Perubahan | Keterangan |
|---|---|
| **Tombol back HP berfungsi** | Di **Detail Hasil**, Input Manual, jendela/dialog, dan kamera, tombol back (◁) HP kini menutup layar itu dan kembali ke halaman sebelumnya — aplikasi tidak lagi keluar/diam. Di layar hasil scan, back = kembali ke kamera; di kamera, back = tutup kamera. |
| **Menu Scan di tengah** | Di HP, tombol **Scan** berupa lingkaran biru besar di tengah menu bawah. Guru: Kunci · Hasil · **Scan** · LJK · Akun. Admin: Beranda · Hasil · **Scan** · Data · Akun. |
| **Tampilan lebih ringkas** | Kartu "Pemindai LJK langsung di HP" di halaman login dihapus. Setelah scan, banner cukup bertuliskan **Scan berhasil, hasil tersimpan** (atau *ada yang perlu dicek*). |
| **No. Peserta di LJK** | Isian **NISN** di lembar jawaban diganti **No. Peserta** (ditulis siswa). Data siswa di aplikasi tetap memakai NISN. |
| **Pratinjau LJK** | Di **Template LJK** ada kartu **3. Pratinjau**: tampil langsung (tanpa internet) persis seperti PDF, ikut berubah saat format/isi diganti. Ketuk halaman untuk memperbesar. |
| **Tingkat kelas 1–12** | Data Kelas kini bisa tingkat **1–6 (SD)**, **7–9 (SMP)**, **10–12 (SMA/SMK)**. Tingkat terisi otomatis dari nama kelas (mis. *10 IPA 1* → 10). |

**Memperbarui dari 1.3.x:**
1. **Backend:** tempel `Kode.gs` baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan** (bukan *Deployment baru*). Perubahan: tingkat kelas 1–12 & nomor versi. Tidak perlu menjalankan `setupKolej` lagi; data lama aman.
2. **Frontend:** ganti isi repo dengan ZIP baru (isi ulang `GAS_URL` di `js/config.js`) → `git add .` → `git commit -m "Kolej 1.4.0"` → `git push`.
3. Di HP, ketuk **Muat ulang** saat muncul "Versi baru Kolej tersedia" → pastikan **Akun** menunjukkan **v1.4.0**.
4. Lembar jawaban yang sudah dicetak dengan kolom NISN **tetap bisa dipindai** — posisi kotak jawaban tidak berubah.

---

## Yang baru di versi 1.3.0 — pembacaan lebih pintar & tahan cahaya redup

| Peningkatan | Cara kerja |
|---|---|
| **Kalibrasi cahaya otomatis** | Tiap lembar diukur tingkat terang kertas, hitam tinta, dan bintik (noise). Makin redup → gambar dihaluskan & ambang tinta menyesuaikan kontras. |
| **Pilih frame paling tajam** | Setelah kertas diam 0,5 dtk, aplikasi menunggu frame yang fokusnya paling tajam (maks. +0,7 dtk) sebelum membaca. |
| **Voting 3 frame** | Bila ada soal ragu, 2 frame tambahan dibaca otomatis; jawaban yang disepakati dipakai ("dipastikan dari 3 frame"). Ragu sungguhan (mis. 2 X tanpa coretan) tetap ditandai. |
| **Senter otomatis** | Bila kamera mendeteksi ruangan redup ±1 dtk, senter dinyalakan otomatis (sekali per sesi) dan ikon senter berkedip sebagai pengingat. |
| **Tanda samar diabaikan** | Bekas hapusan/bintik tipis di samping satu X yang tegas tidak lagi membuat soal "perlu dicek". |
| **Terlalu gelap ditolak dengan jelas** | Bila benar-benar terlalu gelap, aplikasi meminta nyalakan senter/pindah tempat — bukan menebak. |

**Hasil uji memakai foto lembar asli dari lapangan** (50 soal, 4 soal berisi coretan): versi 1.1 → 3–4 soal perlu dicek; versi 1.3 → **50/50 benar, 0 perlu dicek**, juga pada versi foto yang digelapkan, berbintik, berlampu kuning, berbayangan, dan resolusi rendah. Diuji juga lewat kamera browser dengan foto asli & foto gelap sebagai video: keduanya **50/50, 0 perlu dicek**.

**Memperbarui dari 1.2.x:** cukup ganti isi repo GitHub dengan ZIP baru (isi ulang `GAS_URL`) → `git push`. `Kode.gs` hanya berubah nomor versi (boleh ditempel ulang, tidak wajib). Di HP yang sudah memasang Kolej, ketuk **Muat ulang** saat muncul "Versi baru Kolej tersedia" — pastikan akun **Akun → Tentang** menunjukkan **v1.3.0**.

**Tips scan di ruangan redup:** biarkan senter menyala, pegang HP ±25–35 cm di atas kertas, tunggu bunyi beep (jangan digerakkan). Bayangan tangan/HP di atas kertas tidak masalah selama 4 kotak hitam terlihat.

## Yang baru di versi 1.2.0

| Fitur | Keterangan |
|---|---|
| **Tugas mengajar ditentukan admin** | Data Guru → tombol **Mengajar** → pilih kelas untuk tiap mapel. Guru hanya bisa memilih, mengisi kunci, memindai, dan melihat hasil untuk mapel × kelas tugasnya. |
| **Kunci jawaban bersama admin & guru** | Satu kunci untuk tiap *ujian + mapel + kelas*. Kunci yang diisi admin langsung muncul di akun guru (dan sebaliknya). Halaman kunci menampilkan "terakhir diubah oleh …". |
| **Deteksi 2–3 coretan sekaligus** | Pembaca coretan baru (pencarian garis lurus): coretan "=" yang miring, berdekatan, atau menumpuk dengan X tetap dikenali di 2–3 kotak dalam satu soal. Uji dengan tulisan tangan dari foto lapangan: **34,8% → 100%** soal terbaca benar. |
| **Scan lebih cepat** | Gambar diambil setelah kertas diam **0,5 detik** (sebelumnya 0,9), titik penanda dari kamera langsung dipakai ulang, pelurusan gambar abu-abu. Pembacaan **±4× lebih cepat**; uji browser: kamera siap → hasil tampil **1,3 → 0,8 detik**. |

**Memperbarui dari 1.1.x:** tempel `Kode.gs` baru → Simpan → jalankan **`setupKolej`** (membuat sheet **Pengajar**, data lain tidak diubah) → *Terapkan → Kelola deployment → ✏️ Edit → Versi baru*. Lalu ganti isi repo GitHub dengan ZIP baru (isi ulang `GAS_URL`) dan `git push`.

⚠️ **Wajib setelah update:** Admin buka **Data Guru → Mengajar** dan tetapkan mapel & kelas setiap guru. Guru yang belum ditugaskan akan melihat pesan *"Belum ada tugas mengajar"*. Bila dari versi lama ada beberapa kunci untuk mapel & kelas yang sama, yang dipakai adalah kunci yang **terakhir diubah**.

## Yang baru di versi 1.1.0

| Fitur | Di mana |
|---|---|
| **CRUD lengkap** — tambah, lihat, ubah, **hapus** untuk Guru, Mapel, Kelas, Siswa (bisa pilih banyak), Kunci Jawaban, dan Hasil (scan, **input manual**, koreksi, hapus) | Menu Data, Kunci (⋮ → Hapus), Scan (Input Manual), Hasil |
| **KKM per mata pelajaran** — diatur admin di Data Mapel, atau oleh guru langsung di halaman Kunci Jawaban | Data Mapel · Kunci Jawaban |
| **Tombol Ganti mapel/kelas lebih menonjol** — kartu biru di atas halaman Kunci & Scan, ganti cepat tanpa pindah halaman | Kunci · Scan |
| **Template lembar jawaban** — A4 penuh (kotak besar), A4 dibagi dua, F4 dibagi dua, halaman petunjuk pengisian, bisa tercetak nama siswa | Menu **Template LJK** |

**Memperbarui dari versi 1.0.x:** tempel `Kode.gs` baru → Simpan → jalankan **`setupKolej`** sekali lagi (aman, hanya menambah kolom **KKM** di sheet Mapel) → *Terapkan → Kelola deployment → ✏️ Edit → Versi baru*. Lalu ganti semua file frontend di repo GitHub dengan isi ZIP baru (isi ulang `GAS_URL`) dan `git push`.

## Bagian A — Backend (Google Apps Script)

### A1. Buat proyek
1. Buka **https://script.google.com** → **Proyek baru**.
2. Ganti nama proyek (kiri atas) menjadi **Kolej API**.
3. Hapus isi `Code.gs`, lalu tempel **seluruh isi `Kode.gs`**. Tekan **Ctrl+S**.
4. Tampilkan file manifest: ⚙️ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.
5. Buka `appsscript.json` di editor, ganti isinya dengan **isi `appsscript.json`** dari paket ini. Simpan.

### A2. Jalankan setup (sekali)
1. Di dropdown fungsi (sebelah tombol ▶ Jalankan) pilih **`setupKolej`** → klik **▶ Jalankan**.
2. Muncul permintaan izin → **Tinjau izin** → pilih akun → **Lanjutan** → **Buka Kolej API (tidak aman)** → **Izinkan**.
   *(Peringatan "tidak aman" muncul karena skrip buatan sendiri, bukan dari Google. Aman.)*
3. Buka **Log eksekusi**, pastikan muncul:
   ```
   ✅ Database baru dibuat: https://docs.google.com/spreadsheets/d/...
   👤 Akun awal → Admin: username "admin" / password "admin123". Guru contoh: password "guru123".
   ✅ Setup selesai.
   ```
4. Di Google Drive Anda sekarang ada folder **Kolej** berisi spreadsheet **Kolej — Database**, folder **Foto Lembar Jawaban**, dan **Template**.

> `setupKolej` **aman dijalankan ulang** — tidak menggandakan data, hanya melengkapi yang kurang. Spreadsheet database **jangan dibagikan** ke siapa pun.

### A3. Deploy sebagai Web App
1. Klik **Terapkan (Deploy)** → **Deployment baru**.
2. Ikon ⚙️ jenis → **Aplikasi web**.
3. Isi:
   - **Jalankan sebagai:** *Saya (email Anda)*
   - **Yang memiliki akses:** *Siapa saja*
4. Klik **Terapkan** → **salin URL** yang berakhiran **`/exec`**.
5. Uji: buka URL itu di browser. Harus tampil teks seperti `{"success":true,"data":{"app":"Kolej API",...}}`.

---

## Bagian B — Frontend (GitHub Pages)

### B1. Ekstrak & isi URL
1. Ekstrak `kolej-frontend.zip`. Hasilnya folder **`kolej-frontend`** yang langsung berisi `index.html`, `css`, `js`, `assets`, `icons`.
   **Folder inilah yang nanti di-`git init`** — jangan masuk lebih dalam, jangan naik satu level.
2. Buka **`js/config.js`** dengan Notepad, ganti `GANTI_DENGAN_ID_DEPLOYMENT_ANDA` sehingga menjadi URL `/exec` dari langkah A3:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/AKfycb..../exec',
   ```
   Simpan.

### B2. Buat repository di GitHub
1. Login **github.com** → tombol **+** → **New repository**.
2. Nama: `kolej` · pilih **Public** · **jangan** centang README / .gitignore / license → **Create repository**.

### B3. Unggah lewat terminal (bukan lewat tombol "Upload files")
Upload lewat web GitHub merusak struktur folder `css/` dan `js/` sehingga tampilan rusak. Pakai terminal:

1. Buka folder `kolej-frontend` di File Explorer → klik address bar → ketik `powershell` → Enter.
2. Pastikan Anda di folder yang benar:
   ```powershell
   dir
   ```
   Baris yang terlihat **harus** memuat `index.html`, `css`, `js`. Kalau yang terlihat justru folder `kolej-frontend`, ketik `cd kolej-frontend` dulu.
3. Jalankan **satu per satu**:
   ```powershell
   git init
   git add .
   git commit -m "Upload pertama Kolej"
   git branch -M main
   git remote add origin https://github.com/USERNAME/kolej.git
   git push -u origin main
   ```
   - Ganti `USERNAME` dengan username GitHub Anda.
   - Saat diminta **Password**, tempel **Personal Access Token** (bukan password akun). Layar memang tidak menampilkan apa pun saat ditempel — itu normal, tekan Enter.
   - Belum punya token: buka https://github.com/settings/tokens → **Generate new token (classic)** → centang **repo** → **Generate** → salin `ghp_...`.
   - Belum pernah pakai Git di komputer itu: jalankan sekali `git config --global user.name "Nama Anda"` dan `git config --global user.email "email@anda.com"`.

### B4. Aktifkan GitHub Pages
1. Di repo GitHub: **Settings** → **Pages**.
2. **Source:** Deploy from a branch · **Branch:** `main` / `(root)` → **Save**.
3. Centang **Enforce HTTPS** (wajib — tanpa HTTPS kamera diblokir browser).
4. Tunggu 1–2 menit. Alamat aplikasi: **`https://USERNAME.github.io/kolej/`**

### B5. Pasang di HP & laptop sebagai aplikasi (PWA)
Kolej bisa dipasang seperti aplikasi biasa — ikon di layar utama, layar penuh tanpa bilah alamat, terbuka instan, dan **tetap bisa scan saat sinyal hilang** (hasil diantre lalu terkirim otomatis).

- **Android / laptop (Chrome, Edge):** buka alamat aplikasi → kartu biru **Pasang Kolej** muncul otomatis di halaman login (dan di menu **Akun**) → ketuk **Pasang**. Bisa juga lewat menu ⋮ → **Instal aplikasi**, atau ikon instal di ujung kanan bilah alamat (laptop).
- **iPhone / iPad (Safari):** ketuk kartu **Pasang Kolej** untuk melihat petunjuk, atau langsung: **Bagikan ⬆︎ → Tambahkan ke Layar Utama → Tambah**.
- Tekan lama ikon Kolej (Android) untuk pintasan cepat: **Scan**, **Kunci**, **Hasil**.

⚠️ **iPhone:** aplikasi yang dipasang punya penyimpanan terpisah dari Safari. Pasang dulu, **lalu login dan scan dari ikon aplikasi** — jangan scan di Safari lalu pindah ke ikon saat masih ada data "menunggu dikirim".

Panduan singkat untuk dibagikan ke guru (WhatsApp/PDF): **`PANDUAN-PASANG-APLIKASI.md`**.

---

## Bagian C — Mulai Memakai

### C1. Login pertama Admin
1. Buka aplikasi → **Masuk sebagai Admin** → username `admin`, password `admin123`.
2. Aplikasi langsung meminta **ganti password**. Simpan password baru di tempat aman.

### C2. Siapkan data (Admin)
1. **Pengaturan** → isi nama sekolah, **ujian aktif** (mis. *PAS Genap 2025/2026*), KKM, warna tema → **Simpan**.
2. **Data Mapel** dan **Data Kelas** → sesuaikan (data contoh boleh dinonaktifkan). Tingkat kelas bisa 1–12 (SD/SMP/SMA).
3. **Data Mapel** → atur **KKM** tiap mapel (kosong = KKM bawaan dari Pengaturan).
4. **Data Guru** → **Tambah** (setelah disimpan, langsung muncul lembar **Tugas Mengajar**: ketuk kelas untuk tiap mapel yang diajar guru itu) setiap guru + password awal. Berikan password itu ke guru; mereka wajib menggantinya saat login pertama. Nonaktifkan 2 guru contoh.
5. **Data Siswa** → **Unduh Template** → isi di Excel (kolom NISN sudah berformat teks) → **Impor Excel** → periksa pratinjau (baris merah = perlu diperbaiki) → **Simpan Data Valid**.

### C3. Cetak lembar jawaban
Buka menu **Template LJK** (sidebar laptop, menu **LJK** di bawah untuk guru di HP, atau menu Data untuk admin di HP).

| Format | Isi per halaman | Ukuran kotak | Cocok untuk |
|---|---|---|---|
| **A4 penuh** | 1 lembar (A4 mendatar) | 6,6 mm | Paling mudah diisi siswa |
| **A4 dibagi dua** | 2 lembar, digunting | 4,8 mm | Hemat kertas A4 |
| **F4 dibagi dua** | 2 lembar, digunting | 5,5 mm | Kertas F4/Folio |

- **Kosong (untuk fotokopi)** atau **Berisi nama siswa** — nama, kelas, dan mapel tercetak otomatis per siswa; **No. Peserta** ditulis siswa sendiri.
- Periksa **Pratinjau** sebelum menekan **Unduh PDF** (ketuk halaman untuk memperbesar).
- Centang **halaman petunjuk pengisian** (halaman 1): contoh cara mengisi yang benar & salah, untuk dibacakan/ditempel sebelum ujian.
- **Unduhan cepat**: PDF siap cetak ketiga format tetap bisa diunduh tanpa internet.
- Cetak skala **100% / Ukuran sebenarnya** (jangan *Fit to page*). Fotokopi hitam pekat. Keempat **kotak hitam di sudut** dan **batang hitam kecil di kiri atas** jangan terpotong/tertutup.
- Semua format dibaca pemindai yang sama (uji: 12 foto sintetis tiga format — terang, miring, redup, fotokopi — 100% terbaca).

**Cara mengisi yang benar (bacakan ke siswa):** pulpen hitam/biru tua, tanda **X besar** di dalam kotak, satu soal satu X. Ganti jawaban: coret X lama dengan **dua garis mendatar (=)**, lalu X di kotak baru. Jangan dilingkari, dicentang, diarsir, atau diberi titik.

### C4. Alur Guru
1. Login: pilih nama → password → (login pertama: ganti password).
2. **Pilih Mapel & Kelas** — hanya yang ditugaskan admin.
3. **Kunci:** bila admin sudah mengisi, kunci langsung siap (bisa langsung scan). Bila belum, atur **KKM** mapel bila perlu, lalu ketuk A–D tiap soal, atau ⋮ → **Tempel teks kunci** (mis. `ABCDABCD…`). Atur jumlah soal (1–50) dan mode skor (Bagi Rata / Atur Manual) → **Simpan Kunci**.
   Bisa juga **Salin Kelas Lain** untuk mapel yang sama.
4. Ganti mapel/kelas kapan saja lewat tombol biru **Ganti** di kartu atas.
5. **Scan:** ketuk **Mulai Scan** (izinkan kamera) → arahkan ke lembar, keempat kotak hitam masuk layar → tahan diam ±1 detik → **beep** → nilai & tanda hijau/merah muncul.
6. Ada soal kuning **Perlu Dicek** (X ganda / coretan tidak jelas)? Ketuk **Tinjau** → pilih jawaban yang dimaksud siswa.
7. Ketuk **Lanjut: (nama berikutnya)** → ganti kertas → aplikasi otomatis menunggu kertas baru sebelum memindai lagi.
8. **Input Manual** (tanpa kamera): tombol **Input Manual** di halaman Scan → pilih siswa → ketuk jawabannya.
9. **Hasil:** ringkasan, grafik rata-rata per kelas, 10 soal paling sering salah/benar, daftar nilai, koreksi manual, unduh Excel/PDF.

**Tips scan:** cahaya terang merata (pakai tombol senter bila redup), kertas rata di meja, HP sejajar kertas, volume media HP menyala untuk mendengar beep.

---

## Bagian D — Memperbarui Aplikasi

**Backend (setelah `Kode.gs` diubah):**
Tempel kode baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan.**
⚠️ Jangan pilih *Deployment baru* — URL `/exec` akan berubah dan aplikasi berhenti bekerja.

**Frontend (setelah file di folder `kolej-frontend` diubah):**

1. **Naikkan versi dulu** (wajib — tanpa ini HP yang sudah memasang Kolej tetap memakai versi lama dari cache):
   ```powershell
   python tools/bump_version.py . 1.0.2
   ```
   Skrip ini otomatis mengganti `VERSION` di `sw.js`, semua `?v=` di `index.html`/`js`, dan `APP_VERSION` di `js/config.js`. (Butuh Python: https://python.org → centang *Add to PATH* saat instal.)
2. Kirim ke GitHub:
   ```powershell
   git add .
   git commit -m "Update Kolej 1.0.2"
   git push
   ```
3. Tunggu 1–2 menit. Guru yang membuka aplikasi akan melihat bilah **"Versi baru Kolej tersedia → Muat ulang"**. Satu ketukan, selesai. Hasil scan yang masih di antrean HP tetap aman saat muat ulang.

---

## Bagian E — Kecepatan & Keandalan (yang sudah dibangun)

| Momen | Cara kerja | Hasil uji (simulator lokal) |
|---|---|---|
| Login | 1 panggilan server sudah membawa semua data awal (mapel, kelas, siswa, kunci, status scan) | 1 panggilan |
| Buka ulang aplikasi | Data tersimpan di HP, tampil langsung, disegarkan di latar | 0 panggilan, ±0,4 dtk |
| Pindah menu | Data dari HP, tanpa menunggu server | 0 panggilan, <0,1 dtk |
| Scan | Gambar dibaca di HP (±0,2–0,8 dtk), hanya string jawaban + foto kecil yang dikirim | Hasil tampil tanpa menunggu internet |
| Aplikasi terpasang (PWA) | Tampilan disimpan service worker; terbuka instan & tetap terbuka tanpa sinyal | Uji Chrome: syarat instal lolos, muat ulang offline tetap tampil, banner versi baru muncul |
| Sinyal putus | Hasil masuk **antrean HP** dan terkirim otomatis saat online; aman di-retry tanpa data ganda | — |
| Simpan (v1.5) | Perubahan langsung diterapkan di HP, dikirim di latar; data terbaru ikut di jawaban server; simpanan menumpuk digabung 1 panggilan | ±0,05 dtk dirasakan (sebelumnya 2–3,8 dtk) |
| Hapus / impor / unduh | Tombol menampilkan animasi loading selama proses | 1 panggilan |
| Server | Cache berversi (data besar dipecah), log ditulis berkelompok tiap 5 menit, token sesi tanpa penyimpanan | Baca ulang data 1.500 siswa: 0 kali baca Sheets |

Cek kecepatan nyata di HP: menu **Akun → Kecepatan**.
Di editor Apps Script, jalankan **`cekPerforma`** untuk melihat ukuran penyimpanan, pemicu, dan antrean log.

**Akurasi pembacaan (uji 16 foto sintetis):** terang, redup, bayangan keras, miring 15°, perspektif kuat, terbalik 180°, diputar 90°, fotokopi + X tipis, agak buram, jauh → **100% soal terbaca benar**; foto sangat buram **ditolak** (diminta scan ulang); X ganda, coretan satu garis, dan coretan miring **selalu ditandai "Perlu dicek"**, tidak ditebak. Uji di kertas sungguhan tetap wajib (≥ 30 lembar, sesuai PRD) sebelum dipakai massal.

---

## Bagian F — Kendala Umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| Layar "URL server belum diisi" | `js/config.js` belum diisi | Isi `GAS_URL`, push ulang. Versi ≤1.5.1 yang terlanjur menyimpan config kosong: Chrome ⋮ → Setelan → Setelan situs → Semua situs → situs Kolej → **Hapus & reset**, lalu buka lagi |
| "Kamera sedang dipakai aplikasi lain atau gagal dinyalakan" | Kamera dipakai aplikasi lain / lensa tidak didukung | Tutup aplikasi kamera, WhatsApp, video call; ketuk **Coba Lagi**. Bila tetap gagal, coba buka Kolej di **Google Chrome** |
| Kamera terlihat sangat dekat / ter-zoom | Browser memakai lensa tele | Ketuk ikon **Ganti kamera** (pojok kanan atas layar scan) sampai lembar terlihat utuh; pilihan diingat |
| Tanda "Mengirim N data…" tidak hilang | Sinyal lemah / server sibuk | Biarkan; dicoba ulang otomatis tiap 30 dtk & saat online. Data aman di HP. |
| "Gagal menyimpan: … Perubahan dibatalkan." | Server menolak (mis. data sudah dihapus admin lain) | Data di HP sudah dikembalikan sesuai server; ulangi dengan data yang benar |
| "Server membalas tidak terduga" | URL salah / bukan `/exec` / akses bukan *Siapa saja* | Cek ulang langkah A3 |
| Situs 404 di GitHub Pages | Yang di-push folder induk, bukan isi `kolej-frontend` | Di repo GitHub, `index.html` harus terlihat di halaman depan |
| Tampilan tanpa warna/berantakan | Upload lewat web GitHub, folder `css/` `js/` hilang | Ulangi lewat terminal (B3) |
| Kamera tidak terbuka | Izin ditolak / bukan HTTPS | Izinkan kamera di pengaturan situs; pastikan alamat `https://` |
| "Penanda sudut tidak terbaca" | Kotak hitam terpotong/kabur, cahaya kurang | Masukkan 4 kotak hitam ke layar, nyalakan senter |
| "Gambar kurang tajam" | HP bergerak / fokus belum pas | Tahan lebih stabil, jarak ±25–35 cm |
| Banyak soal "Perlu dicek" | Tanda X terlalu tipis / bekas hapusan | Admin → Pengaturan → Sensitivitas (Tinggi untuk X tipis, Rendah bila bekas hapusan ikut terbaca) |
| Tidak ada bunyi beep | Volume media HP mati / mode senyap | Naikkan volume media; ikon 🔊 di layar scan |
| Kartu **Pasang Kolej** tidak muncul | Sudah terpasang, dibuka dari dalam WhatsApp/Instagram, atau bukan HTTPS | Buka di Chrome (Android/laptop) atau Safari (iPhone) lewat `https://` |
| Setelah update tampilan masih lama | Versi belum dinaikkan | Jalankan `tools/bump_version.py`, push ulang; di HP tutup-buka aplikasi |
| "Sesi berakhir" | Token 6 jam habis | Masukkan password lagi; hasil di antrean HP tidak hilang |
| "Tidak bisa dihapus" | Data masih dipakai (mis. mapel sudah punya kunci, kelas masih berisi siswa) | Pilih **Nonaktifkan saja** agar riwayat nilai tetap utuh, atau hapus data terkaitnya dulu |
| Guru melihat "Belum ada tugas mengajar" | Admin belum menetapkan mapel & kelasnya | Admin → Data Guru → **Mengajar** |
| Guru tidak bisa mengisi kunci mapel tertentu | Mapel × kelas itu bukan tugasnya | Admin menambah tugas mengajar, atau admin mengisi kuncinya |
| Banyak "Perlu dicek" pada soal yang dicoret | Coretan hanya 1 garis, sangat miring, atau terlalu pendek | Minta siswa mencoret dengan **2 garis mendatar (=) melintasi kotak**; cek di layar Tinjau |
| Guru lupa password | — | Admin → Data Guru → ikon 🔑 Reset password |
| Akun dikunci 15 menit | 5 kali salah password | Tunggu 15 menit atau Admin reset password |

---

## Berkas dalam paket

```
Kode.gs                     → tempel ke Apps Script
appsscript.json             → manifest Apps Script
PANDUAN-INSTALASI.md        → dokumen ini
PANDUAN-PASANG-APLIKASI.md  → panduan singkat untuk guru (cara memasang Kolej di HP)
kolej-frontend.zip          → frontend; isi ZIP = isi repository GitHub
   ├── index.html, manifest.webmanifest, sw.js, pwa.js, offline.html, README.md
   ├── css/style.css
   ├── js/config.js  ← isi GAS_URL di sini
   ├── js/core.js, app.js, admin.js, scanner.js, scan-worker.js, omr.js, template.js, icons.js
   ├── assets/lembar-jawaban-A4-penuh.pdf, -A4-dibagi-dua.pdf, -F4-dibagi-dua.pdf
   ├── icons/ (192, 512, maskable, apple-touch, favicon)
   └── tools/bump_version.py   ← naikkan versi sebelum setiap update
```
