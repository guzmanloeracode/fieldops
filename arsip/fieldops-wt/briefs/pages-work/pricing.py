import json
en_src=json.load(open("messages/en/pricing.json")); id_src=json.load(open("messages/id/pricing.json"))
en={
"meta":en_src["meta"],
"eyebrow":"Pricing",
"title":"Simple pricing, honest about what's ready",
"lead":"FieldOps is open source. Run it on your own server for free, try the cloud preview, or join the waitlist for Cloud Pro.",
"planned":"Planned",
"plans":{
 "selfHosted":{"name":"Self-hosted","price":"Free","priceNote":"MIT license","description":"Run FieldOps on your own server with Docker Compose. Every feature, your data, your rules.","features":["Every feature in this release","Your data stays on your server","Docker Compose stack with migrations and health checks","Bring your own AI, Stripe and email keys","Updates whenever you pull a new release"]},
 "cloudPreview":{"name":"Cloud preview","badge":"Resets nightly","price":"Free","priceNote":"during the preview","description":"Your own organization on our servers, to try FieldOps with your team. While Cloud is in preview, its data resets every night at 00:00 UTC.","features":["Every feature in this release","Invite your team with their own roles","English and Bahasa Indonesia","Data deleted every night while in preview","Not for real customer data"]},
 "pro":{"name":"Cloud Pro","badge":"Coming soon","price":"${price}","priceNote":"per user per month","description":"FieldOps hosted for you, with your data kept. Not available yet; join the waitlist to hear when it opens.","features":["Everything in the cloud preview","Your data kept, never reset","Daily backups","Priority support by email","Higher AI and API limits"]}
},
"cta":{"github":"Get the code on GitHub","runbook":"Read the runbook","signUp":"Create an organization","waitlist":"Join the waitlist"},
"comparison":{
 "title":"Compare the plans","caption":"What each plan includes","feature":"Feature","none":"Not included",
 "rows":[
  {"label":"All FieldOps features","values":["Yes","Yes","Yes"]},
  {"label":"Your data","values":["On your server","Deleted every night","Kept"]},
  {"label":"Backups","values":["You run them","—","Daily"]},
  {"label":"Updates","values":["When you pull a release","Automatic","Automatic"]},
  {"label":"AI features","values":["With your own key","When switched on for the preview","Included, higher monthly quota"]},
  {"label":"REST API, webhooks and MCP","values":["Yes","Yes","Yes, higher limits"]},
  {"label":"Support","values":["GitHub issues","GitHub issues and email","Priority email"]},
  {"label":"Price","values":["Free","Free","Planned per user"]}
 ]
},
"proNote":"Cloud Pro isn't on sale yet. Its price and features are the current plan and may change before launch.",
"faq":{"title":"Questions about pricing","items":[
 {"q":"Why does the cloud preview reset every night?","a":"The preview shares a server with the public demo, which is rebuilt from sample data at 00:00 UTC every day so everyone starts clean. Don't keep real customer data there. If your data needs to stay, self-host FieldOps or join the Cloud Pro waitlist."},
 {"q":"What do I need to self-host FieldOps?","a":"A Linux server with Docker and Docker Compose. PostgreSQL runs inside the stack, and the production setup caps the containers at about 1.3 GB of memory. The runbook covers deploying, rolling back, backups and restores."},
 {"q":"Do I need an AI key?","a":"No. AI is optional. With an Anthropic API key, FieldOps uses Claude for intake drafts, Ask FieldOps and service reports, within a monthly quota you set. Without a key, AI shows as not configured and every manual flow works."},
 {"q":"Can my customers pay by card?","a":"Yes, through Stripe Checkout once you add your Stripe keys. Stripe only serves businesses in the countries it supports, so check Stripe's list for yours. Without Stripe, the customer portal shows your bank transfer instructions and you record payments by hand."},
 {"q":"Which languages does FieldOps support?","a":"English and Bahasa Indonesia, across the app, the customer portal, emails and PDFs. Each person picks their language, and each customer can have their own."},
 {"q":"What does the MIT license let me do?","a":"Use, change and run FieldOps for your business, commercially too, as long as the copyright and license notice stay with the code."},
 {"q":"When does Cloud Pro launch, and will the price change?","a":"There's no launch date yet. The price shown is today's plan and may change before launch. People on the waitlist hear first."},
 {"q":"Are there limits on users or jobs?","a":"No. The self-hosted version and the cloud preview don't limit users or jobs. Cloud Pro will be priced per user."}
]},
"cta":{"title":"Not sure which fits?","lead":"Try the live demo first, or book a walkthrough and we'll go through self-hosting and the cloud options with you."}
}
idd={
"meta":id_src["meta"],
"eyebrow":"Harga",
"title":"Harga sederhana, jujur tentang apa yang sudah siap",
"lead":"FieldOps adalah open source. Jalankan di server Anda sendiri secara gratis, coba pratinjau cloud, atau masuk daftar tunggu Cloud Pro.",
"planned":"Rencana",
"plans":{
 "selfHosted":{"name":"Host sendiri","price":"Gratis","priceNote":"lisensi MIT","description":"Jalankan FieldOps di server Anda sendiri dengan Docker Compose. Semua fitur, data Anda, aturan Anda.","features":["Semua fitur di rilis ini","Data tetap di server Anda","Docker Compose lengkap dengan migrasi dan pemeriksaan kesehatan","Gunakan key AI, Stripe, dan email Anda sendiri","Pembaruan kapan pun Anda menarik rilis baru"]},
 "cloudPreview":{"name":"Pratinjau cloud","badge":"Direset setiap malam","price":"Gratis","priceNote":"selama pratinjau","description":"Organisasi Anda sendiri di server kami, untuk mencoba FieldOps bersama tim. Selama Cloud masih pratinjau, datanya direset setiap malam pukul 00.00 UTC.","features":["Semua fitur di rilis ini","Undang tim Anda dengan peran masing-masing","English dan Bahasa Indonesia","Data dihapus setiap malam selama pratinjau","Bukan untuk data pelanggan sungguhan"]},
 "pro":{"name":"Cloud Pro","badge":"Segera hadir","price":"US${price}","priceNote":"per pengguna per bulan","description":"FieldOps yang di-host untuk Anda, dengan data yang tetap tersimpan. Belum tersedia; masuk daftar tunggu untuk mendapat kabar saat dibuka.","features":["Semua yang ada di pratinjau cloud","Data tersimpan, tidak pernah direset","Cadangan harian","Dukungan prioritas lewat email","Batas AI dan API lebih tinggi"]}
},
"cta":{"github":"Ambil kodenya di GitHub","runbook":"Baca runbook","signUp":"Buat organisasi","waitlist":"Masuk daftar tunggu"},
"comparison":{
 "title":"Bandingkan paket","caption":"Isi setiap paket","feature":"Fitur","none":"Tidak termasuk",
 "rows":[
  {"label":"Semua fitur FieldOps","values":["Ya","Ya","Ya"]},
  {"label":"Data Anda","values":["Di server Anda","Dihapus setiap malam","Tersimpan"]},
  {"label":"Cadangan","values":["Anda jalankan sendiri","—","Harian"]},
  {"label":"Pembaruan","values":["Saat Anda menarik rilis","Otomatis","Otomatis"]},
  {"label":"Fitur AI","values":["Dengan key Anda sendiri","Saat diaktifkan untuk pratinjau","Termasuk, kuota bulanan lebih tinggi"]},
  {"label":"REST API, webhook, dan MCP","values":["Ya","Ya","Ya, batas lebih tinggi"]},
  {"label":"Dukungan","values":["GitHub issues","GitHub issues dan email","Email prioritas"]},
  {"label":"Harga","values":["Gratis","Gratis","Rencana per pengguna"]}
 ]
},
"proNote":"Cloud Pro belum dijual. Harga dan fiturnya adalah rencana saat ini dan bisa berubah sebelum peluncuran.",
"faq":{"title":"Pertanyaan seputar harga","items":[
 {"q":"Mengapa pratinjau cloud direset setiap malam?","a":"Pratinjau berbagi server dengan demo publik, yang dibangun ulang dari data contoh setiap hari pukul 00.00 UTC supaya semua orang mulai dari awal. Jangan simpan data pelanggan sungguhan di sana. Jika data Anda harus tetap tersimpan, host FieldOps sendiri atau masuk daftar tunggu Cloud Pro."},
 {"q":"Apa yang saya perlukan untuk meng-host FieldOps sendiri?","a":"Server Linux dengan Docker dan Docker Compose. PostgreSQL berjalan di dalam stack, dan konfigurasi produksi membatasi container sekitar 1,3 GB memori. Runbook menjelaskan cara deploy, rollback, pencadangan, dan pemulihan."},
 {"q":"Apakah saya perlu key AI?","a":"Tidak. AI bersifat opsional. Dengan API key Anthropic, FieldOps memakai Claude untuk draf penerimaan, Tanya FieldOps, dan laporan servis, dalam kuota bulanan yang Anda tentukan. Tanpa key, AI tampil belum dikonfigurasi dan semua alur manual tetap berjalan."},
 {"q":"Bisakah pelanggan saya membayar dengan kartu?","a":"Bisa, lewat Stripe Checkout setelah Anda menambahkan key Stripe. Stripe hanya melayani bisnis di negara yang didukungnya, jadi periksa daftar negara Stripe untuk negara Anda. Tanpa Stripe, portal pelanggan menampilkan instruksi transfer bank Anda dan pembayaran dicatat manual."},
 {"q":"Bahasa apa saja yang didukung FieldOps?","a":"English dan Bahasa Indonesia, di aplikasi, portal pelanggan, email, dan PDF. Setiap orang memilih bahasanya sendiri, dan setiap pelanggan bisa punya bahasanya sendiri."},
 {"q":"Apa yang boleh saya lakukan dengan lisensi MIT?","a":"Memakai, mengubah, dan menjalankan FieldOps untuk bisnis Anda, termasuk secara komersial, selama pemberitahuan hak cipta dan lisensinya tetap disertakan bersama kode."},
 {"q":"Kapan Cloud Pro diluncurkan, dan apakah harganya akan berubah?","a":"Belum ada tanggal peluncuran. Harga yang tercantum adalah rencana saat ini dan bisa berubah sebelum peluncuran. Orang di daftar tunggu mendapat kabar lebih dulu."},
 {"q":"Apakah ada batas jumlah pengguna atau pekerjaan?","a":"Tidak. Versi host sendiri dan pratinjau cloud tidak membatasi pengguna atau pekerjaan. Cloud Pro akan dihargai per pengguna."}
]},
"cta":{"title":"Belum yakin mana yang cocok?","lead":"Coba demo langsung lebih dulu, atau jadwalkan tur terpandu dan kami bahas pilihan host sendiri dan cloud bersama Anda."}
}
for loc,d in (("en",en),("id",idd)):
    json.dump(d,open(f"messages/{loc}/pricing.json","w"),ensure_ascii=False,indent=2); open(f"messages/{loc}/pricing.json","a").write("\n")
