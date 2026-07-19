import { Button, Input } from '@heroui/react';
import { Search, Menu, X, Mail, Phone } from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { href: '/catalog', label: 'Каталог' },
  { href: '/manufacturers', label: 'Производители' },
  { href: '/about', label: 'О нас' },
  { href: '/contacts', label: 'Контакты' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between py-5">
          <a href="/" className="text-[22px] font-[900] tracking-tight text-foreground">
            SERVER IT
          </a>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted hover:text-foreground transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <a href="tel:+74991123444" className="hidden sm:block text-sm font-semibold text-foreground">
              +7 (499) 11-23-444
            </a>
            <a href="/request">
              <Button variant="primary" size="sm" className="hidden sm:inline-flex !bg-stone-900 !text-white hover:!bg-stone-800">
                Запрос КП
              </Button>
            </a>
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              className="md:hidden"
              aria-label="Меню"
              onPress={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t-2 border-stone-900">
          <div className="px-4 py-4 space-y-1">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted" />
              <Input
                aria-label="Поиск"
                placeholder="Поиск оборудования..."
                className="pl-10"
                fullWidth
              />
            </div>
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="block px-3 py-2.5 text-sm font-medium text-muted hover:text-foreground rounded-md"
              >
                {link.label}
              </a>
            ))}
            <a href="/request" className="block px-3 py-2.5 text-sm font-semibold text-accent">
              Запросить КП
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
