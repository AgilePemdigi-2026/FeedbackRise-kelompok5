
# FeedbackRise

**Sistem Berbasis AI untuk Identifikasi dan Prioritas Isu dari GitHub Issue**

FeedbackRise merupakan aplikasi berbasis web yang memanfaatkan Artificial Intelligence (AI) untuk membantu tim pengembang dalam mengidentifikasi, mengelompokkan, dan menentukan prioritas permasalahan pada repository GitHub.

---

# 1. Penjelasan Proyek

## 1.1 Deskripsi Proyek

FeedbackRise merupakan sistem berbasis web yang dikembangkan untuk membantu tim pengembang dalam menganalisis GitHub Issues secara otomatis menggunakan teknologi Artificial Intelligence (AI).

Sistem memungkinkan pengguna memasukkan tautan halaman Issues dari suatu repository GitHub. Selanjutnya, FeedbackRise mengambil data issue melalui GitHub REST API untuk diproses berdasarkan kesamaan topik atau permasalahan menggunakan pendekatan Natural Language Processing (NLP) dan Machine Learning.

Proses analisis menggunakan metode Term Frequency-Inverse Document Frequency (TF-IDF) untuk mengubah teks menjadi representasi numerik dan algoritma K-Means Clustering untuk mengelompokkan issue berdasarkan kemiripan karakteristiknya.

Hasil pengelompokan kemudian diproses untuk menentukan tiga kategori permasalahan teratas. Dengan bantuan Large Language Model (LLM) melalui Google Gemini, sistem menghasilkan nama kategori, ringkasan permasalahan, serta rekomendasi pengembangan yang dapat digunakan sebagai bahan pertimbangan oleh tim pengembang.

FeedbackRise juga menyediakan fitur riwayat analisis sehingga pengguna dapat mengakses kembali hasil analisis yang telah dilakukan sebelumnya.

## 1.2 Tujuan Pengembangan

FeedbackRise dikembangkan dengan tujuan:

- Membantu tim pengembang mengidentifikasi permasalahan yang terdapat pada repository GitHub.
- Mengelompokkan issue berdasarkan kesamaan topik menggunakan metode Machine Learning.
- Menentukan tiga kategori permasalahan teratas berdasarkan jumlah issue.
- Menghasilkan ringkasan permasalahan dan rekomendasi pengembangan menggunakan AI.
- Membantu proses pengambilan keputusan dalam menentukan permasalahan yang perlu mendapatkan perhatian lebih lanjut.

## 1.3 Metode Analisis

FeedbackRise menggunakan pendekatan Natural Language Processing (NLP), Machine Learning, dan Generative AI untuk mengolah serta menganalisis data GitHub Issues. Proses analisis dilakukan melalui beberapa tahapan berikut.

### 1. Pengambilan Data (Data Collection)

Pada tahap ini, sistem mengambil data GitHub Issues dari repository yang dimasukkan oleh pengguna melalui GitHub REST API. Informasi yang diperoleh meliputi judul issue, deskripsi, nomor issue, tautan, dan informasi lainnya yang tersedia pada data issue.

Data tersebut digunakan sebagai masukan untuk proses analisis selanjutnya.

### 2. Preprocessing dan Representasi Teks

Data issue dipersiapkan dengan menggabungkan informasi teks yang relevan, terutama judul dan deskripsi issue. Selanjutnya, teks diproses agar dapat digunakan dalam proses pengelompokan.

Pada tahap representasi teks, FeedbackRise menggunakan metode **Term Frequency-Inverse Document Frequency (TF-IDF)** untuk mengubah teks menjadi representasi numerik berbentuk vektor.

TF-IDF memberikan bobot pada kata berdasarkan frekuensi kemunculannya dalam suatu dokumen dan tingkat keunikannya terhadap keseluruhan dokumen. Dengan demikian, sistem dapat merepresentasikan karakteristik setiap issue secara numerik.

### 3. Pengelompokan Issues (K-Means Clustering)

