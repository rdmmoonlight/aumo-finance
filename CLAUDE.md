# CLAUDE.md — Aumo Finance

Sistem informasi keuangan dan akuntansi terintegrasi, berorientasi presisi.
Repo: `rdmmoonlight/aumo-finance` (monorepo, cabang `main`). Bahasa dokumentasi dan komentar: Indonesia.

## Ruang Lingkup Kerja

- Perbaikan kode hanya di `backend/` dan `frontend/`. Folder lain tidak disentuh kecuali diminta.
- Backend aktif hanya `backend/AumoBackend` (ASP.NET Core). Folder `archiver-service/` (C++) adalah layanan pendukung, bukan tempat logika akuntansi.
- Setelah perbaikan kode: commit dan push langsung ke `main`, tanpa meminta konfirmasi.
- Jangan mengubah perilaku API (respons, kode status, pesan) tanpa dicatat di `docs/FASE-2-RAPIKAN-ASPNET-CORE.md`, bagian "Catatan Perubahan Perilaku".

## Peta Repo

| Folder              | Isi                                              | Teknologi                                                  |
| ------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| `backend/AumoBackend`      | REST API dan logika akuntansi             | .NET 10, EF Core, PostgreSQL (Neon)                        |
| `backend/AumoBackend.Test` | Uji unit dan integrasi                    | xunit, Testcontainers (PostgreSQL via Docker)              |
| `frontend`          | Aplikasi web (SPA) + cangkang desktop            | React 19, TypeScript, Vite, react-router 8, Redux Toolkit (RTK Query), Tailwind 4, Electron |
| `archiver-service`  | Layanan pengarsip latar belakang                 | C++20, CMake, libpqxx, Poco                                |
| `docs`              | Dokumentasi teknis                               | Markdown                                                   |

Satu kontainer produksi (`Dockerfile`, Render.com): Nginx `:10000` → statis SPA di `/`, proxy `/api`, `/health`, `/reference`, `/scalar`, `/openapi` ke ASP.NET Core `127.0.0.1:5000`. Proses dikelola `supervisord.conf` (dotnet, archiver, nginx).

## Perintah

Backend:

```bash
dotnet run --project backend/AumoBackend
dotnet build backend/AumoBackend
dotnet test backend/AumoBackend.Test/AumoBackend.Test.csproj   # butuh Docker (Testcontainers)
```

Frontend (`pnpm`, dari folder `frontend`):

```bash
pnpm install
pnpm dev            # Vite
pnpm typecheck      # tsc --noEmit
pnpm lint           # oxlint
pnpm format:check   # prettier
pnpm build          # tsc --noEmit && vite build
pnpm api:generate   # regenerasi klien RTK Query dari OpenAPI
```

Sebelum push: backend harus `build` bersih; frontend harus lolos `typecheck` dan `build`.

## Backend — Aturan

