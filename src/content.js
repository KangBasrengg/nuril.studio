// Shared, language-independent site data (also used for SEO metadata in layout.tsx)
export const siteConfig = {
  brand: "NURIL.STUDIO",
  ownerName: "Muhammad Nuril Huda Maulani",
  email: "muhammadnuril155@gmail.com",
  github: "https://github.com/KangBasrengg",
  instagram: "https://instagram.com/nerf.cinnn",
  threads: "https://www.threads.net/@nerf.cinnn",
  linkedin:
    "https://www.linkedin.com/in/muhammad-nuril-huda-maulani-9b2102342/",
  title: "NURIL.STUDIO — Full-Stack Software Engineer",
  description:
    "Portfolio of Muhammad Nuril Huda Maulani, a Full-Stack Software Engineer building web and mobile products end to end with Laravel, React, Next.js, React Native, and AI integration.",
  url: "https://nuril-studio.vercel.app",
};

export const languages = [
  { code: "en", label: "EN" },
  { code: "id", label: "ID" },
];

// Project data that does not change between languages.
// `link` = primary button, `repo` = optional extra GitHub button ("" to hide).
const projectBase = [
  {
    id: 1,
    title: "Kolaris HR Suite",
    year: "2026",
    image: "/projects/kolaris.jpg",
    link: "#",
    repo: "",
    tags: ["React Native", "Laravel", "PostgreSQL", "Sentry"],
  },
  {
    id: 6,
    title: "Anti-Slop",
    year: "2026",
    image: "/projects/anti-slop.jpg",
    link: "https://github.com/miqdadbadjuber/anti-slop",
    repo: "",
    tags: ["Python", "Node.js", "MCP", "CLI"],
  },
  {
    id: 5,
    title: "Luna",
    year: "2026",
    image: "/projects/luna.jpg",
    link: "https://github.com/miqdadbadjuber/luna",
    repo: "",
    tags: ["Python", "FastAPI", "FFmpeg", "Whisper"],
  },
  {
    id: 2,
    title: "AI Interview Platform",
    year: "2026",
    image: "/projects/project-1.jpg",
    link: "https://github.com/KangBasrengg/nuril-platform-engineering",
    repo: "",
    tags: ["Ruby on Rails", "React", "TypeScript", "GitHub Actions"],
  },
  {
    id: 3,
    title: "Hoodtech",
    year: "2026",
    image: "/projects/hoodtech.jpg",
    link: "https://hoodtech.my.id",
    repo: "https://github.com/KangBasrengg/hoodtech",
    tags: ["Next.js", "TypeScript", "Framer Motion", "Tailwind CSS"],
  },
  {
    id: 4,
    title: "KonsultanAI",
    year: "2025",
    image: "/projects/konsultanai.jpg",
    link: "https://konsultan-ai.com",
    repo: "",
    tags: ["Next.js", "OpenAI", "Supabase", "Midtrans"],
  },
];