Setelah teks diubah menjadi representasi numerik menggunakan TF-IDF, sistem menerapkan algoritma **K-Means Clustering** untuk mengelompokkan issue berdasarkan kemiripan karakteristik teks.

K-Means bekerja dengan membagi data ke dalam sejumlah kelompok (cluster) berdasarkan kedekatan data terhadap pusat cluster (centroid).

Melalui proses ini, issue yang memiliki kemiripan topik atau permasalahan akan dikelompokkan ke dalam cluster yang sama.

### 4. Evaluasi Hasil Clustering

Kualitas pengelompokan dievaluasi menggunakan **Silhouette Score**. Metode ini digunakan untuk mengukur seberapa baik suatu data berada dalam cluster-nya dibandingkan dengan cluster lainnya.

Nilai Silhouette Score berada pada rentang -1 hingga 1. Nilai yang lebih tinggi menunjukkan bahwa data cenderung memiliki kesesuaian yang lebih baik dengan cluster tempat data tersebut dikelompokkan.

### 5. Identifikasi Tiga Kategori Teratas

Setelah proses clustering selesai, sistem menghitung jumlah issue pada masing-masing cluster. Selanjutnya, cluster diurutkan berdasarkan jumlah issue untuk menentukan tiga kategori dengan frekuensi permasalahan tertinggi.

Tahap ini membantu mengidentifikasi topik permasalahan yang paling banyak ditemukan dalam repository yang dianalisis.

### 6. Pembuatan Ringkasan dan Rekomendasi (Generative AI)

Hasil pengelompokan kemudian diproses menggunakan **Google Gemini** sebagai Large Language Model (LLM).

Model AI digunakan untuk menghasilkan:

- Nama kategori yang merepresentasikan topik setiap cluster.
- Ringkasan permasalahan berdasarkan kumpulan issue dalam cluster.
- Rekomendasi pengembangan yang dapat menjadi bahan pertimbangan tim pengembang.

Hasil akhir disajikan dalam bentuk informasi yang terstruktur agar pengguna lebih mudah memahami permasalahan pada repository GitHub.

### Alur Analisis FeedbackRise

```text
Input GitHub Repository Issues
              |
              v
       GitHub REST API
              |
              v
        Data Collection
              |
              v
      Text Preprocessing
              |
              v
      TF-IDF Vectorization
              |
              v
      K-Means Clustering
              |
              v
        Silhouette Score
              |
              v
    Cluster Frequency Counting
              |
              v
      Top 3 Cluster Selection
              |
              v
         Google Gemini
              |
              v
  Summary & Recommendations
              |
              v
       Analysis Results
```

Dengan tahapan tersebut, FeedbackRise mengubah data GitHub Issues yang tidak terstruktur menjadi kelompok permasalahan yang lebih terorganisasi, dilengkapi ringkasan dan rekomendasi pengembangan berbasis AI.

## 1.4 Fitur Utama

- **Registrasi dan Login:** Memungkinkan pengguna membuat akun dan melakukan autentikasi menggunakan Firebase Authentication.
- **Analisis GitHub Issues:** Mengambil dan memproses data issue dari repository GitHub melalui GitHub REST API.
- **Issue Clustering:** Mengelompokkan issue berdasarkan kemiripan teks menggunakan TF-IDF dan K-Means Clustering.
- **Identifikasi Tiga Kategori Teratas:** Menampilkan tiga kelompok permasalahan dengan jumlah issue terbanyak.
- **Ringkasan dan Rekomendasi AI:** Menghasilkan ringkasan permasalahan dan rekomendasi pengembangan menggunakan Google Gemini.
- **Riwayat Analisis:** Menyimpan, mencari, dan membuka kembali hasil analisis sebelumnya melalui Firebase Firestore.

## 1.5 Teknologi yang Digunakan

