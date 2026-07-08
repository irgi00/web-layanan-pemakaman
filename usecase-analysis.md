# Analisis Use Case Sistem

## 1. Ringkasan Sistem

- Tujuan sistem
  - Sistem ini adalah platform layanan pemakaman digital bernama `MemorialCare` yang menyediakan pencarian dan pemesanan lahan makam, pengelolaan layanan tambahan, serta administrasi pembayaran dan validasi oleh admin.
  - Pengguna dapat mencari cemetery, melihat detail plot dan layanan, membuat booking, serta mengunggah bukti pembayaran.
  - Cemetery Admin dan Super Admin dapat mengelola data cemetery, plot, layanan, booking, dan pembayaran.

- Proses bisnis singkat
  - Pengunjung publik melihat daftar cemetery dan detail lokasi.
  - Pengguna mendaftar sebagai member dan masuk ke sistem.
  - Member memilih cemetery, memilih lahan (plot) dan layanan, mengisi data almarhum/almarhumah bila diperlukan, kemudian membuat booking.
  - Sistem membuat booking dan payment record dengan status `PENDING`.
  - Member mengunggah bukti pembayaran di halaman pembayaran.
  - Admin memverifikasi pembayaran dan mengonfirmasi booking, atau menolak pembayaran jika bukti tidak valid.
  - Cemetery Admin dapat memproses booking yang sudah terkonfirmasi, menyelesaikan layanan, atau membatalkan booking.
  - Super Admin mengelola seluruh cemetery, admin, plot, booking, dan pembayaran global.

- Ruang lingkup sistem
  - Sistem mencakup modul publik (browse cemetery), modul customer/member (register, login, booking, pembayaran), modul admin lokal (`Cemetery Admin`), dan modul superadmin (`Super Admin`).
  - Fokus analisis ini adalah fitur yang diimplementasikan nyata dalam kode: autentikasi JWT berbasis cookie, manajemen booking/pembayaran, pengelolaan data cemetery/plot/service, dan supervisi superadmin.
  - Fitur belum pasti atau parsial: integrasi Stripe dan email, serta notifikasi UI apabila tidak jelas.

## 2. Identifikasi Aktor

- Visitor (Pengunjung)
  - Deskripsi: Pengguna yang tidak login dan hanya mengakses halaman publik.
  - Hak akses: Melihat daftar cemetery dan detail cemetery, membuka halaman `about`, `login`, `register`, peta cemetery.
  - Tanggung jawab: Meninjau informasi pemakaman dan memutuskan untuk mendaftar atau login.
  - Tipe aktor: Aktor pendukung.
  - Referensi: `app/cemeteries/page.tsx`, `app/cemeteries/[id]/page.tsx`, `app/cemeteries/map/page.tsx`, `app/about/page.tsx`.

- Member / Customer
  - Deskripsi: Pengguna terdaftar dengan peran `CUSTOMER` yang dapat membuat booking dan mengelola akun.
  - Hak akses: register, login, browse cemetery, create booking, view booking, upload bukti pembayaran, akses dashboard member, profil member.
  - Tanggung jawab: Menyelesaikan pemesanan makam dan pembayaran, memantau status booking.
  - Tipe aktor: Aktor utama.
  - Referensi: `app/register/page.tsx`, `app/login/page.tsx`, `app/member/dashboard/page.tsx`, `app/member/bookings/page.tsx`, `app/member/profile/page.tsx`, `app/payments/[id]/page.tsx`, `app/cemeteries/[id]/page.tsx`, `app/api/bookings/route.ts`, `app/api/payments/[id]/route.ts`.

- Cemetery Admin
  - Deskripsi: Administrator lokal untuk satu cemetery, role `CEMETERY_ADMIN`.
  - Hak akses: login admin, lihat dashboard admin, kelola booking cemetery sendiri, review payment, lihat/edit layanan dan plot, update gambar cemetery.
  - Tanggung jawab: Memverifikasi pembayaran, memproses booking, mengelola operasional cemetery lokal.
  - Tipe aktor: Aktor utama.
  - Referensi: `app/admin/login/page.tsx`, `app/admin/dashboard/page.tsx`, `app/admin/bookings/page.tsx`, `app/admin/payments/page.tsx`, `app/admin/services/page.tsx`, `app/admin/plots/page.tsx`, `app/admin/cemetery/page.tsx`, `app/api/admin/*`.

- Super Admin
  - Deskripsi: Pengguna tertinggi dengan role `SUPER_ADMIN` yang dapat mengawasi seluruh jaringan cemetery.
  - Hak akses: login admin, lihat dashboard superadmin, kelola semua cemetery, kelola semua admin cemetery, kelola plot global, kelola booking global, kelola pembayaran global, lihat statistik sistem.
  - Tanggung jawab: Menjaga operasi platform, melakukan oversight data dan manajemen akun admin.
  - Tipe aktor: Aktor utama.
  - Referensi: `app/superadmin/dashboard/page.tsx`, `app/superadmin/bookings/page.tsx`, `app/superadmin/payments/page.tsx`, `app/superadmin/plots/page.tsx`, `app/superadmin/cemeteries/page.tsx`, `app/superadmin/admins/page.tsx`, `app/superadmin/statistics/page.tsx`, `app/api/superadmin/*`.

- External System: Stripe Webhook
  - Deskripsi: Sistem eksternal yang mengirim event Stripe ke webhook internal.
  - Hak akses: Mengirim data event webhook ke endpoint.
  - Tanggung jawab: Memberi notifikasi status pembayaran gateway.
  - Tipe aktor: Aktor pendukung.
  - Referensi: `app/api/webhooks/stripe/route.ts`, `app/api/payments/checkout/route.ts`.