// Per-language project copy, matched to projectBase by id
const projectCopy = {
  en: {
    1: {
      imageAlt: "Kolaris HR Suite admin dashboard next to the mobile attendance app",
      category: "Mobile & Web App",
      desc: "HR attendance app for iOS and Android plus a connected project management platform. Payroll, payslips, leave policies, and AI features, shipped to the App Store and Google Play.",
      linkNote: "Client Work · Private",
    },
    2: {
      imageAlt: "Dark analytics dashboard illustrating the AI Interview Platform project",
      category: "Product Engineering",
      desc: "Audited, hardened, and released a two-service AI interview platform. Fixed P0 and P1 defects across the stack, added RSpec and Vitest quality nets, and shipped v1.0.0 behind a CI release gate.",
      linkNote: "",
    },
    3: {
      imageAlt: "Hoodtech agency website with a terminal-style homepage",
      category: "Agency Website",
      desc: "Terminal-themed website for my software agency, with animated typing, scroll-spy navigation, bilingual copy, and a working contact form.",
      linkNote: "",
    },
    4: {
      imageAlt: "KonsultanAI homepage, an AI legal assistant for Indonesian law",
      category: "AI SaaS",
      desc: "AI legal assistant for Indonesian law, built from zero to live production. Midtrans subscription billing, AI token and quota logic, and Supabase auth.",
      linkNote: "",
    },
    5: {
      imageAlt: "Luna homepage, a local-first video downloader and AI clipper",
      category: "Open Source Contributor",
      desc: "Contributor to a local-first video downloader and AI clipper with 400+ GitHub stars. Six merged pull requests: added Kick support, livestream chat signals, and a network proxy, cut local Whisper memory on a nearly 4-hour video from about 11 GB to under 1 GB, and fixed broken installs.",
      linkNote: "",
    },
    6: {
      imageAlt: "Anti-Slop homepage with the headline Rules for AI coding agents",
      category: "Open Source Contributor",
      desc: "Contributor to a rulebook that keeps AI coding agents from producing generic UI, copy, and code, with 11,000+ GitHub stars. Three merged pull requests: fixed an MCP server crash, a false pass in the pixel diff, and skill updates that could break an install.",
      linkNote: "",
    },
  },
  id: {
    1: {
      imageAlt: "Dashboard admin Kolaris HR Suite di samping aplikasi absensi mobile",
      category: "Aplikasi Mobile & Web",
      desc: "Aplikasi absensi HR untuk iOS dan Android beserta platform manajemen proyek yang terhubung. Payroll, slip gaji, aturan cuti, dan fitur AI, rilis di App Store dan Google Play.",
      linkNote: "Proyek Klien · Privat",
    },
    2: {
      imageAlt: "Dashboard analitik gelap sebagai ilustrasi proyek AI Interview Platform",
      category: "Product Engineering",
      desc: "Mengaudit, memperkuat, dan merilis platform AI interview dua layanan. Memperbaiki defect P0 dan P1 di seluruh stack, menambah quality net RSpec dan Vitest, dan merilis v1.0.0 lewat CI release gate.",
      linkNote: "",
    },
    3: {
      imageAlt: "Website agensi Hoodtech dengan halaman utama bergaya terminal",
      category: "Website Agensi",
      desc: "Website bertema terminal untuk agensi software saya, dengan animasi mengetik, navigasi scroll-spy, konten dua bahasa, dan form kontak yang berfungsi.",
      linkNote: "",
    },
    4: {
      imageAlt: "Halaman utama KonsultanAI, asisten hukum AI untuk hukum Indonesia",
      category: "AI SaaS",
      desc: "Asisten hukum AI untuk hukum Indonesia, dibangun dari nol sampai live production. Langganan via Midtrans, logika token dan kuota AI, serta auth Supabase.",
      linkNote: "",
    },
    5: {
      imageAlt: "Halaman utama Luna, video downloader dan AI clipper local-first",
      category: "Kontributor Open Source",
      desc: "Kontributor di video downloader dan AI clipper local-first dengan 400+ bintang GitHub. Enam pull request sudah di-merge: menambah dukungan Kick, sinyal chat livestream, dan proxy jaringan, memangkas memori Whisper lokal pada video hampir 4 jam dari sekitar 11 GB ke di bawah 1 GB, dan memperbaiki instalasi yang rusak.",
      linkNote: "",
    },
    6: {
      imageAlt: "Halaman utama Anti-Slop dengan judul Rules for AI coding agents",
      category: "Kontributor Open Source",
      desc: "Kontributor di kumpulan aturan agar AI coding agent tidak menghasilkan UI, teks, dan kode generik, dengan 11.000+ bintang GitHub. Tiga pull request sudah di-merge: memperbaiki crash server MCP, pixel diff yang salah lolos, dan pembaruan skill yang bisa merusak instalasi.",
      linkNote: "",
    },
  },
};

const buildProjects = (lang) =>
  projectBase.map((p) => ({ ...p, ...projectCopy[lang][p.id] }));

