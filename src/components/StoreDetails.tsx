import React, { useState } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';
import { CATCAGE_VARIANTS, FAQ_ITEMS, type CatcageVariant } from '../data/products';

interface StoreDetailsProps {
  onSelectVariantAndBuy: (variant: CatcageVariant) => void;
}

type PolicyKey = 'refund' | 'shipping' | 'terms' | 'privacy' | 'contact' | null;

const POLICY_CONTENT: Record<Exclude<PolicyKey, null>, { title: string; body: string }> = {
  refund: {
    title: '30-Day Money-Back Guarantee',
    body: 'Every CATCAGE unit is covered by our 30-day satisfaction guarantee. If your cat does not love chasing the red laser mouse projection, contact our support team within 30 days of delivery for a full refund or replacement.',
  },
  shipping: {
    title: 'Worldwide Tracked Shipping',
    body: 'Orders ship within 24–48 business hours. Free tracked shipping on orders over $40 USD (flat $4.99 under $40). Typical delivery to the US, UK, Canada, EU, and Australia takes 7–12 business days.',
  },
  terms: {
    title: 'Terms of Service & Laser Safety',
    body: 'CATCAGE is an indoor interactive pet toy utilizing a low-power Class 1 red optical projection beam powered by 5V USB. Always place the unit on a flat surface angled toward the floor and avoid direct eye exposure.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'We collect only the information needed to fulfill your order, send tracking updates, and provide customer support. We never sell your personal information to third parties.',
  },
  contact: {
    title: 'Contact Hamase',
    body: 'This is a demo showcase website built by Hamase. For custom store design, Shopify development, or collaboration inquiries, email memekoo2025@gmail.com.',
  },
};