- External System: Email Service
  - Deskripsi: Layanan email internal / eksternal untuk notifikasi.
  - Hak akses: Mengirim email konfirmasi atau pemberitahuan.
  - Tanggung jawab: Mengirim email pembayaran/booking bila diaktifkan.
  - Tipe aktor: Aktor pendukung.
  - Referensi: `lib/email-service.ts`, `lib/email-templates.ts`.

## 3. Daftar Seluruh Fitur Sistem

- Visitor / Public User
  - Browsing daftar cemetery.
  - Melihat detail cemetery dan plots tersedia.
  - Melihat peta cemetery.
  - Mengakses halaman informasional `about`.
  - Mendaftar akun customer.
  - Login customer.

- Member / Customer
  - Melakukan registrasi akun.
  - Login dan logout.
  - Melihat dashboard member.
  - Mengelola profil akun (read-only saat ini).
  - Melihat daftar booking sendiri.
  - Melihat detail pembayaran booking.
  - Membuat booking cemetery.
  - Mengunggah bukti pembayaran atau konfirmasi gateway.

- Cemetery Admin
  - Login admin.
  - Melihat dashboard cemetery admin.
  - Melihat daftar booking cemetery.
  - Memproses booking yang terkonfirmasi.
  - Menyelesaikan booking.
  - Membatalkan booking.
  - Melihat dan memfilter pembayaran.
  - Menyetujui pembayaran.
  - Menolak pembayaran.
  - Mengelola daftar layanan cemetery.
  - Menambah layanan baru.
  - Mengubah layanan.
  - Menghapus layanan.
  - Melihat daftar plot cemetery.
  - Menambah plot.
  - Mengubah status/isi plot.
  - Menghapus plot jika belum punya booking.
  - Mengubah gambar cemetery.

- Super Admin
  - Login superadmin.
  - Melihat dashboard global.
  - Memantau seluruh cemetery.
  - Memantau seluruh booking.
  - Memantau seluruh pembayaran.
  - Mengelola semua plot global.
  - Melihat statistik agregat.
  - Mengelola akun Cemetery Admin.
  - Membuat akun Cemetery Admin baru.
  - Mengubah akun Cemetery Admin.
  - Menghapus akun Cemetery Admin (dengan batasan histori data).
  - Mereset password Cemetery Admin.

- Sistem Eksternal / Infrastruktur
  - Menangani webhook Stripe.
  - Menyiapkan email template dan layanan email.
  - Penyimpanan gambar cemetery via URL/path (Cloudinary UI komponen present, backend menerima URL saja).

## 4. Daftar Use Case

### 4.1 Login Member
- Aktor: Member
- Tujuan: Member masuk ke sistem dan diarahkan ke dashboard.
- Deskripsi: Pengguna memasukkan email dan kata sandi pada halaman `app/login/page.tsx`; backend memverifikasi kredensial di `app/api/auth/login/route.ts` dan mengeluarkan cookie JWT.
- Prasyarat: Akun sudah terdaftar.
- Alur utama:
  1. User membuka `/login`.
  2. User mengisi email dan password.
  3. Form disubmit ke `/api/auth/login`.
  4. Server memverifikasi kredensial dan membuat token.
  5. Token disimpan di cookie `auth-token`.
  6. User diarahkan ke `/member/dashboard`.
- Hasil akhir: Member terautentikasi dan dapat mengakses halaman member.
- Implementasi: `app/login/page.tsx`, `app/api/auth/login/route.ts`, `lib/jwt.ts`, `lib/auth.ts`, `lib/roles.ts`.

### 4.2 Register Member
- Aktor: Visitor
- Tujuan: Membuat akun baru customer.
- Deskripsi: Pengunjung mengisi form di `/register` yang memanggil `/api/auth/register` untuk membuat akun `CUSTOMER` dan login otomatis.
- Prasyarat: Email belum terdaftar.
- Alur utama:
  1. User membuka `/register`.
  2. User mengisi nama depan, nama belakang, email, nomor telepon, password, konfirmasi password.
  3. Data dikirim ke `/api/auth/register`.
  4. Server membuat record `User` role `CUSTOMER`.
  5. JWT disimpan di cookie dan user diarahkan ke `/dashboard`.
- Hasil akhir: Akun customer dibuat dan user terautentikasi.
- Implementasi: `app/register/page.tsx`, `app/api/auth/register/route.ts`, `lib/auth.ts`, `lib/jwt.ts`.

### 4.3 Browse Cemetery List
- Aktor: Visitor, Member
- Tujuan: Melihat daftar cemetery aktif yang tersedia.
- Deskripsi: User melihat daftar cemetery pada halaman publik; data diambil dari `/api/cemeteries`.
- Prasyarat: Tidak diperlukan autentikasi.
- Alur utama:
  1. User membuka `/cemeteries`.
  2. Halaman memanggil `/api/cemeteries?page=...&limit=...`.
  3. Server mengembalikan daftar cemetery aktif dan paginasi.
  4. User melihat ringkasan cemetery.
- Hasil akhir: User dapat memilih cemetery untuk melihat detail.
- Implementasi: `app/cemeteries/page.tsx`, `app/api/cemeteries/route.ts`.

### 4.4 View Cemetery Detail and Plot
- Aktor: Visitor, Member
- Tujuan: Melihat informasi detail cemetery, plots, dan layanan tersedia.
- Deskripsi: User membuka halaman `/cemeteries/[id]`; halaman memuat detail cemetery, plot yang tersedia, dan layanan aktif.
- Prasyarat: Cemetery ID valid.
- Alur utama:
  1. User membuka `/cemeteries/{id}`.
  2. Halaman memanggil `/api/cemeteries/{id}`.
  3. Server mengembalikan detail cemetery, plots available, dan services.
  4. User meninjau informasi sebelum booking.
- Hasil akhir: User melihat data cemetery dan dapat memilih plot/layanan.
- Implementasi: `app/cemeteries/[id]/page.tsx`, `app/api/cemeteries/[id]/route.ts`.

