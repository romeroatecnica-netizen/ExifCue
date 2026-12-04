import {
  CANONICAL_ORIGIN,
  getCanonicalUrlForLang,
  LANG_LABELS,
  SUPPORTED_LANGS,
  type SupportedLang,
} from '../config/seo';
import type { TranslationBundle } from '../i18n/translations';

export function syncSeoAndDocumentHead(lang: SupportedLang, t: TranslationBundle): void {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = LANG_LABELS[lang].dir;

  document.title = t.seoTitle;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', t.seoDescription);
  setMeta('meta[property="og:title"]', 'property', 'og:title', t.seoTitle);
  setMeta('meta[property="og:description"]', 'property', 'og:description', t.seoDescription);
  setMeta('meta[property="og:url"]', 'property', 'og:url', getCanonicalUrlForLang(lang));
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', t.seoTitle);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', t.seoDescription);

  const canonicalHref = getCanonicalUrlForLang(lang);
  let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.href = canonicalHref;

  // Ensure hreflang alternates strictly point to CANONICAL_ORIGIN
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  const addAlternate = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = hreflang;
    link.href = href;
    document.head.appendChild(link);
  };
  addAlternate('x-default', `${CANONICAL_ORIGIN}/`);
  for (const code of SUPPORTED_LANGS) {
    addAlternate(code, getCanonicalUrlForLang(code));
  }

  // Dynamic JSON-LD (WebApplication + HowTo + FAQPage)
  const ldId = 'exifcue-jsonld';
  let scriptEl = document.getElementById(ldId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = ldId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'ExifCue',
        url: canonicalHref,
        inLanguage: lang,
        applicationCategory: 'UtilityApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires HTML5 Canvas and JavaScript',
        description: t.seoDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          '100% client-side EXIF, GPS, IPTC, and XMP binary inspection',
          'Batch photo metadata stripper for JPG, PNG, and WebP',
          'EXIF Orientation (1-8) safe pixel rotation before stripping',
          'Client-side ZIP archive download',
        ],
      },
      {
        '@type': 'HowTo',
        name: t.h1,
        description: t.subtitle,
        inLanguage: lang,
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: t.svgStep1Title,
            text: t.dropzoneTitle,
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: t.svgStep2Title,
            text: t.modePreserveOrientDesc,
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: t.svgStep3Title,
            text: t.downloadZipBtn,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        inLanguage: lang,
        mainEntity: t.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  scriptEl.textContent = JSON.stringify(jsonLd);
}
