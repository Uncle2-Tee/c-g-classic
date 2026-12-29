"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const images = [
  "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1800&q=85",
  "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=1800&q=85",
];

const lastImageKey = "cg-classic-last-hero-image";

export default function RotatingHeroImage({
  alt,
  className,
}: {
  alt: string;
  className: string;
}) {
  const [image, setImage] = useState(images[0]);

  useEffect(() => {
    const previousImage = window.localStorage.getItem(lastImageKey);
    const choices = images.filter((candidate) => candidate !== previousImage);
    const nextImage = choices[Math.floor(Math.random() * choices.length)];
    setImage(nextImage);
    window.localStorage.setItem(lastImageKey, nextImage);
  }, []);

  return (
    <Image
      src={image}
      alt={alt}
      fill
      priority
      unoptimized
      sizes="100vw"
      className={`${className} transition-opacity duration-500`}
    />
  );
}