### 4.5 Create Booking Cemetery
- Aktor: Member
- Tujuan: Membuat booking plot dan payment record.
- Deskripsi: Member memilih plot dan layanan, memasukkan tujuan booking serta data almarhum jika perlu, lalu memesan melalui `/api/bookings`.
- Prasyarat: Member login dan plot tersedia (`available`).
- Alur utama:
  1. Member memilih plot di halaman `/cemeteries/[id]`.
  2. Member memilih layanan tambahan jika ada.
  3. Member memilih tujuan booking `CURRENT_BURIAL` atau `FUTURE_PREPARATION`.
  4. Jika `CURRENT_BURIAL`, member mengisi data almarhum.
  5. Form dikirim ke `/api/bookings`.
  6. Server memvalidasi dan membuat `Booking`, `Payment`, `DeceasedProfile` (opsional), mengupdate status plot menjadi `reserved`, dan mengurangi `availablePlots`.
  7. Member diarahkan ke `/payments/{payment.id}`.
- Hasil akhir: Booking dibuat dengan status `PENDING`, payment record berada di `PENDING`.
- Implementasi: `app/cemeteries/[id]/page.tsx`, `app/api/bookings/route.ts`, `prisma/schema.prisma`.

### 4.6 View Member Bookings
- Aktor: Member
- Tujuan: Memantau riwayat dan status booking.
- Deskripsi: Member membuka `/member/bookings` atau dashboard member untuk melihat booking sendiri.
- Prasyarat: Member login.
- Alur utama:
  1. Halaman memanggil `/api/bookings`.
  2. Server mengembalikan daftar booking milik user dengan hubungan cemetery, plot, deceasedProfile, serviceBookings, payment.
  3. User melihat status booking dan dapat membuka halaman pembayaran terkait.
- Hasil akhir: Member mendapat daftar booking dan status setiap booking.
- Implementasi: `app/member/bookings/page.tsx`, `app/member/dashboard/page.tsx`, `app/api/bookings/route.ts`.

### 4.7 Submit Payment Proof
- Aktor: Member
- Tujuan: Mengirim bukti pembayaran untuk verifikasi admin.
- Deskripsi: Member membuka halaman `/payments/[id]`, memasukkan URL bukti pembayaran, dan mengirim ke `/api/payments/{id}`.
- Prasyarat: Member login, payment record milik member, dan payment status belum `COMPLETED` atau `PENDING_VERIFICATION`.
- Alur utama:
  1. Member membuka `/payments/{id}`.
  2. Halaman memanggil `/api/payments/{id}`.
  3. Member memasukkan `proofUrl` atau data gateway yang valid.
  4. Data dikirim ke `/api/payments/{id}` dengan method POST.
  5. Server memvalidasi input, memperbarui status menjadi `PENDING_VERIFICATION`, dan menyimpan info pembayaran.
- Hasil akhir: Payment status berubah menjadi `PENDING_VERIFICATION` dan menunggu admin.
- Implementasi: `app/payments/[id]/page.tsx`, `app/api/payments/[id]/route.ts`, `lib/payment-workflow.ts`.

### 4.8 Checkout Payment Intent Placeholder
- Aktor: Member
- Tujuan: Menyiapkan alur pembayaran gateway untuk booking.
- Deskripsi: Member dapat memanggil endpoint `/api/payments/checkout` untuk memulai checkout, namun saat ini endpoint mengembalikan URL pembayaran manual.
- Prasyarat: Member login, booking ada.
- Alur utama:
  1. Client memanggil POST `/api/payments/checkout` dengan `bookingId`, `successUrl`, `cancelUrl`.
  2. Server memvalidasi booking dan payment record.
  3. Endpoint mengembalikan `paymentUrl` placeholder ke halaman payment.
- Hasil akhir: Terbentuk sesi pembayaran dalam bentuk URL internal; pembayaran gateway belum terintegrasi penuh.
- Implementasi: `app/api/payments/checkout/route.ts`.

### 4.9 Verify Authenticated Admin / Fetch Admin Profile
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Memverifikasi bahwa token admin masih valid dan mendapatkan data user admin.
- Deskripsi: Frontend admin memanggil `/api/admin/me` untuk mengambil detail admin dan memeriksa role.
- Prasyarat: Cookie `auth-token` valid.
- Alur utama:
  1. Halaman admin memanggil GET `/api/admin/me`.
  2. Server mengidentifikasi current user dari JWT cookie.
  3. Server mengembalikan detail user hanya jika role admin.
- Hasil akhir: Frontend admin mendapat profile admin atau akan diarahkan ke login.
- Implementasi: `app/api/admin/me/route.ts`, `app/admin/dashboard/page.tsx`, `app/superadmin/dashboard/page.tsx`, `app/admin/*`, `app/superadmin/*`.

### 4.10 Login Admin
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Admin masuk ke dashboard sesuai role.
- Deskripsi: Admin memasukkan kredensial di `/admin/login`; backend memverifikasi bahwa akun milik admin (`CEMETERY_ADMIN` atau `SUPER_ADMIN`).
- Prasyarat: Akun user terdaftar dengan role admin.
- Alur utama:
  1. Admin membuka `/admin/login`.
  2. Form disubmit ke `/api/admin/login`.
  3. Server memeriksa role admin dan memvalidasi password.
  4. Server menetapkan cookie `auth-token` dan mengembalikan redirect path.
- Hasil akhir: Admin terautentikasi dengan akses ke dashboard yang sesuai.
- Implementasi: `app/admin/login/page.tsx`, `app/api/admin/login/route.ts`.

### 4.11 View Admin Dashboard
- Aktor: Cemetery Admin
- Tujuan: Menampilkan ringkasan cemetery yang dikelola.
- Deskripsi: Dashboard admin memanggil `/api/admin/overview` untuk statistik plot, booking, revenue, dan detail cemetery.
- Prasyarat: Admin login dan cemterey admin memiliki cemetery assigned.
- Alur utama:
  1. Admin membuka `/admin/dashboard`.
  2. Halaman memanggil `/api/admin/me` untuk validasi role.
  3. Halaman memanggil `/api/admin/overview`.
  4. Server mengembalikan statistik yang relevan.
