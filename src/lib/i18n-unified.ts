/**
 * BaliWild i18n — Unified EN/ID Translation System
 * Single source of truth for all public copy.
 * 
 * This consolidates the previous locale.ts + i18n.ts dual system.
 * All translations live here; components import from this file only.
 */

export type Locale = 'en' | 'id';

export const LOCALES: readonly Locale[] = ['en', 'id'] as const;
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  id: 'ID',
};

export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  id: 'Indonesian',
};

const translations = {
  common: {
    loading: { en: 'Loading...', id: 'Memuat...' },
    error: { en: 'Something went wrong', id: 'Terjadi kesalahan' },
    retry: { en: 'Retry', id: 'Coba Lagi' },
    back: { en: 'Back', id: 'Kembali' },
    continue: { en: 'Continue', id: 'Lanjutkan' },
    cancel: { en: 'Cancel', id: 'Batal' },
    close: { en: 'Close', id: 'Tutup' },
    save: { en: 'Save', id: 'Simpan' },
    change: { en: 'Change', id: 'Ubah' },
    review: { en: 'Review', id: 'Review' },
    next: { en: 'Next', id: 'Lanjut' },
    spotsAvailable: { en: 'spots available', id: 'slot tersedia' },
    from: { en: 'From', id: 'Mulai dari' },
    perGuest: { en: '/guest', id: '/orang' },
    perVehicle: { en: '/vehicle', id: '/kendaraan' },
  },
  nav: {
    home: { en: 'Home', id: 'Beranda' },
    adventures: { en: 'Adventures', id: 'Petualangan' },
    about: { en: 'About', id: 'Tentang' },
    contact: { en: 'Contact', id: 'Kontak' },
    language: { en: 'Language', id: 'Bahasa' },
    currency: { en: 'Currency', id: 'Mata Uang' },
    theme: { en: 'Theme', id: 'Tema' },
    myBookings: { en: 'My Bookings', id: 'Pemesanan Saya' },
    signIn: { en: 'Sign In', id: 'Masuk' },
    categories: { en: 'Categories', id: 'Kategori' },
    explore: { en: 'Explore', id: 'Jelajahi' },
    exploreAria: { en: 'Explore activities', id: 'Jelajahi aktivitas' },
    wishlist: { en: 'Wishlists', id: 'Wishlist' },
    wishlistAria: { en: 'Your saved adventures', id: 'Petualangan tersimpan Anda' },
    search: { en: 'Search', id: 'Cari' },
    searchAria: { en: 'Search activities', id: 'Cari aktivitas' },
    trips: { en: 'Trips', id: 'Perjalanan' },
    tripsAria: { en: 'Your trips', id: 'Perjalanan Anda' },
    profile: { en: 'Profile', id: 'Profil' },
    profileAria: { en: 'User profile', id: 'Profil pengguna' },
    messages: { en: 'Messages', id: 'Pesan' },
    messagesAria: { en: 'Your messages', id: 'Pesan Anda' },
    notifications: { en: 'Notifications', id: 'Notifikasi' },
    notificationsAria: { en: 'Your notifications', id: 'Notifikasi Anda' },
    accountSettings: { en: 'Account settings', id: 'Pengaturan akun' },
    accountSettingsAria: { en: 'Account settings', id: 'Pengaturan akun' },
    languagesCurrency: { en: 'Languages & currency', id: 'Bahasa & mata uang' },
    languagesCurrencyAria: { en: 'Languages and currency settings', id: 'Pengaturan bahasa dan mata uang' },
    helpCenter: { en: 'Help Center', id: 'Pusat Bantuan' },
    helpCenterAria: { en: 'Help Center', id: 'Pusat Bantuan' },
    logOut: { en: 'Log out', id: 'Keluar' },
    logOutAria: { en: 'Log out', id: 'Keluar' },
  },
  hero: {
    tagline: { en: 'Own the wild. Adventure, booked in minutes.', id: 'Taklukkan alam liar. Petualangan, dipesan dalam hitungan menit.' },
    categories: { en: 'Bali · 9 adventure categories', id: 'Bali · 9 kategori petualangan' },
    badge: { en: '100% BALI-OWNED & OPERATED · BUILT FOR BALI', id: '100% DIMILIKI & DIOPERASIKAN WARGA BALI · UNTUK BALI' },
    book: { en: 'Discover Bali. Book Direct.', id: 'Jelajahi Bali. Pesan Langsung.' },
    own: { en: 'Guided by Locals, Priced Honestly.', id: 'Dipandu Lokal, Harga Jujur.' },
    sub: { en: "Your gateway to Bali, arranged by locals. From adventure to the island beyond, every booking supports local livelihoods and helps protect Bali's nature and traditions.", id: 'Gerbang Anda ke Bali, diatur oleh orang lokal. Dari petualangan hingga pulau di luar itu, setiap pemesanan menopang penghidupan warga Bali dan menjaga alam serta tradisi pulau ini.' },
    idrNote: { en: 'Prices in IDR · other currencies are approximate', id: 'Harga dalam IDR · mata uang lain hanya perkiraan' },
    best: { en: 'Best Sellers', id: 'Paling Dicari' },
    combos: { en: 'Adrenaline Combos', id: 'Kombinasi Adrenalin' },
    batur: { en: 'Mount Batur', id: 'Gunung Batur' },
    tubing: { en: 'River Tubing', id: 'River Tubing' },
    water: { en: 'Water Adventures', id: 'Wisata Air' },
    trekking: { en: 'Mountain Trekking', id: 'Trekking Gunung' },
    licensed: { en: 'Licensed local operators', id: 'Operator lokal berlisensi' },
    verifiedReviews: { en: 'verified reviews', id: 'ulasan terverifikasi' },
    categoriesLabel: { en: 'adventure categories in Bali', id: 'kategori petualangan di Bali' },
    searchWhere: { en: 'Where', id: 'Mau ke mana' },
    searchWhen: { en: 'When', id: 'Kapan' },
    searchGuests: { en: 'Guests', id: 'Tamu' },
    searchAnywhere: { en: 'Anywhere in Bali', id: 'Di mana saja di Bali' },
    searchAnyDate: { en: 'Any date', id: 'Tanggal bebas' },
    searchGuestOne: { en: 'guest', id: 'tamu' },
    searchGuestMany: { en: 'guests', id: 'tamu' },
    searchButton: { en: 'Search', id: 'Cari' },
    searchPlaceholder: { en: 'Search destinations or adventures…', id: 'Cari destinasi atau petualangan…' },
    searchNearby: { en: 'Nearby & popular', id: 'Terdekat & populer' },
    searchSuggested: { en: 'Suggested adventures', id: 'Petualangan pilihan' },
    searchFlexible: { en: 'Flexible dates', id: 'Tanggal fleksibel' },
    searchDone: { en: 'Done', id: 'Selesai' },
    searchMobileWhere: { en: 'Where to in Bali?', id: 'Mau ke mana di Bali?' },
    searchAdventures: { en: 'Search adventures', id: 'Cari petualangan' },
    bookingAlert: { en: 'Booking alert', id: 'Pesanan baru' },
    bookingIn: { en: 'in', id: 'di' },
  },
  trust: {
    beginner: { en: 'Beginner & Family Friendly', id: 'Ramah Pemula & Keluarga' },
    instant: { en: 'Instant confirmation', id: 'Konfirmasi instan' },
    reschedule: { en: 'Free reschedule ≥24h', id: 'Reschedule gratis ≥24 jam' },
    refund: { en: '80% refund ≥24h', id: 'Refund 80% ≥24 jam' },
    secure: { en: 'Secure checkout · VISA / QRIS', id: 'Checkout aman · VISA / QRIS' },
    reviews: { en: 'verified reviews', id: 'ulasan terverifikasi' },
    categories: { en: 'adventure categories in Bali', id: 'kategori petualangan di Bali' },
  },
  product: {
    from: { en: 'From', id: 'Mulai dari' },
    perGuest: { en: '/guest', id: '/orang' },
    duration: { en: 'Duration', id: 'Durasi' },
    location: { en: 'Location', id: 'Lokasi' },
    rating: { en: 'Rating', id: 'Penilaian' },
    reviews: { en: 'reviews', id: 'ulasan' },
    whatsIncluded: { en: "What's Included", id: 'Termasuk' },
    whatsExcluded: { en: "What's Not Included", id: 'Tidak Termasuk' },
    overview: { en: 'Overview', id: 'Ringkasan' },
    itinerary: { en: 'Itinerary', id: 'Jadwal' },
    meetingPoint: { en: 'Meeting Point', id: 'Titik Pertemuan' },
    thingsToKnow: { en: 'Things to Know', id: 'Yang Perlu Diketahui' },
    relatedAdventures: { en: 'Related Adventures', id: 'Petualangan Serupa' },
    bookNow: { en: 'Book Now', id: 'Pesan Sekarang' },
    showDates: { en: 'Show Dates', id: 'Lihat Jadwal' },
    instantConfirmation: { en: 'Instant Confirmation', id: 'Konfirmasi Instan' },
    freeCancellation: { en: 'Refundable ≥24h (80% refund)', id: 'Refund ≥24 jam (refund 80%)' },
    hotelPickupAvailable: { en: 'Hotel Pickup Available', id: 'Jemput Hotel Tersedia' },
    selectDate: { en: 'Select Date', id: 'Pilih Tanggal' },
    selectTime: { en: 'Select Time', id: 'Pilih Jam' },
    howManyTravellers: { en: 'How Many Travellers?', id: 'Berapa Orang?' },
    adults: { en: 'Adults', id: 'Dewasa' },
    children: { en: 'Children', id: 'Anak-anak' },
    totalPrice: { en: 'Total Price', id: 'Total Harga' },
    spotsAvailable: { en: 'spots available', id: 'slot tersedia' },
  },
  booking: {
    selectDate: { en: 'Select Date', id: 'Pilih Tanggal' },
    selectTime: { en: 'Select Time', id: 'Pilih Jam' },
    howManyTravellers: { en: 'How Many Travellers?', id: 'Berapa Orang?' },
    adults: { en: 'Adults', id: 'Dewasa' },
    children: { en: 'Children', id: 'Anak-anak' },
    totalPrice: { en: 'Total Price', id: 'Total Harga' },
    next: { en: 'Next', id: 'Lanjut' },
    review: { en: 'Review Booking', id: 'Review Pemesanan' },
    change: { en: 'Change', id: 'Ubah' },
    save: { en: 'Save', id: 'Simpan' },
    name: { en: 'Full Name', id: 'Nama Lengkap' },
    email: { en: 'Email', id: 'Email' },
    whatsapp: { en: 'WhatsApp', id: 'WhatsApp' },
    country: { en: 'Country', id: 'Negara' },
    hotelAddress: { en: 'Hotel/Villa Address', id: 'Alamat Hotel/Villa' },
    tba: { en: 'To be confirmed by H-1', id: 'Dikonfirmasi H-1' },
    terms: { en: 'I accept the booking terms', id: 'Saya menerima syarat pemesanan' },
    waiver: { en: 'I accept the safety waiver', id: 'Saya menerima pernyataan keselamatan' },
    selectPackage: { en: 'Select Package', id: 'Pilih Paket' },
    pickupArea: { en: 'Pickup Area', id: 'Area Jemput' },
    vehicleClass: { en: 'Vehicle Class', id: 'Kelas Kendaraan' },
    addOns: { en: 'Add-ons', id: 'Tambahan' },
  },
  payment: {
    selectMethod: { en: 'Select Payment Method', id: 'Pilih Metode Pembayaran' },
    creditCard: { en: 'Credit Card', id: 'Kartu Kredit' },
    debitCard: { en: 'Debit Card', id: 'Kartu Debit' },
    gopay: { en: 'GoPay', id: 'GoPay' },
    qris: { en: 'QRIS', id: 'QRIS' },
    bankTransfer: { en: 'Bank Transfer', id: 'Transfer Bank' },
    applePay: { en: 'Apple Pay', id: 'Apple Pay' },
    secure: { en: 'Secure Payment', id: 'Pembayaran Aman' },
    payNow: { en: 'Pay Now', id: 'Bayar Sekarang' },
    processing: { en: 'Processing...', id: 'Memproses...' },
    holdExpires: { en: 'Hold expires', id: 'Hold berakhir' },
  },
  confirmation: {
    success: { en: 'Booking Confirmed!', id: 'Pemesanan Berhasil!' },
    bookingId: { en: 'Booking ID', id: 'Kode Booking' },
    downloadPdf: { en: 'Download PDF', id: 'Unduh PDF' },
    addToWallet: { en: 'Add to Wallet', id: 'Tambah ke Wallet' },
    voucherQr: { en: 'Show this QR code at the venue', id: 'Tunjukkan kode QR ini di lokasi' },
    pending: { en: 'Awaiting payment', id: 'Menunggu pembayaran' },
    reminders: { en: 'Important reminders', id: 'Pengingat penting' },
    presentCode: { en: 'Present this booking code at the meeting point', id: 'Tunjukkan kode pemesanan ini di titik pertemuan' },
    arriveEarly: { en: 'Arrive 15 minutes before the scheduled time', id: 'Datang 15 menit sebelum jadwal' },
    bringId: { en: 'Bring a valid ID for verification', id: 'Bawa ID valid untuk verifikasi' },
    oneTimeUse: { en: 'This voucher is valid for one-time use only', id: 'Voucher ini berlaku untuk sekali penggunaan' },
  },
  refund: {
    cancelPolicy: { en: 'Cancellation Policy', id: 'Kebijakan Pembatalan' },
    cancelFee: { en: 'Cancel fee 20% (refund 80%) if cancelled ≥24h before activity', id: 'Biaya batal 20% (refund 80%) jika dibatalkan ≥24 jam sebelum aktivitas' },
    refundAmount: { en: 'Refund Amount', id: 'Jumlah Refund' },
    reschedule: { en: 'Reschedule available ≥24h before activity (free)', id: 'Reschedule tersedia ≥24 jam sebelum aktivitas (gratis)' },
    noShow: { en: 'No-show: 100% fee (0% refund)', id: 'Tidak datang: biaya 100% (refund 0%)' },
    processingTime: { en: 'Refunds processed within 3 business days', id: 'Refund diproses dalam 3 hari kerja' },
  },
  category: {
    atv: { en: 'ATV & Off-Road', id: 'ATV & Off-Road' },
    rafting: { en: 'Rafting', id: 'Rafting' },
    tubing: { en: 'River Tubing', id: 'River Tubing' },
    cycling: { en: 'Cycling', id: 'Cycling' },
    trekking: { en: 'Trekking & Hiking', id: 'Trekking & Hiking' },
    'water-sports': { en: 'Water Sports', id: 'Water Sports' },
    snorkeling: { en: 'Snorkeling & Diving', id: 'Snorkeling & Diving' },
    extreme: { en: 'Extreme Adventures', id: 'Extreme Adventures' },
    combo: { en: 'Adventure Combo Packages', id: 'Adventure Combo Packages' },
  },
  reviews: {
    verified: { en: 'verified reviews', id: 'ulasan terverifikasi' },
    writeReview: { en: 'Write a review', id: 'Tulis ulasan' },
    uploadPhotos: { en: 'Upload photos', id: 'Unggah foto' },
    rating: { en: 'Rating', id: 'Penilaian' },
    comment: { en: 'Comment', id: 'Komentar' },
    guestName: { en: 'Guest name', id: 'Nama tamu' },
    submit: { en: 'Submit review', id: 'Kirim ulasan' },
    thanks: { en: 'Thanks for your review!', id: 'Terima kasih atas ulasan Anda!' },
  },
  about: {
    navAbout: { en: 'About', id: 'Tentang' },
    eyebrow: { en: 'SUSTAINABLE LOCAL HOSPITALITY • GIANYAR, BALI', id: 'HOSPITALITAS LOKAL BERKELANJUTAN • GIANYAR, BALI' },
    heroTitle1: { en: 'Bali-Owned & Operated.', id: 'Dimiliki & Dioperasikan Warga Bali.' },
    heroTitle2: { en: 'Built by Locals, Guided with Heart.', id: 'Dibangun Warga Lokal, Dipandu dengan Hati.' },
    heroSubtitle: {
      en: 'Great travel shouldn\'t drain the island you came to love. When you book directly with BaliWild (PT Natayana Bali Tours), you skip overseas middlemen—turning your day on the river, jungle trail, or volcano into fair wages for local Balinese youth and guides, care for sacred Subak waterways, and lasting support for the village communities that welcome you.',
      id: 'Perjalanan yang bagus seharusnya tidak menguras pulau yang Anda datangi. Saat Anda memesan langsung dengan BaliWild (PT Natayana Bali Tours), Anda melewati perantara luar negeri—mengubah hari Anda di sungai, jalur hutan, atau gunung api menjadi upah yang adil bagi pemuda dan pemandu Bali, perawatan Subak yang sakral, dan dukungan berkelanjutan bagi komunitas desa yang menyambut Anda.',
    },
    heroTitle: { en: 'Every Adventure You Book Helps Keep Bali\'s Culture & Livelihoods Thriving.', id: 'Setiap Petualangan Yang Anda Pesan Membantu Menjaga Budaya & Penghidupan Bali Tetap Berkembang.' },
    primaryCta: { en: 'Book a Local-Led Adventure →', id: 'Pesan Petualangan Bertemu Lokal →' },
    primaryCtaHref: { en: '/experiences', id: '/experiences' },
    secondaryCta: { en: 'Read Our Story', id: 'Baca Cerita Kami' },
    proof1: { en: '0% Overseas OTA Cut', id: '0% Potongan OTA Luar Negeri' },
    proof1Desc: { en: 'More value stays in Bali', id: 'Lebih banyak nilai tetap di Bali' },
    proof2: { en: 'Built by Local Youth & Guides', id: 'Dibangun oleh Pemuda & Pemandu Lokal' },
    proof2Desc: { en: 'Welcoming you like family', id: 'Menyambut Anda seperti keluarga' },
    proof3: { en: 'Licensed & Insured', id: 'Berlisensi & Terasuransi' },
    proof3Desc: { en: 'PT Natayana Bali Tours', id: 'PT Natayana Bali Tours' },
    originEyebrow: { en: 'HOW BALIWILD BEGAN', id: 'BAGAIMANA BALIWILD BERMULA' },
    originTitle: { en: 'Built by Local Balinese Youth. Welcoming You Like New Family.', id: 'Dibangun oleh Pemuda Bali. Menyambut Anda Seperti Keluarga Baru.' },
    originP1: {
      en: 'BaliWild started right here in Sukawati and Ubud, Gianyar from a simple truth we saw every day on the ground: global booking platforms often turn unforgettable island adventures into cold transactions—treating travelers like booking numbers while local guides and drivers stand behind layers of middlemen.',
      id: 'BaliWild bermula tepat di sini, di Sukawati dan Ubud, Gianyar, dari sebuah kebenaran sederhana yang kami lihat setiap hari di lapangan: platform pemesanan global sering kali mengubah petualangan pulau yang tak terlupakan menjadi transaksi yang dingin—memperlakukan pelancong seperti nomor pesanan sementara pemandu dan pengemudi lokal berdiri di balik lapisan perantara.',
    },
    originP2: {
      en: 'We built BaliWild (PT Natayana Bali Tours) as a homegrown team of young Balinese guides, drivers, and coordinators who grew up beside these rivers, rice terraces, and village trails. When you travel with us, you are never treated as just another passing tourist—you are welcomed with genuine Balinese smiles, honest care, and the warmth of a new local family looking after you from pickup to drop-off.',
      id: 'Kami membangun BaliWild (PT Natayana Bali Tours) sebagai tim lokal dari para pemandu, pengemudi, dan koordinator muda Bali yang tumbuh di sisi sungai, terasering, dan jejak desa ini. Saat Anda bepergian bersama kami, Anda tidak pernah diperlakukan sebagai sekadar wisatawan lewat—Anda disambut dengan senyum Bali yang tulus, perhatian yang jujur, dan kehangatan keluarga lokal baru yang menjaga Anda dari jemput hingga antar.',
    },
    originH1: { en: 'Genuine Balinese Warmth', id: 'Kehangatan Bali yang Tulus' },
    originH1Desc: { en: 'Friendly local hosts who share real cultural stories, not scripts', id: 'Tuan rumah lokal yang ramah dan berbagi cerita budaya nyata, bukan skrip' },
    originH2: { en: 'Local Youth & Community Empowerment', id: 'Pemberdayaan Pemuda & Komunitas Lokal' },
    originH2Desc: { en: 'Creating fair, sustainable careers in Gianyar & Ubud', id: 'Menciptakan karier yang adil dan berkelanjutan di Gianyar & Ubud' },
    originH3: { en: 'One Family-Style WhatsApp Concierge', id: 'Konsierge WhatsApp Satu Keluarga' },
    originH3Desc: { en: 'Direct local care from your first question to your safe return', id: 'Perawatan lokal langsung dari pertanyaan pertama hingga pulang dengan selamat' },
    originPhotoAlt: { en: 'BaliWild team welcoming guests with genuine Balinese smiles', id: 'Tim BaliWild menyambut tamu dengan senyum Bali yang tulus' },
    location: { en: 'Sukawati & Ubud, Gianyar · Bali', id: 'Sukawati & Ubud, Gianyar · Bali' },
    ownership: { en: '100% Bali-owned · Licensed & insured locally', id: '100% dimiliki warga Bali · Berlisensi & terasuransi lokal' },
    storyEyebrow: { en: 'ROOTED IN GIANYAR’S LIVING HERITAGE', id: 'BERAKAR PADA WARISAN HIDUP GIANYAR' },
    storyTitle: { en: 'Rooted in Gianyar’s Living Heritage', id: 'Berkakar pada Warisan Hidup Gianyar' },
    storyBody: {
      en: 'The rivers, terraced valleys, and forest trails you explore in Gianyar are more than adventure tracks—they are living landscapes shaped by centuries of Balinese Subak water heritage and protected by local Banjar communities. Guided by Tri Hita Karana—harmony between people, nature, and spirit—we work hand-in-hand with village landowners, river stewards, and local drivers so tourism strengthens the social, cultural, and economic fabric of our home.',
      id: 'Sungai, lembah bertingkat, dan jalur hutan yang Anda jelajahi di Gianyar bukan sekadar jalur petualangan—melainkan lanskap hidup yang dibentuk oleh warisan air Subak Bali selama berabad-abad dan dijaga oleh komunitas Banjar setempat. Berpedoman pada Tri Hita Karana—keselarasan antara manusia, alam, dan roh—kami bekerja sama dengan pemilik lahan desa, penjaga sungai, dan pengemudi lokal agar pariwisata memperkuat tatanan sosial, budaya, dan ekonomi kampung halaman kami.',
    },
    commitmentsEyebrow: { en: 'WHY LOCAL OWNERSHIP MATTERS', id: 'MENGAPA KEPEMILIKAN LOKAL PENTING' },
    commitmentsTitle: { en: 'Three commitments behind every booking', id: 'Tiga komitmen di balik setiap pemesanan' },
    c1Title: { en: 'Fair Local Livelihoods', id: 'Mata Pencaharian Lokal yang Adil' },
    c1Body: {
      en: 'River guides, ATV instructors, and Balinese drivers are paid fairly under direct local agreements—without a 20–30% commission cut leaving the island.',
      id: 'Pemandu sungai, instruktur ATV, dan pengemudi Bali dibayar adil melalui perjanjian langsung dengan operator lokal—tanpa potongan komisi 20–30% yang keluar dari pulau.',
    },
    c2Title: { en: 'Safety & Gear Reinvestment', id: 'Keselamatan & Reinvestasi Perlengkapan' },
    c2Body: {
      en: 'Direct bookings fund certified helmets, life jackets, fleet maintenance, participant insurance, and our Digital Waiver system before every trip.',
      id: 'Pemesanan langsung mendanai helm bersertifikat, rompi penyelamat, perawatan armada, asuransi peserta, dan sistem Digital Waiver sebelum setiap perjalanan.',
    },
    c3Title: { en: 'Tri Hita Karana & Banjar Stewardship', id: 'Tri Hita Karana & Peran Banjar' },
    c3Body: {
      en: 'We coordinate directly with local Banjar communities to respect sacred sites, maintain village trails, and keep the Ayung and Pakerisan river corridors clean.',
      id: 'Kami berkoordinasi langsung dengan komunitas Banjar setempat untuk menghormati situs suci, merawat jalur desa, dan menjaga kebersihan koridor sungai Ayung dan Pakerisan.',
    },
    credentialsEyebrow: { en: 'VERIFIED ON THE GROUND', id: 'TERVERIFIKASI DI LAPANGAN' },
    credentialsTitle: { en: 'Licensed Operations & Safety Credentials', id: 'Operasi Berlisensi & Kredensial Keselamatan' },
    cred1Title: { en: 'Registered Bali Entity', id: 'Badan Usaha Terdaftar di Bali' },
    cred1Body: {
      en: 'Operated directly by PT Natayana Bali Tours (NIB licensed & covered by Public Liability Insurance).',
      id: 'Dioperasikan langsung oleh PT Natayana Bali Tours (berlisensi NIB & tercakup dalam Asuransi Liabilitas Publik).',
    },
    cred2Title: { en: 'Gianyar Dispatch & Fleet', id: 'Dispatch & Armada Gianyar' },
    cred2Body: {
      en: 'Coordinated directly from Sukawati/Ubud with vetted local drivers and inspected gear.',
      id: 'Dikoordinasikan langsung dari Sukawati/Ubud dengan pengemudi lokal terverifikasi dan perlengkapan yang diperiksa.',
    },
    cred3Title: { en: 'Transparent Logistics', id: 'Logistik Transparan' },
    cred3Body: {
      en: 'Honest meeting points, clear age/safety guidelines, and instant digital e-vouchers.',
      id: 'Titik kumpul yang jujur, pedoman usia/keselamatan yang jelas, dan e-voucher digital instan.',
    },
    credImageAlt: { en: 'BaliWild local guides and fleet in the field', id: 'Pemandu dan armada lokal BaliWild di lapangan' },
    compareEyebrow: { en: 'BOOK DIRECT VS. THIRD-PARTY RESELLERS', id: 'PESAN LANGSUNG VS. PENJUAL PIHAK KETIGA' },
    compareTitle: { en: 'Book Direct vs. Third-Party Resellers', id: 'Pesan Langsung vs. Penjual Pihak Ketiga' },
    compare1Aspect: { en: 'Honest Direct Pricing', id: 'Harga Langsung yang Jujur' },
    compare1Direct: { en: 'Direct operator rates with zero 20–30% overseas OTA commission markups.', id: 'Tarif langsung dari operator tanpa mark-up komisi OTA luar negeri 20–30%.' },
    compare1Ota: { en: '20–30% deducted from your booking value by foreign intermediaries.', id: '20–30% dipotong dari nilai pemesanan Anda oleh perantara luar negeri.' },
    compare2Aspect: { en: 'On-Ground Ubud Support', id: 'Dukungan Lapangan Ubud' },
    compare2Direct: { en: 'Direct WhatsApp & email coordination with our Gianyar operations team (support@baliwild.com).', id: 'Koordinasi WhatsApp & email langsung dengan tim operasional kami di Gianyar (support@baliwild.com).' },
    compare2Ota: { en: 'Overseas call centers disconnected from Bali field conditions.', id: 'Pusat panggilan luar negeri yang terputus dari kondisi lapangan Bali.' },
    compare3Aspect: { en: 'Flexible Trip Logistics', id: 'Logistik Perjalanan Fleksibel' },
    compare3Direct: { en: 'Choose Self-Drive (Meet at Basecamp) or transparent zone-based hotel transfers.', id: 'Pilih Self-Drive (bertemu di basecamp) atau transfer hotel berbasis zona yang transparan.' },
    compare3Ota: { en: 'Rigid reseller packages with limited pickup customization.', id: 'Paket penjual kembali yang kaku dengan pilihan penjemputan terbatas.' },
    directLabel: { en: 'BaliWild · Direct', id: 'BaliWild · Langsung' },
    otaLabel: { en: 'Third-Party Platforms', id: 'Platform Pihak Ketiga' },
    priceBreakdownLink: { en: 'See exact IDR/USD price breakdown →', id: 'Lihat rincian harga IDR/USD secara pasti →' },
    ctaTitle: { en: 'Ready to keep your adventure in Bali?', id: 'Siap menjaga petualangan Anda tetap di Bali?' },
    ctaBody: {
      en: 'Choose from guided ATV, rafting, tubing, trekking and more — operated locally, confirmed instantly.',
      id: 'Pilih ATV, rafting, tubing, trekking, dan lainnya bersama pemandu lokal — dioperasikan warga setempat, dikonfirmasi seketika.',
    },
    ctaButton: { en: 'Explore Guided Adventures', id: 'Jelajahi Petualangan Berpemandu' },
    ctaQuestion: { en: 'Questions before booking? Chat our Ubud operations team on WhatsApp or email {email}.', id: 'Pertanyaan sebelum memesan? Chat tim operasional Ubud kami via WhatsApp atau email {email}.' },
  },
  legal: {
    terms: { en: 'Terms of Service', id: 'Syarat Layanan' },
    privacy: { en: 'Privacy Policy', id: 'Kebijakan Privasi' },
    waiver: { en: 'Safety Waiver', id: 'Pernyataan Keselamatan' },
  },
  error: {
    notFound: {
      title: { en: 'Page Not Found', id: 'Halaman Tidak Ditemukan' },
      description: { en: "Sorry, we couldn't find the page you're looking for.", id: 'Maaf, kami tidak menemukan halaman yang Anda cari.' },
    },
    generic: {
      title: { en: 'Something went wrong', id: 'Terjadi kesalahan' },
      description: { en: 'Sorry, something went wrong on our end. Our team has been notified.', id: 'Maaf, ada yang tidak beres di sisi kami. Tim kami sudah mendapat notifikasi.' },
    },
  },
} as const;

