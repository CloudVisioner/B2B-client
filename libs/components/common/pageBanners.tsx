import React from 'react';
import PageBanner from './PageBanner';
import { msg } from '../../i18n';
import about from '../../../headers/about.webp';
import aboutMobile from '../../../headers/about-mobile.webp';
import coworking from '../../../headers/coworking.webp';
import coworkingMobile from '../../../headers/coworking-mobile.webp';
import faq from '../../../headers/faq.webp';
import faqMobile from '../../../headers/faq-mobile.webp';

export const AboutBanner = ({ container }: { container: string }) => (
  <PageBanner
    image={about}
    mobileImage={aboutMobile}
    title={msg('About Us')}
    subtitle={msg('Why SME Connect exists and how it works.')}
    alt={msg('A bright open office with rows of desks and glass meeting rooms')}
    focus="50% 44%"
    container={container}
  />
);

export const MarketplaceBanner = ({ container }: { container: string }) => (
  <PageBanner
    image={coworking}
    mobileImage={coworkingMobile}
    title={msg('Marketplace')}
    subtitle={msg('Compare providers by category, country and budget.')}
    alt={msg('A coworking space with long desks, plants and a lounge corner')}
    focus="50% 56%"
    container={container}
  />
);

export const SupportBanner = ({ container }: { container: string }) => (
  <PageBanner
    image={faq}
    mobileImage={faqMobile}
    title={msg('How can we help?')}
    subtitle={msg('Find answers, or send us a message.')}
    alt={msg('Glass office buildings around a garden square')}
    focus="50% 42%"
    container={container}
  />
);
