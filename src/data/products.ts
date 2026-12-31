export interface CatcageVariant {
  id: string;
  name: string;
  badge: string;
  specLine: string;
  price: number;
  compareAtPrice?: number;
  bg: string;
  accentGlow: string;
  image: string;
  sidekickLabel: string;
  sidekickSub: string;
  mode: 'dynamic' | 'static' | 'duo';
  stockLabel: string;
}

export const CATCAGE_VARIANTS: CatcageVariant[] = [
  {
    id: 'dynamic-laser',
    name: 'Dynamic Laser',
    badge: 'Best Seller',
    specLine: 'Auto-motion + Dual lenses + 5V USB',
    price: 44.99,
    compareAtPrice: 59.99,
    bg: '#CC6E8F',
    accentGlow: 'rgba(255, 59, 92, 0.45)',
    image: './images/catcage-dynamic.png',
    sidekickLabel: 'AUTO CHASE',
    sidekickSub: 'Moving red mouse',
    mode: 'dynamic',
    stockLabel: 'In Stock · Ships in 24h',
  },
  {
    id: 'static-laser',
    name: 'Static Laser',
    badge: 'Classic Drop',
    specLine: 'Mouse-hole beam + Matte + 5V USB',
    price: 34.99,
    compareAtPrice: 44.99,
    bg: '#8C78C9',
    accentGlow: 'rgba(255, 72, 118, 0.4)',
    image: './images/catcage-static.png',
    sidekickLabel: 'DUAL LENS',
    sidekickSub: 'Steady floor target',
    mode: 'static',
    stockLabel: 'In Stock · Ships in 24h',
  },
  {
    id: 'night-duo-pack',
    name: 'Night Duo Pack',
    badge: 'Save $10',
    specLine: 'Dynamic + Static + Gift box',
    price: 69.99,
    compareAtPrice: 79.98,
    bg: '#E0915E',
    accentGlow: 'rgba(255, 77, 77, 0.5)',
    image: './images/catcage-dynamic.png',
    sidekickLabel: '2× UNITS',
    sidekickSub: 'Multi-cat bundle',
    mode: 'duo',
    stockLabel: 'Limited Launch Bundle',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Is the red laser mouse projection safe for my cat’s eyes?',
    a: 'Yes. CATCAGE uses a low-power, pet-safe Class 1 red optical projection beam angled downward onto your floor. As with any light-based pet toy, avoid looking directly into the front lenses or aiming at eyes.',
  },
  {
    q: 'What is the difference between the Dynamic and Static editions?',
    a: 'The Dynamic Edition automatically moves the glowing red mouse across projected mouse-hole paths for effortless hands-free chasing. The Static Edition casts a crisp, steady red mouse-hole silhouette ideal for focused stalking and tabletop ambiance.',
  },
  {
    q: 'Does CATCAGE require disposable batteries?',
    a: 'No. Every unit is powered via a standard 5V USB cable (plug into any phone charger brick, power bank, or laptop) so you never have to buy AA or button-cell batteries.',
  },
  {
    q: 'Will my cat knock it over during play?',
    a: 'CATCAGE features a 300g weighted matte-black cat-head chassis with a low center of gravity and round base ring, keeping the optical beam steady on hardwood, tile, or low-pile rugs.',
  },
  {
    q: 'What is your shipping time and 30-day guarantee?',
    a: 'Orders dispatch within 24–48 hours with tracked delivery to the US, UK, Canada, EU, and Australia (7–12 business days). Every order includes our 30-Day Money-Back Guarantee—if your cat is not obsessed, email us for a full refund.',
  },
];
