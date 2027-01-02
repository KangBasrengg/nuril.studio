"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// Wait before each retry. The last retry skips the image optimizer.
const RETRY_DELAYS = [1500, 4000];

/** Hero portrait that retries on a flaky connection and never shows a broken-image icon. */
export default function HeroPhoto({ alt }: { alt: string }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!failed || attempt >= RETRY_DELAYS.length) return;
    const timer = setTimeout(() => {
      setAttempt(attempt + 1);
      setFailed(false);
    }, RETRY_DELAYS[attempt]);
    return () => clearTimeout(timer);
  }, [failed, attempt]);

  return (
    <Image
      key={attempt} // a new element makes the browser request the file again
      src="/hero-photo.png"
      alt={alt}
      width={981}
      height={1100}
      loading="eager"
      fetchPriority="high"
      unoptimized={attempt === RETRY_DELAYS.length}
      onError={() => setFailed(true)}
      className={`w-full h-full object-contain object-bottom grayscale${
        failed ? " invisible" : ""
      }`}
      sizes="(max-width: 640px) 78vw, 490px"
    />
  );
}
