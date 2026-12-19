import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', view: 'home', sectionId: 'top' },
  { id: 'how-it-works', label: 'How It Works', view: 'home', sectionId: 'how-it-works' },
  { id: 'faq', label: 'FAQ', view: 'home', sectionId: 'faq' },
  { id: 'exchange', label: 'Gift Hub', view: 'exchange', sectionId: null },
];

export default function Navbar({ activeView, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    if (activeView !== 'home') return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 180; // offset for sticky navbar
      const faqEl = document.getElementById('faq');
      const howEl = document.getElementById('how-it-works');

      // If near the very bottom of the page, always highlight FAQ
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 80;

      if (nearBottom || (faqEl && scrollPos >= faqEl.offsetTop)) {
        setActiveSection('faq');
      } else if (howEl && scrollPos >= howEl.offsetTop) {
        setActiveSection('how-it-works');
      } else {
        setActiveSection('home');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeView]);

  const handleNavClick = (view, sectionId = null, itemId = 'home') => {
    setMenuOpen(false);
    if (view === 'home') {
      setActiveSection(itemId);
    }
    onNavigate(view, sectionId);
  };

  const isItemActive = (item) => {
    if (activeView === 'exchange') {
      return item.view === 'exchange';
    }
    return item.view === 'home' && activeSection === item.id;
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <button
          type="button"
          className="brand"
          onClick={() => handleNavClick('home', 'top', 'home')}
        >
          <img
            src="/LOGO.png"
            alt="Secret Santa, Sorted"
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              objectFit: 'cover',
              objectPosition: 'center',
              border: '1.5px solid #f4d27a',
              display: 'block',
              flexShrink: 0,
            }}
          />
          <span>Secret Santa, Sorted</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-tab ${isItemActive(item) ? 'active' : ''}`}
              onClick={() => handleNavClick(item.view, item.sectionId, item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          {activeView !== 'exchange' && (
            <button
              type="button"
              className="btn btn-gold nav-cta"
              style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
              onClick={() => handleNavClick('exchange', null, 'exchange')}
            >
              Launch Exchange
            </button>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-item ${isItemActive(item) ? 'active' : ''}`}
              onClick={() => handleNavClick(item.view, item.sectionId, item.id)}
            >
              {item.label}
            </button>
          ))}
          {activeView !== 'exchange' && (
            <button
              type="button"
              className="btn btn-gold"
              style={{ width: '100%', marginTop: '0.4rem' }}
              onClick={() => handleNavClick('exchange', null, 'exchange')}
            >
              Launch Exchange
            </button>
          )}
        </nav>
      )}
    </header>
  );
}