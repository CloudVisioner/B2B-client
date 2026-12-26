// Official logos in their brand colors (files in public/logos). Where a brand has a light version, `dark` is used in dark mode.
// Sources: the open "logos" collection (gilbarbara/logos, via Iconify) and chatbase.co. Trademarks belong to their owners.
export type ServiceLogo = { name: string; src: string; dark?: string };

export const SERVICE_LOGOS: ServiceLogo[] = [
  { name: 'Google Gemini', src: '/logos/gemini.svg' },
  { name: 'MongoDB', src: '/logos/mongodb.svg', dark: '/logos/mongodb-dark.svg' },
  { name: 'Cloudinary', src: '/logos/cloudinary.svg', dark: '/logos/cloudinary-dark.svg' },
  { name: 'Next.js', src: '/logos/nextjs.svg', dark: '/logos/nextjs-dark.svg' },
  { name: 'NestJS', src: '/logos/nestjs.svg' },
  { name: 'Chatbase', src: '/logos/chatbase.svg', dark: '/logos/chatbase-dark.svg' },
];
