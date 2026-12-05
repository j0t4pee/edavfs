import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logoImage from '../images/logo.png';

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
          transition: color 0.2s ease;
          user-select: none;
        }

        .desktop-nav .nav-link:hover, .mobile-menu span:hover {
          color: #38bdf8;
        }

        .nav-link-enlist, .mobile-menu .nav-link-enlist {
          color: #eab308 !important;
        }
        .nav-link-enlist:hover, .mobile-menu .nav-link-enlist:hover {
          color: #fde047 !important;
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
          transition: 'background 0.3s ease, padding 0.3s ease', 
          padding: scrolled || mobileMenuOpen ? '0.5rem 0' : '0.85rem 0' 
        }}
      >
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', gap: '1rem', cursor: 'pointer' }}>
              <img src={logoImage} alt="EDAFS Logo" style={{ height: '50px', width: 'auto', display: 'block' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0px', justifyContent: 'center' }}>
                <span style={{ fontFamily: '"Comum", sans-serif', fontWeight: 400, fontSize: '0.95rem', color: '#f8fafc', letterSpacing: '0.05em', lineHeight: 1.2 }}>
                  ESQUADRILHA DA FUMAÇA VIRTUAL
                </span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginTop: '4px' }}>
                  <span style={{ fontFamily: '"Regular", sans-serif', fontWeight: 400, fontSize: '0.65rem', background: 'linear-gradient(90deg, #0284c7 0%, #0369a1 100%)', color: '#f8fafc', padding: '2px 10px', borderRadius: '4px', letterSpacing: '0.1em', transform: 'skewX(-35deg)' }}>
                    <span style={{ display: 'inline-block', transform: 'skewX(35deg)', fontStyle: 'italic' }}>MICROSOFT FLIGHT SIMULATOR</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="desktop-nav" style={{ gap: '1.75rem' }}>
            <span onClick={() => scrollToSection('pilotos')} className={`nav-link ${activeSection === 'pilotos' ? 'active' : ''}`}>
              Pilotos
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

            <span onClick={() => navigate('/a29')} className="nav-link">
              Nossa Aeronave
            </span>

            <span onClick={() => scrollToSection('sobre')} className={`nav-link ${activeSection === 'sobre' ? 'active' : ''}`}>
              Sobre
            </span>

            {alistamentoAberto && (
              <span onClick={onOpenAlistamento} className="nav-link nav-link-enlist">
                Alistamento
              </span>
            )}
          </div>

          <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} color="#ffffff" /> : <Menu size={24} color="#ffffff" />}
          </button>
        </div>
      </nav>

      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <span className={activeSection === 'pilotos' ? 'active' : ''} onClick={() => scrollToSection('pilotos')}>
          Pilotos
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

        <span onClick={() => { setMobileMenuOpen(false); navigate('/a29'); }}>
          Nossa Aeronave
        </span>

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