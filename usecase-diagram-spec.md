# Use Case Diagram Specification

## Diagram 1 - Public & Member

### Aktor
- Visitor
- Member

### Use Case
- Browse Cemetery
- View Cemetery Detail
- Register Account
- Login
- Create Booking
- Submit Payment Proof
- View Booking History
- View Payment Detail

### Association
Visitor
-> Browse Cemetery
-> View Cemetery Detail
-> Register Account
-> Login

Member
-> Login
-> Browse Cemetery
-> View Cemetery Detail
-> Create Booking
-> Submit Payment Proof
-> View Booking History
-> View Payment Detail

### Include Relationship
Create Booking
<<include>>
View Cemetery Detail

- Alasan: Booking dimulai dari melihat detail cemetery dan memilih plot/layanan yang tersedia.

### Extend Relationship
Submit Payment Proof
<<extend>>
Create Booking

- Alasan: Pengiriman bukti pembayaran adalah opsi lanjutan setelah booking dibuat dan payment record dihasilkan.

### Generalization
- Tidak diperlukan.

### Catatan
- `Login` dan `Register Account` dimunculkan karena kedua proses ini adalah titik masuk utama untuk member.
- `View Profile` tidak dimasukkan karena tidak memengaruhi alur bisnis utama booking dan tidak menjadi fitur kunci pada use case diagram ini.
- `Checkout Payment Gateway` tidak dimasukkan karena implementasinya masih placeholder dan lebih bersifat mekanisme internal.

---

## Diagram 2 - Cemetery Admin

### Aktor
- Cemetery Admin

### Use Case
- Login
- View Admin Dashboard
- Manage Booking Status
- Review Payments
- Manage Services
- Manage Plots
- Update Cemetery Image

### Association
Cemetery Admin
-> Login
-> View Admin Dashboard
-> Manage Booking Status
-> Review Payments
-> Manage Services
-> Manage Plots
-> Update Cemetery Image

### Include Relationship
Review Payments
<<include>>
Manage Booking Status

- Alasan: Verifikasi pembayaran sering diperlukan sebelum booking dapat diproses atau dikonfirmasi.

### Extend Relationship
- Tidak ada extend relationship yang diperlukan pada diagram ini karena semua use case sudah berhubungan secara langsung dengan peran admin.

### Generalization
- Tidak diperlukan.

### Catatan
- `View Booking History` tidak dipisahkan sebagai use case tersendiri karena sudah tercakup dalam `Manage Booking Status`.
- `Manage Cemetery Details` direpresentasikan secara spesifik oleh `Update Cemetery Image` karena fitur utama admin di UI berkaitan dengan gambar dan tampilan cemetery.

---

## Diagram 3 - Super Admin

### Aktor
- Super Admin

### Use Case
- Login
- View System Dashboard
- Manage Cemeteries
- Manage Cemetery Admin Accounts
- Review Global Payments
- Manage Global Plots
- View System Statistics

### Association
Super Admin
-> Login
-> View System Dashboard
-> Manage Cemeteries
-> Manage Cemetery Admin Accounts
-> Review Global Payments
-> Manage Global Plots
-> View System Statistics

### Include Relationship
View System Dashboard
<<include>>
View System Statistics

- Alasan: Dashboard superadmin menampilkan ikhtisar langsung dari statistik sistem secara global.

### Extend Relationship
Review Global Payments
<<extend>>
Manage Cemeteries

- Alasan: Pemantauan pembayaran global adalah fitur tambahan terkait pengelolaan jaringan cemetery.

### Generalization
- Tidak diperlukan.

### Catatan
- `Create Booking` dan `Submit Payment Proof` tidak dimasukkan karena superadmin tidak berperan sebagai customer.
- `Manage Booking Status` tidak dimasukkan secara eksplisit karena fokus superadmin adalah pengawasan data, bukan operasi booking harian.

---

## Diagram 4 - External System

### Aktor
- Stripe
- Email Service

### Use Case
- Send Payment Event
- Notify Payment Status
- Send Email Notification
- Deliver Booking Confirmation

### Association
Stripe
-> Send Payment Event

Email Service
-> Send Email Notification
-> Deliver Booking Confirmation

### Include Relationship
Notify Payment Status
<<include>>
Send Payment Event

- Alasan: Notifikasi status pembayaran bergantung pada event pembayaran yang diterima dari Stripe.

### Extend Relationship
Deliver Booking Confirmation
<<extend>>
Send Email Notification

- Alasan: Pengiriman konfirmasi booking adalah bentuk spesifik dari notifikasi email.

### Generalization
- Tidak diperlukan.

### Catatan
- Diagram ini hanya merepresentasikan sistem eksternal yang berinteraksi dengan alur pembayaran dan notifikasi.
- `Checkout Payment Gateway` tidak dimasukkan karena merupakan mekanisme internal platform, bukan actor eksternal.
- `Email Service` dipisahkan dari `Stripe` karena fungsi utamanya berbeda: satu terkait event pembayaran, satu terkait penyampaian pesan.
