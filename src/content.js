export const siteConfig = {
  brand: "NURIL.STUDIO",
  ownerName: "Muhammad Nuril Huda Maulani",
  email: "muhammadnuril155@gmail.com",
  github: "https://github.com/KangBasrengg",
  instagram: "https://instagram.com/nerf.cinnn",
  linkedin:
    "https://www.linkedin.com/in/muhammad-nuril-huda-maulani-9b2102342/",
  title: "NURIL.STUDIO — Creative Technologist & Full Stack Developer",
  description:
    "Portfolio of Muhammad Nuril Huda Maulani. Creative Technologist & Full Stack Developer building bold digital experiences.",
  url: "https://nuril.studio",
  navLinks: [
    { label: "About", href: "#about" },
    { label: "Works", href: "#works" },
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
  ],
  ctaLabel: "Let's Talk",
  githubLabel: "GitHub",
};

export const hero = {
  photo: "/my-photo.jpg",
  titleLine1: "EXPLORE MY",
  titleLine2: "PORTFOLIO",
  subtitle: "I HATE BORING PORTFOLIO WEBSITES",
};

export const about = {
  sectionLabel: "About Me",
  backgroundImage: "/starry-night.jpg",
  backgroundAlt: "Monochrome Starry Night texture background",
  role: "Creative Technologist & Full Stack Developer",
  tagline:
    "Turning visionary ideas into fast, distinctive digital experiences.",
  description:
    "Saya membangun produk digital dari nol — dari ide gila di papan tulis sampai deploy di server. Stack saya mencakup frontend modern, backend scalable, dan AI yang bukan cuma buzzword. Kalau bisa diotomasi, saya otomasi. Kalau bisa dibuat lebih cepat, saya pecahkan bottleneck-nya.",
  timelineTitle: "WHERE I'VE BEEN",
  timeline: [
    {
      year: "2024 - Now",
      title: "Founder, KonsultanAI.com",
      desc: "Membangun platform konsultasi AI untuk bisnis Indonesia.",
    },
    {
      year: "2023 - 2024",
      title: "Freelance Full Stack Developer",
      desc: "Mengerjakan proyek web dan AI SaaS untuk klien lokal dan internasional.",
    },
  ],
};

export const worksSection = {
  label: "Selected Works",
  title: "Projects",
  dragHint: "Drag or scroll horizontally",
  ctaLabel: "View Project",
};

export const projects = [
  {
    id: 1,
    title: "KonsultanAI.com",
    category: "AI SaaS",
    desc: "Platform konsultasi AI untuk bisnis. Chatbot cerdas, analisis data otomatis, dan dashboard real-time.",
    image: "/projects/project-1.jpg",
    link: "https://konsultanai.com",
    tags: ["Next.js", "OpenAI", "Tailwind CSS", "Vercel"],
  },
  {
    id: 2,
    title: "Project Two",
    category: "Web Development",
    desc: "Deskripsi proyek kedua. Ganti dengan proyek asli kamu.",
    image: "/projects/project-2.jpg",
    link: "#",
    tags: ["React", "Node.js", "MongoDB"],
  },
  {
    id: 3,
    title: "Project Three",
    category: "Creative Coding",
    desc: "Deskripsi proyek ketiga. Ganti dengan proyek asli kamu.",
    image: "/projects/project-3.jpg",
    link: "#",
    tags: ["Three.js", "GLSL", "Canvas"],
  },
];

export const servicesSection = {
  label: "What I Do",
  title: "Services",
};

export const services = [
  {
    title: "Web Development",
    desc: "Website cepat, responsif, dan modern. Dari landing page sampai web app kompleks.",
    icon: "code",
  },
  {
    title: "AI SaaS Development",
    desc: "Produk AI yang bukan cuma demo — siap produksi, siap scaling, siap menghasilkan.",
    icon: "brain",
  },
  {
    title: "Creative Coding",
    desc: "Eksperimen visual, generative art, dan interactive experience yang bikin orang berhenti scroll.",
    icon: "sparkles",
  },
];

export const contactSection = {
  label: "Get In Touch",
  titleLine1: "Let's build",
  titleLine2: "something.",
  description: "Ada proyek atau ide? Kirim email, dan kita ngobrol.",
};
