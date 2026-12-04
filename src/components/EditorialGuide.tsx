import { useState } from 'react';
import { ChevronDown, ExternalLink, ShieldCheck } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';

interface EditorialGuideProps {
  t: TranslationBundle;
}

export function EditorialGuide({ t }: EditorialGuideProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-12 no-print">
      {/* Contextual Affiliate Block (bastelar-21) */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">{t.affiliateHeading}</h2>
            <p className="text-xs text-[#64748B] mt-1 max-w-3xl">{t.affiliateDisclosure}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.affiliateItems.map((item, idx) => {
            const href = `https://www.amazon.es/s?k=${encodeURIComponent(item.query)}&tag=bastelar-21`;
            return (
              <a
                key={idx}
                href={href}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="group flex flex-col justify-between p-4 rounded-lg border border-[#E2E8F0] hover:border-[#1E40AF]/40 bg-[#F8FAFC] hover:bg-white transition-colors"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E40AF] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF]">
                  Amazon.es
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* SEO Editorial Block */}
      <article id="guide" className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-10">
        <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight text-balance">
          {t.guideTitle}
        </h2>

        <div className="mt-8 space-y-8 max-w-4xl">
          <section>
            <h3 className="text-lg font-bold text-[#0F172A]">{t.guideSec1Title}</h3>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec1P1}</p>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec1P2}</p>
          </section>

          <hr className="border-[#F1F5F9]" />

          <section>
            <h3 className="text-lg font-bold text-[#0F172A]">{t.guideSec2Title}</h3>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec2P1}</p>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec2P2}</p>
          </section>

          <hr className="border-[#F1F5F9]" />

          <section>
            <h3 className="text-lg font-bold text-[#0F172A]">{t.guideSec3Title}</h3>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec3P1}</p>
            <p className="mt-2.5 text-[15px] text-[#334155] leading-relaxed">{t.guideSec3P2}</p>
          </section>
        </div>
      </article>

      {/* Interactive FAQ */}
      <section id="faq" className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-10">
        <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">{t.faqTitle}</h2>

        <div className="mt-6 divide-y divide-[#E2E8F0]">
          {t.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-start font-semibold text-[#0F172A] hover:text-[#1E40AF] transition-colors cursor-pointer"
                >
                  <span className="text-[15px]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#64748B] transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed max-w-3xl">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Transparent Privacy Disclaimer */}
        <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex items-start gap-3 text-xs text-[#475569] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          <p>{t.disclaimer}</p>
        </div>
      </section>
    </div>
  );
}
