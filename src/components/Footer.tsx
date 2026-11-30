import { type MouseEvent } from 'react';
import { PageRoute } from '../types/store';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenSizeGuide: () => void;
  onSelectDefaultProduct: () => void;
  defaultProductId?: string;
}

function handleAnchorClick(e: MouseEvent<HTMLAnchorElement>, action: () => void) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  action();
}

export function Footer({
  onNavigate,
  onOpenSizeGuide,
  onSelectDefaultProduct,
  defaultProductId = 'cashmere-belted-coat',
}: FooterProps) {
  return (
    <footer className="bg-primary text-on-primary pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-on-primary/15">
          <div>
            <h3 className="font-headline text-headline-md mb-3">StyleNest</h3>
            <p className="font-body text-body-md text-on-primary-container/80 max-w-xs mb-4">
              Discover Your Style. Define Your Story. Contemporary luxury fashion crafted with enduring materials.
            </p>
            <a
              href="#about"
              onClick={(e) => handleAnchorClick(e, () => onNavigate('about'))}
              className="inline-block py-1 font-label text-label-sm uppercase tracking-wider text-on-primary-container/85 underline underline-offset-4 hover:text-on-primary"
            >
              Our Atelier Story
            </a>
          </div>

          <div>
            <h4 className="font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4">
              Collections
            </h4>
            <ul className="flex flex-col gap-1 sm:gap-2.5 font-body text-body-md text-on-primary-container/90">
              <li>
                <a
                  href="#men"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('men'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Men&apos;s Ready-to-Wear
                </a>
              </li>
              <li>
                <a
                  href="#women"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('women'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Women&apos;s Ready-to-Wear
                </a>
              </li>
              <li>
                <a
                  href="#new-arrivals"
                  onClick={(e) =>
                    handleAnchorClick(e, () => onNavigate('home', 'new-arrivals'))
                  }
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  New Arrivals
                </a>
              </li>
              <li>
                <a
                  href="#search"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('search'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Search Archive
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4">
              Client Services
            </h4>
            <ul className="flex flex-col gap-1 sm:gap-2.5 font-body text-body-md text-on-primary-container/90">
              <li>
                <a
                  href="#account"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('account'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Account &amp; Order Lookup
                </a>
              </li>
              <li>
                <a
                  href="#cart"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('cart'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Shopping Bag
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="py-1.5 sm:py-0.5 hover:text-on-primary transition-colors text-left"
                >
                  Size &amp; Fit Guide
                </button>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('contact'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Contact Concierge
                </a>
              </li>
              <li>
                <a
                  href="#admin"
                  onClick={(e) => handleAnchorClick(e, () => onNavigate('admin'))}
                  className="inline-block py-1.5 sm:py-0.5 hover:text-on-primary transition-colors"
                >
                  Atelier Admin Portal
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-label text-label-sm uppercase tracking-widest text-on-primary-container/70 mb-3 sm:mb-4">
              Flagship Atelier
            </h4>
            <p className="font-body text-body-md text-on-primary-container/90">
              142 Mercer Street
              <br />
              New York, NY 10012
              <br />
              <a
                href="mailto:concierge@stylenest.com"
                className="hover:text-on-primary underline underline-offset-4"
              >
                concierge@stylenest.com
              </a>
            </p>
            <a
              href={`#product/${defaultProductId}`}
              onClick={(e) => handleAnchorClick(e, onSelectDefaultProduct)}
              className="inline-block mt-3 py-1.5 font-label text-label-sm uppercase tracking-wider text-on-primary-container/80 underline underline-offset-4 hover:text-on-primary"
            >
              Featured Atelier Piece
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-body-sm text-on-primary-container/70 text-center sm:text-left">
          <p>© 2026 StyleNest. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a
              href="#privacy"
              onClick={(e) => handleAnchorClick(e, () => onNavigate('privacy'))}
              className="py-1.5 hover:text-on-primary transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              onClick={(e) => handleAnchorClick(e, () => onNavigate('terms'))}
              className="py-1.5 hover:text-on-primary transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
