# L‑Sculpt · L‑System Fractal Studio

> Aplikasi web edukatif yang menghasilkan pola fraktal & tumbuhan dari
> **L‑System (Lindenmayer System)** — sebuah **Context‑Free Grammar (CFG)**
> dengan penulisan‑ulang paralel, yang diinterpretasikan melalui **turtle
> graphics**.

Dibuat sebagai proyek akhir (UAS) mata kuliah **Teori Bahasa dan Otomata**.

**Live demo:** `[ISI TAUTAN APLIKASI .my.id DI SINI]`
**Video presentasi:** `[ISI TAUTAN YOUTUBE DI SINI]`

---

## 1. Deskripsi Studi Kasus

L‑System diperkenalkan oleh ahli biologi Aristid Lindenmayer (1968) untuk
memodelkan pertumbuhan organisme. Secara formal, L‑System adalah tuple
`G = (V, Σ, ω, P)` — persis komponen Context‑Free Grammar yang dipelajari
pada mata kuliah ini:

| Simbol | Arti                                 | Pada aplikasi ini                    |
| ------ | ------------------------------------- | ------------------------------------- |
| `V`    | alfabet (terminal + non‑terminal)     | semua karakter yang dipakai pada aturan |
| `Σ`    | simbol terminal                       | `F f + - [ ]` (digambar / struktural) |
| `ω`    | **aksioma** (start symbol)            | input *Axiom*                        |
| `P`    | **aturan produksi** `A → w`           | editor *Production rules*            |

Perbedaan L‑System dengan CFG konvensional: pada setiap **generasi**,
**seluruh** simbol pada string ditulis‑ulang secara **paralel**
(ω ⇒ ω₁ ⇒ ω₂ …) — mirip derivasi leftmost paralel pada CFG. String hasil
derivasi kemudian diberikan ke **turtle interpreter** yang menghasilkan
segmen garis, membentuk kurva Koch, segitiga Sierpiński, Dragon curve, dan
tumbuhan bercabang (bracketed).

Simbol `[` `]` mengimplementasikan **push‑down store** — sama seperti
**Pushdown Automaton (PDA)** — yang memungkinkan turtle mengingat dan
kembali ke titik percabangan, esensial untuk menggambar struktur pohon.

### Diagram alur derivasi (CFG → string → gambar)

```mermaid
flowchart LR
    A["Aksioma ω\n(mis. X)"] -->|"terapkan P\nsecara paralel"| B["Generasi 1\nF+[[X]-X]-F[-FX]+X"]
    B -->|"terapkan P\nsecara paralel"| C["Generasi 2\n(47 karakter)"]
    C -->|"⋯ n generasi"| D["Generasi n\n(ribuan karakter)"]
    D -->|"turtle interpreter"| E["Segmen garis\n{x1,y1,x2,y2,depth}"]
    E --> F["Render Canvas / SVG"]
```

### Diagram mesin turtle sebagai Pushdown Automaton

Simbol `[` mendorong (push) status turtle saat ini ke tumpukan, `]`
mengambilnya kembali (pop) — persis siklus kerja PDA saat memproses simbol
bertumpuk:

```mermaid
stateDiagram-v2
    [*] --> Menggambar
    Menggambar --> Menggambar: F / f / + / - (baca simbol, gambar/putar)
    Menggambar --> Bercabang: "[" (push state ke stack)
    Bercabang --> Menggambar: masuk ke sub-cabang
    Menggambar --> KembaliKeCabang: "]" (pop state dari stack)
    KembaliKeCabang --> Menggambar: lanjutkan cabang berikutnya
    Menggambar --> [*]: akhir string
```

---

## 2. Konsep Otomata & Bahasa Formal yang Diterapkan

- **Context‑Free Grammar (CFG)** — aksioma sebagai start symbol, aturan
  produksi sebagai derivasi.
- **Parallel string rewriting** — pertumbuhan eksponensial via derivasi
  paralel (dibuktikan pada tabel di bawah).
- **Turtle graphics** — pemetaan simbol tata bahasa ke instruksi geometris.
- **Analogi Pushdown Automaton** — `[` push / `]` pop status turtle ke/dari
  tumpukan.
- **Depth‑based coloring** — level kedalaman cabang (ukuran stack)
  menentukan gradien warna, memvisualisasikan struktur rekursif.

### Pemetaan perintah turtle

| Simbol | Aksi                                       |
| ------ | ------------------------------------------- |
| `F`    | maju & **menggambar** garis                 |
| `f`    | maju **tanpa** menggambar                   |
| `+`    | belok kanan sebesar `angle` derajat          |
| `-`    | belok kiri sebesar `angle` derajat           |
| `[`    | **push** status turtle ke tumpukan           |
| `]`    | **pop** status turtle dari tumpukan          |

Simbol tanpa aturan (mis. `X`, `Y`) disalin apa adanya — terminal
struktural yang tidak digambar.

### Bukti pertumbuhan eksponensial (preset *Fractal Plant*)

| Generasi | Panjang string (karakter) |
| -------- | ------------------------- |
| 0 (ω)    | 1                          |
| 1        | 12                         |
| 2        | 47                         |
| 3        | 156                        |
| 6        | 4.687                      |

---

## 3. Fitur

- Editor interaktif: aksioma, aturan produksi multi‑baris, slider iterasi,
  sudut / panjang langkah / taper cabang.
- 7 preset di 3 kategori — termasuk dua pola **batik Nusantara orisinal**
  (*Parang*, *Mega Mendung*) sebagai bonus orisinalitas.
