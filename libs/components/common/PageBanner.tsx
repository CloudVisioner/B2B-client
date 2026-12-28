import React from 'react';
import Image, { StaticImageData } from 'next/image';
import { tr } from '../../i18n';

type Props = {
  image: StaticImageData;
  mobileImage: StaticImageData;
  /** Untranslated i18n keys (wrap them in msg()). */
  title: string;
  subtitle: string;
  alt: string;
  /** Which part of the photo stays visible when it is cropped, as CSS object-position. */
  focus: string;
  /** The same width and side padding as the page content, so the text starts on the same line. */
  container: string;
};

/** A photo header with the page title on it. Its height is fixed, so nothing moves while the photo loads. */
export default function PageBanner({ image, mobileImage, title, subtitle, alt, focus, container }: Props) {
  return (
    <header className="relative h-[240px] w-full overflow-hidden bg-slate-800 md:h-[320px] lg:h-[clamp(320px,34vw,480px)]">
      <Image
        src={image}
        alt={tr(alt)}
        fill
        priority
        sizes="100vw"
        // Both files are already optimised: small screens get the small one.
        loader={({ width }) => (width <= mobileImage.width ? mobileImage.src : image.src)}
        className="object-cover"
        style={{ objectPosition: focus }}
      />
      {/* Darkens the side the white text is on. */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/65 to-black/40 md:via-black/55 md:to-transparent" />
      <div className="absolute inset-0 flex items-end">
        <div className={`${container} pb-5 md:pb-9`}>
          <h1 className="max-w-2xl break-keep text-4xl font-bold leading-tight text-[#ffffff] drop-shadow md:text-5xl md:leading-tight lg:text-6xl lg:leading-tight">{tr(title)}</h1>
          <p className="mt-1 max-w-xl break-keep text-sm font-medium leading-snug text-[#ffffff] drop-shadow md:mt-2 md:text-lg">{tr(subtitle)}</p>
        </div>
      </div>
    </header>
  );
}
