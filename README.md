# Portofolio Hizkia Daud

Website statis berbasis HTML, CSS, dan JavaScript tanpa library tambahan.

## Menjalankan di localhost

Klik dua kali `jalankan-portfolio.bat`, atau gunakan:

```powershell
cd "D:\Punya Daud\portofolio"
python -m http.server 8000
```

Buka `http://localhost:8000` di browser.

## Struktur utama

- `index.html` - halaman utama
- `projects/ecommerce.html` - studi kasus e-commerce
- `projects/sentiment-analysis.html` - studi kasus analisis sentimen
- `style.css` - seluruh sistem visual dan responsive layout
- `script.js` - menu mobile, penanda menu aktif, dan animasi ringan
- `assets/images/` - gambar WebP yang telah dioptimalkan
- `assets/images/case-studies/` - dokumentasi visual proyek
- `assets/CV-Hizkia-Daud.pdf` - CV yang dapat diunduh
- `dist/` - salinan bersih yang siap dipakai untuk deployment

## Sebelum dipublikasikan

- Tambahkan domain HTTPS ke canonical URL, metadata Open Graph, `robots.txt`, dan `sitemap.xml`.
- Tambahkan tautan LinkedIn, GitHub, dan Figma jika sudah tersedia.
- Tambahkan screenshot dan tautan prototipe e-commerce jika sudah tersedia.