- Penampil string hasil penurunan + jejak derivasi generasi‑demi‑generasi
  (3 generasi pertama) untuk memperlihatkan proses CFG secara eksplisit.
- Render HTML5 **Canvas** dengan zoom/pan dan animasi pertumbuhan bertahap.
- Pewarnaan gradien berbasis kedalaman cabang.
- Ekspor ke **PNG** dan **SVG**.
- Panel edukasi (collapsible) yang menjelaskan pemetaan CFG → L‑System →
  turtle.

---

## 4. Tangkapan Layar

| Galeri preset & kanvas utama | Jejak derivasi (CFG rewriting) |
|---|---|
| ![Overview](docs/screenshots/overview.png) | ![Derivation trace](docs/screenshots/derivation-trace.png) |

| Fractal Plant (bracketed, depth 12) | Bushy Weed (32.768 segmen) |
|---|---|
| ![Fractal Plant](docs/screenshots/fractal-plant.png) | ![Bushy Weed](docs/screenshots/bushy-weed.png) |

| Parang (batik, orisinal) | Mega Mendung (batik, orisinal) |
|---|---|
| ![Parang](docs/screenshots/parang-batik.png) | ![Mega Mendung](docs/screenshots/mega-mendung.png) |

| Heighway Dragon (non‑bracketed) |
|---|
| ![Heighway Dragon](docs/screenshots/heighway-dragon.png) |

---

## 5. Instalasi & Menjalankan Secara Lokal

Prasyarat: [Node.js](https://nodejs.org) versi 18 atau lebih baru.

```bash
# 1. clone repository
git clone https://github.com/<username>/<nama-repo>.git
cd <nama-repo>

# 2. instal dependensi
npm install

# 3. jalankan dev server (http://localhost:5173)
npm run dev

# 4. build produksi statis -> ./dist
npm run build

# 5. preview hasil build secara lokal
npm run preview
```

Tidak diperlukan backend maupun database — aplikasi sepenuhnya berjalan di
sisi klien (client‑side). Folder `dist/` hasil build dapat langsung
di‑deploy ke hosting statis apa pun (Vercel, Netlify, cPanel, atau domain
`*.my.id`).

---

## 6. Struktur Proyek

```
l-sculpt/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── README.md
├── docs/
│   └── screenshots/             # tangkapan layar untuk README & laporan
└── src/
    ├── main.jsx
    ├── App.jsx                      # komposisi UI / state
    ├── index.css                    # Tailwind + tema studio
    ├── data/
    │   └── presets.js               # L-System siap pakai + orisinal batik
    ├── lib/
    │   └── lsystem/
    │       ├── rewrite.js           # parseRules(), rewrite(), derive()  — mesin CFG murni
    │       ├── turtle.js            # interpretTurtle()  — interpreter turtle murni
    │       └── render.js            # drawSegments(), segmentsToSVG(), gradien
    └── components/
        ├── FractalCanvas.jsx        # render canvas + zoom/pan/animasi
        ├── RuleEditor.jsx           # kontrol aksioma / aturan / parameter
        ├── Slider.jsx               # slider berlabel yang dapat dipakai ulang
        ├── PresetGrid.jsx           # kartu preset per kategori
        ├── StringViewer.jsx         # string hasil penurunan + jejak derivasi
        └── EducationalPanel.jsx     # penjelasan CFG (collapsible)
```

---

## 7. Arsitektur: Logika Terpisah dari UI

Logika tata bahasa ditulis sebagai **fungsi murni** tanpa ketergantungan
DOM/canvas, sehingga dapat diuji dan dijelaskan secara independen dari
React:

- `rewrite(axiom, rules, iterations) → string` — mesin derivasi CFG.
- `interpretTurtle(string, { angle, stepLength, stepScale }) → { segments, bounds, depthMax }`
  — interpreter turtle graphics.

`src/App.jsx` memanggil kedua fungsi ini di dalam `useMemo`, lalu meneruskan
`segments` hasilnya ke `FractalCanvas` untuk digambar.

---

## 8. Pengujian

Pengujian fungsional (black‑box) dilakukan terhadap ketujuh preset dengan
memverifikasi: (a) kesesuaian panjang string hasil derivasi dengan jumlah
iterasi, (b) jumlah segmen & kedalaman cabang maksimum (`depthMax`) yang
dihasilkan interpreter turtle, dan (c) tidak adanya kegagalan render pada
kanvas maupun pada ekspor PNG/SVG.

| Preset | Segmen dihasilkan | Depth maks. |
| --- | --- | --- |
| Koch Snowflake | 768 | 0 |
| Heighway Dragon | 2.048 | 0 |
| Fractal Plant | 6.048 | 12 |
| Bushy Weed | 32.768 | 5 |

---

## 9. Live Demo & Presentasi

- **Aplikasi live:** `[ISI TAUTAN .my.id]`
- **Video presentasi:** `[ISI TAUTAN YOUTUBE]`
- **Artikel jurnal (UAS):** dilampirkan terpisah pada slot tugas Edlink.

---

## 10. Kredit

Mata kuliah: *Teori Bahasa dan Otomata* — Universitas Bale Bandung, Proyek
UAS.
Penulis: **Adi Hadianto** — Program Studi Teknik Informatika.
Pola batik orisinal (*Parang*, *Mega Mendung*) dirancang khusus untuk
aplikasi ini sebagai kontribusi orisinalitas.
