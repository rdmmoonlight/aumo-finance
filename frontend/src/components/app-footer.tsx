import { useState } from 'react';
import { AboutModal } from '../components/about-modal/AboutModal';

export function AppFooter() {
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  return (
    <footer className="w-full border-t border-border/40 py-3">
      <div className="flex flex-col items-center justify-center gap-1 px-6 text-center">
        {/* Caption (12px) */}
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Aumo Finance. All rights reserved.
        </p>

        {/* Link Navigasi About & API Reference */}
        <div className="flex items-center gap-3 text-label-small text-muted-foreground my-0.5">
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="hover:text-foreground transition-colors underline-offset-4 hover:underline cursor-pointer"
          >
            About
          </button>
          <span>•</span>
          <a
            href="/reference/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors underline-offset-4 hover:underline"
          >
            API Reference
          </a>
        </div>

        {/* Label kecil (11px) */}
        <p className="text-label-small text-muted-foreground">
          by <span className="font-medium text-foreground">rdmmoonlight</span>
        </p>
      </div>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </footer>
  );
}