// Extract namespaces and keys for type safety
export type TranslationNamespace = keyof typeof translations;
export type TranslationKey<NS extends TranslationNamespace> = keyof typeof translations[NS];

/**
 * Get translation for a given namespace and key.
 * Falls back to English if locale or key not found.
 */
export function t(
  locale: Locale,
  namespace: TranslationNamespace,
  key: string
): string {
  const ns = translations[namespace];
  if (ns && Object.prototype.hasOwnProperty.call(ns, key)) {
    const translation = ns[key as keyof typeof ns] as Record<Locale, string>;
    return translation[locale] ?? translation.en;
  }
  return String(key);
}

/**
 * Get all translations for a namespace in a specific locale.
 * Useful for components that need multiple keys from the same namespace.
 */
export function getNamespace(locale: Locale, namespace: TranslationNamespace): Record<string, string> {
  const ns = translations[namespace];
  const result: Record<string, string> = {};
  for (const key of Object.keys(ns)) {
    const translation = ns[key as keyof typeof ns] as Record<Locale, string>;
    result[key] = translation[locale] ?? translation.en ?? key;
  }
  return result;
}

/**
 * Format price according to locale/currency.
 */
export function formatPrice(amount: number, currency: string = 'IDR', locale: Locale = 'en'): string {
  const formatterLocale = locale === 'id' ? 'id-ID' : 'en-US';
  return new Intl.NumberFormat(formatterLocale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date according to locale.
 */
export function formatDate(date: Date, locale: Locale = 'en'): string {
  return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format long date according to locale.
 */
export function formatLongDate(date: Date, locale: Locale = 'en'): string {
  return date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Format a date and time according to locale.
 */
export function formatDateTime(date: Date, locale: Locale = 'en'): string {
  return date.toLocaleString(locale === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Mapping from old flat keys (e.g., "heroBadge") to new namespace/key format ("hero", "badge").
 * This maintains backward compatibility with components using the old flat key format.
 */
const LEGACY_KEY_MAP: Record<string, [string, string]> = {
  // Header
  headerTagline: ['hero', 'tagline'],
  // Hero section
  heroTagline: ['hero', 'tagline'],
  heroCategories: ['hero', 'categories'],
  heroBadge: ['hero', 'badge'],
  heroBook: ['hero', 'book'],
  heroOwn: ['hero', 'own'],
  heroSub: ['hero', 'sub'],
  heroIdrNote: ['hero', 'idrNote'],
  heroBest: ['hero', 'best'],
  heroCombos: ['hero', 'combos'],
  heroBatur: ['hero', 'batur'],
  heroTubing: ['hero', 'tubing'],
  heroWater: ['hero', 'water'],
  heroTrekking: ['hero', 'trekking'],
  heroLicensed: ['hero', 'licensed'],
  heroVerifiedReviews: ['hero', 'verifiedReviews'],
  heroCategoriesLabel: ['hero', 'categoriesLabel'],
  heroSearchWhere: ['hero', 'searchWhere'],
  heroSearchAnywhere: ['hero', 'searchAnywhere'],
  heroSearchWhen: ['hero', 'searchWhen'],
  heroSearchAnyDate: ['hero', 'searchAnyDate'],
  heroSearchGuests: ['hero', 'searchGuests'],
  heroSearchGuestOne: ['hero', 'searchGuestOne'],
  heroSearchGuestMany: ['hero', 'searchGuestMany'],
  heroSearchButton: ['hero', 'searchButton'],
  heroSearchPlaceholder: ['hero', 'searchPlaceholder'],
  heroSearchNearby: ['hero', 'searchNearby'],
  heroSearchSuggested: ['hero', 'searchSuggested'],
  heroSearchFlexible: ['hero', 'searchFlexible'],
  heroSearchDone: ['hero', 'searchDone'],
  heroSearchMobileWhere: ['hero', 'searchMobileWhere'],
  heroSearchAdventures: ['hero', 'searchAdventures'],
  heroBookingAlert: ['hero', 'bookingAlert'],
  heroBookingIn: ['hero', 'bookingIn'],
  
  // Trust section
  trustBeginner: ['trust', 'beginner'],
  trustInstant: ['trust', 'instant'],
  trustReschedule: ['trust', 'reschedule'],
  trustRefund: ['trust', 'refund'],
  trustSecure: ['trust', 'secure'],
  trustReviews: ['trust', 'reviews'],
  trustCategories: ['trust', 'categories'],
  
  // Search section (legacy flat keys)
  searchWhere: ['hero', 'searchWhere'],
  searchAnywhere: ['hero', 'searchAnywhere'],
  searchWhen: ['hero', 'searchWhen'],
  searchAnyDate: ['hero', 'searchAnyDate'],
  searchGuests: ['hero', 'searchGuests'],
  searchGuestOne: ['hero', 'searchGuestOne'],
  searchGuestMany: ['hero', 'searchGuestMany'],
  searchButton: ['hero', 'searchButton'],
  searchPlaceholder: ['hero', 'searchPlaceholder'],
  searchNearby: ['hero', 'searchNearby'],
  searchSuggested: ['hero', 'searchSuggested'],
  searchFlexible: ['hero', 'searchFlexible'],
  searchDone: ['hero', 'searchDone'],
  searchMobileWhere: ['hero', 'searchMobileWhere'],
  searchAdventures: ['hero', 'searchAdventures'],
}

/**
 * Compatibility function matching the old translate API.
 * Takes a locale and a dot-notation key (e.g., "hero.tagline") OR old flat key (e.g., "heroBadge")
 * and returns the translation. Falls back to English if locale or key not found.
 */
export function translate(locale: Locale, key: string): string {
  // First check if it's a legacy flat key
  if (LEGACY_KEY_MAP[key]) {
    const [namespace, translationKey] = LEGACY_KEY_MAP[key];
    const ns = translations[namespace as keyof typeof translations];
    if (ns && Object.prototype.hasOwnProperty.call(ns, translationKey)) {
      const translation = ns[translationKey as keyof typeof ns] as Record<Locale, string>;
      return translation[locale] ?? translation.en;
    }
  }
  
  // Then check for dot-notation format (namespace.key)
  const [namespace, ...keyParts] = key.split('.');
  const translationKey = keyParts.join('.');
  
  if (!(namespace in translations)) {
    return key;
  }
  
  const ns = translations[namespace as keyof typeof translations];
  if (ns && Object.prototype.hasOwnProperty.call(ns, translationKey)) {
    const translation = ns[translationKey as keyof typeof ns] as Record<Locale, string>;
    return translation[locale] ?? translation.en;
  }
  
  return key;
}

