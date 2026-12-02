Cara Menjaga "Kerapian ala Library" Tetap Aman

1. Simpan metadata ringkas di tabel arsip (indeks/katalog):
   Misalnya satu baris katalog per periode atau chunk (periode, tahun, jumlah baris, total debit, total kredit, checksum, waktu arsip, dan data terkompresi di BYTEA atau object storage). Jadi saat dilihat daftar arsipnya, katalognya langsung terbaca tanpa harus bongkar isi kompresi.

2. Kompresi per periode/bulan/chunk, bukan campur aduk:
   Kalau per periode (atau per bulan) punya paket arsip sendiri, mengambil data periode tertentu jauh lebih terarah dan tidak perlu memproses data yang tidak diminta.

3. Buka ("pinjam dari library") hanya saat endpoint/fitur riwayat atau laporan periode lama dipanggil:
   Saat kondisi normal, data aktif tetap ringan di tabel utama; saat user membuka periode arsip tertentu, service mengambil paket arsip periode tersebut, memverifikasi integritasnya, lalu menyajikannya ke aplikasi.

4. Simpan checksum & total debit-kredit:
   Sebelum dikompresi, catat jumlah baris dan total debit/kredit. Saat dibuka/diekstrak kembali, nilainya bisa dicocokkan agar ketahuan kalau ada data yang rusak atau berubah.
