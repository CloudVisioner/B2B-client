import React from 'react';
import { SERVICE_LOGOS } from './serviceLogos';
import { tr } from '../../i18n';

/** One copy of the logo row. The track holds two copies, so the loop has no visible seam. */
const LogoSet = ({ copy }: { copy?: boolean }) => (
  <ul className={copy ? 'logo-marquee-set logo-marquee-copy' : 'logo-marquee-set'} aria-hidden={copy}>
    {SERVICE_LOGOS.map((logo) => (
      <li key={logo.name} className="logo-marquee-item">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.src} alt={copy ? '' : logo.name} className={logo.dark ? 'logo-img dark:hidden' : 'logo-img'} />
        {logo.dark && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.dark} alt="" className="logo-img hidden dark:block" />
        )}
      </li>
    ))}
  </ul>
);

const PoweredBy: React.FC = () => (
  <section className="relative px-4 pb-20 pt-4">
    <p className="mb-8 text-center text-sm font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-300">
      {tr('Powered by')}
    </p>
    <div className="logo-marquee-container mx-auto max-w-6xl">
      <div className="logo-marquee-track">
        <LogoSet />
        <LogoSet copy />
      </div>
    </div>
  </section>
);

export default PoweredBy;
