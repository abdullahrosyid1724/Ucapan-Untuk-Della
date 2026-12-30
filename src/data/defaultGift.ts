import type { GiftConfig } from '../types/gift';

export const DEFAULT_GIFT_CONFIG: GiftConfig = {
  recipientName: 'Della Fazline',
  recipientNickname: 'Della',
  senderName: 'Rosyid',
  occasionTitle: 'Ulang Tahun',
  secretCode: 'DELLA2026',
  showCodeHint: true,
  cardHeadline: 'Selamat Ulang Tahun, Della!',
  cardSubtitle: 'Ada dunia senja kecil yang aku siapkan khusus untukmu. Buka pelan-pelan, ya.',
  mailboxTitle: 'Sepucuk surat di senja ini.',
  mailboxBody:
    'Selamat ulang tahun, Della Fazline.\n\nAku menitipkan sesuatu yang hangat di dalam rumah di ujung jalan setapak ini. Kalau pintunya terkunci, coba tengok kios buah di seberang jembatan sungai — mungkin ada sesuatu yang tertinggal di antara apel-apel merah.\n\nAku tunggu di dalam, ya.',
  npcName: 'Pak Kebun',
  npcDialogue:
    'Sore yang hangat, Della! Senja hari ini tampak lebih indah dari biasanya. Kalau sedang mencari kunci rumah, aku sempat melihat kilau keemasan di meja kios dekat jembatan sungai.',
  keyFoundTitle: 'Kunci rumah ditemukan!',
  keyFoundBody:
    'Satu kunci kuningan kecil terselip di dekat keranjang apel. Sekarang pintu rumah hangat di seberang taman bisa dibuka.',
  rosyidGreeting:
    'Akhirnya kamu sampai juga, Della. Duduk sebentar, tarik napas, dan biarkan senja menemani kita hari ini. Aku menulis surat kecil dan menyiapkan kue ulang tahun di meja buatmu.',
  scrollTitle: 'Akhirnya Kamu Sampai',
  scrollBody:
    'Hai, Della Fazline.\n\nSelamat ulang tahun. Terima kasih sudah berjalan sejauh ini, tetap menjadi pribadi yang lembut, tenang, dan penuh cahaya bahkan di hari-hari yang melelahkan.\n\nKalau diingat-ingat, hal yang paling aku syukuri bukan hanya momen-momen besarnya, melainkan cerita sederhana yang kita bagi — tawa kecil di sore hari, kopi hangat, dan cara kamu membuat setiap senja terasa lebih pulang.\n\nDi umur yang baru ini, semoga langkahmu selalu dimudahkan, doamu satu per satu menemukan jalannya, dan hatimu selalu merasa cukup dan hangat. Semoga kita masih bisa merayakan banyak ulang tahun berikutnya dengan cerita yang jauh lebih indah.',
  cakeTitle: 'Pejamkan mata. Buat sebuah harapan.',
  cakeWishPrompt:
    'Semoga semua hal baik yang kamu simpan diam-diam di dalam hati segera menemukan jalannya untuk menjadi nyata.',
  celebrationHeadline: 'Selamat ulang tahun, Della.',
  celebrationMessage:
    'Semoga dunia selalu punya cara yang lembut untuk memelukmu. Terima kasih sudah hadir dan membuat setiap hari terasa berarti.',
  photos: [
    {
      id: 'photo-1',
      title: 'Senja Paling Tenang',
      caption: 'Langitnya indah sekali sore itu, tapi yang paling ingin kuingat tetap suasana hangat duduk di sebelahmu.',
      date: 'Kenangan 01',
      imageUrl: '/src/assets/images/memory_sunset_beach_1797816047297.jpg',
    },
    {
      id: 'photo-2',
      title: 'Kopi, Kue & Lampu Senja',
      caption: 'Dua cangkir hangat, satu lilin kecil, dan obrolan yang rasanya tidak pernah ingin selesai.',
      date: 'Kenangan 02',
      imageUrl: '/src/assets/images/memory_cozy_cafe_1797816047175.jpg',
    },
    {
      id: 'photo-3',
      title: 'Jalan Taman Waktu Sore',
      caption: 'Lampu taman baru menyala saat matahari mulai tenggelam. Langkah kecil yang selalu terasa menenangkan.',
      date: 'Kenangan 03',
      imageUrl: '/src/assets/images/memory_evening_park_1797816048242.jpg',
    },
    {
      id: 'photo-4',
      title: 'Bunga & Amplop Kecil',
      caption: 'Sedikit bunga putih dan sepucuk tulisan sederhana sebagai pengingat bahwa kamu selalu pantas dirayakan.',
      date: 'Kenangan 04',
      imageUrl: '/src/assets/images/memory_flower_bouquet_1797816048148.jpg',
    },
  ],
  tracks: [
    {
      id: 'track-1',
      title: 'Love Scenario',
      artist: 'iKON',
      durationSec: 210,
      audioUrl:
        'https://github.com/abdullahrosyid1724/kumpulan-mp3/raw/refs/heads/main/iKON_-_%E2%80%98%EC%82%AC%EB%9E%91%EC%9D%84_%ED%96%88%EB%8B%A4(LOVE_SCENARIO)%E2%80%99_M_V.mp3',
      builtInMelody: 'senja_lullaby',
    },
    {
      id: 'track-2',
      title: "I'm OK",
      artist: 'iKON',
      durationSec: 216,
      audioUrl:
        "https://github.com/abdullahrosyid1724/kumpulan-mp3/raw/refs/heads/main/iKON_-_'I'M_OK'_M_V.mp3",
      builtInMelody: 'kotak_musik',
    },
    {
      id: 'track-3',
      title: 'Best Friend',
      artist: 'iKON',
      durationSec: 230,
      audioUrl:
        "https://github.com/abdullahrosyid1724/kumpulan-mp3/raw/refs/heads/main/iKON_-_'BEST_FRIEND'_FMV.mp3",
      builtInMelody: 'hujan_hangat',
    },
  ],
  notes: [
    {
      id: 'note-1',
      label: 'Catatan 01',
      title: 'Hal yang Aku Kagumi',
      body: 'Semoga kamu tidak pernah lupa betapa menenangkannya kehadiranmu. Bahkan di hari yang sibuk, kamu tetap mampu membawa suasana hangat bagi orang-orang di sekitarmu.',
    },
    {
      id: 'note-2',
      label: 'Catatan 02',
      title: 'Untuk Hari-hari Baru',
      body: 'Tidak apa-apa kalau beberapa hari terasa lambat. Kamu tidak harus terburu-buru menjadi apa pun. Nikmati setiap langkah kecilmu dengan tenang dan penuh rasa syukur.',
    },
    {
      id: 'note-3',
      label: 'Catatan 03',
      title: 'Janji Kecil di Senja',
      body: 'Kapan pun kamu lelah bercerita kepada dunia, semoga selalu ada tempat hangat untukmu pulang — lengkap dengan secangkir minuman kesukaan dan doa yang tidak pernah putus.',
    },
  ],
  avatarHijabColor: '#8d9b7c',
  avatarOutfitColor: '#f3ead8',
};