- Hasil akhir: Admin melihat metrik operasional dan ringkasan cemetery.
- Implementasi: `app/admin/dashboard/page.tsx`, `app/api/admin/overview/route.ts`.

### 4.12 View Super Admin Dashboard
- Aktor: Super Admin
- Tujuan: Menampilkan ringkasan sistem global.
- Deskripsi: Dashboard superadmin memanggil `/api/superadmin/overview` untuk statistik global.
- Prasyarat: Super Admin login.
- Alur utama:
  1. Super Admin membuka `/superadmin/dashboard`.
  2. Halaman memanggil `/api/admin/me` lalu `/api/superadmin/overview`.
  3. Server mengembalikan statistik agregat dan daftar cemetery.
- Hasil akhir: Super Admin melihat metrik global dan navigasi cepat.
- Implementasi: `app/superadmin/dashboard/page.tsx`, `app/api/superadmin/overview/route.ts`.

### 4.13 View Admin Booking List
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Menampilkan daftar booking untuk cemetery lokal atau semua cemetery.
- Deskripsi: Endpoint `/api/admin/bookings` mengambil booking dalam cakupan cemetery admin atau superadmin.
- Prasyarat: Admin login.
- Alur utama:
  1. Halaman admin booking memanggil `/api/admin/bookings`.
  2. Server memfilter booking berdasarkan `cemeteryId` admin atau semua jika superadmin.
  3. Server mengembalikan booking lengkap dengan data user, plot, layanan, payment, dan audit log proses.
- Hasil akhir: Admin dapat menampilkan dan memproses booking.
- Implementasi: `app/admin/bookings/page.tsx`, `app/superadmin/bookings/page.tsx`, `app/api/admin/bookings/route.ts`.

### 4.14 Update Booking Status by Admin
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Memulai proses booking, menandai selesai, atau membatalkan booking.
- Deskripsi: Admin menggunakan endpoint PATCH `/api/admin/bookings/{id}` untuk aksi `start-processing`, `complete`, atau `cancel`.
- Prasyarat: Admin login, booking dalam status valid untuk aksi.
- Alur utama:
  1. Admin memilih booking.
  2. Aksi dikirim ke `/api/admin/bookings/{id}`.
  3. Server memvalidasi role, akses cemetery, dan status booking.
  4. Server memperbarui booking, plot, dan notifikasi bila perlu.
- Hasil akhir: Booking berubah menjadi `COMPLETED` atau `CANCELLED`, dan plot / availablePlots disesuaikan.
- Implementasi: `app/api/admin/bookings/[id]/route.ts`.

### 4.15 View Admin Payments
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Menampilkan daftar pembayaran dan status verifikasi.
- Deskripsi: Admin memanggil `/api/admin/payments` untuk melihat pembayaran di dalam scope.
- Prasyarat: Admin login.
- Alur utama:
  1. Halaman admin payments memanggil `/api/admin/payments`.
  2. Server memfilter payments berdasarkan cemetery scope dan status.
  3. Server mengembalikan daftar payment beserta booking, user, dan verifiedBy.
- Hasil akhir: Admin melihat pembayaran yang bisa ditinjau.
- Implementasi: `app/admin/payments/page.tsx`, `app/superadmin/payments/page.tsx`, `app/api/admin/payments/route.ts`.

### 4.16 Approve / Reject Payment
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Menyetujui pembayaran yang diajukan member atau menolaknya.
- Deskripsi: Admin mengirim PATCH ke `/api/admin/payments/{id}` dengan aksi `approve` atau `reject`.
- Prasyarat: Admin login dan payment status `PENDING_VERIFICATION`.
- Alur utama:
  1. Admin membuka payment review.
  2. Admin memutuskan approve atau reject.
  3. Server memvalidasi akses cemetery dan status pembayaran.
  4. Jika approve, payment status menjadi `COMPLETED`, booking menjadi `CONFIRMED`, dan notifikasi dikirim.
  5. Jika reject, payment status menjadi `REJECTED`, booking bisa kembali status `PENDING`, dan notifikasi dikirim.
- Hasil akhir: Payment diverifikasi atau ditolak; booking diperbarui.
- Implementasi: `app/api/admin/payments/[id]/route.ts`.

### 4.17 Manage Cemetery Services
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Menambah, mengubah, menghapus layanan cemetery.
- Deskripsi: Admin mengelola data `Service` melalui endpoint `app/api/admin/services`.
- Prasyarat: Admin login, cemetery assigned untuk admin lokal.
- Alur utama:
  1. Halaman services memanggil `/api/admin/services`.
  2. Admin melakukan POST untuk menambah, PUT untuk update, DELETE untuk hapus.
  3. Server memverifikasi admin dan cemetery scope.
- Hasil akhir: Layanan cemetery terkelola.
- Implementasi: `app/admin/services/page.tsx`, `app/api/admin/services/route.ts`, `app/api/admin/services/[id]/route.ts`.

### 4.18 Manage Cemetery Plots
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Menambah, mengubah, atau menghapus plot cemetery.
- Deskripsi: Admin memanggil endpoint `app/api/admin/plots` untuk daftar dan pembuatan, serta `app/api/admin/plots/[id]` untuk update/delete.
- Prasyarat: Admin login.
- Alur utama:
  1. Halaman plot memanggil `/api/admin/plots?cemeteryId=...`.
  2. Admin membuat plot baru dengan POST.
  3. Admin mengubah atau menghapus plot dengan PATCH/DELETE.
  4. Server memverifikasi akses cemetery dan status booking terkait.
