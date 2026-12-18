import json
en_src=json.load(open("messages/en/legal.json")); id_src=json.load(open("messages/id/legal.json"))
def s(title, body, lst=None):
    d={"title":title,"body":body}
    if lst: d["list"]=lst
    return d
en={
"notice":{"label":"Sample text","body":"This page is sample legal text. Have it reviewed by a lawyer before you rely on it. What it says about this site and the FieldOps demo is accurate."},
"updated":"Last updated: 12 November 2026",
"privacy":{
 "meta":en_src["privacy"]["meta"],
 "eyebrow":"Legal",
 "title":"Privacy policy",
 "lead":"What this site and the FieldOps live demo collect, why, and how long it's kept.",
 "sections":[
  s("Who we are",["FieldOps is built and run by Ahmad Izzat Maulana. In this policy, \"we\" means the FieldOps team. To ask about your data, use the contact page."]),
  s("Contact and demo requests",["When you send the contact or Book a demo form, we store what you enter: your name, email address, company (optional), team size, topic, message and the language of the page. We use it only to answer you, by email.","We keep it for 12 months and then delete it. We don't sell it or share it with anyone. To stop abuse, the form also keeps a one-way hash of your IP address for at most a day."]),
  s("Page views",["We count page views per page and per day, together with the domain of the site that linked to us. That's all we count."],["No cookies","No IP addresses, device identifiers or user agents stored","Browsers that send Do Not Track or Global Privacy Control, and automated browsers, aren't counted","Daily counts are kept for 13 months"]),
  s("Server logs",["Like any website, our server and Cloudflare see your IP address when they deliver a page and block abuse. Server logs are kept for a short time and rotated."]),
  s("The live demo",["The demo at fieldops.tinggalpake.com uses shared demo accounts, so anything you enter there can be seen by other visitors. Everything in it is deleted every night at 00:00 UTC. Please don't enter real personal data.","Emails the demo would send are captured in its demo inbox instead of being sent, and the demo's audit log doesn't record visitors' IP addresses."]),
  s("Cookies and local storage",["This site sets no cookies. If you choose a light or dark theme, the choice is kept in your browser's local storage and never sent to us.","The FieldOps app uses cookies to keep you signed in and to remember your language."]),
  s("Where your data lives",["The site, the app and their database run on our own server. Cloudflare sits in front of it as a content delivery network and to protect it from attacks, and handles requests on our behalf."]),
  s("Your rights",["You can ask for a copy of what we hold about you, ask us to correct it or ask us to delete it. Write to us through the contact page and we'll answer by email."]),
  s("Changes",["If this policy changes, we update the date at the top of this page."])
 ]
},
"terms":{
 "meta":en_src["terms"]["meta"],
 "eyebrow":"Legal",
 "title":"Terms of service",
 "lead":"Sample terms for the FieldOps website, live demo and cloud preview.",
 "sections":[
  s("What these terms cover",["These terms cover this website, the live demo and the cloud preview of FieldOps. The FieldOps source code has its own license (see section 6)."]),
  s("The service",["The demo and the cloud preview are provided as they are, free of charge, to try FieldOps. Their data is deleted every night at 00:00 UTC. We don't promise any level of availability, and we may change or stop them at any time."]),
  s("Your account",["Keep your sign-in details to yourself. You're responsible for what happens under your account and for the content you add."]),
  s("Acceptable use",["Don't use the service to:"],["break the law or anyone's rights","attack, overload or probe the service or other users","send spam or harmful content","store real personal data in the demo or the preview"]),
  s("Your data",["What you add stays yours. While Cloud is in preview it's deleted every night, so keep your own copy of anything you need. We don't sell your data."]),
  s("Open source",["The FieldOps code is published under the MIT license. That license, not these terms, governs how you use, change and run the code yourself."]),
  s("Payments",["Nothing on this site is for sale yet, and we don't charge you. Cloud Pro will have its own terms when it launches."]),
  s("No warranty and limited liability",["The service is provided without warranties of any kind. To the extent the law allows, we aren't liable for indirect or consequential losses, or for lost data in the demo or the preview."]),
  s("Changes and contact",["If these terms change, we update the date at the top of this page. Questions go through the contact page."])
 ]
}
}
idd={
"notice":{"label":"Teks contoh","body":"Halaman ini berisi teks hukum contoh. Mintalah pengacara meninjaunya sebelum Anda mengandalkannya. Isinya tentang situs ini dan demo FieldOps sesuai kenyataan."},
"updated":"Terakhir diperbarui: 12 November 2026",
"privacy":{
 "meta":id_src["privacy"]["meta"],
 "eyebrow":"Hukum",
 "title":"Kebijakan privasi",
 "lead":"Apa yang dikumpulkan situs ini dan demo langsung FieldOps, untuk apa, dan berapa lama disimpan.",
 "sections":[
  s("Siapa kami",["FieldOps dibuat dan dijalankan oleh Ahmad Izzat Maulana. Dalam kebijakan ini, \"kami\" berarti tim FieldOps. Untuk bertanya tentang data Anda, gunakan halaman kontak."]),
  s("Permintaan kontak dan demo",["Saat Anda mengirim formulir kontak atau Jadwalkan demo, kami menyimpan isian Anda: nama, alamat email, perusahaan (opsional), ukuran tim, topik, pesan, dan bahasa halaman. Kami memakainya hanya untuk membalas Anda lewat email.","Kami menyimpannya selama 12 bulan lalu menghapusnya. Kami tidak menjualnya atau membagikannya kepada siapa pun. Untuk mencegah penyalahgunaan, formulir juga menyimpan hash satu arah dari alamat IP Anda paling lama satu hari."]),
  s("Kunjungan halaman",["Kami menghitung kunjungan per halaman dan per hari, beserta domain situs yang menautkan ke kami. Hanya itu yang kami hitung."],["Tanpa cookie","Tidak ada alamat IP, pengenal perangkat, atau user agent yang disimpan","Browser yang mengirim Do Not Track atau Global Privacy Control, serta browser otomatis, tidak dihitung","Hitungan harian disimpan selama 13 bulan"]),
  s("Log server",["Seperti situs web lainnya, server kami dan Cloudflare melihat alamat IP Anda saat mengirim halaman dan memblokir penyalahgunaan. Log server disimpan sebentar lalu dirotasi."]),
  s("Demo langsung",["Demo di fieldops.tinggalpake.com memakai akun demo bersama, jadi apa pun yang Anda masukkan bisa dilihat pengunjung lain. Semua isinya dihapus setiap malam pukul 00.00 UTC. Mohon jangan memasukkan data pribadi sungguhan.","Email yang seharusnya dikirim demo ditampung di kotak masuk demo alih-alih dikirim, dan log audit demo tidak mencatat alamat IP pengunjung."]),
  s("Cookie dan penyimpanan lokal",["Situs ini tidak memasang cookie. Jika Anda memilih tema terang atau gelap, pilihan itu disimpan di penyimpanan lokal browser Anda dan tidak pernah dikirim ke kami.","Aplikasi FieldOps memakai cookie agar Anda tetap masuk dan untuk mengingat bahasa Anda."]),
  s("Tempat data Anda disimpan",["Situs, aplikasi, dan database-nya berjalan di server kami sendiri. Cloudflare berada di depannya sebagai jaringan pengiriman konten dan pelindung dari serangan, serta menangani permintaan atas nama kami."]),
  s("Hak Anda",["Anda bisa meminta salinan data yang kami simpan tentang Anda, meminta kami memperbaikinya, atau meminta kami menghapusnya. Hubungi kami lewat halaman kontak dan kami akan membalas lewat email."]),
  s("Perubahan",["Jika kebijakan ini berubah, kami memperbarui tanggal di bagian atas halaman ini."])
 ]
},
"terms":{
 "meta":id_src["terms"]["meta"],
 "eyebrow":"Hukum",
 "title":"Ketentuan layanan",
 "lead":"Contoh ketentuan untuk situs web, demo langsung, dan pratinjau cloud FieldOps.",
 "sections":[
  s("Cakupan ketentuan ini",["Ketentuan ini mencakup situs web ini, demo langsung, dan pratinjau cloud FieldOps. Kode sumber FieldOps punya lisensinya sendiri (lihat bagian 6)."]),
  s("Layanan",["Demo dan pratinjau cloud disediakan apa adanya dan tanpa biaya, untuk mencoba FieldOps. Datanya dihapus setiap malam pukul 00.00 UTC. Kami tidak menjanjikan tingkat ketersediaan apa pun, dan kami bisa mengubah atau menghentikannya kapan saja."]),
  s("Akun Anda",["Jaga kerahasiaan data masuk Anda. Anda bertanggung jawab atas apa yang terjadi di akun Anda dan atas konten yang Anda tambahkan."]),
  s("Penggunaan yang diperbolehkan",["Jangan gunakan layanan ini untuk:"],["melanggar hukum atau hak orang lain","menyerang, membebani, atau menguji celah layanan maupun pengguna lain","mengirim spam atau konten berbahaya","menyimpan data pribadi sungguhan di demo atau pratinjau"]),
  s("Data Anda",["Apa yang Anda tambahkan tetap milik Anda. Selama Cloud masih pratinjau, data dihapus setiap malam, jadi simpan salinan sendiri untuk apa pun yang Anda perlukan. Kami tidak menjual data Anda."]),
  s("Open source",["Kode FieldOps diterbitkan dengan lisensi MIT. Lisensi itulah, bukan ketentuan ini, yang mengatur cara Anda memakai, mengubah, dan menjalankan kodenya sendiri."]),
  s("Pembayaran",["Belum ada yang dijual di situs ini, dan kami tidak menagih Anda. Cloud Pro akan punya ketentuannya sendiri saat diluncurkan."]),
  s("Tanpa jaminan dan tanggung jawab terbatas",["Layanan disediakan tanpa jaminan apa pun. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung atau lanjutan, maupun atas data yang hilang di demo atau pratinjau."]),
  s("Perubahan dan kontak",["Jika ketentuan ini berubah, kami memperbarui tanggal di bagian atas halaman ini. Pertanyaan bisa disampaikan lewat halaman kontak."])
 ]
}
}
for loc,d in (("en",en),("id",idd)):
    json.dump(d,open(f"messages/{loc}/legal.json","w"),ensure_ascii=False,indent=2); open(f"messages/{loc}/legal.json","a").write("\n")
