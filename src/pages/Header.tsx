import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logoImage from '../images/logo.svg';

interface HeaderProps {
  activeSection: string;
  alistamentoAberto: boolean;
  solicitacaoAberta: boolean;
  onOpenAlistamento: () => void;
  onOpenDemo: () => void;
  hasLive: boolean;
  hasNoticias: boolean;
}

export default function Header({ 
  activeSection, 
  alistamentoAberto, 
  onOpenAlistamento, 
  hasLive, 
  hasNoticias
}: HeaderProps) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);

    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 180);
    }
  };

  return (
    <>
      <style>{`
        .desktop-nav .nav-link, .mobile-menu span {
          font-family: 'Regular', sans-serif !important;
          letter-spacing: 0.05em !important;
          font-weight: 400 !important;
          user-select: none;
        }

        .nav-link.active, .mobile-menu .active {
          color: #38bdf8;
        }

        .nav-link-enlist, .mobile-menu .nav-link-enlist {
          color: #eab308 !important;
        }

        .msfs-header-tag {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 3px 12px;
          font-family: 'Regular', sans-serif;
          font-weight: 400;
          font-size: 0.65rem;
          color: #ffffff;
          letter-spacing: 0.1em;
          font-style: italic;
          line-height: 1.25;
          z-index: 1;
          -webkit-font-smoothing: antialiased;
        }

        .msfs-header-tag::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #0ea5e9 0%, #0284c7 52%, #0369a1 100%);
          border-radius: 5px;
          transform: skewX(-28deg);
          z-index: -1;
        }
      `}</style>

      <nav
        style={{ 
          position: 'fixed', 
          top: 0, 
          width: '100%', 
          zIndex: 100, 
          background: scrolled || mobileMenuOpen ? '#080e1c' : 'rgba(8, 14, 28, 0.85)', 
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)', 
          padding: scrolled || mobileMenuOpen ? '0.45rem 0' : '0.75rem 0' 
        }}
      >
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', textDecoration: 'none', cursor: 'pointer' }}
            >
              <img
                src={logoImage}
                alt="EDAFS Logo"
                style={{
                  height: scrolled || mobileMenuOpen ? '50px' : '56px',
                  width: 'auto',
                  display: 'block',
                  objectFit: 'contain',
                  flexShrink: 0
                }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{
                  fontFamily: '"Comum", sans-serif',
                  fontWeight: 400,
                  fontSize: '0.96rem',
                  color: '#f8fafc',
                  letterSpacing: '0.05em',
                  lineHeight: 1.2,
                  WebkitFontSmoothing: 'antialiased'
                }}>
                  ESQUADRILHA DA FUMAÇA VIRTUAL
                </span>

                <div style={{ display: 'flex', alignItems: 'center', marginTop: '4px', paddingLeft: '3px' }}>
                  <span className="msfs-header-tag">
                    MICROSOFT FLIGHT SIMULATOR 2024
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="desktop-nav" style={{ gap: '1.75rem' }}>
            <span onClick={() => scrollToSection('pilotos')} className={`nav-link ${activeSection === 'pilotos' ? 'active' : ''}`}>
              Fumaceiros
            </span>

            {hasNoticias && (
              <span onClick={() => scrollToSection('noticias')} className={`nav-link ${activeSection === 'noticias' ? 'active' : ''}`}>
                Notícias
              </span>
            )}

            {hasLive && (
              <span onClick={() => scrollToSection('midias')} className={`nav-link ${activeSection === 'midias' ? 'active' : ''}`}>
                Mídias
              </span>
            )}

            <span onClick={() => scrollToSection('sobre')} className={`nav-link ${activeSection === 'sobre' ? 'active' : ''}`}>
              Sobre
            </span>

            {alistamentoAberto && (
              <span onClick={onOpenAlistamento} className="nav-link nav-link-enlist">
                Alistamento
              </span>
            )}
          </div>

          <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu">
            {mobileMenuOpen ? <X size={24} color="#ffffff" /> : <Menu size={24} color="#ffffff" />}
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <span className={activeSection === 'pilotos' ? 'active' : ''} onClick={() => scrollToSection('pilotos')}>
          Fumaceiros
        </span>

        {hasNoticias && (
          <span className={activeSection === 'noticias' ? 'active' : ''} onClick={() => scrollToSection('noticias')}>
            Notícias
          </span>
        )}

        {hasLive && (
          <span className={activeSection === 'midias' ? 'active' : ''} onClick={() => scrollToSection('midias')}>
            Mídias
          </span>
        )}

        <span className={activeSection === 'sobre' ? 'active' : ''} onClick={() => scrollToSection('sobre')}>
          Sobre
        </span>

        {alistamentoAberto && (
          <span className="nav-link-enlist" onClick={() => { setMobileMenuOpen(false); onOpenAlistamento(); }}>
            Alistamento
          </span>
        )}
      </div>
    </>
  );
}