## Teknologi yang Digunakan

- **Framework**: [Next.js 16](https://nextjs.org/) (React 19)
- **Styling**: Vanilla CSS (Tailwind CSS V4) dengan efek Glassmorphism modern dan kustomisasi tema taktis.
- **Computer Vision**: [@mediapipe/hands](https://google.github.io/mediapipe/solutions/hands.html) via CDN.

## Cara Menjalankan Secara Lokal

### Prasyarat

Pastikan Anda sudah menginstal [Node.js](https://nodejs.org/) di komputer/laptop Anda.

### Instalasi

1. _Clone_ repositori ini atau _download_ foldernya ke komputer Anda.
2. Buka terminal (atau Command Prompt / PowerShell) di dalam folder proyek tersebut.
3. Instal semua dependensi yang dibutuhkan:
   ```bash
   npm install
   ```

### Menjalankan Server Development

Mulai jalankan server untuk tahap pengembangan:

```bash
npm run dev
```

Lalu buka [http://localhost:3000](http://localhost:3000) di _browser_ (Chrome, Edge, Safari, dll).

> **Catatan Penting:** _Browser_ akan meminta izin untuk menggunakan kamera. Anda **wajib mengizinkan** akses kamera agar fitur pendeteksi tangan bisa berfungsi.