| Kategori | Teknologi |
|---|---|
| Framework Backend | Laravel 9 |
| Bahasa Pemrograman | PHP dan Python |
| Frontend | HTML, CSS, JavaScript |
| Pengelola Aset Frontend | Laravel Mix dan Webpack |
| AI Service | FastAPI dan Uvicorn |
| Pengolahan Teks | TF-IDF |
| Algoritma Clustering | K-Means |
| Evaluasi Clustering | Silhouette Score |
| Generative AI | Google Gemini API |
| Autentikasi | Firebase Authentication |
| Penyimpanan Data | Firebase Firestore |
| Integrasi Data | GitHub REST API |
| Pengujian | Playwright dan Cucumber (BDD) |
| Deployment | Docker dan Docker Compose |

---

# 2. Petunjuk Instalasi Proyek

FeedbackRise menyediakan dua metode instalasi, yaitu instalasi secara manual dan menggunakan Docker Compose.

## 2.1 Persyaratan Sistem

Sebelum melakukan instalasi, pastikan perangkat telah memiliki perangkat lunak berikut:

| Perangkat Lunak | Persyaratan |
|---|---|
| Git | Terinstal |
| PHP | Versi 8.0 atau lebih baru |
| Composer | Composer 2 |
| Python | Versi 3.11 |
| Node.js | Mendukung Laravel Mix 6 |
| npm | Terinstal |
| Docker Desktop | Diperlukan untuk instalasi Docker |
| Docker Compose | Terintegrasi dengan Docker Desktop |

Selain perangkat lunak tersebut, pengguna memerlukan koneksi internet serta akses ke layanan Firebase dan Google Gemini API.

## 2.2 Instalasi Manual

Instalasi manual dilakukan dengan menjalankan Laravel dan AI Service secara terpisah pada terminal yang berbeda.

### Langkah 1. Clone Repository

Buka terminal atau PowerShell, kemudian jalankan perintah berikut:

```bash
git clone https://github.com/AgilePemdigi-2026/FeedbackRise-kelompok5.git
```

Masuk ke direktori proyek:

```bash
cd FeedbackRise-kelompok5
```

### Langkah 2. Instalasi Dependensi Laravel

Jalankan perintah berikut untuk menginstal seluruh dependensi backend:

```bash
composer install
```

### Langkah 3. Konfigurasi Environment Laravel

Buat file `.env` berdasarkan file `.env.example`.

Untuk Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Untuk Linux/macOS:

```bash
cp .env.example .env
```

Buat application key Laravel:

```bash
php artisan key:generate
```

Pastikan konfigurasi alamat AI Service tersedia pada file `.env`:

```env
AI_SERVICE_URL=http://127.0.0.1:8001
```

Sesuaikan konfigurasi lainnya berdasarkan kebutuhan aplikasi dan isi file `.env.example`.

### Langkah 4. Instalasi Dependensi Frontend

Pastikan terminal berada di direktori utama proyek.

Instal dependensi frontend:

```bash
npm install
```

Bangun aset frontend menggunakan Laravel Mix:

```bash
npm run dev
```

### Langkah 5. Konfigurasi Firebase

FeedbackRise menggunakan Firebase Authentication untuk autentikasi pengguna dan Firebase Firestore untuk penyimpanan hasil analisis.

Konfigurasi Firebase frontend tersedia pada file:

```text
resources/js/firebase.js
```

Pastikan layanan berikut telah diaktifkan pada Firebase Console:

1. Firebase Authentication dengan metode autentikasi Email/Password.
2. Firebase Firestore Database.

Selanjutnya, siapkan kredensial Firebase Admin SDK untuk AI Service.

Langkah mendapatkan kredensial:

1. Buka Firebase Console.
2. Pilih project FeedbackRise.
3. Masuk ke Project Settings.
4. Pilih tab Service Accounts.
5. Pilih Generate New Private Key.
6. Unduh file kredensial dalam format JSON.

Simpan file tersebut dengan nama:

```text
serviceAccountKey.json
```

Letakkan file pada direktori:

```text
ai-service/serviceAccountKey.json
```