export const HIJAB_PALETTE = [
  { id: 'sage', label: 'Sage Senja', color: '#8d9b7c' },
  { id: 'dusty_rose', label: 'Mawar Teduh', color: '#c48d88' },
  { id: 'warm_mocca', label: 'Mocca Hangat', color: '#9c785c' },
  { id: 'twilight_navy', label: 'Indigo Malam', color: '#566485' },
  { id: 'cream_sand', label: 'Pasir Krem', color: '#d8c3a5' },
];

export const OUTFIT_PALETTE = [
  { id: 'oat', label: 'Krem Oat', color: '#f3ead8' },
  { id: 'terracotta', label: 'Apricot Lembut', color: '#d89b79' },
  { id: 'olive', label: 'Olive Kalem', color: '#6b7b5c' },
  { id: 'cocoa', label: 'Cokelat Tua', color: '#6c4d3b' },
  { id: 'mauve', label: 'Ungu Senja', color: '#8b6f84' },
];

export const STRIP_FRAMES = [
  { id: 'cream', label: 'Krem Senja', bg: '#f6ebd4', border: '#5c3c24', text: '#3e2718' },
  { id: 'sage', label: 'Sage Lembut', bg: '#dce3d1', border: '#46543d', text: '#2e3828' },
  { id: 'wood', label: 'Cokelat Kayu', bg: '#4e3322', border: '#2a1a10', text: '#f6e7cb' },
  { id: 'dusk', label: 'Indigo Senja', bg: '#2f324d', border: '#d9a46c', text: '#f9eedc' },
];