- Hasil akhir: Data plot terbarui.
- Implementasi: `app/admin/plots/page.tsx`, `app/superadmin/plots/page.tsx`, `app/api/admin/plots/route.ts`, `app/api/admin/plots/[id]/route.ts`.

### 4.19 Manage Cemetery Image
- Aktor: Cemetery Admin, Super Admin
- Tujuan: Memperbarui URL gambar cemetery.
- Deskripsi: Admin mengirim PATCH ke `/api/admin/cemetery` dengan `imageUrl`, dan system menyimpan URL tersebut.
- Prasyarat: Admin login.
- Alur utama:
  1. Admin membuka halaman cemetery info atau superadmin cemeteries.
  2. Admin memasukkan URL/path gambar.
  3. Request dikirim ke `/api/admin/cemetery`.
  4. Server memvalidasi akses dan memperbarui `imageUrl` pada `Cemetery`.
- Hasil akhir: Gambar cemetery diperbarui.
- Implementasi: `app/admin/cemetery/page.tsx`, `app/superadmin/cemeteries/page.tsx`, `app/api/admin/cemetery/route.ts`.

### 4.20 Manage Super Admin Accounts
- Aktor: Super Admin
- Tujuan: Membuat, memperbarui, dan menghapus akun Cemetery Admin.
- Deskripsi: Super Admin mengelola `User` role `CEMETERY_ADMIN` melalui endpoint `/api/superadmin/admins`.
- Prasyarat: Super Admin login.
- Alur utama:
  1. Super Admin membuka `/superadmin/admins`.
  2. Melihat daftar admin, membuat admin baru, memperbarui data, atau mereset password.
  3. Server memverifikasi role superadmin.
- Hasil akhir: Akun admin terbuat atau diperbarui.
- Implementasi: `app/superadmin/admins/page.tsx`, `app/api/superadmin/admins/route.ts`, `app/api/superadmin/admins/[id]/route.ts`, `app/api/superadmin/admins/[id]/reset-password/route.ts`.

### 4.21 View Super Admin Cemetery Overview
- Aktor: Super Admin
- Tujuan: Melihat ringkasan statistik per cemetery.
- Deskripsi: Super Admin memanggil `/api/superadmin/cemeteries`.
- Prasyarat: Super Admin login.
- Alur utama:
  1. Request GET `/api/superadmin/cemeteries`.
  2. Server mengembalikan ringkasan setiap cemetery dan admin terkait.
- Hasil akhir: Data overview cemetery global tersedia.
- Implementasi: `app/superadmin/cemeteries/page.tsx`, `app/api/superadmin/cemeteries/route.ts`.

### 4.22 View Super Admin Payment Review
- Aktor: Super Admin
- Tujuan: Meninjau pembayaran dari seluruh cemetery.
- Deskripsi: Halaman superadmin payment memanggil komponen review global dan endpoint admin payments.
- Prasyarat: Super Admin login.
- Alur utama:
  1. Halaman `/superadmin/payments` menampilkan `AdminPaymentReviewPage`.
  2. Data diambil dari `/api/admin/payments`.
- Hasil akhir: Super Admin melihat daftar pembayaran global.
- Implementasi: `app/superadmin/payments/page.tsx`, `app/api/admin/payments/route.ts`.

### 4.23 View Notifications
- Aktor: Member, Cemetery Admin, Super Admin
- Tujuan: Mengambil notifikasi pengguna yang belum dibaca atau semua notifikasi.
- Deskripsi: Endpoint `/api/notifications` menyediakan daftar notifikasi dan menandai notifikasi sebagai dibaca.
- Prasyarat: User login.
- Alur utama:
  1. Request GET `/api/notifications`.
  2. Request PATCH `/api/notifications` untuk mark-read.
- Hasil akhir: Notifikasi ditampilkan atau ditandai sebagai dibaca.
- Implementasi: `app/api/notifications/route.ts`.

## 5. Relasi Antar Use Case

- `Browse Cemetery List` <<include>> `View Cemetery Detail and Plot`
  - Alasan: Detail cemetery hanya tersedia setelah memilih cemetery dari daftar.
- `Create Booking Cemetery` <<include>> `View Cemetery Detail and Plot`
  - Alasan: Booking berlangsung pada halaman detail cemetery setelah melihat plot dan layanan.
- `Create Booking Cemetery` <<include>> `Submit Payment Proof`
  - Alasan: Booking menciptakan payment record yang kemudian memerlukan bukti pembayaran.
- `View Admin Booking List` <<include>> `Verify Authenticated Admin / Fetch Admin Profile`
  - Alasan: Admin harus terautentikasi dan dipastikan role-nya sebelum melihat booking list.
- `Approve / Reject Payment` <<extend>> `View Admin Payments`
  - Alasan: Review payment adalah tindakan lanjutan dari melihat daftar pembayaran.
- `View Super Admin Dashboard` <<include>> `Verify Authenticated Admin / Fetch Admin Profile`
  - Alasan: Super Admin harus terverifikasi terlebih dahulu.
- Generalization: `Member` dan `Cemetery Admin` serta `Super Admin` dapat dianggap menggeneralisasi dari `User`.
  - Alasan: Ketiga aktor berbagi mekanisme autentikasi dasar, tetapi role dan hak akses berbeda.

## 6. Autentikasi dan Otorisasi

- Role pengguna
  - `CUSTOMER` (Member / Customer)
  - `CEMETERY_ADMIN` (Cemetery Admin)
  - `SUPER_ADMIN` (Super Admin)
- Mekanisme login
  - Login customer: `app/api/auth/login/route.ts`.
  - Login admin: `app/api/admin/login/route.ts`.
  - Kedua login menghasilkan JWT cookie `auth-token` yang disimpan dengan opsi `httpOnly` dan `sameSite: lax`.
- Mekanisme registrasi
  - `app/api/auth/register/route.ts` membuat user role `CUSTOMER` dan langsung menetapkan cookie JWT.