**Penting:** File tersebut berisi informasi rahasia dan tidak boleh diunggah ke repository GitHub.

### Langkah 6. Konfigurasi Google Gemini API

FeedbackRise menggunakan Google Gemini untuk menghasilkan ringkasan permasalahan dan rekomendasi pengembangan.

Untuk memperoleh API Key:

1. Buka Google AI Studio.
2. Login menggunakan akun Google.
3. Buat atau pilih project yang digunakan.
4. Buat API Key.
5. Salin API Key yang diperoleh.

Masukkan konfigurasi berikut pada file `.env` di direktori utama proyek:

```env
GEMINI_API_KEY=masukkan_api_key_gemini
GEMINI_MODEL=gemini-3.5-flash-lite
GITHUB_MAX_ISSUES=500
```

Ganti `masukkan_api_key_gemini` dengan API Key yang diperoleh dari Google AI Studio.

### Langkah 7. Instalasi AI Service

Buka terminal baru dan masuk ke direktori AI Service:

```bash
cd ai-service
```

Buat virtual environment Python:

```bash
python -m venv .venv
```

Aktifkan virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**Linux/macOS:**

```bash
source .venv/bin/activate
```

Instal seluruh dependensi Python:

```bash
pip install -r requirements.txt
```

### Langkah 8. Menjalankan AI Service

Pastikan terminal berada pada direktori `ai-service` dan virtual environment telah aktif.

Jalankan perintah berikut:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

AI Service akan berjalan pada alamat:

```text
http://127.0.0.1:8001
```

Untuk memeriksa apakah AI Service telah berjalan, buka alamat tersebut melalui browser.

Biarkan terminal tersebut tetap aktif.

### Langkah 9. Menjalankan Web Application

Buka terminal baru dan masuk kembali ke direktori utama proyek:

```bash
cd FeedbackRise-kelompok5
```

Jalankan aplikasi Laravel:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Aplikasi dapat diakses melalui browser pada alamat:

```text
http://127.0.0.1:8000
```

Pastikan Laravel dan AI Service berjalan secara bersamaan agar seluruh proses analisis GitHub Issues dapat digunakan.

---

## 2.3 Instalasi Menggunakan Docker Compose

Selain instalasi manual, FeedbackRise dapat dijalankan menggunakan Docker Compose. Metode ini memungkinkan Laravel dan AI Service dijalankan melalui container yang terpisah.

### Langkah 1. Persiapan Docker

Pastikan Docker Desktop telah terinstal dan berjalan pada perangkat.

Periksa instalasi Docker melalui terminal:

```bash
docker --version
docker compose version
```

### Langkah 2. Clone Repository

Unduh repository FeedbackRise:

```bash
git clone https://github.com/AgilePemdigi-2026/FeedbackRise-kelompok5.git
```

Masuk ke direktori proyek:

```bash
cd FeedbackRise-kelompok5
```

### Langkah 3. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`:

```powershell
Copy-Item .env.example .env
```

Untuk Linux/macOS:

```bash
cp .env.example .env
```

Lengkapi konfigurasi environment yang diperlukan.

Contoh konfigurasi:

```env
APP_NAME=FeedbackRise
APP_ENV=production
APP_DEBUG=false
APP_URL=http://localhost:8000

GEMINI_API_KEY=masukkan_api_key_gemini
GEMINI_MODEL=gemini-3.5-flash-lite

GITHUB_MAX_ISSUES=500

FIREBASE_SERVICE_ACCOUNT_BASE64=masukkan_credential_base64
```

### Langkah 4. Membuat Laravel Application Key

Jalankan perintah berikut melalui PowerShell:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$key = [Convert]::ToBase64String($bytes)
```

Masukkan nilai key yang dihasilkan ke file `.env` dengan format:

```env
APP_KEY=base64:hasil_key_yang_dihasilkan
```

### Langkah 5. Konfigurasi Firebase Service Account

Pastikan file berikut tersedia:

```text
ai-service/serviceAccountKey.json
```

Buka PowerShell pada direktori utama proyek, kemudian jalankan:

```powershell
$b64 = [Convert]::ToBase64String(
    [IO.File]::ReadAllBytes("ai-service/serviceAccountKey.json")
)