export const StoreDetails: React.FC<StoreDetailsProps> = ({ onSelectVariantAndBuy }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);

  const specs = [
    {
      num: '01',
      title: 'Pet-Safe Class 1 Red Laser',
      desc: 'Low-power downward optical projection engineered for safe daily indoor play without harsh glare.',
    },
    {
      num: '02',
      title: '5V USB Plug & Play',
      desc: 'Continuous USB power means zero disposable batteries—plug into any wall brick or power bank.',
    },
    {
      num: '03',
      title: '300g Anti-Tip Matte Body',
      desc: 'Weighted matte-black cat-head chassis with glowing red ears and base ring stays planted during pounces.',
    },
    {
      num: '04',
      title: 'Gift-Ready CATCAGE Box',
      desc: 'Arrives in an illustrated matte-black collector gift box—ready to surprise any cat owner.',
    },
  ];

  return (
    <>
      <section id="specs" className="relative py-20 text-white md:py-28">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-block rounded-full bg-white/[0.17] px-4 py-1.5 text-xs font-normal tracking-wide text-white">
                Engineered for Curious Cats
              </span>
              <h2 className="art-section-display mt-4 text-4xl uppercase text-white md:text-6xl">
                Designer Silhouette. Real Specs.
              </h2>
            </div>
            <p className="max-w-sm text-sm font-light leading-relaxed text-white/80">
              Built like a collectible vinyl figure, tuned with dual optical lenses for effortless
              nightly play.
            </p>
          </div>

          <div className="mt-14 grid gap-x-10 gap-y-10 border-y border-white/20 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {specs.map((item) => (
              <div key={item.num} className="flex flex-col">
                <span className="art-section-display text-5xl text-white/35">{item.num}</span>
                <h3 className="mt-3 text-lg font-medium tracking-tight text-white">{item.title}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-white/80">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-24">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h3 className="art-section-display text-4xl uppercase text-white md:text-5xl">
                Choose Your Edition
              </h3>
              <span className="text-sm font-light text-white/80">
                Free tracked worldwide shipping on orders over $40
              </span>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {CATCAGE_VARIANTS.map((v) => (
                <div
                  key={v.id}
                  className="group flex flex-col justify-between rounded-[32px] border border-white/22 bg-white/[0.11] p-6 backdrop-blur-md transition duration-500 hover:bg-white/[0.16]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/[0.18] px-3.5 py-1 text-xs font-normal text-white">
                        {v.badge}
                      </span>
                      <span className="text-xs font-light text-white/80">{v.stockLabel}</span>
                    </div>

                    <div className="relative my-5 flex h-52 items-center justify-center">
                      <div
                        className="pointer-events-none absolute bottom-3 h-7 w-40 rounded-full opacity-50 blur-md"
                        style={{ background: 'rgba(40, 8, 28, 0.42)' }}
                      />
                      <img
                        src={v.image}
                        alt={`CATCAGE ${v.name}`}
                        className="relative h-full w-full object-contain transition duration-500 group-hover:-translate-y-2 group-hover:scale-[1.03]"
                        style={{
                          filter: 'drop-shadow(0 18px 24px rgba(45, 8, 28, 0.28))',
                        }}
                      />
                    </div>

                    <h4 className="text-2xl font-normal tracking-[-0.02em] text-white">{v.name}</h4>
                    <p className="mt-1 text-sm font-light text-white/80">{v.specLine}</p>

                    <ul className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs font-light text-white/85">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-white" />
                        <span>Pet-safe Class 1 red optical lenses</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-white" />
                        <span>5V USB cable + matte black gift box</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-white" />
                        <span>30-Day Money-Back Guarantee</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between pt-4">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-medium tracking-[-0.02em] text-white">
                        ${v.price.toFixed(2)}
                      </span>
                      {v.compareAtPrice && (
                        <span className="text-sm font-light text-white/55 line-through">
                          ${v.compareAtPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectVariantAndBuy(v)}
                      className="art-spring cursor-pointer rounded-full bg-white px-6 py-2.5 text-xs font-medium text-[#3A1830] shadow-md hover:scale-105"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="relative py-20 text-white md:py-28">
        <div className="mx-auto max-w-3xl px-6 md:px-10">
          <span className="inline-block rounded-full bg-white/[0.17] px-4 py-1.5 text-xs font-normal tracking-wide text-white">
            Questions &amp; Safety
          </span>
          <h2 className="art-section-display mt-4 text-4xl uppercase text-white md:text-5xl">
            Before You Order
          </h2>

          <div className="mt-10 divide-y divide-white/20 border-y border-white/20">
            {FAQ_ITEMS.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-base font-normal text-white md:text-lg"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-white/75 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm font-light leading-relaxed text-white/85 md:text-base">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="relative py-14 text-white/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center md:px-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xl font-light tracking-[-0.02em] text-white">CATCAGE</p>
              <span className="rounded-full bg-white/[0.16] px-3 py-0.5 text-[11px] font-normal text-white/95">
                Demo Showcase Website · 样板网站
              </span>
            </div>
            <p className="mt-1.5 text-xs font-light text-white/75">
              Designed &amp; Built by <strong className="font-medium text-white">Hamase</strong> ·{' '}
              <a
                href="mailto:memekoo2025@gmail.com"
                className="underline decoration-white/40 underline-offset-4 transition hover:text-white hover:decoration-white"
              >
                memekoo2025@gmail.com
              </a>
            </p>
            <p className="mt-1 text-[11px] font-light text-white/60">
              For demonstration &amp; portfolio showcase purposes only · © 2026 Hamase
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-light">
            {(
              [
                ['refund', '30-Day Refund Policy'],
                ['shipping', 'Shipping Policy'],
                ['terms', 'Terms & Laser Safety'],
                ['privacy', 'Privacy Policy'],
                ['contact', 'Contact Us'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActivePolicy(key)}
                className="cursor-pointer text-white/80 transition hover:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c0b16]/55 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/25 bg-[#2a1222]/92 p-7 text-white shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-medium">{POLICY_CONTENT[activePolicy].title}</h3>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close policy dialog"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm font-light leading-relaxed text-white/80">
              {POLICY_CONTENT[activePolicy].body}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