- Hak akses masing-masing role
  - `CUSTOMER`: akses ke `app/api/auth/me`, `app/api/bookings`, `app/api/payments/{id}`, `app/api/payments/checkout`; dapat browsing publik dan melakukan booking.
  - `CEMETERY_ADMIN`: akses ke `app/api/admin/me`, `app/api/admin/overview`, `app/api/admin/bookings`, `app/api/admin/bookings/{id}`, `app/api/admin/payments`, `app/api/admin/payments/{id}`, `app/api/admin/services`, `app/api/admin/services/{id}`, `app/api/admin/plots`, `app/api/admin/plots/{id}`, `app/api/admin/cemetery`.
  - `SUPER_ADMIN`: semua akses admin lokal ditambah `app/api/superadmin/overview`, `app/api/superadmin/cemeteries`, `app/api/superadmin/admins`, `app/api/superadmin/admins/{id}`, `app/api/superadmin/admins/{id}/reset-password`.
- Middleware / mekanisme proteksi
  - Proteksi dilakukan di server-side dalam route handler dengan `getCurrentUser()` dan pengecekan role di `lib/jwt.ts`, `lib/admin.ts`, `lib/roles.ts`.
  - `app/api/admin/me/route.ts` memeriksa bahwa user login dan role adalah admin.
  - `app/api/admin/*` dan `app/api/superadmin/*` menggunakan `getAdminActor()` plus `isSuperAdmin()`/`canAccessCemetery()`.
  - Halaman frontend admin dan superadmin melakukan redirect jika response `/api/admin/me` gagal.

## 7. Modul Sistem

- Autentikasi
  - `app/api/auth/login/route.ts`
  - `app/api/auth/register/route.ts`
  - `app/api/auth/logout/route.ts`
  - `app/api/auth/me/route.ts`
  - `lib/jwt.ts`, `lib/auth.ts`, `lib/roles.ts`
- Publik / Browsing Cemetery
  - `app/cemeteries/page.tsx`
  - `app/cemeteries/[id]/page.tsx`
  - `app/cemeteries/map/page.tsx`
  - `app/api/cemeteries/route.ts`
  - `app/api/cemeteries/[id]/route.ts`
- Booking
  - `app/api/bookings/route.ts`
  - `app/cemeteries/[id]/page.tsx`
  - `app/member/bookings/page.tsx`
  - `app/member/dashboard/page.tsx`
- Pembayaran
  - `app/api/payments/[id]/route.ts`
  - `app/api/payments/checkout/route.ts`
  - `app/payments/[id]/page.tsx`
  - `lib/payment-workflow.ts`
  - `app/api/webhooks/stripe/route.ts`
- Notifikasi
  - `app/api/notifications/route.ts`
  - (UI perlu konfirmasi apakah ditampilkan secara eksplisit)
- Pengelolaan Cemetery
  - `app/api/admin/cemetery/route.ts`
  - `app/admin/cemetery/page.tsx`
  - `app/superadmin/cemeteries/page.tsx`
- Pengelolaan Plot
  - `app/api/admin/plots/route.ts`
  - `app/api/admin/plots/[id]/route.ts`
  - `app/admin/plots/page.tsx`
  - `app/superadmin/plots/page.tsx`
- Pengelolaan Layanan
  - `app/api/admin/services/route.ts`
  - `app/api/admin/services/[id]/route.ts`
  - `app/admin/services/page.tsx`
- Pengelolaan Booking Admin
  - `app/api/admin/bookings/route.ts`
  - `app/api/admin/bookings/[id]/route.ts`
  - `app/admin/bookings/page.tsx`
  - `app/superadmin/bookings/page.tsx`
- Pengelolaan Pembayaran Admin
  - `app/api/admin/payments/route.ts`
  - `app/api/admin/payments/[id]/route.ts`
  - `app/admin/payments/page.tsx`
  - `app/superadmin/payments/page.tsx`
- Pengelolaan Admin Cemetery
  - `app/api/superadmin/admins/route.ts`
  - `app/api/superadmin/admins/[id]/route.ts`
  - `app/api/superadmin/admins/[id]/reset-password/route.ts`
  - `app/superadmin/admins/page.tsx`
- Super Admin Global
  - `app/api/superadmin/overview/route.ts`
  - `app/superadmin/dashboard/page.tsx`
- Infrastruktur / Integrasi
  - `app/api/webhooks/stripe/route.ts`
  - `lib/email-service.ts`
  - `lib/email-templates.ts`
  - `components/cloudinary-upload.tsx` (UI integrasi gambar via URL)

## 8. Daftar Endpoint/API

