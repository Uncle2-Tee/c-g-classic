"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function RotatingHeroImage({
  images,
  alt,
  className,
}: {
  images: string[];
  alt: string;
  className: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {images.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt={index === activeIndex ? alt : ""}
          fill
          priority={index === 0}
          unoptimized
          sizes="100vw"
          aria-hidden={index !== activeIndex}
          className={`${className} transition-opacity duration-[1400ms] ease-in-out motion-reduce:transition-none ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
