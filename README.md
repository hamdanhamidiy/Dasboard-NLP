# Dashboard NLP

Hasil 26 eksperimen klasifikasi sentimen pada 4.840 kalimat berita keuangan (Financial PhraseBank), dari Bag of Words sampai FinBERT.

- `/` ringkasan: distribusi kelas, pembagian data, confusion matrix, peringkat, dan batasan
- `/materi` dataset, preprocessing yang bisa dicoba, delapan representasi teks, algoritma, dan metrik
- `/eksperimen` pengaruh SMOTE, perbandingan embedding, dan tabel lengkap yang bisa disaring

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # memeriksa konsistensi angka
npm run build
```

Next.js 16, React 19, Three.js, GSAP, dan Lenis.

## Mengubah isi

- Semua angka ada di `src/lib/data.ts`. Persentase, F1 per kelas, dan jumlah kesalahan dihitung dari sana.
- Warna sentimen ada di awal `src/app/globals.css`.
- Susunan garis 3D ada di `src/components/stage/formations.ts`. Bagian halaman memilihnya lewat atribut `data-form`.

Data: Malo dkk. (2014), CC BY-NC-SA 3.0. FinBERT: Araci (2019).
