'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CakeSlice, Check, MoonStar, Sun, SunMoon } from 'lucide-react';
import {
  PACKAGES,
  WEEKEND_ADDON,
  formatPrice,
} from '@/data/packages';
import type { MealSchedule } from '@/types';

const MAIN_CARDS: {
  id: string;
  title: string;
  schedule: MealSchedule;
  description: string;
  icon: typeof Sun;
  featured?: boolean;
}[] = [
  {
    id: 'dual',
    title: 'Paket Sibuk Seharian',
    schedule: 'siang-malam',
    description: 'Dua kali sehari, untuk makan siang dan malam.',
    icon: SunMoon,
    featured: true,
  },
  {
    id: 'lunch',
    title: 'Paket Setengah Hari',
    schedule: 'siang',
    description: 'Biar kamu tidak perlu memikirkan menu makan siang.',
    icon: Sun,
  },
  {
    id: 'dinner',
    title: 'Paket Lembur',
    schedule: 'malam',
    description: 'Setelah seharian beraktivitas, waktunya menikmati makan malam.',
    icon: MoonStar,
  },
];

const PACKAGE_NAMES = ['Sibuk Seharian', 'Setengah Hari', 'Lembur', 'Magang', 'Mager'];

function PriceOption({ label, price, portions, bestValue = false, originalPrice }: {
  label: string;
  price: number;
  portions: number;
  bestValue?: boolean;
  originalPrice?: number;
}) {
  return (
    <div className={`price-option${label === 'Bulanan' ? ' monthly-option' : ''}`}>
      <div>
        <span>{label}</span>
        <div className="price-amount">
          {bestValue && <span className="best-value">Best value</span>}
          {originalPrice && <del aria-label={`Harga sebelum promo ${formatPrice(originalPrice)}`}>{formatPrice(originalPrice)}</del>}
          <strong>{formatPrice(price)}</strong>
        </div>
      </div>
      <small>{portions}x makan · {formatPrice(price / portions)}/porsi</small>
    </div>
  );
}

function PackageCard({ card, index }: { card: (typeof MAIN_CARDS)[number]; index: number }) {
  const weeklyPackage = PACKAGES.find((item) => item.id === 'mingguan');
  const monthlyPackage = PACKAGES.find((item) => item.id === 'bulanan');
  const weekly = weeklyPackage?.variants.find((variant) => variant.mealSchedule === card.schedule);
  const monthly = monthlyPackage?.variants.find((variant) => variant.mealSchedule === card.schedule);
  const Icon = card.icon;

  if (!weekly || !monthly) return null;

  return (
    <article className={`price-card package-${card.id}${card.featured ? ' featured' : ''}`}>
      <div className="package-copy">
      <div className="price-ordinal">
        <Icon className="package-icon" aria-hidden="true" />
        <span>Paket {String(index + 1).padStart(2, '0')} · Senin–Jumat</span>
      </div>
      <h3>{card.title}</h3>
      <p className="package-nickname">{card.schedule === 'siang-malam' ? 'Siang & Malam' : card.schedule === 'siang' ? 'Siang saja' : 'Malam saja'}</p>
      <p className="price-description">{card.description}</p>
      </div>
      <div className="package-cost">
      <div className="price-options">
        <PriceOption label="Bulanan" price={monthly.price} portions={monthly.portions} bestValue={card.featured} originalPrice={card.featured ? 1600000 : undefined} />
        <PriceOption label="Mingguan" price={weekly.price} portions={weekly.portions} />
      </div>
      </div>
    </article>
  );
}

