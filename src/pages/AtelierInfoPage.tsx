import { FormEvent, type MouseEvent, useState } from 'react';
import { PageRoute } from '../types/store';

interface AtelierInfoPageProps {
  mode: 'about' | 'contact' | 'not-found';
  onNavigate: (route: PageRoute) => void;
}

export function AtelierInfoPage({ mode, onNavigate }: AtelierInfoPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleLink = (e: MouseEvent<HTMLAnchorElement>, route: PageRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(route);
  };

  if (mode === 'not-found') {
    return (
      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
        <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-3">
          404 · Page Not Found
        </p>
        <h1 className="font-display text-display-md-mobile md:text-display-lg text-on-surface mb-4">
          This Archive Page Could Not Be Located
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant mb-10 max-w-xl mx-auto">
          The route you requested is unavailable or has moved. Continue exploring our current Autumn / Winter collections.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#home"
            onClick={(e) => handleLink(e, 'home')}
            className="inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors"
          >
            Return to Homepage
          </a>
          <a
            href="#women"
            onClick={(e) => handleLink(e, 'women')}
            className="inline-flex items-center justify-center border border-primary text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container transition-colors"
          >
            Shop Women
          </a>
          <a
            href="#men"
            onClick={(e) => handleLink(e, 'men')}
            className="inline-flex items-center justify-center border border-outline-variant text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:border-primary transition-colors"
          >
            Shop Men
          </a>
        </div>
      </div>
    );
  }

  if (mode === 'about') {
    return (
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="border-b border-outline-variant pb-6 mb-10">
          <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
            Our Atelier
          </p>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-3">
            Material Discipline &amp; Architectural Tailoring
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Founded at 142 Mercer Street in New York, StyleNest crafts wardrobe icons in double-faced Mongolian cashmere, Biella virgin wool, and Como mulberry silk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-surface-container-low border border-outline-variant/60 p-6">
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              Traceable Provenance
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Every coat, trouser, and knit is produced in small seasonal runs across family-owned Italian mills with full fiber traceability.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant/60 p-6">
            <h2 className="font-headline text-headline-sm text-on-surface mb-2">
              Private Client Concierge
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Visit our SoHo flagship for tailored fittings or reach our stylists directly for sizing, fabric care, and private appointment bookings.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="#women"
            onClick={(e) => handleLink(e, 'women')}
            className="inline-flex items-center justify-center bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors"
          >
            Explore Women
          </a>
          <a
            href="#men"
            onClick={(e) => handleLink(e, 'men')}
            className="inline-flex items-center justify-center border border-primary text-on-surface px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-surface-container transition-colors"
          >
            Explore Men
          </a>
          <a
            href="#contact"
            onClick={(e) => handleLink(e, 'contact')}
            className="font-label text-label-md uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface ml-2"
          >
            Contact Concierge
          </a>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setMessage('');
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="border-b border-outline-variant pb-6 mb-10">
        <p className="font-label text-label-sm uppercase tracking-widest text-secondary mb-2">
          Client Services
        </p>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface mb-3">
          Contact Atelier Concierge
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant">
          142 Mercer Street, New York, NY 10012 · concierge@stylenest.com · Monday–Saturday, 10:00–19:00 EST
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
              Full Name
            </span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
              Email Address
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface">
              Inquiry
            </span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Sizing guidance, private appointments, or order assistance..."
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-sm px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="bg-primary text-on-primary px-7 py-3.5 rounded-sm font-label text-label-md uppercase tracking-widest hover:bg-primary-container transition-colors self-start"
          >
            Send Inquiry
          </button>
          {sent && (
            <p className="font-body text-body-md text-success">
              Thank you. Your inquiry has been noted for our SoHo client concierge.
            </p>
          )}
        </form>

        <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant/60 p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Flagship Atelier
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            142 Mercer Street
            <br />
            New York, NY 10012
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Email:{' '}
            <a
              href="mailto:concierge@stylenest.com"
              className="text-on-surface underline underline-offset-4"
            >
              concierge@stylenest.com
            </a>
          </p>
          <a
            href="#account"
            onClick={(e) => handleLink(e, 'account')}
            className="font-label text-label-sm uppercase tracking-wider text-secondary underline underline-offset-4 hover:text-on-surface"
          >
            Track an Existing Order
          </a>
        </aside>
      </div>
    </div>
  );
}
