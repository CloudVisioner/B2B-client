import React from 'react';
import Image from 'next/image';
import home from '../../../headers/home.webp';

/**
 * The photo behind the home hero, from the top of the page (under the header) to the next section.
 * It is rendered on the server while the hero loads later, so the minimum heights hold the hero's place.
 */
export default function HeroBackdrop({ children }: { children: React.ReactNode }) {
  return (
    // -mt-20 puts the photo under the fixed header (main has that much top padding); pt-20 keeps the text in place.
    <div className="relative -mt-20 min-h-[1250px] bg-slate-800 pt-20 md:min-h-[1166px] lg:min-h-[812px]">
      {/* Decoration only, so it has no alt text. The file is already optimised. */}
      <Image src={home} alt="" fill priority unoptimized sizes="100vw" className="object-cover object-center" />
      {/* Darkens the side the white text is on; the whole photo when the text takes the full width. */}
      <div className="absolute inset-0 bg-slate-950/65 lg:bg-transparent lg:bg-gradient-to-r lg:from-slate-950/70 lg:via-slate-950/60 lg:to-slate-950/20" />
      <div className="relative">{children}</div>
    </div>
  );
}
