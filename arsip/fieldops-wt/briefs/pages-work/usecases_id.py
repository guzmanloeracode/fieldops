import json
src=json.load(open("messages/id/useCases.json"))
def it(title,body): return {"title":title,"body":body}
data={
"labels":{"sample":"Contoh skenario","team":"Timnya","challenges":"Yang menghambat","fit":"Peran FieldOps","day":"Sehari bersama FieldOps","feature":"Lihat fiturnya"},
"hub":{
 "meta":src["hub"]["meta"],
 "eyebrow":"Contoh penggunaan",
 "title":"Dibuat untuk tim yang bekerja di lokasi",
 "lead":"Tiga contoh skenario menunjukkan bagaimana bisnis servis bisa menjalankan harinya dengan FieldOps. Perusahaannya fiktif; semua fitur di dalamnya nyata dan ada di demo langsung.",
 "notice":"Perusahaan di halaman-halaman ini dibuat untuk menunjukkan kecocokan FieldOps dengan berbagai jenis pekerjaan. Ini bukan kisah pelanggan dan tidak menampilkan hasil nyata.",
 "cards":{
  "hvac":{"title":"Kontraktor HVAC","body":"Panggilan darurat berdampingan dengan kontrak perawatan, riwayat peralatan, dan pembacaan di setiap kunjungan.","more":"Baca skenario HVAC"},
  "cleaning":{"title":"Perusahaan jasa kebersihan","body":"Kunjungan rutin di banyak lokasi, kru alih-alih teknisi tunggal, dan bukti bahwa pekerjaan sudah dilakukan.","more":"Baca skenario kebersihan"},
  "property":{"title":"Perawatan properti","body":"Permintaan kerja dari pengelola gedung, waktu respons sesuai kontrak, dan catatan setiap kunjungan per gedung.","more":"Baca skenario properti"}
 },
 "cta":{"title":"Bidang usaha Anda tidak ada di sini?","lead":"FieldOps cocok untuk sebagian besar bisnis yang mengirim orang ke lokasi pelanggan. Coba demonya, atau ceritakan cara kerja tim Anda."}
},
"hvac":{
 "meta":src["hvac"]["meta"],
 "eyebrow":"Kontraktor HVAC",
 "title":"Panggilan darurat dan kontrak perawatan di papan yang sama",
 "lead":"Bagaimana kontraktor AC dan pemanas bisa menyatukan perbaikan mendesak, perawatan per kuartal, dan riwayat peralatan di satu tempat.",
 "notice":"Larkfield Heating & Air adalah perusahaan fiktif. Skenario ini menunjukkan kecocokan fitur FieldOps dengan bisnis HVAC; ini bukan kisah pelanggan.",
 "team":{"title":"Larkfield Heating & Air","facts":["6 teknisi, 2 di antaranya bersertifikat untuk pekerjaan refrigeran","1 dispatcher dan pemilik di kantor","Rumah dan kantor kecil: perbaikan, servis berkala, pemasangan, dan kontrak ganti filter per kuartal"]},
 "challenges":[
  it("Panggilan darurat merusak rencana","Panggilan AC tidak dingin saat cuaca panas butuh slot hari ini, dan setiap perpindahan berisiko jadwal ganda atau teknisi yang salah."),
  it("Kontrak perawatan terlewat","Kunjungan per kuartal yang dicatat di spreadsheet terlewat sampai pelanggan menelepon."),
  it("Riwayat peralatan hanya diingat satu orang","Di lokasi, tidak ada yang tahu model unit, garansinya, atau apa yang dikerjakan terakhir kali."),
  it("Administrasi di luar jam kerja","Laporan dan invoice diketik malam hari dari catatan dan foto.")
 ],
 "fit":[
  {"title":"Prioritas dengan target SLA","body":"Pekerjaan mendesak membawa tenggat respons dan penyelesaian, dan tampil berisiko di papan jadwal sebelum terlambat.","feature":"dispatch"},
  {"title":"Keahlian di papan jadwal","body":"Pekerjaan refrigeran adalah keahlian; menyeret pekerjaan ke teknisi tanpa keahlian itu memunculkan bentrok.","feature":"dispatch"},
  {"title":"Rencana perawatan","body":"Kunjungan per kuartal membuat pekerjaannya lebih awal, dengan checklist dan tenggat SLA dari tanggal kunjungan.","feature":"features"},
  {"title":"Peralatan per lokasi","body":"Setiap unit dengan status garansi dan riwayat servisnya, di halaman pekerjaan.","feature":"features"},
  {"title":"Pembacaan, laporan, invoice","body":"Pembacaan checklist menjadi bahan laporan servis yang disusun AI, dan invoice terisi dengan jasa dan suku cadang.","feature":"ai"}
 ],
 "day":[
  it("07.00 · Ringkasan harian","Pemilik membaca pekerjaan kemarin, kepatuhan SLA, dan pekerjaan yang paling terlambat di email pagi."),
  {"title":"08.10 · Permintaan lewat portal","body":"Pelanggan menulis bahwa AC di lantai atas mengeluarkan udara hangat dan menambahkan foto. Draf AI menyarankan perbaikan AC, checklist, dan pertanyaan untuk pelanggan; dispatcher menerapkan tiga saran lalu mengonfirmasi.","alt":"Permintaan dari portal dengan saran AI untuk judul, jenis layanan, prioritas, dan checklist di samping permintaan pelanggan"},
  {"title":"08.30 · Masuk ke papan jadwal","body":"Dispatcher menyeret pekerjaan ke sebuah jalur. Papan jadwal menandai bahwa teknisi ini belum bersertifikat untuk pekerjaan refrigeran, jadi pekerjaan diberikan ke teknisi yang bersertifikat.","alt":"Papan jadwal: tampilan harian dengan satu jalur per teknisi dan antrean pekerjaan yang belum dijadwalkan"},
  {"title":"11.00 · Di lokasi","body":"Teknisi mengetuk Berangkat, mengerjakan checklist dengan suhu udara masuk dan keluar, menambahkan foto, dan mendapat tanda tangan pelanggan.","alt":"Jadwal saya di ponsel: kunjungan yang sedang berjalan dengan tombol Petunjuk arah dan Buka pekerjaan, lalu kunjungan lain hari ini"},
  {"title":"12.15 · Laporan dikirim","body":"Menyelesaikan pekerjaan membuat draf laporan servis; seseorang di kantor meninjaunya dan mengirim tautan PDF ke pelanggan.","alt":"Laporan servis yang siap ditinjau, berisi pekerjaan yang dilakukan, pembacaan, dan suku cadang yang dipakai"},
  {"title":"Setiap kuartal · Ganti filter","body":"Rencana perawatan setiap kantor membuat kunjungan ganti filter berikutnya lebih awal, siap dijadwalkan.","alt":"Rencana perawatan seorang pelanggan dengan jadwal dan kunjungan berikutnya"}
 ],
 "cta":{"title":"Jalankan hari Larkfield sendiri","lead":"Perusahaan contoh di demo langsung mengerjakan HVAC dan kebersihan. Masuk sebagai dispatcher dan coba sendiri."}
},
"cleaning":{
 "meta":src["cleaning"]["meta"],
 "eyebrow":"Perusahaan jasa kebersihan",
 "title":"Kunjungan rutin, kru, dan bukti pekerjaan",
 "lead":"Bagaimana perusahaan kebersihan komersial bisa menjalankan kontrak mingguan di banyak lokasi dan menunjukkan kepada pelanggan bahwa pekerjaan sudah dilakukan.",
 "notice":"Tidewell Cleaning Co. adalah perusahaan fiktif. Skenario ini menunjukkan kecocokan fitur FieldOps dengan bisnis kebersihan; ini bukan kisah pelanggan.",
 "team":{"title":"Tidewell Cleaning Co.","facts":["14 petugas kebersihan yang bekerja dalam kru berisi dua atau tiga orang","1 dispatcher yang juga memesan perlengkapan","Kantor dan klinik dengan kontrak mingguan atau dua mingguan, ditambah pembersihan menyeluruh sekali jalan"]},
 "challenges":[
  it("Puluhan kunjungan rutin","Kunjungan mingguan dan dua mingguan di banyak lokasi mudah terjadwal ganda atau terlupa."),
  it("Kru, bukan teknisi tunggal","Setiap kunjungan butuh dua atau tiga orang, dan satu orang sakit mengubah beberapa kru."),
  it("Membuktikan pekerjaan sudah dilakukan","Pelanggan bertanya apakah toilet sudah diisi ulang atau lantai sudah dibersihkan, dan tidak ada catatannya."),
  it("Perlengkapan dibeli di jalan","Struk hilang dan tidak ada yang tahu apa yang sudah disetujui.")
 ],
 "fit":[
  {"title":"Rencana perawatan untuk kontrak","body":"Setiap kontrak berulang setiap satu atau dua minggu dan membuat pekerjaannya lebih awal, tanpa bergeser di akhir bulan.","feature":"features"},
  {"title":"Kru dengan ketua","body":"Beberapa orang di satu pekerjaan, dengan teknisi utama; cuti dan jam kerja memunculkan bentrok di papan jadwal.","feature":"dispatch"},
  {"title":"Checklist dengan item foto","body":"Item foto dan tanda tangan di setiap kunjungan menjadi catatan yang bisa dipercaya pelanggan.","feature":"mobile"},
  {"title":"Pengeluaran dengan struk","body":"Perlengkapan diajukan dengan foto struk dan disetujui otomatis di bawah batas.","feature":"mobile"},
  {"title":"Portal untuk permintaan tambahan","body":"Manajer kantor meminta pembersihan menyeluruh dengan foto, dan permintaannya masuk sebagai draf pekerjaan untuk ditinjau.","feature":"features"}
 ],
 "day":[
  {"title":"06.00 · Kru mulai bekerja","body":"Ketua kru membuka Jadwal saya: tiga kantor berurutan, dengan catatan akses untuk setiap lokasi.","alt":"Jadwal saya di ponsel: kunjungan yang sedang berjalan dengan tombol Petunjuk arah dan Buka pekerjaan, lalu kunjungan lain hari ini"},
  {"title":"06.30 · Bukti sambil bekerja","body":"Item checklist untuk setiap area, dengan foto di bagian yang ingin dibuktikan pelanggan, dicentang di ponsel.","alt":"Checklist pekerjaan di ponsel: pembacaan, item wajib, dan item foto, dengan tombol Tunda dan Selesai"},
  {"title":"09.00 · Ada yang sakit","body":"Cuti seorang petugas ditambahkan. Papan jadwal menandai kunjungan hari Kamis yang kini bentrok, dan dispatcher menugaskan ulang.","alt":"Papan jadwal dengan sidebar diciutkan: kunjungan di jalur setiap teknisi dan antrean dengan lencana SLA"},
  {"title":"11.00 · Permintaan tambahan","body":"Manajer kantor sebuah klinik meminta pembersihan menyeluruh di akhir pekan lewat portal dan memantaunya di sana.","alt":"Beranda portal pelanggan dengan pekerjaan aktif dan sebelumnya serta tombol Minta layanan"},
  {"title":"14.00 · Perlengkapan","body":"Ketua kru mengajukan tisu dan sabun dengan foto struk; nominalnya di bawah batas sehingga disetujui otomatis.","alt":"Kotak persetujuan dengan permintaan suku cadang dan pengeluaran yang menunggu keputusan"},
  {"title":"Setiap dua minggu · Putaran berikutnya","body":"Rencana setiap kontrak sudah membuat kunjungan berikutnya, siap di papan jadwal.","alt":"Rencana perawatan seorang pelanggan dengan jadwal dan kunjungan berikutnya"}
 ],
 "cta":{"title":"Lihat pekerjaan kebersihan di demo","lead":"Perusahaan demo menjalankan rencana pembersihan kantor setiap dua minggu. Masuk sebagai dispatcher untuk melihatnya."}
},
"property":{
 "meta":src["property"]["meta"],
 "eyebrow":"Perawatan properti",
 "title":"Permintaan kerja dengan waktu respons yang bisa Anda buktikan",
 "lead":"Bagaimana kontraktor perawatan properti bisa menerima permintaan dari pengelola gedung, memenuhi waktu respons di kontraknya, dan menyimpan catatan per gedung.",
 "notice":"Kestrel Property Services adalah perusahaan fiktif. Skenario ini menunjukkan kecocokan fitur FieldOps dengan perawatan properti; ini bukan kisah pelanggan.",
 "team":{"title":"Kestrel Property Services","facts":["9 teknisi untuk perawatan umum, pipa, dan kelistrikan","2 dispatcher dan pemilik","Perusahaan pengelola properti dengan puluhan gedung secara keseluruhan"]},
 "challenges":[
  it("Permintaan dari mana-mana","Telepon, email, dan pesan chat dari pengelola gedung tersebar di tempat berbeda."),
  it("Waktu respons di kontrak","Pengelola mengharapkan pekerjaan mendesak ditanggapi dalam hitungan jam dan ingin melihat buktinya."),
  it("Menunggu akses","Teknisi tidak bisa masuk ke unit, dan waktu terus berjalan sesuai kontrak."),
  it("Riwayat per gedung","Pemilik gedung bertanya apa yang dikerjakan di gedungnya tahun lalu, dan di peralatan mana.")
 ],
 "fit":[
  {"title":"Portal pelanggan","body":"Pengelola gedung meminta pekerjaan dengan foto dan waktu yang diinginkan, lalu memantau status setiap pekerjaan.","feature":"features"},
  {"title":"SLA dalam jam kerja","body":"Target respons dan penyelesaian per prioritas, dihitung dalam jam kerja, dengan peringatan sebelum terlewat.","feature":"dispatch"},
  {"title":"Tunda menghentikan hitungan","body":"Menunggu pelanggan menghentikan hitungan penyelesaian, dan tenggatnya bergeser sesuai lama penundaan.","feature":"dispatch"},
  {"title":"Lokasi dan peralatan","body":"Gedung menjadi lokasi, boiler dan pompa menjadi peralatan, masing-masing dengan riwayat servisnya.","feature":"features"},
  {"title":"Laporan dan jejak audit","body":"PDF laporan servis untuk pengelola, dan log audit untuk setiap perubahan.","feature":"ai"}
 ],
 "day":[
  {"title":"08.00 · Risiko lebih dulu","body":"Dispatcher memulai dari notifikasi: satu pekerjaan berisiko melewati waktu responsnya.","alt":"Halaman notifikasi dengan notifikasi belum dibaca tentang penugasan dan risiko SLA"},
  {"title":"08.20 · Bocor di unit 4B","body":"Pengelola gedung melaporkan kebocoran di bawah wastafel dapur lewat portal, dengan foto. Permintaannya masuk sebagai permintaan mendesak untuk ditinjau.","alt":"Beranda portal pelanggan dengan pekerjaan aktif dan sebelumnya serta tombol Minta layanan"},
  {"title":"10.00 · Belum ada akses","body":"Penyewa tidak di rumah, jadi pekerjaan ditunda menunggu pelanggan. Hitungan SLA berhenti sampai akses diatur.","alt":"Pengaturan kebijakan SLA dengan target respons dan penyelesaian untuk setiap prioritas"},
  {"title":"13.00 · Suku cadang di atas batas","body":"Teknisi mengajukan katup pengganti. Nominalnya di atas batas dispatcher, jadi pemilik menyetujuinya dari kotak persetujuan.","alt":"Kotak persetujuan dengan permintaan suku cadang dan pengeluaran yang menunggu keputusan"},
  {"title":"16.00 · Pengelola menerima laporan","body":"Laporan servis dikirim ke pengelola gedung sebagai PDF, dan kunjungan ini masuk ke riwayat lokasi.","alt":"Laporan servis yang siap ditinjau, berisi pekerjaan yang dilakukan, pembacaan, dan suku cadang yang dipakai"},
  {"title":"Akhir bulan · Angka-angkanya","body":"Pemilik memfilter daftar pekerjaan berdasarkan pelanggan dan status SLA lalu mengekspornya sebagai CSV untuk tinjauan bulanan.","alt":"Daftar pekerjaan dengan filter, tampilan tersimpan, dan lencana SLA"}
 ],
 "cta":{"title":"Coba portal dan hitungan SLA","lead":"Masuk ke demo sebagai pelanggan untuk meminta pekerjaan, lalu sebagai dispatcher untuk menanganinya."}
}
}
json.dump(data,open("messages/id/useCases.json","w"),ensure_ascii=False,indent=2)
open("messages/id/useCases.json","a").write("\n")