| Endpoint | HTTP Method | Fungsi | Aktor | File implementasi |
|---|---|---|---|---|
| `/api/auth/login` | POST | Autentikasi member | Visitor/Member | `app/api/auth/login/route.ts` |
| `/api/auth/register` | POST | Registrasi member | Visitor | `app/api/auth/register/route.ts` |
| `/api/auth/logout` | POST | Logout | Member/Admin | `app/api/auth/logout/route.ts` |
| `/api/auth/me` | GET | Ambil user saat ini | Member/Admin | `app/api/auth/me/route.ts` |
| `/api/cemeteries` | GET | Daftar cemetery publik | Visitor/Member | `app/api/cemeteries/route.ts` |
| `/api/cemeteries/{id}` | GET | Detail cemetery & plots tersedia | Visitor/Member | `app/api/cemeteries/[id]/route.ts` |
| `/api/bookings` | GET | Daftar booking member | Member | `app/api/bookings/route.ts` |
| `/api/bookings` | POST | Buat booking baru | Member | `app/api/bookings/route.ts` |
| `/api/payments/checkout` | POST | Siapkan checkout pembayaran placeholder | Member | `app/api/payments/checkout/route.ts` |
| `/api/payments/{id}` | GET | Ambil detail payment | Member | `app/api/payments/[id]/route.ts` |
| `/api/payments/{id}` | POST | Kirim bukti pembayaran | Member | `app/api/payments/[id]/route.ts` |
| `/api/notifications` | GET | Ambil notifikasi user | Member/Admin | `app/api/notifications/route.ts` |
| `/api/notifications` | PATCH | Mark notification read | Member/Admin | `app/api/notifications/route.ts` |
| `/api/admin/login` | POST | Autentikasi admin | Cemetery Admin/Super Admin | `app/api/admin/login/route.ts` |
| `/api/admin/me` | GET | Ambil profile admin | Cemetery Admin/Super Admin | `app/api/admin/me/route.ts` |
| `/api/admin/overview` | GET | Statistik admin lokal | Cemetery Admin/Super Admin | `app/api/admin/overview/route.ts` |
| `/api/admin/bookings` | GET | Daftar booking scope cemetery | Cemetery Admin/Super Admin | `app/api/admin/bookings/route.ts` |
| `/api/admin/bookings/{id}` | PATCH | Proses booking admin | Cemetery Admin/Super Admin | `app/api/admin/bookings/[id]/route.ts` |
| `/api/admin/payments` | GET | Daftar pembayaran scope cemetery | Cemetery Admin/Super Admin | `app/api/admin/payments/route.ts` |
| `/api/admin/payments/{id}` | PATCH | Review payment approve/reject | Cemetery Admin/Super Admin | `app/api/admin/payments/[id]/route.ts` |
| `/api/admin/services` | GET/POST | Daftar-/buat layanan | Cemetery Admin/Super Admin | `app/api/admin/services/route.ts` |
| `/api/admin/services/{id}` | PUT/DELETE | Ubah/hapus layanan | Cemetery Admin/Super Admin | `app/api/admin/services/[id]/route.ts` |
| `/api/admin/plots` | GET/POST | Daftar-/buat plot | Cemetery Admin/Super Admin | `app/api/admin/plots/route.ts` |
| `/api/admin/plots/{id}` | PATCH/DELETE | Ubah/hapus plot | Cemetery Admin/Super Admin | `app/api/admin/plots/[id]/route.ts` |
| `/api/admin/cemetery` | PATCH | Update gambar cemetery | Cemetery Admin/Super Admin | `app/api/admin/cemetery/route.ts` |
| `/api/superadmin/overview` | GET | Statistik global | Super Admin | `app/api/superadmin/overview/route.ts` |
| `/api/superadmin/cemeteries` | GET | Daftar cemetery global | Super Admin | `app/api/superadmin/cemeteries/route.ts` |
| `/api/superadmin/admins` | GET/POST | Daftar/buat admin cemetery | Super Admin | `app/api/superadmin/admins/route.ts` |
| `/api/superadmin/admins/{id}` | PATCH/DELETE | Update/hapus admin cemetery | Super Admin | `app/api/superadmin/admins/[id]/route.ts` |
| `/api/superadmin/admins/{id}/reset-password` | PATCH | Reset password admin cemetery | Super Admin | `app/api/superadmin/admins/[id]/reset-password/route.ts` |
| `/api/webhooks/stripe` | POST | Terima webhook Stripe | Stripe | `app/api/webhooks/stripe/route.ts` |

## 9. Struktur Menu

- Visitor / Public
  - Beranda `/`
  - Tentang `/about`
  - Daftar Cemetery `/cemeteries`
  - Peta Cemetery `/cemeteries/map`
  - Login `/login`
  - Register `/register`

- Member
  - Dashboard `/member/dashboard`
  - Pemesanan Saya `/member/bookings`
  - Profil `/member/profile`
  - Daftar Cemetery `/cemeteries`
  - Halaman Pembayaran `/payments/{id}`

- Cemetery Admin
  - Dashboard `/admin/dashboard`
  - Daftar Booking `/admin/bookings`
  - Pembayaran `/admin/payments`
  - Layanan `/admin/services`
  - Plot `/admin/plots`
  - Informasi Cemetery `/admin/cemetery`
  - Logout melalui `app/api/auth/logout`

- Super Admin
  - Dashboard `/superadmin/dashboard`
  - Semua Booking `/superadmin/bookings`
  - Semua Pembayaran `/superadmin/payments`
  - Kelola Plot Global `/superadmin/plots`
  - Semua Cemetery `/superadmin/cemeteries`
  - Kelola Admin `/superadmin/admins`
  - Statistik `/superadmin/statistics`
  - Logout melalui `app/api/auth/logout`

## 10. Entitas Penting

- `User`
  - Peran: `CUSTOMER`, `CEMETERY_ADMIN`, `SUPER_ADMIN`.
  - Hubungan: satu user dapat memiliki banyak `bookings`, `deceasedProfiles`, `notifications`, dan `auditLogs`.
  - File: `prisma/schema.prisma`, `app/api/auth/*`, `app/api/admin/*`, `app/api/superadmin/*`.

- `Cemetery`
  - Memuat data lokasi cemetery, harga, kapasitas, contact, dan status.
  - Hubungan: memiliki banyak `plots`, `bookings`, `services`, serta `admins` (User role `CEMETERY_ADMIN`).
  - File: `prisma/schema.prisma`, `app/api/cemeteries/*`, `app/api/admin/cemetery/route.ts`, `app/api/superadmin/cemeteries/route.ts`.

- `Plot`
  - Menyimpan nomor plot, section, row, status, harga, dan hubungan ke cemetery.
  - Status: `available`, `reserved`, `occupied`, `booked` (tertarif).
  - File: `prisma/schema.prisma`, `app/api/admin/plots/*`, `app/api/cemeteries/[id]/route.ts`.