export const dictionaries = {
  en: {
    nav: {
      navLinks: [
        { label: "About", href: "#about" },
        { label: "Works", href: "#works" },
        { label: "Services", href: "#services" },
        { label: "Contact", href: "#contact" },
      ],
      ctaLabel: "Let's Talk",
      githubLabel: "GitHub",
      menuLabel: "Menu",
      closeLabel: "Close",
      languageLabel: "Language",
    },
    seo: {
      title: "Website, Web & Mobile App Developer | NURIL.STUDIO",
      description:
        "Websites, web apps, business systems, and mobile apps by Muhammad Nuril Huda Maulani, a full-stack engineer in Indonesia. Open to remote projects.",
    },
    hero: {
      titleLine1: "FULL-STACK",
      titleLine2: "ENGINEER",
      subtitle: "WEBSITES, WEB APPS & MOBILE APPS",
    },
    about: {
      sectionLabel: "About Me",
      backgroundImage: "/starry-night.jpg",
      backgroundAlt: "Monochrome Starry Night texture background",
      role: "Full-Stack Software Engineer",
      tagline: "I build and ship web and mobile products end to end.",
      description:
        "From database design and backend business logic to polished UI and production deployment. I work across Laravel, React, Next.js, and React Native, and I integrate AI features that people actually use. Based in Semarang, Indonesia (GMT+7), open to remote.",
      timelineTitle: "WHERE I'VE BEEN",
      timeline: [
        {
          year: "Oct 2026 - Now",
          title: "Software Engineer, Kolaris.co",
          desc: "Own an HR attendance mobile app (iOS & Android) and its project management web platform. Build payroll, payslip, and leave logic, integrate AI features, and mentor interns.",
        },
        {
          year: "2025 - Now",
          title: "Founder, KonsultanAI",
          desc: "Built an AI legal assistant SaaS from concept to production, with Midtrans subscription billing and token-based quotas.",
        },
        {
          year: "2025 - Now",
          title: "Founder, Hoodtech",
          desc: "Run a small agency designing and building websites, UI, and brand identities for clients.",
        },
      ],
    },
    worksSection: {
      label: "Selected Works",
      title: "Projects",
      dragHint: "Drag or scroll horizontally",
      ctaLabel: "View Project",
      repoLabel: "Source code on GitHub",
      soonLabel: "Coming Soon",
      prevLabel: "Previous project",
      nextLabel: "Next project",
    },
    projects: buildProjects("en"),
    servicesSection: {
      label: "What I Do",
      title: "Services",
      exampleLabel: "Example",
    },
    services: [
      {
        title: "Websites & Landing Pages",
        desc: "Fast, responsive websites that explain what you offer and make it easy to contact you.",
        items: [
          "Landing pages",
          "Company profile websites",
          "Redesigns of existing websites",
          "UI design and brand identity",
        ],
        example: "Hoodtech",
        stack: ["Next.js", "Tailwind CSS", "Figma"],
        note: "",
      },
      {
        title: "Web Apps & SaaS",
        desc: "Custom web platforms, from database design to deployment and monitoring.",
        items: [
          "Custom web apps and dashboards",
          "SaaS products with subscriptions",
          "User accounts and access roles",
          "REST APIs and integrations",
        ],
        example: "KonsultanAI",
        stack: ["Laravel", "React", "Next.js", "PostgreSQL", "Supabase"],
        note: "",
      },
      {
        title: "Business Systems",
        desc: "Internal systems shaped around how your team already works.",
        items: [
          "HR: attendance, leave, payroll, payslips",
          "Project management and tickets",
          "Custom CRM: contacts, pipeline, follow-ups",
          "ERP modules: approvals, stock, reports",
        ],
        example: "Kolaris HR Suite",
        stack: ["Laravel", "React", "PostgreSQL"],
        note: "CRM and ERP are built to order. The portfolio has no CRM or ERP example yet, and ERP means separate modules, not a full SAP-scale suite.",
      },
      {
        title: "Mobile Apps",
        desc: "Android and iOS apps from one React Native codebase, through to store release.",
        items: [
          "Android and iOS apps",
          "Apps connected to your web system",
          "App Store and Google Play releases",
          "Error monitoring after launch",
        ],
        example: "Kolaris HR Suite",
        stack: ["React Native", "Laravel", "Sentry"],
        note: "",
      },
      {
        title: "AI & Payments",
        desc: "AI features and online payments, for a new product or one you already run.",
        items: [
          "AI assistants and chatbots",
          "AI features in existing apps",
          "Subscription payments with Midtrans",
          "Token and usage quotas",
        ],
        example: "KonsultanAI",
        stack: ["OpenAI API", "Gemini API", "Midtrans"],
        note: "",
      },
    ],
    chat: {
      open: "Ask about services",
      title: "Nuril's assistant",
      close: "Close chat",
      greeting: "Hi! I'm an AI assistant. Ask me what Nuril can build for you.",
      notice: "AI assistant (Google Gemini), it can make mistakes. Only Nuril confirms prices and schedules. Please don't share sensitive data. Your country is detected only to prefill the email draft.",
      placeholder: "Type your question",
      send: "Send",
      typing: "Typing…",
      email: "Email Nuril",
      emailSubject: "Project inquiry from nuril.studio",
      emailIntro: "Hi Nuril, this is what I asked in the website chat:",
      emailFields: {
        location: "Country / business location",
        currency: "Payment currency (IDR / USD / other)",
        budget: "Estimated budget",
        deadline: "Target completion",
      },
      emailDetected: "(filled in from your connection, please correct if wrong)",
      error: "I can't answer right now. Please email Nuril directly.",
      rateLimited: "You've sent a lot of messages. Please try again in a few minutes, or email Nuril directly.",
      faqs: [
        {
          q: "What services are available?",
          a: "Nuril builds websites and landing pages, web apps and SaaS, business systems (HR, project management, CRM, ERP modules), Android and iOS apps, and AI and payment integrations. Which one is closest to what you need?",
        },
        {
          q: "Can you build a CRM or ERP?",
          a: "Yes, both are built to order. ERP is done per module, such as approvals, stock, or reports, not as a full SAP-scale suite. The portfolio has no CRM or ERP example yet, but Nuril has worked on HR and project management systems. How many people would use it, and which feature matters most?",
        },
        {
          q: "Can you build a mobile app?",
          a: "Yes, for Android and iOS with React Native, including App Store and Google Play releases. One example is Kolaris HR Suite. What should the app do?",
        },
        {
          q: "How much does it cost?",
          a: "It depends on the features, so I can't give a number here. Tell me what you want to build, which features are required, and your budget, then send it to Nuril for a quote.",
        },
        {
          q: "Can I get a discount?",
          a: "Only Nuril can confirm discounts. Tell me what you want to build, which features are required, and your budget, then send it to Nuril to discuss.",
        },
      ],
    },
    contactSection: {
      label: "Get In Touch",
      titleLine1: "Let's build",
      titleLine2: "something.",
      description: "Hiring, a project, or just an idea? Send me an email.",
    },
  },
  id: {
    nav: {
      navLinks: [
        { label: "Tentang", href: "#about" },
        { label: "Karya", href: "#works" },
        { label: "Layanan", href: "#services" },
        { label: "Kontak", href: "#contact" },
      ],
      ctaLabel: "Hubungi Saya",
      githubLabel: "GitHub",
      menuLabel: "Menu",
      closeLabel: "Tutup",
      languageLabel: "Bahasa",
    },
    seo: {
      title: "Jasa Pembuatan Website & Aplikasi | NURIL.STUDIO",
      description:
        "Jasa pembuatan website, web app, sistem bisnis, dan aplikasi mobile oleh Muhammad Nuril Huda Maulani, full-stack engineer di Semarang. Bisa remote.",
    },
    hero: {
      titleLine1: "FULL-STACK",
      titleLine2: "ENGINEER",
      subtitle: "JASA PEMBUATAN WEBSITE & APLIKASI",
    },
    about: {
      sectionLabel: "Tentang Saya",
      backgroundImage: "/starry-night.jpg",
      backgroundAlt: "Latar tekstur Starry Night monokrom",
      role: "Full-Stack Software Engineer",
      tagline: "Saya membangun dan merilis produk web dan mobile dari awal sampai akhir.",
      description:
        "Dari desain database dan logika bisnis backend sampai UI yang rapi dan deployment ke production. Saya bekerja dengan Laravel, React, Next.js, dan React Native, serta mengintegrasikan fitur AI yang benar-benar dipakai. Berbasis di Semarang, Indonesia (GMT+7), terbuka untuk remote.",
      timelineTitle: "PERJALANAN SAYA",
      timeline: [
        {
          year: "Okt 2026 - Sekarang",
          title: "Software Engineer, Kolaris.co",
          desc: "Memegang aplikasi mobile absensi HR (iOS & Android) dan platform web manajemen proyeknya. Membangun logika payroll, slip gaji, dan cuti, mengintegrasikan fitur AI, dan membimbing intern.",
        },
        {
          year: "2025 - Sekarang",
          title: "Founder, KonsultanAI",
          desc: "Membangun SaaS asisten hukum AI dari konsep sampai production, dengan langganan Midtrans dan kuota berbasis token.",
        },
        {
          year: "2025 - Sekarang",
          title: "Founder, Hoodtech",
          desc: "Menjalankan agensi kecil yang mendesain dan membangun website, UI, dan identitas brand untuk klien.",
        },
      ],
    },
    worksSection: {
      label: "Karya Pilihan",
      title: "Proyek",
      dragHint: "Geser atau scroll ke samping",
      ctaLabel: "Lihat Proyek",
      repoLabel: "Source code di GitHub",
      soonLabel: "Segera Hadir",
      prevLabel: "Proyek sebelumnya",
      nextLabel: "Proyek berikutnya",
    },
    projects: buildProjects("id"),
    servicesSection: {
      label: "Yang Saya Kerjakan",
      title: "Layanan",
      exampleLabel: "Contoh",
    },
    services: [
      {
        title: "Website & Landing Page",
        desc: "Website cepat dan responsif yang menjelaskan penawaran Anda dan memudahkan orang menghubungi Anda.",
        items: [
          "Landing page",
          "Website company profile",
          "Desain ulang website lama",
          "Desain UI dan identitas brand",
        ],
        example: "Hoodtech",
        stack: ["Next.js", "Tailwind CSS", "Figma"],
        note: "",
      },
      {
        title: "Web App & SaaS",
        desc: "Platform web custom, dari desain database sampai deployment dan monitoring.",
        items: [
          "Web app dan dashboard custom",
          "Produk SaaS dengan langganan",
          "Akun pengguna dan hak akses",
          "REST API dan integrasi",
        ],
        example: "KonsultanAI",
        stack: ["Laravel", "React", "Next.js", "PostgreSQL", "Supabase"],
        note: "",
      },
      {
        title: "Sistem Bisnis",
        desc: "Sistem internal yang mengikuti cara kerja tim Anda.",
        items: [
          "HR: absensi, cuti, payroll, slip gaji",
          "Manajemen proyek dan tiket",
          "CRM custom: kontak, pipeline, follow-up",
          "Modul ERP: approval, stok, laporan",
        ],
        example: "Kolaris HR Suite",
        stack: ["Laravel", "React", "PostgreSQL"],
        note: "CRM dan ERP dibuat sesuai pesanan. Portofolio ini belum punya contoh CRM atau ERP, dan ERP dikerjakan per modul, bukan paket lengkap sekelas SAP.",
      },
      {
        title: "Aplikasi Mobile",
        desc: "Aplikasi Android dan iOS dari satu codebase React Native, sampai rilis ke store.",
        items: [
          "Aplikasi Android dan iOS",
          "Aplikasi yang terhubung ke sistem web Anda",
          "Rilis ke App Store dan Google Play",
          "Pemantauan error setelah rilis",
        ],
        example: "Kolaris HR Suite",
        stack: ["React Native", "Laravel", "Sentry"],
        note: "",
      },
      {
        title: "AI & Pembayaran",
        desc: "Fitur AI dan pembayaran online, untuk produk baru atau yang sudah berjalan.",
        items: [
          "Asisten AI dan chatbot",
          "Fitur AI di aplikasi yang sudah ada",
          "Pembayaran langganan dengan Midtrans",
          "Kuota token dan pemakaian",
        ],
        example: "KonsultanAI",
        stack: ["OpenAI API", "Gemini API", "Midtrans"],
        note: "",
      },
    ],
    chat: {
      open: "Tanya soal layanan",
      title: "Asisten Nuril",
      close: "Tutup chat",
      greeting: "Halo! Saya asisten AI. Silakan tanya apa yang bisa Nuril buat untuk Anda.",
      notice: "Asisten AI (Google Gemini), bisa keliru. Harga dan jadwal resmi hanya dari Nuril. Jangan kirim data sensitif. Negara Anda dideteksi hanya untuk mengisi draf email.",
      placeholder: "Tulis pertanyaan Anda",
      send: "Kirim",
      typing: "Mengetik…",
      email: "Kirim ke Nuril",
      emailSubject: "Pertanyaan proyek dari nuril.studio",
      emailIntro: "Halo Nuril, ini yang saya tanyakan di chat website:",
      emailFields: {
        location: "Negara / lokasi bisnis",
        currency: "Mata uang pembayaran (IDR / USD / lainnya)",
        budget: "Perkiraan budget",
        deadline: "Target selesai",
      },
      emailDetected: "(terisi dari koneksi Anda, silakan ubah jika salah)",
      error: "Saya belum bisa menjawab sekarang. Silakan email Nuril langsung.",
      rateLimited: "Pesan Anda sudah cukup banyak. Coba lagi beberapa menit lagi, atau email Nuril langsung.",
      faqs: [
        {
          q: "Layanan apa saja yang ada?",
          a: "Nuril membuat website dan landing page, web app dan SaaS, sistem bisnis (HR, manajemen proyek, CRM, modul ERP), aplikasi Android dan iOS, serta integrasi AI dan pembayaran. Mana yang paling dekat dengan kebutuhan Anda?",
        },
        {
          q: "Bisa buat CRM atau ERP?",
          a: "Bisa, keduanya dibuat sesuai pesanan. ERP dikerjakan per modul, misalnya approval, stok, atau laporan, bukan paket lengkap sekelas SAP. Portofolio ini belum punya contoh CRM atau ERP, tetapi Nuril sudah mengerjakan sistem HR dan manajemen proyek. Berapa orang yang akan memakai, dan fitur apa yang paling penting?",
        },
        {
          q: "Bisa buat aplikasi mobile?",
          a: "Bisa, untuk Android dan iOS dengan React Native, termasuk rilis ke App Store dan Google Play. Salah satu contohnya Kolaris HR Suite. Aplikasinya untuk keperluan apa?",
        },
        {
          q: "Berapa biayanya?",
          a: "Tergantung fiturnya, jadi saya tidak bisa memberi angka di sini. Ceritakan apa yang ingin dibuat, fitur yang wajib ada, dan budget Anda, lalu kirim ke Nuril untuk mendapat penawaran.",
        },
        {
          q: "Bisa minta diskon?",
          a: "Diskon hanya bisa dipastikan oleh Nuril. Ceritakan apa yang ingin dibuat, fitur yang wajib ada, dan budget Anda, lalu kirim ke Nuril untuk didiskusikan.",
        },
      ],
    },
    contactSection: {
      label: "Hubungi Saya",
      titleLine1: "Ayo bangun",
      titleLine2: "sesuatu.",
      description: "Mau merekrut, punya proyek, atau sekadar ide? Kirim email saja.",
    },
  },
};
