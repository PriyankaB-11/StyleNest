import { type MouseEvent } from 'react';
import { PageRoute } from '../types/store';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (route: PageRoute) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  const handleLink = (e: MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="border-b border-outline-variant pb-6 mb-10">
        <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
          StyleNest Atelier Legal
        </p>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-3">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Effective Date: November 2026 · 142 Mercer Street, New York, NY 10012
        </p>
      </div>

      {isPrivacy ? (
        <article className="flex flex-col gap-8 font-body text-body-lg text-on-surface-variant leading-relaxed">
          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you register an account, subscribe to seasonal lookbooks, or place an order with StyleNest, we collect only the details necessary to fulfill your order and maintain your client profile: your name, email address, delivery address, and order history.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              2. Authentication &amp; Session Security
            </h2>
            <p>
              Client passwords are salted and hashed server-side before storage. Authenticated sessions rely on signed HTTP-only cookies so your credentials and session tokens remain inaccessible to browser scripts.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              3. How We Use Your Data
            </h2>
            <p>
              We use your contact and shipping information exclusively to confirm purchases, dispatch express courier shipments, support order tracking inquiries, and send editorial dispatches if you subscribe to our Private Client List. We never sell or rent personal client data.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              4. Your Rights &amp; Contact
            </h2>
            <p>
              You may review your order history from your client account or request account updates and deletion by writing to{' '}
              <a
                href="mailto:concierge@stylenest.com"
                className="text-on-surface underline underline-offset-4 hover:text-secondary"
              >
                concierge@stylenest.com
              </a>
              .
            </p>
          </section>
        </article>
      ) : (
        <article className="flex flex-col gap-8 font-body text-body-lg text-on-surface-variant leading-relaxed">
          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              1. Storefront &amp; Client Accounts
            </h2>
            <p>
              By accessing StyleNest, you agree to provide accurate contact and delivery details when registering an account or completing checkout. Account credentials are personal and should not be shared with third parties.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              2. Pricing, Availability &amp; Orders
            </h2>
            <p>
              All garment prices are displayed in US dollars and verified server-side at checkout. Piece availability is updated dynamically with each confirmed order. Express courier shipping is complimentary on orders of $250.00 or more, and $25.00 otherwise.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              3. Complimentary Returns &amp; Exchanges
            </h2>
            <p>
              Unworn garments with original atelier tags attached may be returned within 30 days of delivery. Contact our client concierge for a prepaid courier label and exchange assistance.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              4. Intellectual Property
            </h2>
            <p>
              All garment photography, editorial copy, and brand marks appearing on StyleNest belong to StyleNest Atelier and may not be reproduced commercially without prior written consent.
            </p>
          </section>
        </article>
      )}

      <div className="mt-12 pt-8 border-t border-outline-variant flex flex-wrap items-center gap-6">
        <a
          href={isPrivacy ? '#terms' : '#privacy'}
          onClick={(e) => handleLink(e, isPrivacy ? 'terms' : 'privacy')}
          className="font-label text-label-md uppercase tracking-wider text-on-surface underline underline-offset-4 hover:text-secondary"
        >
          {isPrivacy ? 'Read Terms of Service' : 'Read Privacy Policy'}
        </a>
        <a
          href="#home"
          onClick={(e) => handleLink(e, 'home')}
          className="font-label text-label-md uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface"
        >
          Return to Storefront
        </a>
      </div>
    </div>
  );
}