Set-Clipboard -Value $b64
```

Perintah tersebut akan menyalin hasil konversi Base64 ke clipboard.

Tempelkan hasilnya pada variabel berikut di file `.env`:

```env
FIREBASE_SERVICE_ACCOUNT_BASE64=hasil_base64
```

### Langkah 6. Konfigurasi Port Docker Compose

Pastikan service Laravel dapat diakses dari browser komputer host.

Pada file `docker-compose.yml`, tambahkan pemetaan port berikut pada service `app`:

```yaml
ports:
  - "8000:80"
```

Contoh konfigurasi service Laravel:

```yaml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8000:80"
    env_file:
      - .env
    environment:
      AI_SERVICE_URL: http://ai-service:8001
    depends_on:
      - ai-service
    restart: unless-stopped
```

AI Service tetap menggunakan port internal `8001` karena komunikasi dengan Laravel dilakukan melalui jaringan internal Docker.

### Langkah 7. Build dan Menjalankan Container

Pastikan seluruh konfigurasi telah diisi dengan benar.

Jalankan perintah berikut dari direktori utama proyek:

```bash
docker compose up --build -d
```

Docker Compose akan membangun dan menjalankan dua container utama:

- **app:** Menjalankan aplikasi Laravel.
- **ai-service:** Menjalankan layanan analisis berbasis Python dan FastAPI.

### Langkah 8. Memeriksa Status Container

Periksa container yang sedang berjalan:

```bash
docker compose ps
```

Untuk melihat log seluruh service:

```bash
docker compose logs -f
```

Untuk melihat log Laravel:

```bash
docker compose logs -f app
```

Untuk melihat log AI Service:

```bash
docker compose logs -f ai-service
```

Pastikan kedua service berjalan tanpa error.

### Langkah 9. Mengakses Aplikasi

Setelah seluruh container berjalan dengan baik, buka browser dan akses:

```text
http://localhost:8000
```

Aplikasi FeedbackRise siap digunakan.

### Langkah 10. Menghentikan Container

Untuk menghentikan seluruh container:

```bash
docker compose down
```

Untuk menjalankan kembali aplikasi tanpa membangun ulang image:

```bash
docker compose up -d
```

---

# 3. Catatan Penting

1. Pastikan koneksi internet tersedia karena proses analisis membutuhkan akses ke GitHub REST API dan Google Gemini API.
2. Pastikan Firebase Authentication dan Firestore telah dikonfigurasi dengan benar.
3. Kredensial Firebase Service Account dan Gemini API Key merupakan informasi rahasia dan tidak boleh dibagikan atau diunggah ke repository publik.
4. Jumlah issue yang dapat diproses dibatasi maksimal 500 issue sesuai konfigurasi AI Service.
5. Pada instalasi manual, Laravel dan AI Service harus dijalankan secara bersamaan.
6. Pada instalasi Docker Compose, Laravel berkomunikasi dengan AI Service melalui jaringan internal Docker.

---

# 4. Informasi Proyek

| Keterangan | Informasi |
|---|---|
| Nama Proyek | FeedbackRise |
| Mata Kuliah | Pembangunan Perangkat Lunak I1 (Praktikum) |
| Kelompok | 5 |
| Program Studi | Sistem Informasi |
| Institusi | Universitas Airlangga |

**Repository GitHub:**

https://github.com/AgilePemdigi-2026/FeedbackRise-kelompok5

---

# 5. Lisensi

FeedbackRise merupakan proyek yang dikembangkan untuk memenuhi kebutuhan akademik pada mata kuliah Pembangunan Perangkat Lunak I1 (Praktikum), Program Studi Sistem Informasi, Universitas Airlangga.
