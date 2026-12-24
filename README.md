# NURIL.STUDIO

Personal portfolio website of **Muhammad Nuril Huda Maulani** (`Creative Technologist & Full Stack Developer`).

Built around an alternating warm off-white (`#F1F0EC`) and deep obsidian (`#0A0A0A`) monochrome visual system, choreographed scroll transitions, and a single centralized content file so updates require no component edits.

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router) & React `19.3.0`
- **Styling:** Tailwind CSS `4.3.3`
- **Typography:** Anton (display) and Inter (body) via `next/font/google`
- **Motion & 3D:** GSAP `3.15.1` (`ScrollTrigger`), Lenis `1.3.29`, WebGL 3D curved project strip

## Project Structure

```text
public/
  my-photo.jpg          Hero portrait silhouette
  starry-night.jpg      About section monochrome backdrop
  og-image.jpg          Open Graph preview image
  projects/             Project showcase screenshots
src/
  content.js            Centralized portfolio content and links
  app/
    layout.tsx          Root layout, metadata, JSON-LD, Anton & Inter fonts
    globals.css         Design tokens, cursor, preloader, accordion styles
    page.tsx            Root page orchestrating sections & Lenis smooth scroll
    sitemap.ts          Dynamic sitemap route
  components/
    Preloader.tsx       Harmonic SVG wave ring entrance preloader
    CustomCursor.tsx    Desktop blend-mode cursor
    Navbar.tsx          Surface-aware sticky pill navigation & mobile drawer
    Hero.tsx            Split display typography overlapping bottom silhouette
    About.tsx           Starry Night backdrop with scroll-expanded spotlight card
    Experience.tsx      Pinned horizontal parallax timeline (`WHERE I'VE BEEN`)
    Works.tsx           Works showcase with Panoramic (WebGL) & Orbit modes
    CurvedStripCanvas.tsx  WebGL curved cylindrical mesh renderer
    Services.tsx        Interactive accordion service bars
    Process.tsx         Scroll-driven work process (tangled line that straightens)
    PromiseStatement.tsx  Closing line with a cracking and a mending word
    Footer.tsx          Centered contact CTA & social links
  hooks/
    useLenis.ts         Lenis smooth scroll + ScrollTrigger sync
```

## Updating Content & Assets

All portfolio copy, personal links, experience entries, services, and project metadata live in **`src/content.js`**:

1. **Identity & Contact (`siteConfig`):** Update `brand`, `ownerName`, `email`, `github`, `instagram`, `linkedin`, `url`, or `navLinks`.
2. **Hero (`hero`):** Replace `/public/my-photo.jpg` with your own monochrome portrait or adjust `titleLine1`, `titleLine2`, and `subtitle`.
3. **About & Career Timeline (`about`):** Edit `role`, `tagline`, `description`, `/public/starry-night.jpg`, and entries in `timeline`.
4. **Projects (`projects`):** Add, reorder, or edit project entries (`title`, `category`, `desc`, `image`, `link`, `tags`) and place matching images inside `/public/projects/`.
5. **Services & Contact (`services`, `contactSection`):** Update service descriptions and footer callout copy.
6. **Process & Closing Line (`process`, `promise`):** Edit work steps, payment terms, warranty, and the closing statement.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Verification Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Author

**Muhammad Nuril Huda Maulani**

- Email: `muhammadnuril155@gmail.com`
- GitHub: [github.com/KangBasrengg](https://github.com/KangBasrengg)
- LinkedIn: [linkedin.com/in/muhammad-nuril-huda-maulani-9b2102342](https://www.linkedin.com/in/muhammad-nuril-huda-maulani-9b2102342/)
- Instagram: [instagram.com/nerf.cinnn](https://instagram.com/nerf.cinnn)
