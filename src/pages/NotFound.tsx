import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home as HomeIcon } from 'lucide-react';

import logoImage from '../images/logo.svg';
import faviconImage from '../images/favicon.png';
import bgImage from '../images/img2.jpg';

export default function NotFound() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Erro 404';
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('lang', 'pt-BR');

    let fav = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!fav) {
      fav = document.createElement('link');
      fav.rel = 'icon';
      document.head.appendChild(fav);
    }
    fav.type = 'image/svg+xml';
    fav.href = faviconImage;
  }, []);

  return (
    <div className="nf-stage">
      <style>{`
        @font-face {
          font-family: 'Regular';
          src: url('/fonts/regular.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'Comum';
          src: url('/fonts/comum.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'PosicaoFont';
          src: local('posicao'), url('/fonts/posicao.otf') format('opentype'), url('../fonts/posicao.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        .nf-stage {
          min-height: 100svh;
          width: 100%;
          background: #030712;
          color: #e2e8f0;
          font-family: 'Regular', system-ui, -apple-system, sans-serif;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          padding: 2rem;
          box-sizing: border-box;
          -webkit-font-smoothing: antialiased;
        }

        .nf-bg {
          position: absolute;
          inset: 0;
          background-image: url(${bgImage});
          background-size: cover;
          background-position: center;
          opacity: 0.16;
          filter: contrast(1.05) saturate(0.85);
          mask-image: radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.15) 75%, transparent 100%);
          -webkit-mask-image: radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.15) 75%, transparent 100%);
          pointer-events: none;
          z-index: 0;
        }

        .nf-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 480px;
          height: 480px;
          background: radial-gradient(circle, rgba(3, 105, 161, 0.16) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .nf-main {
          position: relative;
          z-index: 2;
          max-width: 560px;
          width: 100%;
          margin: auto;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 2rem 1.5rem;
          animation: nfFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes nfFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .nf-hero-logo {
          height: 112px;
          width: auto;
          display: block;
          margin-bottom: 1.5rem;
          cursor: pointer;
          user-select: none;
          filter: drop-shadow(0 10px 26px rgba(0, 0, 0, 0.78));
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .nf-hero-logo:hover {
          transform: scale(1.03);
        }

        .nf-code {
          font-family: 'PosicaoFont', 'Comum', sans-serif;
          font-size: clamp(4.8rem, 14vw, 7.6rem);
          line-height: 0.95;
          letter-spacing: 0.04em;
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.65));
          margin: 0 0 1rem 0;
          user-select: none;
        }

        .nf-title {
          font-family: 'Comum', Arial, sans-serif;
          font-weight: 400;
          font-size: clamp(1.35rem, 3vw, 1.85rem);
          color: #f8fafc;
          margin: 0 0 2rem 0;
          line-height: 1.25;
        }

        .nf-btn-primary {
          height: 48px;
          padding: 0 1.8rem;
          border: none;
          outline: none;
          border-radius: 8px;
          background: #0369a1;
          color: #ffffff;
          font-family: 'Regular', sans-serif;
          font-size: 0.82rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.3s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .nf-btn-primary:hover {
          background: #0284c7;
          transform: translateY(-1px);
        }

        .nf-footer {
          position: relative;
          z-index: 2;
          text-align: center;
          font-size: 0.75rem;
          color: #475569;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        @media (max-width: 600px) {
          .nf-stage {
            padding: 1.25rem;
          }
          .nf-main {
            padding: 1.5rem 0.5rem;
          }
          .nf-hero-logo {
            height: 92px;
          }
          .nf-btn-primary {
            width: 100%;
          }
        }
      `}</style>

      <div className="nf-bg" />
      <div className="nf-glow" />

      <div />

      <main className="nf-main">
        <img
          src={logoImage}
          alt="EDAFS Logo"
          className="nf-hero-logo"
          onClick={() => navigate('/')}
        />

        <h1 className="nf-code">404</h1>

        <h2 className="nf-title">Esta página está temporariamente fora do ar ou foi removida.</h2>

        <button type="button" className="nf-btn-primary" onClick={() => navigate('/')}>
          <HomeIcon size={16} /> Ir para o Início
        </button>
      </main>

      <footer className="nf-footer">
        EDAFS • Microsoft Flight Simulator
      </footer>
    </div>
  );
}