- `Booking`
  - Rekam pemesanan user untuk plot cemetery.
  - Status: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`.
  - Hubungan: `User`, `Cemetery`, `Plot`, `DeceasedProfile`, `Payment`, `ServiceBooking`, `AuditLog`.
  - File: `prisma/schema.prisma`, `app/api/bookings/route.ts`, `app/api/admin/bookings/*`.

- `Payment`
  - Mencatat pembayaran terkait booking.
  - Status: `PENDING`, `PENDING_VERIFICATION`, `COMPLETED`, `FAILED`, `REJECTED`, `REFUNDED`.
  - Fields: `proofUrl`, `stripePaymentId`, `paymentMethod`, `verifiedAt`, `verifiedById`.
  - File: `prisma/schema.prisma`, `app/api/payments/[id]/route.ts`, `app/api/admin/payments/*`, `app/api/webhooks/stripe/route.ts`.

- `DeceasedProfile`
  - Data almarhum/almarhumah yang bisa disimpan pada booking.
  - Hubungan: milik `User`, dapat direferensi di banyak `Booking`.
  - File: `prisma/schema.prisma`, `app/api/bookings/route.ts`.

- `Service`
  - Layanan tambahan cemetery (misal: transportasi, ceremony, maintenance).
  - Hubungan: satu cemetery punya banyak layanan dan `ServiceBooking`.
  - File: `prisma/schema.prisma`, `app/api/admin/services/*`, `app/cemeteries/[id]/page.tsx`.

- `ServiceBooking`
  - Menghubungkan booking dengan layanan terpilih.
  - File: `prisma/schema.prisma`, `app/api/bookings/route.ts`.

- `Notification`
  - Menyimpan pesan notifikasi kepada user.
  - File: `prisma/schema.prisma`, `app/api/notifications/route.ts`.

- `AuditLog`
  - Mencatat aktivitas administratif seperti booking process, payment verification, dan cancelation.
  - File: `prisma/schema.prisma`, `app/api/admin/bookings/[id]/route.ts`, `app/api/admin/payments/[id]/route.ts`.

## 11. Integrasi Sistem

- Payment Gateway
  - Stripe webhook ada di `app/api/webhooks/stripe/route.ts`.
  - Endpoint checkout `app/api/payments/checkout/route.ts` disiapkan sebagai placeholder.
  - Kode Stripe masih sebagian: signature verification dikomentari.

- Email
  - Infrastruktur email tersedia di `lib/email-service.ts` dan template di `lib/email-templates.ts`.
  - Belum jelas provider yang dipakai; kemungkinan placeholder siap integrasi.

- Storage / Images
  - UI komponen `components/cloudinary-upload.tsx` digunakan di admin untuk memperbarui URL gambar cemetery.
  - Backend menerima `imageUrl`; tidak ada penyimpanan file server-side nyata.

- Map / Geo
  - Data latitude/longitude disimpan di schema `Cemetery` dan `Plot`.
  - Halaman `app/cemeteries/map/page.tsx` menunjukkan peta internal, namun tidak ada bukti integrasi Google Maps API eksternal.

- Authentication Provider
  - Sistem menggunakan JWT internal dan cookie; tidak ada penyedia OAuth eksternal.

## 12. Catatan Penting

- **Stripe integration perihal produksi belum selesai**.
  - `app/api/payments/checkout/route.ts` hanya mengembalikan `paymentUrl` internal.
  - `app/api/webhooks/stripe/route.ts` memiliki komentar TODO untuk verifikasi signature.
  - Label: **Perlu Konfirmasi** apakah Stripe benar-benar aktif atau masih dalam mode stub.

- **Email service belum dikonfirmasi terintegrasi**.
  - `lib/email-service.ts` dan template ada, tetapi provider belum jelas.
  - Label: **Perlu Konfirmasi** apakah notifikasi email sudah berjalan.

- **Notifikasi pengguna ada di backend** namun tampilan UI tertutup.
  - Endpoint `app/api/notifications/route.ts` tersedia.
  - Tidak ada halaman frontend eksplisit di analisis ini yang memanggil endpoint secara jelas.
  - Label: **Perlu Konfirmasi** apakah UI notifikasi sudah dipakai.

- **Profil member bersifat read-only**.
  - `app/member/profile/page.tsx` menampilkan data, tetapi tidak ada endpoint update profil.
  - Fitur update profil tidak digunakan pada use case.

- **Pembatalan booking oleh member tidak diimplementasikan**.
  - Hanya admin yang dapat membatalkan booking via `app/api/admin/bookings/[id]/route.ts`.
  - Jadi use case `Cancel Booking by Member` tidak ada.

- **Cloudinary Upload UI hanya menerima URL**.
  - Backend tidak menyimpan file upload; hanya menerima link/URL.
  - Fitur upload file penuh perlu dikonfirmasi.

- **Aksi review payment terpisah untuk admin dan superadmin**.
  - Meskipun endpoint sama, scope data disesuaikan dengan role.

## 13. Ringkasan Akhir

| Aktor | Jumlah Use Case | Catatan |
|---|---|---|
| Visitor | 4 | Browsing cemetery, register/login publik |
| Member | 8 | Booking dan pembayaran customer |
| Cemetery Admin | 10 | Operasional lokal cemetery |
| Super Admin | 8 | Supervisi global dan manajemen admin |
| Stripe (Eksternal) | 1 | Webhook pembayaran |

- Total Use Case teridentifikasi: 31
- Modul utama:
  1. Autentikasi
  2. Publik / Browsing Cemetery
  3. Booking
  4. Pembayaran
  5. Admin Cemetery
  6. Super Admin
  7. Manajemen Data Cemetery / Plot / Service
  8. Notifikasi
  9. Integrasi Stripe / Email
- Fitur yang perlu dikonfirmasi:
  - Integrasi Stripe produksi (`/api/payments/checkout`, `/api/webhooks/stripe/route.ts`).
  - Email notification provider dan eksekusi `lib/email-service.ts`.
  - Penggunaan UI notifikasi pada frontend.
  - Dokumentasi `CloudinaryUpload` sebagai integrasi gambar nyata.
