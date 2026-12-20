// Shared, language-independent site data (also used for SEO metadata in layout.tsx)
export const siteConfig = {
  brand: "NURIL.STUDIO",
  ownerName: "Muhammad Nuril Huda Maulani",
  email: "muhammadnuril155@gmail.com",
  github: "https://github.com/KangBasrengg",
  instagram: "https://instagram.com/nerf.cinnn",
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
      category: "Mobile & Web App",
      desc: "HR attendance app for iOS and Android plus a connected project management platform. Payroll, payslips, leave policies, and AI features, shipped to the App Store and Google Play.",
      linkNote: "Client Work · Private",
    },
    2: {
      category: "Product Engineering",
      desc: "Audited, hardened, and released a two-service AI interview platform. Fixed P0 and P1 defects across the stack, added RSpec and Vitest quality nets, and shipped v1.0.0 behind a CI release gate.",
      linkNote: "",
    },
    3: {
      category: "Agency Website",
      desc: "Terminal-themed website for my software agency, with animated typing, scroll-spy navigation, bilingual copy, and a working contact form.",
      linkNote: "",
    },
    4: {
      category: "AI SaaS",
      desc: "AI legal assistant for Indonesian law, built from zero to live production. Midtrans subscription billing, AI token and quota logic, and Supabase auth.",
      linkNote: "",
    },
    5: {
      category: "Open Source Contributor",
      desc: "Contributor to a local-first video downloader and AI clipper with 400+ GitHub stars. Three merged pull requests: cut local Whisper memory on a nearly 4-hour video from about 11 GB to under 1 GB, added GPU detection, and fixed broken yt-dlp and faster-whisper installs.",
      linkNote: "",
    },
    6: {
      category: "Open Source Contributor",
      desc: "Contributor to a rulebook that keeps AI coding agents from producing generic UI, copy, and code, with 11,000+ GitHub stars. Three merged pull requests: fixed an MCP server crash, a false pass in the pixel diff, and skill updates that could break an install.",
      linkNote: "",
    },
  },
  id: {
    1: {
      category: "Aplikasi Mobile & Web",
      desc: "Aplikasi absensi HR untuk iOS dan Android beserta platform manajemen proyek yang terhubung. Payroll, slip gaji, aturan cuti, dan fitur AI, rilis di App Store dan Google Play.",
      linkNote: "Proyek Klien · Privat",
    },
    2: {
      category: "Product Engineering",
      desc: "Mengaudit, memperkuat, dan merilis platform AI interview dua layanan. Memperbaiki defect P0 dan P1 di seluruh stack, menambah quality net RSpec dan Vitest, dan merilis v1.0.0 lewat CI release gate.",
      linkNote: "",
    },
    3: {
      category: "Website Agensi",
      desc: "Website bertema terminal untuk agensi software saya, dengan animasi mengetik, navigasi scroll-spy, konten dua bahasa, dan form kontak yang berfungsi.",
      linkNote: "",
    },
    4: {
      category: "AI SaaS",
      desc: "Asisten hukum AI untuk hukum Indonesia, dibangun dari nol sampai live production. Langganan via Midtrans, logika token dan kuota AI, serta auth Supabase.",
      linkNote: "",
    },
    5: {
      category: "Kontributor Open Source",
      desc: "Kontributor di video downloader dan AI clipper local-first dengan 400+ bintang GitHub. Tiga pull request sudah di-merge: memangkas memori Whisper lokal pada video hampir 4 jam dari sekitar 11 GB ke di bawah 1 GB, menambah deteksi GPU, dan memperbaiki instalasi yt-dlp dan faster-whisper yang rusak.",
      linkNote: "",
    },
    6: {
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
    hero: {
      titleLine1: "EXPLORE MY",
      titleLine2: "PORTFOLIO",
      subtitle: "SOFTWARE ENGINEER",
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
    },
    services: [
      {
        title: "Full-Stack Web Apps",
        desc: "Business-critical web platforms with Laravel, React, and Next.js, from database design to deployment and monitoring.",
      },
      {
        title: "Mobile Apps",
        desc: "React Native apps for iOS and Android, including App Store and Google Play releases.",
      },
      {
        title: "AI Integration",
        desc: "AI features and SaaS products that are production-ready, with billing, quotas, and real users.",
      },
    ],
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
    hero: {
      titleLine1: "EXPLORE MY",
      titleLine2: "PORTFOLIO",
      subtitle: "SOFTWARE ENGINEER",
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
    },
    services: [
      {
        title: "Aplikasi Web Full-Stack",
        desc: "Platform web untuk kebutuhan bisnis inti dengan Laravel, React, dan Next.js, dari desain database sampai deployment dan monitoring.",
      },
      {
        title: "Aplikasi Mobile",
        desc: "Aplikasi React Native untuk iOS dan Android, termasuk rilis ke App Store dan Google Play.",
      },
      {
        title: "Integrasi AI",
        desc: "Fitur AI dan produk SaaS yang siap production, lengkap dengan billing, kuota, dan pengguna nyata.",
      },
    ],
    contactSection: {
      label: "Hubungi Saya",
      titleLine1: "Ayo bangun",
      titleLine2: "sesuatu.",
      description: "Mau merekrut, punya proyek, atau sekadar ide? Kirim email saja.",
    },
  },
};