- Semua endpoint berprefix `/api/v1` (diterapkan `ApiVersionPrefixConvention`). Jangan menulis `api/v1` manual di atribut rute controller.
- Struktur: `Controllers/` (tipis) → `Services/<Modul>/` (logika bisnis) → `Domain/` (aturan murni) → `Data/` (`AppDbContext`). Controller baru tidak boleh memakai `AppDbContext` langsung.
- `Domain/` tidak boleh mengenal EF Core, ASP.NET, maupun DTO.
- Semua penulisan ke `GeneralJournals` wajib lewat `IJournalPostingService` (pintu tunggal: akun aktif milik pengguna, kunci periode menurut tanggal, saldo seimbang, nomor transaksi). Jangan menulis tabel itu dari tempat lain.
- Kunci periode ditentukan oleh tanggal transaksi (`PeriodLock`), bukan hanya periode terpilih.
- Aturan jenis akun berada di satu tempat: `Domain/AccountType.cs`. Tujuh kategori dan rentang nomor: Assets 100–199, Liabilities 200–299, Equity 300–399, OperatingIncome 400–499, OperatingExpenses 500–599, OtherIncome 600–799, OtherExpenses 800–999. Permanen = Assets, Liabilities, Equity; sementara = pendapatan dan beban.
- Neraca saldo ada tiga tabel terpisah: unadjusted, adjusted, post-closing. Buku besar juga dua: permanen dan sementara (`GeneralLedgerPermanentAccounts`, `GeneralLedgerTemporaryAccounts`).
- Connection string tidak boleh ditulis di kode. Semua `DbContext` memakai `ConnectionStrings:DefaultConnection` dari konfigurasi/environment.
- Perubahan skema database dijalankan manual lewat SQL Editor Neon; sertakan berkas SQL-nya di `backend/AumoBackend/Migrations/` bila ada perubahan skema.
- Autentikasi: cookie `AumoFinance.Session` untuk web; JWT Bearer untuk klien lain; tambahan Google OAuth dan ASP.NET Identity. Cookie memakai `SameSite=None` dan `SecurePolicy=Always` (`Extensions/IdentityServiceExtensions.cs`): login lewat HTTP biasa (non-HTTPS) tidak menyimpan cookie. Perhatikan ini saat menguji lokal.
- Redis bersifat opsional (`Redis:Url`); tanpa itu dipakai cache memori. Avatar disimpan di Neon Bucket (S3-compatible) lewat `IAvatarStorage`.
- Gaya kode mengikuti `backend/AumoBackend/.editorconfig` (indentasi 4 spasi, LF, file-scoped namespace, `var`).

## Frontend — Aturan

- Entri: `src/main.tsx`, rute: `src/router.tsx` (react-router; mode hash untuk Electron). Fitur dipisah per folder di `src/features/<fitur>/`.
- Impor memakai alias `@/*` atau `#/*` (keduanya → `src/*`).
- Klien API: `src/lib/apiClient.ts`; di browser memakai path relatif (Nginx yang meneruskan ke backend), di Electron/SSR memakai `VITE_BACKEND_URL` / `VITE_WEB_API_URL` / `VITE_INTERNAL_API_URL`. Hanya variabel berawalan `VITE_` yang terbaca di browser.
- `src/lib/generatedApi.ts` dihasilkan otomatis (`pnpm api:generate`). Jangan diedit tangan.
- `src/components/ui/` adalah komponen shadcn/radix; ubah seperlunya.
- Variabel lingkungan yang dikenal: `VITE_GOOGLE_CLIENT_ID`, `VITE_APP_VERSION`.

## Konvensi Umum

- Batas panjang berkas: 200 baris (CI memberi peringatan; pengecualian: `generatedApi.ts`, `Migrations/`, `components/ui/`, lockfile, `*.md`). Pecah berkas yang melewati batas.
- Satu perubahan = satu commit dengan pesan jelas. Jangan memasukkan rahasia (token, kunci, connection string) ke repo.
- Workflow CI utama: `backend-test.yml`, `dotnet.yml`, `frontend.yml`, `code-quality.yml`, `cpp.yml`, `check-file-length.yml`, `release-electron.yml`.
- Versi rilis memakai CalVer `yy.M.N`.

## Catatan Dokumen Usang

`README.md` dan `docs/PETA-REPO.md` masih menyebut `mobile/`, Rsbuild, dan TanStack Router. Kode saat ini: tidak ada folder `mobile/` di `main`, build memakai Vite, dan routing memakai react-router. Jika dokumen dan kode berbeda, kode yang benar. Perbarui dokumen saat menyentuh bagian terkait.

Rujukan: `docs/IDENTITAS-REPO.md`, `docs/PETA-REPO.md`, `docs/FASE-2-RAPIKAN-ASPNET-CORE.md`.

## Gaya Respons

- Singkat, tegas, terstruktur. Gunakan tabel atau daftar bila isinya berbentuk laporan.
- Pakai istilah ekonomi dan akuntansi saat menyampaikan analisis dan kesimpulan.
- Saran biaya atau layanan berbayar harus realistis untuk anggaran harian sekitar Rp35.000; utamakan solusi praktis dan hemat.
- Pada file Excel/Spreadsheet, ubah hanya rumus/fungsi; struktur, format, dan data tetap.