export function Pricing() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const swipeStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const changePackage = (direction: -1 | 1) => {
    setActiveIndex((index) => (index + direction + PACKAGE_NAMES.length) % PACKAGE_NAMES.length);
  };
  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let index: number;
    if (event.key === 'ArrowRight') index = (activeIndex + 1) % PACKAGE_NAMES.length;
    else if (event.key === 'ArrowLeft') index = (activeIndex - 1 + PACKAGE_NAMES.length) % PACKAGE_NAMES.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = PACKAGE_NAMES.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(index);
    tabsRef.current[index]?.focus();
  };
  const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'touch' || (event.target as HTMLElement).closest('a,button,input')) return;
    swipeStart.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };
  const finishSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) >= 55 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      changePackage(deltaX < 0 ? 1 : -1);
    }
  };
  const trial = PACKAGES.find((item) => item.id === 'trial');
  const trialLunch = trial?.variants.find((variant) => variant.mealSchedule === 'siang');
  const trialDual = trial?.variants.find((variant) => variant.mealSchedule === 'siang-malam');
  const weekendSingle = WEEKEND_ADDON.variants.find((variant) => variant.mealSchedule === 'siang');
  const weekendDual = WEEKEND_ADDON.variants.find((variant) => variant.mealSchedule === 'siang-malam');

  return (
    <section className="section package-carousel" id="paket" aria-labelledby="pricing-heading">
      <div className="container">
        <div className="pricing-heading">
          <div>
            <p className="eyebrow">Paket Langganan</p>
            <h2 id="pricing-heading">Kenali paket yang <em>cocok untuk kamu</em></h2>
            <p>Paket langganan mulai dari Rp175.000.</p>
          </div>
        </div>

        <ul className="package-inclusions" aria-label="Sudah termasuk dalam paket">
          <li><Check aria-hidden="true" />Menu berganti setiap hari</li>
          <li><Check aria-hidden="true" />Gratis ongkir</li>
        </ul>

        <div className="package-navigation" role="group" aria-label="Navigasi paket langganan">
          <button type="button" className="package-arrow" aria-label="Paket sebelumnya" aria-controls={`package-panel-${activeIndex}`} onClick={() => changePackage(-1)}><ArrowLeft aria-hidden="true" /></button>
          <p className="package-position" role="status" aria-live="polite" aria-atomic="true"><strong>{PACKAGE_NAMES[activeIndex]}</strong><span>{String(activeIndex + 1).padStart(2, '0')} / {String(PACKAGE_NAMES.length).padStart(2, '0')}</span></p>
          <button type="button" className="package-arrow" aria-label="Paket berikutnya" aria-controls={`package-panel-${activeIndex}`} onClick={() => changePackage(1)}><ArrowRight aria-hidden="true" /></button>
        </div>

        <div className="package-picker" role="tablist" aria-label="Lihat paket" onKeyDown={handleTabKey}>
          {PACKAGE_NAMES.map((name, index) => (
            <button type="button" role="tab" key={name} id={`package-tab-${index}`} aria-controls={`package-panel-${index}`} aria-selected={activeIndex === index} tabIndex={activeIndex === index ? 0 : -1} ref={(element) => { tabsRef.current[index] = element; }} onClick={() => setActiveIndex(index)}>{name}</button>
          ))}
        </div>

        <div className="package-stage" onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={() => { swipeStart.current = null; }}>
          {MAIN_CARDS.map((card, index) => (
            <div className="package-panel" key={card.id} role="tabpanel" id={`package-panel-${index}`} aria-labelledby={`package-tab-${index}`} tabIndex={0} hidden={activeIndex !== index}>
              <PackageCard card={card} index={index} />
            </div>
          ))}

          <div className="package-panel" role="tabpanel" id="package-panel-3" aria-labelledby="package-tab-3" tabIndex={0} hidden={activeIndex !== 3}>
          <article className="compact-package">
            <div>
              <p className="eyebrow">Trial · 3 Hari</p>
              <h3>Paket Magang</h3>
              <p>Pilihan trial 3 hari untuk kamu yang ingin mencoba.</p>
            </div>
            <div className="compact-prices">
              {trialLunch && <><span>Siang atau malam · {trialLunch.portions}x</span><strong>{formatPrice(trialLunch.price)}</strong></>}
              {trialDual && <><span>Siang dan malam · {trialDual.portions}x</span><strong>{formatPrice(trialDual.price)}</strong></>}
            </div>
          </article>
          </div>

          <div className="package-panel" role="tabpanel" id="package-panel-4" aria-labelledby="package-tab-4" tabIndex={0} hidden={activeIndex !== 4}>
          <article className="compact-package">
            <div>
              <p className="eyebrow">Add-on Weekend</p>
              <h3>Paket Mager</h3>
              <p>Rencana makan enak di akhir pekan, tanpa perlu keluar rumah.</p>
            </div>
            <div className="compact-prices">
              {weekendSingle && <><span>Siang atau malam · {weekendSingle.portions}x</span><strong>{formatPrice(weekendSingle.price)}</strong></>}
              {weekendDual && <><span>Siang dan malam · {weekendDual.portions}x</span><strong>{formatPrice(weekendDual.price)}</strong></>}
              <p>Sabtu &amp; Minggu</p>
            </div>
          </article>
          </div>
        </div>

        <div className="package-details-note">
          {activeIndex < MAIN_CARDS.length ? (
            <p className="monthly-perk"><CakeSlice aria-hidden="true" /><span><strong>Bonus dessert untuk paket bulanan.</strong> Gratis pada minggu pertama setiap pemesanan paket bulanan.</span></p>
          ) : activeIndex === 4 ? (
            <p className="addon-note">{WEEKEND_ADDON.note}</p>
          ) : (
            <p className="addon-note">Paket Magang adalah pilihan trial selama 3 hari kerja.</p>
          )}
        </div>
        <div className="package-action">
          <a className="btn btn-primary" href="#pesan">
            Daftar Langganan
            <ArrowUpRight className="cta-icon" aria-hidden="true" />
          </a>
        </div>
        <p className="package-registration-note">Tombol daftar menuju form pendaftaran. Pilihan paket dibahas saat konfirmasi dengan tim kami.</p>
      </div>
    </section>
  );
}
