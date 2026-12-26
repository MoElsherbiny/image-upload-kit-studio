import { Github, Moon, Package, Star, Sun } from 'lucide-react';
import { PKG } from '../brand';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { href: '#studio', label: 'Code studio', short: 'Studio' },
  { href: '#lab', label: 'Placeholder lab', short: 'Lab' },
  { href: '#electron', label: 'Electron' },
  { href: '#get-started', label: 'Get started' },
];

function Sections({ compact = false }: { compact?: boolean }) {
  return (
    <nav
      aria-label="Sections"
      className={compact
        ? 'flex justify-evenly border-t border-line lg:hidden'
        : 'hidden items-center gap-1 lg:flex'}
    >
      {NAV_LINKS.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="rounded-lg px-1.5 py-3 text-xs font-medium text-muted transition hover:bg-surface-2 hover:text-fg sm:px-3 sm:py-2 sm:text-sm"
        >
          {compact && link.short ? link.short : link.label}
        </a>
      ))}
    </nav>
  );
}

const iconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition hover:border-line-strong hover:text-fg';

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1 px-3 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-3">
          <BrandLogo />
          <span className="hidden h-5 w-px bg-line-strong sm:block" aria-hidden />
          <span className="hidden font-mono text-xs text-muted sm:block">{PKG.name}</span>
          <a
            href={PKG.releases}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-accent transition hover:border-accent sm:inline-block"
          >
            v{PKG.version}
          </a>
        </div>

        <Sections />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className={iconBtn}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <a href={PKG.npm} target="_blank" rel="noreferrer" className={`${iconBtn} max-sm:hidden`} aria-label="npm package">
            <Package className="h-4 w-4" />
          </a>
          <a
            href={PKG.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-fg transition hover:border-accent hover:text-accent"
            aria-label="Star img-upload-kit on GitHub"
          >
            <Github className="h-3.5 w-3.5" />
            <Star className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Star</span>
          </a>
        </div>
      </div>
      <Sections compact />
    </header>
  );
}
