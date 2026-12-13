# Menyiapkan API key n8n untuk sinkronisasi

Panduan ini menjelaskan cara membuat API key baru di n8n dan menyimpannya secara lokal untuk environment n8n-as-code `mil-kantoor`.

API key adalah rahasia. Jangan menaruhnya di file Markdown, `.env`, `n8nac-config.json`, workflow, Git, tangkapan layar, atau chat.

## Kondisi koneksi saat panduan dibuat

Environment aktif menggunakan host `http://localhost:5690`. Host merespons, tetapi autentikasi API key yang tersimpan ditolak (`invalid-api-key`). Artinya, buat key baru di instance tersebut lalu ganti key lokal yang dipakai environment `mil-kantoor`.

## 1. Buat API key di n8n

1. Pastikan instance n8n berjalan dan buka `http://localhost:5690`.
2. Masuk dengan akun n8n yang memiliki akses ke workflow yang akan dikelola.
3. Buka **Settings → n8n API**.
4. Pilih **Create an API key**.
5. Isi label yang mudah dikenali, misalnya `auto-mart-h8 local`.
6. Pilih masa berlaku yang sesuai. Jika key kedaluwarsa, buat key pengganti dan ulangi langkah penyimpanan di bawah.
7. Jika instance meminta scopes, berikan akses yang dibutuhkan untuk membaca serta membuat atau memperbarui workflow.
8. Buat key, lalu salin nilainya saat ditampilkan. Jangan mengirim atau menyimpan nilainya di repository.

UI dapat sedikit berbeda antarversi n8n. Dokumentasi resminya: [n8n API authentication](https://docs.n8n.io/connect/n8n-api/authentication/).

## 2. Simpan key untuk environment `mil-kantoor`

Buka terminal **PowerShell** di root repository. Perintah berikut meminta key secara tersembunyi, mengirimkannya melalui stdin ke n8n-as-code, lalu membersihkan variabel sementara:

```powershell
& {
    $secureKey = Read-Host "Tempel API key n8n baru" -AsSecureString
    $keyPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
    try {
        $plainKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($keyPointer)
        $plainKey | npx --yes n8nac env auth set mil-kantoor --api-key-stdin
    }
    finally {
        if ($keyPointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($keyPointer)
        }
        Remove-Variable plainKey, secureKey, keyPointer -ErrorAction SilentlyContinue
    }
}
```

Di terminal VS Code, pastikan shell-nya **PowerShell**, lalu salin-tempel seluruh blok di atas (termasuk `& {` dan kurung kurawal penutup). Tekan **Enter** setelah blok lengkap jika terminal menunggu input lanjutan dengan prompt `>>`. Setelah blok dieksekusi, PowerShell meminta API key; tempel key lalu tekan **Enter**. Karakter key tidak ditampilkan saat dimasukkan. Perintah ini mengganti key lokal untuk `mil-kantoor`; jangan menambahkan key sebagai argumen `--api-key` karena argumen dapat tersimpan di riwayat terminal atau terlihat pada daftar proses.

> Jalankan perintah dari PowerShell, bukan dari file workflow atau konfigurasi. Jika menggunakan terminal selain PowerShell, gunakan fasilitas input rahasia terminal tersebut dan opsi `--api-key-stdin`.

## 3. Verifikasi akses dan target

Periksa status environment:

```powershell
npx --yes n8nac env status --json
```

Pastikan hasil menunjukkan:

```json
{
  "environmentId": "mil-kantoor",
  "host": "http://localhost:5690",
  "apiKeyAvailable": true,
  "accessStatus": "ready"
}
```

Contoh ini hanya menunjukkan bentuk status, bukan API key. Jangan pernah menambahkan nilai key ke contoh tersebut.

Kemudian uji pembacaan workflow remote:

```powershell
npx --yes n8nac list --local
```

Jika daftar berhasil dimuat, autentikasi berfungsi. Untuk menyinkronkan satu workflow, gunakan path file lengkap:

```powershell
npx --yes n8nac push "D:\AIEN\auto-mart-h8\workflows\mil-kantoor\3rd-WF.workflow.ts" --verify
```

Ganti path dengan workflow yang ingin disinkronkan. Push workflow yang sudah published dapat memperbarui versi yang berjalan di production; pastikan itu memang diinginkan sebelum menjalankannya.

## Jika masih muncul `invalid-api-key`

1. Pastikan key dibuat pada instance yang sama dengan host `http://localhost:5690`, bukan instance lain.
2. Buat key baru dan salin ulang dengan teliti. Pastikan masa berlakunya belum habis.
3. Jalankan kembali langkah penyimpanan untuk environment `mil-kantoor`.
4. Periksa `npx --yes n8nac env status --json`. Pastikan environment yang aktif tetap `mil-kantoor` dan host-nya benar.
5. Jika `healthz` tidak dapat diakses, nyalakan atau perbaiki koneksi instance terlebih dahulu; mengganti API key tidak akan menyalakan n8n.
6. Setelah key baru terverifikasi, cabut key lama dari **Settings → n8n API** jika masih tercatat.

`n8nac env auth set` menyimpan key lokal melalui pengelolaan environment n8n-as-code. Jangan mengedit `n8nac-config.json` atau file rahasia n8n-as-code secara manual.
