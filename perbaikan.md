# Ringkasan Perbaikan Deployment n8n ke AWS

Tanggal: 11 Desember 2026
Server: EC2 Ubuntu `3.27.232.156`
Direktori deployment: `~/n8n-ec2`

## 1. Masalah yang Ditemukan

### 1.1 Perintah Compose hanya memakai file VPS

Perintah awal yang digunakan adalah:

```bash
docker compose -f compose.vps.yaml up -d
```

Perintah tersebut gagal karena `compose.vps.yaml` adalah file override, bukan konfigurasi lengkap. Service seperti `postgres` tidak memiliki `image` atau `build` di file override tersebut.

Perintah yang benar adalah:

```bash
docker compose -f compose.yaml -f compose.vps.yaml up -d
```

`compose.yaml` menyediakan service utama, sedangkan `compose.vps.yaml` menyesuaikan konfigurasi untuk VPS, termasuk Caddy, HTTPS, domain, dan binding port.

### 1.2 File pendukung belum tersedia di server

Deployment awal hanya memiliki file Compose, `.env`, dan `Caddyfile`. Folder yang dibutuhkan oleh bind mount belum tersedia secara lengkap:

- `seed/`
- `mock-api/`
- `fixtures/`

Akibatnya, service `mock-api` tidak dapat menjalankan `server.js`, dan inisialisasi database tidak berjalan sesuai rancangan.

### 1.3 Password Postgres tidak cocok dengan database lama

`postgrest` gagal login dengan pesan:

```text
password authentication failed for user "mcp_reader"
```

Penyebabnya adalah password pada `.env` tidak sama dengan password user yang sudah tersimpan di volume PostgreSQL lama. Mengubah nilai `.env` saja tidak mengubah password database yang sudah diinisialisasi.

### 1.4 n8n gagal memuat instance lama

Container n8n terus melakukan restart. Kondisi ini muncul bersamaan dengan konfigurasi/volume deployment lama yang belum bersih dan nilai konfigurasi VPS yang belum siap.

### 1.5 Email ACME/SSL tidak valid

Nilai email SSL di `.env` server awalnya salah:

```env
SSL_EMAIL=akbariridha@gmailcom
```

Format yang benar:

```env
SSL_EMAIL=akbariridha@gmail.com
```

Email yang salah menyebabkan Caddy tidak dapat menyelesaikan proses penerbitan sertifikat TLS Let's Encrypt.

### 1.6 Akses HTTPS gagal

Karena sertifikat TLS belum berhasil diterbitkan, browser menampilkan:

```text
This site can’t provide a secure connection
```

## 2. Perubahan yang Dilakukan

### 2.1 Pemeriksaan akses SSH

- Menggunakan SSH ke EC2 dengan user `ubuntu`.
- Private key tetap berada di komputer lokal dan tidak dikirimkan ke chat.
- Permission private key lokal diperketat agar OpenSSH menerimanya.
- Docker dan Docker Compose di server diverifikasi.

Versi yang terdeteksi:

- Docker `29.10.2`
- Docker Compose `v5.8.1`

### 2.2 Validasi konfigurasi Compose

Gabungan kedua file Compose divalidasi dengan:

```bash
docker compose -f compose.yaml -f compose.vps.yaml config --quiet
```

Hasilnya valid.

### 2.3 Upload file pendukung

Folder berikut diunggah ulang ke `~/n8n-ec2`:

- `seed/`
- `mock-api/`
- `fixtures/`

Upload dilakukan melalui arsip sementara agar struktur folder dan file tidak rusak ketika ditransfer dari Windows ke EC2.

### 2.4 Reset database dan volume

Karena pengguna menyetujui reset database, stack lama dihentikan dan volume dihapus dengan:

```bash
docker compose -f compose.yaml -f compose.vps.yaml down -v
```

Perintah tersebut menghapus data pada volume Docker stack, termasuk database PostgreSQL lama dan data n8n lama dalam volume stack tersebut.

### 2.5 Menjalankan ulang stack

Stack dibuat ulang menggunakan:

```bash
docker compose -f compose.yaml -f compose.vps.yaml up -d
```

Service yang kemudian berjalan:

- n8n `2.44.7`
- task-runners `2.44.7`
- PostgreSQL `16.15-alpine`
- PostgREST `v16.6`
- mock API
- Uptime Kuma `2.5.8`
- Caddy `2.11.7-alpine`

PostgreSQL menjadi `healthy`, schema PostgREST berhasil dimuat, dan mock API berhasil listening pada port `8080`.

### 2.6 Membuat encryption key baru

Jika belum tersedia, `N8N_ENCRYPTION_KEY` dibuat pada `.env` server menggunakan nilai acak dari:

```bash
openssl rand -hex 32
```

Key ini diperlukan agar n8n dapat menyimpan dan membaca credential secara konsisten.

### 2.7 Memperbaiki email SSL dan menerbitkan sertifikat

Nilai email di `.env` server diperbaiki menjadi:

```env
SSL_EMAIL=akbariridha@gmail.com
```

Caddy kemudian dibuat ulang agar konfigurasi baru diterapkan:

```bash
docker compose -f compose.yaml -f compose.vps.yaml up -d --force-recreate caddy
```

Caddy berhasil mendaftarkan akun ACME dan menerbitkan sertifikat untuk:

```text
akbar-n8n-lab.duckdns.org
```

## 3. Status Akhir

HTTPS berhasil diverifikasi dari server dengan hasil:

```text
HTTP/2 200
content-type: text/html; charset=utf-8
```

URL n8n:

```text
https://akbar-n8n-lab.duckdns.org
```

Semua container utama berada dalam status `Up`. PostgreSQL dan Uptime Kuma berstatus `healthy`.

## 4. Penjelasan `local_only`

`local_only` bukan nilai yang tersimpan di `compose.yaml`, `compose.vps.yaml`, atau `.env`. Itu adalah pilihan mode deployment dalam percakapan.

Konfigurasi aktual di server tetap menjalankan Caddy dan HTTPS karena file berikut dijalankan bersama:

```bash
docker compose -f compose.yaml -f compose.vps.yaml up -d
```

Jika hanya menjalankan `compose.yaml`, n8n memakai binding lokal seperti `127.0.0.1:5690`. Jika menjalankan kedua file, override VPS menghapus publish port langsung n8n dan Caddy menjadi satu-satunya pintu masuk publik melalui port `80` dan `443`.

## 5. Catatan Operasional

- Jangan menjalankan `compose.vps.yaml` sendirian.
- Jangan menghapus volume dengan `down -v` kecuali memang ingin menghapus data database dan n8n.
- Pastikan DNS domain mengarah ke IP publik/Elastic IP EC2.
- Pastikan Security Group AWS mengizinkan TCP `80` dan `443` dari internet.
- Simpan `.env`, private key, API key, token, dan encryption key sebagai rahasia.
- Setelah reset database, credential dan workflow yang hanya tersimpan di volume n8n harus dibuat atau diimpor kembali.
- Perubahan pada `.env` server tidak otomatis mengubah database yang sudah ada; perubahan password database memerlukan prosedur database tersendiri atau reset volume.

## 6. Perintah Verifikasi

Dari direktori `~/n8n-ec2` di EC2:

```bash
docker compose -f compose.yaml -f compose.vps.yaml ps
docker compose -f compose.yaml -f compose.vps.yaml config --quiet
curl -I https://akbar-n8n-lab.duckdns.org
```

Target status yang diharapkan:

- Semua service `Up`.
- PostgreSQL `healthy`.
- HTTPS mengembalikan status `200` atau halaman n8n yang dapat diakses.
