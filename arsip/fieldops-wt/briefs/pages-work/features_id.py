import json
src=json.load(open("messages/id/features.json"))
data={
"related":"Fitur terkait",
"hub":{
 "meta":src["hub"]["meta"],
 "eyebrow":"Fitur",
 "title":"Semua yang dibutuhkan tim layanan lapangan Anda",
 "lead":"FieldOps mencakup seluruh pekerjaan: permintaan, jadwal, kunjungan, administrasi, sampai pembayaran. Satu aplikasi untuk kantor, ruang kerja yang nyaman di ponsel untuk teknisi, dan portal untuk pelanggan Anda.",
 "areasTitle":"Empat bagian dari hari kerja, satu aplikasi",
 "areas":{
  "dispatch":{"title":"Penjadwalan dan penugasan","body":"Papan jadwal langsung dengan satu jalur per teknisi, pemeriksaan bentrok, dan tenggat SLA di setiap pekerjaan.","more":"Lihat penjadwalan"},
  "mobile":{"title":"Ruang kerja teknisi","body":"Jadwal saya, checklist, foto, tanda tangan, dan pencatatan waktu, langsung di browser ponsel.","more":"Lihat aplikasi teknisi"},
  "ai":{"title":"AI dengan kendali di tangan manusia","body":"Menyusun draf pekerjaan dari permintaan, menjawab pertanyaan operasional, dan menulis laporan servis.","more":"Lihat AI"},
  "payments":{"title":"Penawaran, invoice, dan pembayaran","body":"Penawaran disetujui online, invoice yang terisi sendiri, pembayaran kartu, dan pengingat.","more":"Lihat pembayaran"}
 },
 "moreTitle":"Juga sudah termasuk",
 "moreLead":"Kebutuhan harian bisnis servis lainnya, di aplikasi dan API yang sama.",
 "more":{
  "customers":{"title":"Pelanggan, lokasi, dan peralatan","body":"Kontak, alamat layanan, dan setiap unit lengkap dengan status garansi dan riwayat servisnya."},
  "sla":{"title":"Kebijakan SLA","body":"Target respons dan penyelesaian per prioritas, dalam jam kerja atau waktu kalender, dengan peringatan saat berisiko."},
  "portal":{"title":"Portal pelanggan","body":"Pelanggan meminta layanan dengan foto, memantau pekerjaannya, menyetujui penawaran, dan membayar invoice."},
  "notifications":{"title":"Notifikasi dan pembaruan langsung","body":"Peringatan di aplikasi dan email per orang dan per kejadian, serta papan jadwal yang diperbarui dalam hitungan detik."},
  "dashboard":{"title":"Dasbor dan laporan","body":"KPI dibandingkan periode sebelumnya, kepatuhan SLA, pendapatan, dan unduhan CSV untuk setiap laporan."},
  "approvals":{"title":"Suku cadang dan pengeluaran","body":"Permintaan dengan foto struk, batas persetujuan, dan kotak persetujuan dengan keputusan massal."},
  "plans":{"title":"Rencana perawatan","body":"Kunjungan rutin yang membuat pekerjaannya lebih awal, dengan akhir bulan yang tidak pernah bergeser."},
  "audit":{"title":"Log audit","body":"Setiap perubahan beserta pelakunya serta nilai sebelum dan sesudahnya, ditulis langsung oleh database."},
  "roles":{"title":"Peran dan organisasi","body":"Peran pemilik, admin, dispatcher, dan teknisi, serta beberapa organisasi per orang."},
  "languages":{"title":"English dan Bahasa Indonesia","body":"Aplikasi, portal, email, dan PDF dalam salah satu bahasa, per orang dan per pelanggan."},
  "api":{"title":"REST API dan webhook","body":"OpenAPI 3.1, API key dengan cakupan, batas laju, webhook bertanda tangan, dan server MCP."},
  "selfHosted":{"title":"Di-host sendiri dengan Docker Compose","body":"Jalankan seluruh sistem di server Anda sendiri. Kodenya open source dengan lisensi MIT."}
 },
 "shotAlt":"Papan jadwal: tampilan harian dengan satu jalur per teknisi dan antrean pekerjaan yang belum dijadwalkan",
 "cta":{"title":"Lihat langsung dengan pekerjaan Anda sendiri sebagai gambaran","lead":"Masuk ke demo langsung sebagai dispatcher, teknisi, atau pemilik, atau jadwalkan tur terpandu yang disesuaikan dengan cara kerja tim Anda."}
},
"dispatch":{
 "meta":src["dispatch"]["meta"],
 "eyebrow":"Penjadwalan dan penugasan",
 "title":"Papan jadwal yang mengikuti ritme hari Anda",
 "lead":"Seret pekerjaan dari antrean ke jalur teknisi, cegah bentrok sebelum terjadi, dan lihat papan jadwal diperbarui saat tim Anda bekerja.",
 "sections":{
  "board":{"title":"Harian dan mingguan, satu jalur per teknisi","body":"Kunjungan setiap teknisi tersusun di garis waktu, dengan antrean yang belum dijadwalkan di sampingnya. Seret untuk menjadwalkan, memindahkan, menugaskan ulang, atau mengubah durasi kunjungan. Setiap aksi seret punya padanan keyboard, dan setiap perpindahan diumumkan ke pembaca layar.","points":["Tampilan harian dan mingguan","Beberapa teknisi per pekerjaan, dengan teknisi utama","Tab peta dengan kunjungan hari itu per status"],"alt":"Papan jadwal: tampilan harian dengan satu jalur per teknisi dan antrean pekerjaan yang belum dijadwalkan"},
  "conflicts":{"title":"Bentrok terdeteksi sebelum merugikan kunjungan","body":"Setiap perubahan diperiksa terhadap kunjungan yang tumpang tindih, jam kerja, cuti, dan keahlian yang kurang. Dispatcher tetap bisa mengabaikan bentrok dengan alasan, dan alasannya tersimpan di linimasa pekerjaan.","points":["Jam kerja, keahlian, dan cuti per orang","Pengecualian tersimpan beserta alasannya","API mengembalikan bentrok yang sama dengan papan jadwal"],"alt":"Papan jadwal dengan sidebar diciutkan: kunjungan di jalur setiap teknisi dan antrean dengan lencana SLA"},
  "sla":{"title":"Tenggat SLA di setiap pekerjaan","body":"Atur target respons dan penyelesaian per prioritas, dihitung dalam jam kerja atau waktu kalender. Pekerjaan berstatus berisiko saat 75% waktunya terpakai, pemantau memeriksa setiap lima menit, dan waktu tertunda karena menunggu pelanggan menghentikan hitungan.","points":["Sesuai target, berisiko, terlewat, dan terpenuhi, di papan jadwal dan daftar pekerjaan","Peringatan dikirim sekali per pekerjaan dan target","Filter daftar pekerjaan berdasarkan status SLA"],"alt":"Pengaturan kebijakan SLA dengan target respons dan penyelesaian untuk setiap prioritas"},
  "live":{"title":"Semua orang melihat papan yang sama","body":"Perubahan muncul di papan jadwal, tampilan Hari ini, dan lonceng notifikasi dalam hitungan detik, bagi semua yang sedang masuk. Notifikasi dikirim di aplikasi dan lewat email, dan setiap orang memilih kejadian mana yang ingin diterimanya.","points":["Pekerjaan ditugaskan atau dijadwal ulang, permintaan portal baru, SLA berisiko atau terlewat","Pengaturan per orang untuk setiap kejadian dan saluran","Ringkasan harian untuk pemilik pukul 07.00 waktu setempat"],"alt":"Halaman notifikasi dengan notifikasi belum dibaca tentang penugasan dan risiko SLA"},
  "jobs":{"title":"Pekerjaan yang menyimpan riwayatnya","body":"Pekerjaan bernomor bergerak melalui siklus status, dengan alasan di saat yang penting. Catatan, foto dan dokumen, linimasa, tampilan tersimpan, perubahan massal, dan ekspor CSV tersedia di daftar pekerjaan dan halaman pekerjaan.","points":["Tampilan tersimpan, pribadi atau dibagikan ke tim","Penugasan dan perubahan status secara massal","Palet perintah dengan Ctrl K atau ⌘ K"],"alt":"Daftar pekerjaan dengan filter, tampilan tersimpan, dan lencana SLA"}
 },
 "steps":{"title":"Cara kerjanya","items":[
  {"title":"Permintaan masuk","body":"Dari kantor, portal pelanggan, atau API, dengan tenggat SLA sesuai prioritasnya."},
  {"title":"Seret ke jalur","body":"FieldOps memeriksa tumpang tindih, jam kerja, cuti, dan keahlian sebelum kunjungan dipesan."},
  {"title":"Teknisi menerimanya","body":"Pekerjaan muncul di Jadwal saya, dan teknisi mendapat notifikasi di aplikasi dan lewat email."},
  {"title":"Pantau sampai selesai","body":"Status, lencana SLA, dan papan jadwal diperbarui langsung sampai pekerjaan selesai."}
 ]},
 "cta":{"title":"Coba papan jadwal sebagai dispatcher","lead":"Demo langsung memasukkan Anda dengan satu klik. Seret pekerjaan, picu bentrok, dan lihat apa yang dilihat teknisi Anda."}
},
"mobile":{
 "meta":src["mobile"]["meta"],
 "eyebrow":"Ruang kerja teknisi",
 "title":"Ruang kerja teknisi yang muat di saku",
 "lead":"Hari ini teknisi sudah menjalankan harinya dari browser ponsel: kunjungan berikutnya di urutan teratas, ubah status dengan satu ketukan, checklist, foto, dan tanda tangan pelanggan. Aplikasi native dengan mode offline sedang dikembangkan.",
 "today":"Sudah bisa dipakai di browser ponsel",
 "sections":{
  "myDay":{"title":"Jadwal saya, dengan kunjungan berikutnya di atas","body":"Kunjungan hari ini tersusun berurutan, yang sedang berjalan di paling atas dengan petunjuk arah dan pekerjaannya cukup satu ketukan. Bilah aksi yang menempel menjaga langkah berikutnya tetap di bawah jempol.","points":["Berangkat, mulai, dan selesai dengan satu ketukan","Petunjuk arah dan alamat pelanggan","Waktu kunjungan dan catatan lokasi di depan"],"alt":"Jadwal saya di ponsel: kunjungan yang sedang berjalan dengan tombol Petunjuk arah dan Buka pekerjaan, lalu kunjungan lain hari ini"},
  "onSite":{"title":"Semua kebutuhan di lokasi dalam satu halaman","body":"Checklist berasal dari templat jenis layanan: kotak centang, pembacaan dengan satuan, teks, dan item foto. Ambil foto dengan kamera dan kumpulkan tanda tangan pelanggan, digambar atau diketik. Organisasi Anda bisa mewajibkan tanda tangan sebelum pekerjaan diselesaikan.","points":["Templat checklist per jenis layanan","Ambil foto langsung dari kamera","Tanda tangan digambar atau diketik"],"alt":"Checklist pekerjaan di ponsel: pembacaan, item wajib, dan item foto, dengan tombol Tunda dan Selesai"},
  "time":{"title":"Waktu tercatat dari pekerjaannya sendiri","body":"Waktu perjalanan dan kerja berasal dari perubahan status: berangkat, mulai, selesai. Catatan waktu bisa dikoreksi dengan alasan, dan baris jasa di invoice memakai waktu yang tercatat.","points":["Waktu perjalanan dan kerja per teknisi","Koreksi tersimpan beserta alasannya","Jasa ditagih dari waktu tercatat, dibulatkan ke atas per seperempat jam"],"alt":"Halaman pekerjaan dengan detail, jadwal, progres checklist, dan lokasi di peta"},
  "parts":{"title":"Suku cadang dan pengeluaran dari lapangan","body":"Ajukan suku cadang atau pengeluaran dengan foto struk. Nominal kecil disetujui otomatis; yang lebih besar diteruskan ke dispatcher atau pemilik, sesuai batas yang Anda tentukan.","points":["Persetujuan otomatis di bawah batas","Kotak persetujuan dengan keputusan massal","Suku cadang yang disetujui masuk ke invoice"],"alt":"Kotak persetujuan dengan permintaan suku cadang dan pengeluaran yang menunggu keputusan"}
 },
 "native":{"label":"Aplikasi native: sedang dikembangkan","title":"Aplikasi mobile FieldOps","body":"Aplikasi native untuk teknisi sedang dibangun dengan Expo, dimulai dari Android. Aplikasi ini menambahkan mode offline yang mengantrekan aksi dan menyinkronkannya nanti, notifikasi push untuk penugasan dan perubahan, serta penanda lokasi pada perubahan status bila teknisi mengizinkannya. Aplikasi ini memakai API yang sama dengan aplikasi web. Belum dirilis, jadi belum ada yang bisa dipasang hari ini."},
 "steps":{"title":"Alur sebuah kunjungan","items":[
  {"title":"Buka Jadwal saya","body":"Kunjungan berikutnya ada di atas, lengkap dengan alamat, waktu kunjungan, dan catatan lokasi."},
  {"title":"Ketuk Berangkat","body":"Waktu perjalanan mulai dihitung dan kantor melihat perubahan status secara langsung."},
  {"title":"Kerjakan checklist","body":"Pembacaan, foto, dan catatan langsung masuk ke pekerjaan."},
  {"title":"Tanda tangan dan selesai","body":"Pelanggan menandatangani, pekerjaan selesai, dan draf laporan servis dibuat."}
 ]},
 "cta":{"title":"Lihat Jadwal saya sebagai teknisi","lead":"Buka demo langsung di ponsel Anda dan masuk sebagai teknisi dengan satu klik."}
},
"ai":{
 "meta":src["ai"]["meta"],
 "eyebrow":"AI untuk layanan lapangan",
 "title":"AI yang mengurus administrasi, dengan manusia yang memegang kendali",
 "lead":"FieldOps memakai Claude untuk menyusun draf pekerjaan dari permintaan pelanggan, menjawab pertanyaan tentang operasional Anda, dan menulis laporan servis. Seseorang di tim Anda meninjau setiap saran sebelum berlaku.",
 "sections":{
  "intake":{"title":"Penerimaan pintar dari pesan dan foto","body":"Buat draf dengan AI mengubah pesan pelanggan dan hingga tiga foto menjadi draf pekerjaan: jenis layanan, prioritas beserta alasannya, saran checklist, durasi, dan pertanyaan untuk pelanggan. Isian yang belum pasti ditandai, dan permintaan dari portal pelanggan menunggu ditinjau dispatcher.","points":["Saran berdampingan dengan permintaan aslinya","Terapkan sebagian, semua, atau tidak sama sekali","Pertanyaan yang perlu diajukan ke pelanggan"],"alt":"Permintaan dari portal dengan saran AI untuk judul, jenis layanan, prioritas, dan checklist di samping permintaan pelanggan"},
  "ask":{"title":"Tanya FieldOps","body":"Tanyakan tentang pekerjaan, risiko SLA, kapasitas teknisi, pelanggan, persetujuan yang tertunda, dan, untuk pemilik serta admin, pendapatan. Jawaban mengalir dengan setiap pencarian ditampilkan dan setiap pekerjaan bertaut. Tujuh alat baca-saja bekerja di dalam organisasi dan peran Anda; teknisi hanya menjangkau pekerjaannya sendiri.","points":["Ctrl J atau ⌘ J dari mana saja di aplikasi","Jawaban dalam bahasa pertanyaannya","Percakapan bersifat pribadi dan disimpan 30 hari"],"alt":"Panel Tanya FieldOps terbuka di atas dasbor, dengan percakapan terbaru"},
  "reports":{"title":"Laporan servis yang ditulis untuk pelanggan","body":"Menyelesaikan pekerjaan membuat draf laporan dari checklist, pembacaan, catatan untuk pelanggan, dan suku cadang yang dipakai. Saat AI aktif, Claude menulisnya dalam bahasa pelanggan; seseorang meninjau lalu mengirimnya. Catatan internal tidak pernah sampai ke model, dan draf tidak pernah menimpa suntingan orang.","points":["PDF bermerek dengan tautan yang berlaku 30 hari","Dalam bahasa pelanggan","Ditinjau sebelum dikirim"],"alt":"Laporan servis yang siap ditinjau, berisi pekerjaan yang dilakukan, pembacaan, dan suku cadang yang dipakai"},
  "mcp":{"title":"Hubungkan FieldOps ke alat AI Anda sendiri","body":"Server MCP di /api/mcp menyediakan tujuh alat baca-saja yang sama untuk Claude dan klien MCP lainnya. Hubungkan dengan API key; key bertindak sesuai peran dan cakupan pemiliknya.","points":["Hanya alat baca-saja","API key dengan cakupan baca atau tulis dan masa berlaku","Batas laju 300 permintaan per menit per key"],"alt":"Halaman pengaturan API key dengan key baru dan cara menghubungkan klien MCP"}
 },
 "guardrails":{"title":"Pagar pengaman, bukan sekadar prompt","items":[
  {"title":"Opsional","body":"AI punya sakelar aktif/nonaktif dan kuota bulanan. Tanpa API key, AI tampil belum dikonfigurasi, dan semua alur manual tetap berjalan."},
  {"title":"Ditinjau manusia","body":"Draf hanyalah saran. Dispatcher mengonfirmasi penerimaan, dan seseorang mengirim setiap laporan servis."},
  {"title":"Jawaban baca-saja","body":"Tanya FieldOps dan server MCP bisa mencari data, tetapi tidak bisa mengubah apa pun."},
  {"title":"Data tetap data","body":"Isi catatan dikirim ke model sebagai data, sehingga teks pelanggan tidak bisa mengarahkan jawaban. Catatan internal tidak masuk ke laporan."},
  {"title":"Sesuai peran Anda","body":"Setiap alat berjalan dalam organisasi dan peran Anda, paling banyak 8 pencarian per pertanyaan dan 50 baris masing-masing."},
  {"title":"Tercatat","body":"Pemakaian dicatat per panggilan, dan batas laju menjawab dengan header RateLimit standar."}
 ]},
 "steps":{"title":"Cara kerja penerimaan","items":[
  {"title":"Permintaan masuk","body":"Dari portal beserta foto, atau diketik oleh kantor."},
  {"title":"AI menyusun draf","body":"Jenis layanan, prioritas, checklist, durasi, dan pertanyaan, dengan isian yang belum pasti ditandai."},
  {"title":"Dispatcher meninjau","body":"Terapkan saran yang cocok, ubah sisanya."},
  {"title":"Konfirmasi dan jadwalkan","body":"Pekerjaan masuk ke antrean dengan tenggat SLA-nya."}
 ]},
 "cta":{"title":"Lihat draf AI di demo","lead":"Permintaan portal di demo dilengkapi draf AI untuk ditinjau. Masuk sebagai dispatcher dan buka salah satunya."}
},
"payments":{
 "meta":src["payments"]["meta"],
 "eyebrow":"Penawaran, invoice, dan pembayaran",
 "title":"Dari penawaran disetujui sampai invoice lunas",
 "lead":"Kirim penawaran yang disetujui pelanggan secara online, ubah pekerjaan selesai menjadi invoice dengan waktu dan suku cadang yang sudah terisi, dan terima pembayaran kartu lewat Stripe.",
 "sections":{
  "quotes":{"title":"Penawaran yang disetujui pelanggan sendiri","body":"Baris untuk layanan, jasa, suku cadang, dan biaya, masing-masing dengan tarif pajaknya, ditambah diskon dan tanggal berlaku. Pelanggan menyetujui atau menolak di portal, dan persetujuan membuat pekerjaan dengan baris-baris penawarannya.","points":["Katalog suku cadang dan biaya dengan SKU, harga, dan modal","Revisi penawaran terkirim atau duplikat yang sudah diputuskan","Peran kantor mendapat notifikasi setiap keputusan"],"alt":"Penawaran dengan baris layanan, jasa, dan suku cadang, pajak, serta total"},
  "invoices":{"title":"Invoice yang terisi sendiri","body":"Buat draf invoice dari pekerjaan yang selesai: layanan atau baris penawaran yang disetujui, jasa per teknisi dari waktu tercatat, dan suku cadang yang disetujui dengan harga modal plus markup. Nomor berurutan tanpa celah setiap tahun, dan total akurat sampai sen terakhir.","points":["Satu suku cadang hanya ditagih di satu invoice","Batalkan draf dan invoice belum dibayar dengan alasan","Pembayaran yang dicatat manual mengirim kuitansi"],"alt":"Invoice yang sudah diterbitkan dengan jasa, suku cadang, pembayaran, dan sisa tagihan"},
  "pay":{"title":"Pembayaran online dan pengingat","body":"Pelanggan membayar sisa tagihan dengan kartu lewat Stripe Checkout, dan webhook bertanda tangan mencatat setiap pembayaran sekali saja, seberapa sering pun ia datang. Pengingat jatuh tempo dikirim 3, 7, dan 14 hari setelah tanggal jatuh tempo. Tanpa Stripe, portal menampilkan instruksi transfer bank Anda.","points":["Bayar sekarang di portal pelanggan","Tautan pembayaran yang bisa disalin dan dikirim staf","Pemilik mendapat notifikasi saat pembayaran masuk"],"alt":"Halaman tagihan di portal pelanggan dengan invoice belum dibayar dan tombol Bayar sekarang"},
  "pdfs":{"title":"PDF bermerek dalam dua bahasa","body":"Penawaran, invoice, dan laporan servis keluar sebagai PDF dengan kop surat dan warna merek Anda, label dalam English atau Bahasa Indonesia, nomor halaman, serta cap LUNAS atau BATAL."},
  "revenue":{"title":"Pendapatan dalam sekali lihat","body":"Pemilik dan admin melihat nilai ditagih, terkumpul, piutang, dan jatuh tempo dibandingkan periode sebelumnya, dengan grafik tren dan unduhan CSV.","points":["Pendapatan di samping pekerjaan dan SLA di dasbor","Penawaran dan invoice tercantum di setiap pekerjaan dan pelanggan"],"alt":"Bagian pendapatan di dasbor: ditagih, terkumpul, dan piutang dibandingkan periode sebelumnya, serta tren pendapatan"}
 },
 "demoNote":{"label":"Tentang demo","body":"Demo publik memakai checkout simulasi yang diberi label jelas sebagai uji coba, jadi tidak ada kartu yang ditagih. Instalasi Anda sendiri beralih ke Stripe setelah Anda menambahkan key Stripe."},
 "steps":{"title":"Alur uangnya","items":[
  {"title":"Kirim penawaran","body":"Disusun dari katalog, dikirim lewat email ke kontak pelanggan."},
  {"title":"Pelanggan menyetujui","body":"Di portal, lalu pekerjaan dibuat dari penawaran itu."},
  {"title":"Selesaikan dan tagih","body":"Jasa dan suku cadang sudah ada di draf invoice."},
  {"title":"Terima pembayaran","body":"Lewat kartu atau transfer bank, dengan kuitansi dan pengingat saat terlambat."}
 ]},
 "cta":{"title":"Ikuti penawaran sampai lunas di demo","lead":"Masuk sebagai pemilik atau sebagai pelanggan demo, setujui penawaran, lalu bayar invoice uji coba."}
}
}
json.dump(data,open("messages/id/features.json","w"),ensure_ascii=False,indent=2)
open("messages/id/features.json","a").write("\n")
