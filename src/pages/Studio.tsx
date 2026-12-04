"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, Upload, Plus, Trash2, Layers, Type, Image as ImageIcon,
  Eye, EyeOff, AlignLeft, AlignCenter, AlignRight, Grid, Sparkles,
  RotateCcw, Copy, ChevronUp, ChevronDown, Square, Wand2, Keyboard, Sliders, Check
} from 'lucide-react';

import logoEdafs from '../images/logo.png';
import rpLogo from '../images/rp.png';
import mfLogo from '../images/mf.png';
import mfLogo24 from '../images/mf24.png';
import a29Cutout from '../images/a-29.png';
import a29Alt from '../images/a29.png';
import pilotoPng from '../images/piloto.png';
import tkLogo from '../images/tk.png';
import twLogo from '../images/tw.png';

import socialCover1 from '../images/1.jpg';
import a29SmokeJpg from '../images/a-29.jpg';
import headerJpg from '../images/header.jpg';

import img1 from '../images/1.png';
import img2 from '../images/2.png';
import img3 from '../images/3.png';
import img4 from '../images/4.png';
import img5 from '../images/5.png';
import img6 from '../images/6.png';
import img7 from '../images/7.png';
import img8 from '../images/8.png';
import img9 from '../images/9.png';

import tucano1 from '../images/tucano.jpg';
import tucano2 from '../images/tucano2.jpg';
import tucano3 from '../images/tucano3.jpg';
import tucano4 from '../images/tucano4.jpg';
import tucano5 from '../images/tucano5.jpg';
import tucano6 from '../images/tucano6.jpeg';
import tucano7 from '../images/tucano7.jpeg';
import tucano8Jpg from '../images/tucano8.jpg';
import tucano8 from '../images/tucano8.png';
import tucano9 from '../images/tucano9.png';
import tucano10 from '../images/tucano10.png';
import tucano11 from '../images/tucano11.png';
import tucano12 from '../images/tucano12.png';
import tucano13 from '../images/tucano13.png';
import tucano14 from '../images/tucano14.png';
import tucano15 from '../images/tucano15.png';
import tucano16 from '../images/tucano16.jpg';
import tucano17 from '../images/tucano17.jpg';

type PresetKey = 'landscape' | 'square' | 'portrait' | 'reels';
type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
type MobileTab = 'bg' | 'overlays' | 'elements' | 'inspector' | 'layers' | 'templates';

type TemplateKind =
  | 'reels_pov_cockpit'
  | 'reels_smoke_speed'
  | 'reels_bastidores'
  | 'reels_agenda_drop'
  | 'reels_manobra_dia'
  | 'reels_onboard_audio'
  | 'reels_recrutamento'
  | 'reels_highlights_1x1'
  | 'insta_carrossel_capa'
  | 'insta_post_impacto'
  | 'insta_citacao_piloto'
  | 'insta_checkin_icao'
  | 'insta_ficha_aeronave'
  | 'insta_save_the_date'
  | 'insta_smoke_trail_feed'
  | 'clean_airshow'
  | 'clean_institucional'
  | 'clean_agenda'
  | 'clean_youtube'
  | 'clean_story_invite'
  | 'clean_manobra'
  | 'clean_photo_showcase'
  | 'clean_anuncio'
  | 'speed_em_acao'
  | 'broadcast_bauru'
  | 'topgun_sunset'
  | 'minimal_squadron'
  | 'story_countdown'
  | 'pilot_dossier'
  | 'breaking_aviation'
  | 'cinema_widescreen'
  | 'nextgen_2024'
  | 'retro_duotone'
  | 'glass_reels'
  | 'agenda_gold'
  | 'notam_hud';

interface FormatPreset {
  label: string;
  shortLabel: string;
  sub: string;
  width: number;
  height: number;
}

const PRESETS: Record<PresetKey, FormatPreset> = {
  portrait: { label: 'Feed Retrato', shortLabel: '4:5', sub: '1080 × 1350', width: 1080, height: 1350 },
  reels: { label: 'Capa Reels / Story', shortLabel: '9:16', sub: '1080 × 1920', width: 1080, height: 1920 },
  square: { label: 'Feed Quadrado', shortLabel: '1:1', sub: '1080 × 1080', width: 1080, height: 1080 },
  landscape: { label: 'Live / Paisagem', shortLabel: '16:9', sub: '1920 × 1080', width: 1920, height: 1080 },
};

interface StudioLayer {
  id: string;
  type: 'text' | 'sticker' | 'glass';
  name: string;
  visible: boolean;
  x: number;
  y: number;
  opacity?: number;
  borderRadius?: number;
  blendMode?: GlobalCompositeOperation;

  text?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  useGradient?: boolean;
  color2?: string;
  gradientAngle?: number;
  align?: 'left' | 'center' | 'right';
  uppercase?: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  hollowText?: boolean;
  behindSubject?: boolean;
  depthSensitivity?: number;
  motionTrail?: boolean;
  motionDistance?: number;
  motionAngle?: number;
  motionOpacity?: number;
  anamorphicStreak?: boolean;
  streakWidth?: number;
  streakColor?: string;
  streakOpacity?: number;
  shadow?: boolean;
  shadowColor?: string;
  shadowOpacity?: number;
  shadowBlur?: number;
  shadowOffsetY?: number;
  strokeWidth?: number;
  strokeColor?: string;
  glow?: boolean;
  glowColor?: string;
  glowBlur?: number;
  textBgGlass?: boolean;
  textBgPadding?: number;
  textBgRadius?: number;

  src?: string;
  scale?: number;
  stickerBorder?: number;
  stickerBorderColor?: string;

  boxWidth?: number;
  boxHeight?: number;
  glassBlur?: number;
  glassTint?: string;
  glassOpacity?: number;
  glassBorderOpacity?: number;
}

interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type DragAction =
  | { mode: 'layer'; id: string; startPctX: number; startPctY: number; origX: number; origY: number }
  | { mode: 'bg'; startPctX: number; startPctY: number; origX: number; origY: number }
  | {
      mode: 'resize';
      id: string;
      layerType: StudioLayer['type'];
      handle: HandleId;
      startPxX: number;
      startPxY: number;
      origBox: HitBox;
      origLayer: StudioLayer;
    };

const GALLERY_PRESETS = [
  { name: 'Tucano 01', src: tucano1 },
  { name: 'Tucano 02', src: tucano2 },
  { name: 'Tucano 03', src: tucano3 },
  { name: 'Tucano 04', src: tucano4 },
  { name: 'Tucano 05', src: tucano5 },
  { name: 'Tucano 06', src: tucano6 },
  { name: 'Tucano 07 (HUD)', src: tucano7 },
  { name: 'Tucano 08 (Pátio)', src: tucano8Jpg },
  { name: 'Tucano 08 (Voo)', src: tucano8 },
  { name: 'Tucano 09', src: tucano9 },
  { name: 'Tucano 10', src: tucano10 },
  { name: 'Tucano 11', src: tucano11 },
  { name: 'Tucano 12', src: tucano12 },
  { name: 'Tucano 13', src: tucano13 },
  { name: 'Tucano 14', src: tucano14 },
  { name: 'Tucano 15', src: tucano15 },
  { name: 'Tucano 16', src: tucano16 },
  { name: 'Tucano 17', src: tucano17 },
  { name: 'Formação 01', src: img1 },
  { name: 'Formação 02', src: img2 },
  { name: 'Formação 03', src: img3 },
  { name: 'Formação 04', src: img4 },
  { name: 'Formação 05', src: img5 },
  { name: 'Formação 06', src: img6 },
  { name: 'Hangar 07', src: img7 },
  { name: 'Alinhamento 08', src: img8 },
  { name: 'Pôr do Sol 09', src: img9 },
  { name: 'Capa Social', src: socialCover1 },
  { name: 'Fumo Cores', src: a29SmokeJpg },
  { name: 'Esquadrão Topo', src: headerJpg },
];

const STICKER_PRESETS = [
  { name: 'Brasão EDAFS', src: logoEdafs, previewH: 22 },
  { name: 'Logo RP Simulation', src: rpLogo, previewH: 20 },
  { name: 'Piloto EDAFS (PNG)', src: pilotoPng, previewH: 24 },
  { name: 'A-29 Vista Topo (PNG)', src: a29Cutout, previewH: 22 },
  { name: 'A-29 Perfil (PNG)', src: a29Alt, previewH: 22 },
  { name: 'Logo MSFS 2024', src: mfLogo24, previewH: 20 },
  { name: 'Logo MSFS 2020', src: mfLogo, previewH: 15 },
  { name: 'Ícone Twitch', src: twLogo, previewH: 20 },
  { name: 'Ícone TikTok', src: tkLogo, previewH: 20 },
];

const TEMPLATE_CATALOG: { id: TemplateKind; format: PresetKey; title: string; desc: string; badge?: string }[] = [
  { id: 'reels_pov_cockpit', format: 'reels', title: 'Reels • POV Cockpit Virais', desc: 'Título centralizado na grelha 1:1 com tag de imersão no topo', badge: 'REELS' },
  { id: 'reels_smoke_speed', format: 'reels', title: 'Reels • Fumo & Arrasto', desc: 'Fonte preenchida com arrasto de velocidade lateral e feixe ótico', badge: 'REELS' },
  { id: 'reels_bastidores', format: 'reels', title: 'Reels • Bastidores do Voo', desc: 'Estilo criador moderno com pílula glass e chamada direta', badge: 'REELS' },
  { id: 'reels_agenda_drop', format: 'reels', title: 'Reels • Drop de Agenda', desc: 'Card vertical com 3 paragens confirmadas e brasão oficial', badge: 'REELS' },
  { id: 'reels_manobra_dia', format: 'reels', title: 'Reels • Manobra em Destaque', desc: 'Nome da acrobacia atrás do avião encaixado no corte do perfil', badge: 'REELS' },
  { id: 'reels_onboard_audio', format: 'reels', title: 'Reels • Fonia & Rádio Real', desc: 'Estética áudio da esquadrilha com legenda destacada no centro', badge: 'REELS' },
  { id: 'reels_recrutamento', format: 'reels', title: 'Reels • Venha Voar na Ala', desc: 'Convite de alistamento com alto impacto visual para Stories', badge: 'REELS' },
  { id: 'reels_highlights_1x1', format: 'reels', title: 'Reels • Capa Perfeita de Feed', desc: '100% alinhado para não cortar nada na grelha 1:1 do Instagram', badge: 'REELS' },

  { id: 'insta_carrossel_capa', format: 'portrait', title: 'Feed • Capa de Carrossel', desc: 'Título editorial forte com indicador "Deslize para o lado →"', badge: 'INSTA' },
  { id: 'insta_smoke_trail_feed', format: 'portrait', title: 'Feed • Rasto de Velocidade', desc: 'Tipografia sólida com efeito de arrasto atrás do A-29', badge: 'INSTA' },
  { id: 'insta_post_impacto', format: 'portrait', title: 'Feed • Manchete Impacto 4:5', desc: 'Contraste limpo para anúncios grandes e fotos de formação', badge: 'INSTA' },
  { id: 'insta_checkin_icao', format: 'portrait', title: 'Feed • Check-in Aeródromo', desc: 'Código ICAO gigante no topo + cidade confirmada na base', badge: 'INSTA' },
  { id: 'insta_citacao_piloto', format: 'square', title: 'Feed • Frase / Doutrina 1:1', desc: 'Card escuro elegante para frases de aviação e valores EDAFS', badge: 'INSTA' },
  { id: 'insta_ficha_aeronave', format: 'portrait', title: 'Feed • Spec Post A-29', desc: 'Layout técnico de envolvimento mostrando dados do Super Tucano', badge: 'INSTA' },
  { id: 'insta_save_the_date', format: 'square', title: 'Feed • Save The Date 1:1', desc: 'Data gigante centralizada com glassmorphism para lembrete', badge: 'INSTA' },

  { id: 'clean_airshow', format: 'portrait', title: 'Clean Airshow • Sólido', desc: 'Visual limpo, fonte preenchida branca e foco total na foto', badge: 'CLEAN' },
  { id: 'clean_institucional', format: 'square', title: 'Institucional Sóbrio', desc: 'Brasão discreto, título sólido nítido e degradê suave na base', badge: 'CLEAN' },
  { id: 'clean_agenda', format: 'portrait', title: 'Agenda Direta • Preenchida', desc: 'Data, local e horário com leitura imediata sem poluição', badge: 'CLEAN' },
  { id: 'clean_story_invite', format: 'reels', title: 'Story Convite Clean', desc: 'Layout leve para Stories com badge arredondado na base', badge: 'CLEAN' },
  { id: 'clean_manobra', format: 'square', title: 'Destaque de Manobra', desc: 'Tipografia preenchida atrás do avião sem grelhas ou ruídos', badge: 'CLEAN' },
  { id: 'clean_anuncio', format: 'portrait', title: 'Anúncio Oficial Leve', desc: 'Card glass subtil com tipografia sólida de alto contraste', badge: 'CLEAN' },
  { id: 'clean_youtube', format: 'landscape', title: 'Capa YouTube / Live Limpa', desc: 'Título forte preenchido à esquerda com respiro para o avião', badge: 'CLEAN' },
  { id: 'clean_photo_showcase', format: 'landscape', title: 'Galeria Fotográfica Pura', desc: 'Foto 100% limpa com assinatura elegante no rodapé', badge: 'CLEAN' },
  { id: 'speed_em_acao', format: 'landscape', title: 'Speed Motion • Em Ação', desc: 'Arrasto de velocidade na fonte preenchida e aviões à frente', badge: 'DESTAQUE' },
  { id: 'broadcast_bauru', format: 'landscape', title: 'Broadcast Airshow • Bauru', desc: 'Moldura fina e título preenchido atrás da aeronave' },
  { id: 'topgun_sunset', format: 'portrait', title: 'Golden Hour • Pôr do Sol', desc: 'Luz âmbar quente com título preenchido em degradê suave' },
  { id: 'minimal_squadron', format: 'portrait', title: 'Esquadrão Editorial', desc: 'Composição minimalista com título sólido e margens limpas' },
  { id: 'story_countdown', format: 'reels', title: 'Story Horário Oficial', desc: 'Card de vidro vertical com horário preenchido em destaque' },
  { id: 'pilot_dossier', format: 'portrait', title: 'Apresentação de Piloto', desc: 'Destaque limpo para nome de guerra e posição na ala' },
  { id: 'breaking_aviation', format: 'square', title: 'Comunicado Rápido', desc: 'Manchete preenchida direta para avisos de última hora' },
  { id: 'cinema_widescreen', format: 'landscape', title: 'Widescreen Cinematográfico', desc: 'Sombras suaves de cinema e tipografia espaçada sólida' },
  { id: 'nextgen_2024', format: 'landscape', title: 'Showcase MSFS 2024', desc: 'Selo oficial MSFS 2024 com chamada limpa na base' },
  { id: 'retro_duotone', format: 'portrait', title: 'Clássico Azul & Ouro', desc: 'Cores tradicionais com fonte preenchida e contorno subtil' },
  { id: 'glass_reels', format: 'reels', title: 'Capa Reels Central 1:1', desc: 'Painel de vidro alinhado ao corte quadrado do perfil' },
  { id: 'agenda_gold', format: 'portrait', title: 'Confirmação Dourada', desc: 'Título preenchido com pílula de vidro para data e ICAO' },
  { id: 'notam_hud', format: 'square', title: 'Aviso Operacional NOTAM', desc: 'Painel escuro centralizado para comunicados internos' },
];

const FONT_OPTIONS = [
  { value: 'StratumNo2', label: 'Stratum (Tática)', fontPreview: 'StratumNo2' },
  { value: 'Comum', label: 'Comum (Títulos)', fontPreview: 'Comum' },
  { value: 'Regular', label: 'Regular (Corpo)', fontPreview: 'Regular' },
  { value: 'PosicaoFont', label: 'Posição (Números)', fontPreview: 'PosicaoFont' },
];

const BLEND_OPTIONS = [
  { value: 'source-over', label: 'Normal (Padrão)' },
  { value: 'overlay', label: 'Overlay (Mesclar Luz)' },
  { value: 'soft-light', label: 'Luz Suave (Fumaça)' },
  { value: 'screen', label: 'Screen (Clarear)' },
  { value: 'difference', label: 'Difference (Contraste)' },
];

const QUALITY_OPTIONS = [
  { value: '2', label: 'Ultra HD 2x (Máxima)' },
  { value: '1', label: 'Original 1x (1080p)' },
];

const HANDLE_CURSORS: Record<HandleId, string> = {
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
};

const sanitizeHex = (val?: string, fallback = '#FFFFFF'): string => {
  if (!val || typeof val !== 'string') return fallback;
  const clean = val.trim().replace(/[^0-9a-fA-F]/g, '');
  if (clean.length === 6) return `#${clean.toUpperCase()}`;
  if (clean.length === 3) {
    return `#${clean.split('').map((c) => c + c).join('').toUpperCase()}`;
  }
  return fallback;
};

const hexToRgba = (hex?: string, alpha = 1) => {
  const safe = sanitizeHex(hex, '#0F172A').slice(1);
  const bigint = parseInt(safe, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  const clampedAlpha = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1;
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
};

const ensureCanvasSize = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const tw = Math.max(1, Math.round(w));
  const th = Math.max(1, Math.round(h));
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
};

const getHandlePositions = (b: HitBox): Record<HandleId, { x: number; y: number }> => ({
  nw: { x: b.x, y: b.y },
  n: { x: b.x + b.w / 2, y: b.y },
  ne: { x: b.x + b.w, y: b.y },
  e: { x: b.x + b.w, y: b.y + b.h / 2 },
  se: { x: b.x + b.w, y: b.y + b.h },
  s: { x: b.x + b.w / 2, y: b.y + b.h },
  sw: { x: b.x, y: b.y + b.h },
  w: { x: b.x, y: b.y + b.h / 2 },
});

const drawRoundedRectPath = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const PrettySlider = React.memo(({
  label,
  valueDisplay,
  value,
  min,
  max,
  step = 1,
  defaultValue,
  onChange,
  accent = '#0ea5e9',
}: {
  label: string;
  valueDisplay: string | number;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  onChange: (v: number) => void;
  accent?: string;
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.42rem' }}>
      <div className="studio-label" style={{ marginBottom: 0 }}>
        <span>{label}</span>
        <span
          style={{
            color: '#f8fafc',
            fontWeight: 700,
            fontSize: '0.68rem',
            fontVariantNumeric: 'tabular-nums',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '1px 6px',
            borderRadius: '6px',
          }}
        >
          {valueDisplay}
        </span>
      </div>
      <div className="slider-track-wrap">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onDoubleClick={() => {
            if (defaultValue !== undefined) onChange(defaultValue);
          }}
          title={defaultValue !== undefined ? '2 cliques para repor o padrão' : undefined}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="pretty-range"
          style={{
            background: `linear-gradient(90deg, ${accent} 0%, #38bdf8 ${pct}%, rgba(15, 23, 42, 0.9) ${pct}%, rgba(15, 23, 42, 0.9) 100%)`,
          }}
        />
      </div>
    </div>
  );
});

const StudioToggle = React.memo(({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) => (
  <div
    onClick={() => onChange(!checked)}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.48rem 0.7rem',
      borderRadius: '11px',
      background: checked ? 'rgba(14, 165, 233, 0.12)' : 'rgba(0,0,0,0.25)',
      border: checked ? '1px solid rgba(14, 165, 233, 0.38)' : '1px solid rgba(255,255,255,0.07)',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      userSelect: 'none',
    }}
  >
    <span style={{ fontSize: '0.78rem', color: checked ? '#f8fafc' : '#cbd5e1', fontWeight: 500 }}>{label}</span>
    <div
      style={{
        width: '36px',
        height: '20px',
        borderRadius: '999px',
        background: checked ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'rgba(255,255,255,0.14)',
        position: 'relative',
        transition: 'background 0.25s ease',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: '#ffffff',
          position: 'absolute',
          top: '3px',
          left: checked ? '19px' : '3px',
          transition: 'left 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '0 2px 5px rgba(0,0,0,0.45)',
        }}
      />
    </div>
  </div>
));

const StudioSelect = ({
  value,
  options,
  onChange,
  compact = false,
}: {
  value: string;
  options: { value: string; label: string; fontPreview?: string }[];
  onChange: (val: string) => void;
  compact?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const current = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: compact ? 'auto' : '100%', zIndex: open ? 80 : 1 }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          background: 'rgba(15, 23, 42, 0.78)',
          border: open ? '1px solid #0ea5e9' : '1px solid rgba(255,255,255,0.12)',
          color: '#f8fafc',
          padding: compact ? '0.45rem 0.7rem' : '0.55rem 0.75rem',
          borderRadius: '10px',
          fontSize: '0.8rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          cursor: 'pointer',
          transition: 'all 0.18s ease',
          boxShadow: open ? '0 0 0 3px rgba(14,165,233,0.18)' : 'none',
        }}
      >
        <span
          style={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontFamily: current?.fontPreview ? `"${current.fontPreview}", sans-serif` : 'inherit',
          }}
        >
          {current?.label}
        </span>
        <ChevronDown
          size={14}
          color="#94a3b8"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', flexShrink: 0 }}
        />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            minWidth: '175px',
            background: 'rgba(11, 15, 25, 0.98)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(14, 165, 233, 0.35)',
            borderRadius: '12px',
            padding: '0.35rem',
            boxShadow: '0 16px 36px rgba(0,0,0,0.7)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {options.map((opt) => {
            const isSel = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  background: isSel ? 'rgba(14, 165, 233, 0.18)' : 'transparent',
                  border: 'none',
                  color: isSel ? '#38bdf8' : '#e2e8f0',
                  padding: '0.52rem 0.65rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: opt.fontPreview ? `"${opt.fontPreview}", sans-serif` : 'inherit',
                }}
              >
                <span>{opt.label}</span>
                {isSel && <Check size={13} color="#38bdf8" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ColorPill = React.memo(({
  label,
  color,
  onChange,
}: {
  label?: string;
  color: string;
  onChange: (hex: string) => void;
}) => {
  const safeExternal = sanitizeHex(color, '#FFFFFF');
  const [draft, setDraft] = useState<string>(safeExternal);

  useEffect(() => {
    setDraft(sanitizeHex(color, '#FFFFFF'));
  }, [color]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^#0-9a-fA-F]/g, '');
    const withHash = raw.startsWith('#') ? `#${raw.slice(1).replace(/#/g, '').slice(0, 6)}` : `#${raw.replace(/#/g, '').slice(0, 6)}`;
    setDraft(withHash.toUpperCase());

    const hexBody = withHash.slice(1);
    if (hexBody.length === 6) {
      onChange(`#${hexBody.toUpperCase()}`);
    }
  };

  const handleBlur = () => {
    const body = draft.replace('#', '');
    if (body.length === 6) {
      const normalized = `#${body.toUpperCase()}`;
      setDraft(normalized);
      onChange(normalized);
    } else if (body.length === 3) {
      const expanded = `#${body.split('').map((c) => c + c).join('').toUpperCase()}`;
      setDraft(expanded);
      onChange(expanded);
    } else {
      setDraft('#FFFFFF');
      onChange('#FFFFFF');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', flex: 1, minWidth: 0 }}>
      {label && <span className="studio-label" style={{ marginBottom: 0 }}>{label}</span>}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          background: 'rgba(0,0,0,0.35)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px',
          padding: '0.3rem 0.55rem 0.3rem 0.35rem',
        }}
      >
        <label
          title="Clique para selecionar uma cor"
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '7px',
            background: safeExternal,
            border: '1px solid rgba(255,255,255,0.32)',
            cursor: 'pointer',
            flexShrink: 0,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <input
            type="color"
            value={safeExternal}
            onChange={(e) => {
              const next = sanitizeHex(e.target.value, '#FFFFFF');
              setDraft(next);
              onChange(next);
            }}
            style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer', width: '100%', height: '100%' }}
          />
        </label>
        <input
          type="text"
          value={draft}
          maxLength={7}
          onChange={handleTextChange}
          onBlur={handleBlur}
          placeholder="#FFFFFF"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#f8fafc',
            fontSize: '0.76rem',
            fontFamily: 'monospace',
            width: '100%',
            outline: 'none',
            textTransform: 'uppercase',
          }}
        />
      </div>
    </div>
  );
});

export default function Studio() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const artboardWrapRef = useRef<HTMLDivElement | null>(null);
  const inlineTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const bgCompositeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickerScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthSmallCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskHelperCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const noisePatternCacheRef = useRef<CanvasPattern | null>(null);

  const imageCache = useRef<Record<string, HTMLImageElement>>({});
  const objectUrlsRef = useRef<string[]>([]);
  const layerBoundsRef = useRef<Record<string, HitBox>>({});
  const rafIdRef = useRef<number | null>(null);
  const renderVersionRef = useRef<number>(0);

  const [isMobile, setIsMobile] = useState<boolean>(typeof window !== 'undefined' ? window.innerWidth <= 960 : false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('templates');
  const [presetFilter, setPresetFilter] = useState<'all' | PresetKey>('all');

  const [preset, setPreset] = useState<PresetKey>('portrait');
  const [exportScale, setExportScale] = useState<string>('2');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [bgSrc, setBgSrc] = useState<string>(tucano2);
  const [bgBaseColor, setBgBaseColor] = useState<string>('#061526');
  const [bgOpacity, setBgOpacity] = useState<number>(100);
  const [bgScale, setBgScale] = useState<number>(1.02);
  const [bgOffsetX, setBgOffsetX] = useState<number>(0);
  const [bgOffsetY, setBgOffsetY] = useState<number>(0);
  const [bgBrightness, setBgBrightness] = useState<number>(102);
  const [bgContrast, setBgContrast] = useState<number>(105);
  const [bgSaturation, setBgSaturation] = useState<number>(106);
  const [artboardRadius, setArtboardRadius] = useState<number>(0);

  const [diagLines, setDiagLines] = useState<number>(0);
  const [diagSpacing, setDiagSpacing] = useState<number>(12);
  const [scanlines, setScanlines] = useState<number>(0);
  const [rgbShift, setRgbShift] = useState<number>(0);
  const [frameEnabled, setFrameEnabled] = useState<boolean>(false);
  const [frameColor, setFrameColor] = useState<string>('#38BDF8');
  const [frameOpacity, setFrameOpacity] = useState<number>(60);
  const [frameInset, setFrameInset] = useState<number>(32);
  const [frameRadius, setFrameRadius] = useState<number>(36);
  const [frameThickness, setFrameThickness] = useState<number>(2.5);

  const [bottomShadow, setBottomShadow] = useState<number>(82);
  const [bottomShadowHeight, setBottomShadowHeight] = useState<number>(50);
  const [topGradient, setTopGradient] = useState<number>(18);
  const [radialVignette, setRadialVignette] = useState<number>(20);
  const [gradOverlayOpacity, setGradOverlayOpacity] = useState<number>(12);
  const [gradColorA, setGradColorA] = useState<string>('#38BDF8');
  const [gradColorB, setGradColorB] = useState<string>('#041536');
  const [gradAngle, setGradAngle] = useState<number>(160);
  const [filmGrain, setFilmGrain] = useState<number>(0);

  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(false);
  const [isDropHover, setIsDropHover] = useState<boolean>(false);
  const [hoverCursor, setHoverCursor] = useState<string>('default');

  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [artboardDisplaySize, setArtboardDisplaySize] = useState<{ w: number; h: number }>({ w: 540, h: 675 });

  const [layers, setLayers] = useState<StudioLayer[]>([
    {
      id: 'insta-logo',
      type: 'sticker',
      name: 'Brasão EDAFS',
      visible: true,
      x: 50,
      y: 11,
      src: logoEdafs,
      scale: 0.38,
      shadow: true,
      shadowOpacity: 40,
      shadowBlur: 24,
      shadowOffsetY: 6,
      opacity: 96,
    },
    {
      id: 'insta-overline',
      type: 'text',
      name: 'Tag Superior',
      visible: true,
      x: 50,
      y: 74,
      text: 'ESQUADRILHA DA FUMAÇA VIRTUAL',
      fontFamily: 'Comum',
      fontSize: 27,
      color: '#38BDF8',
      align: 'center',
      uppercase: true,
      shadow: true,
      shadowColor: '#000000',
      shadowOpacity: 65,
      shadowBlur: 14,
      shadowOffsetY: 4,
      letterSpacing: 6,
      opacity: 100,
    },
    {
      id: 'insta-main-title',
      type: 'text',
      name: 'Título Principal Sólido',
      visible: true,
      x: 50,
      y: 82.5,
      text: 'POR DENTRO\nDA FORMAÇÃO',
      fontFamily: 'StratumNo2',
      fontSize: 100,
      color: '#FFFFFF',
      useGradient: false,
      color2: '#CBD5E1',
      gradientAngle: 180,
      align: 'center',
      uppercase: true,
      hollowText: false,
      shadow: true,
      shadowColor: '#000000',
      shadowOpacity: 75,
      shadowBlur: 26,
      shadowOffsetY: 8,
      letterSpacing: 3,
      lineHeight: 0.96,
      opacity: 100,
    },
    {
      id: 'insta-swipe',
      type: 'text',
      name: 'CTA Carrossel',
      visible: true,
      x: 50,
      y: 92.5,
      text: 'DESLIZE PARA O LADO →',
      fontFamily: 'Comum',
      fontSize: 23,
      color: '#FFFFFF',
      textBgGlass: true,
      textBgPadding: 15,
      textBgRadius: 999,
      align: 'center',
      uppercase: true,
      letterSpacing: 5,
      opacity: 96,
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>('insta-main-title');
  const [activeLeftTab, setActiveLeftTab] = useState<'bg' | 'overlays' | 'elements' | 'templates'>('templates');
  const [dragState, setDragState] = useState<DragAction | null>(null);

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;
  const editingLayer = layers.find((l) => l.id === editingTextId && l.type === 'text') || null;
  const currentSpec = PRESETS[preset];

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
    };
  }, []);

  const registerObjectUrl = (file: File) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    return url;
  };

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth <= 960);
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setArtboardDisplaySize({ w: rect.width, h: rect.height });
      }
    };
    onResize();
    const obs = new ResizeObserver(onResize);
    if (artboardWrapRef.current) obs.observe(artboardWrapRef.current);
    window.addEventListener('resize', onResize);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [preset]);

  useEffect(() => {
    if (editingTextId && inlineTextareaRef.current) {
      const el = inlineTextareaRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editingTextId]);

  const getNoisePattern = (ctx: CanvasRenderingContext2D) => {
    if (noisePatternCacheRef.current) return noisePatternCacheRef.current;
    const nCanvas = document.createElement('canvas');
    nCanvas.width = 140;
    nCanvas.height = 140;
    const nCtx = nCanvas.getContext('2d');
    if (nCtx) {
      const imgData = nCtx.createImageData(140, 140);
      for (let i = 0; i < imgData.data.length; i += 4) {
        const val = Math.random() * 255;
        imgData.data[i] = val;
        imgData.data[i + 1] = val;
        imgData.data[i + 2] = val;
        imgData.data[i + 3] = 255;
      }
      nCtx.putImageData(imgData, 0, 0);
      noisePatternCacheRef.current = ctx.createPattern(nCanvas, 'repeat');
    }
    return noisePatternCacheRef.current;
  };

  const loadImg = useCallback((src: string): Promise<HTMLImageElement> => {
    const cached = imageCache.current[src];
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return Promise.resolve(cached);
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCache.current[src] = img;
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }, []);

  const renderGlassBox = (
    ctx: CanvasRenderingContext2D,
    bgSourceCanvas: HTMLCanvasElement,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    blurPx: number,
    tintHex: string,
    tintAlpha: number,
    borderAlpha: number,
    resMultiplier = 1
  ) => {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();

    if (blurPx > 0) {
      ctx.filter = `blur(${blurPx * resMultiplier}px)`;
      const m = blurPx * 2;
      const sx = Math.max(0, (x - m) * resMultiplier);
      const sy = Math.max(0, (y - m) * resMultiplier);
      const sw = Math.min(bgSourceCanvas.width - sx, (w + m * 2) * resMultiplier);
      const sh = Math.min(bgSourceCanvas.height - sy, (h + m * 2) * resMultiplier);
      if (sw > 1 && sh > 1) {
        ctx.drawImage(bgSourceCanvas, sx, sy, sw, sh, x - m, y - m, w + m * 2, h + m * 2);
      }
      ctx.filter = 'none';
    }

    ctx.fillStyle = hexToRgba(tintHex, tintAlpha);
    ctx.fillRect(x, y, w, h);

    const sheen = ctx.createLinearGradient(x, y, x + w * 0.8, y + h);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);

    ctx.restore();

    if (borderAlpha > 0) {
      ctx.save();
      drawRoundedRectPath(ctx, x, y, w, h, radius);
      const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
      borderGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, borderAlpha * 1.3)})`);
      borderGrad.addColorStop(0.5, `rgba(255, 255, 255, ${borderAlpha * 0.35})`);
      borderGrad.addColorStop(1, `rgba(56, 189, 248, ${borderAlpha * 0.85})`);
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
  };

  const renderAnamorphicStreak = (
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    canvasW: number,
    widthPct: number,
    hexColor: string,
    opacityPct: number
  ) => {
    const safeHex = sanitizeHex(hexColor, '#7DD3FC');
    const streakW = (widthPct / 100) * canvasW;
    const x0 = centerX - streakW / 2;
    const x1 = centerX + streakW / 2;
    const alpha = (opacityPct / 100) * 0.85;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const glowGrad = ctx.createLinearGradient(x0, centerY, x1, centerY);
    glowGrad.addColorStop(0, hexToRgba(safeHex, 0));
    glowGrad.addColorStop(0.22, hexToRgba(safeHex, alpha * 0.35));
    glowGrad.addColorStop(0.5, hexToRgba('#FFFFFF', Math.min(1, alpha * 0.85)));
    glowGrad.addColorStop(0.78, hexToRgba(safeHex, alpha * 0.35));
    glowGrad.addColorStop(1, hexToRgba(safeHex, 0));

    const vertGlow = ctx.createLinearGradient(centerX, centerY - 20, centerX, centerY + 20);
    vertGlow.addColorStop(0, 'rgba(0,0,0,0)');
    vertGlow.addColorStop(0.5, hexToRgba(safeHex, alpha * 0.3));
    vertGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vertGlow;
    ctx.fillRect(x0, centerY - 20, streakW, 40);

    ctx.fillStyle = glowGrad;
    ctx.fillRect(x0, centerY - 2, streakW, 4);
    ctx.restore();
  };

  const applyFastSubjectForegroundMask = (
    ctx: CanvasRenderingContext2D,
    smallRawCanvas: HTMLCanvasElement,
    styledBgCanvas: HTMLCanvasElement,
    region: HitBox,
    W: number,
    H: number,
    sensitivity: number,
    scaleFactor: number
  ) => {
    const rx = Math.max(0, Math.floor(region.x));
    const ry = Math.max(0, Math.floor(region.y));
    const rw = Math.min(W - rx, Math.ceil(region.w));
    const rh = Math.min(H - ry, Math.ceil(region.h));
    if (rw <= 4 || rh <= 4) return;

    const sW = smallRawCanvas.width;
    const sH = smallRawCanvas.height;
    const ratioX = sW / W;
    const ratioY = sH / H;

    const srx = Math.max(0, Math.floor(rx * ratioX));
    const sry = Math.max(0, Math.floor(ry * ratioY));
    const srw = Math.max(2, Math.min(sW - srx, Math.ceil(rw * ratioX)));
    const srh = Math.max(2, Math.min(sH - sry, Math.ceil(rh * ratioY)));

    const rawCtx = smallRawCanvas.getContext('2d', { willReadFrequently: true });
    if (!rawCtx) return;

    const fullSmallData = rawCtx.getImageData(0, 0, sW, sH).data;
    const sampleCoords = [
      [Math.floor(sW * 0.06), Math.floor(sH * 0.06)],
      [Math.floor(sW * 0.5), Math.floor(sH * 0.04)],
      [Math.floor(sW * 0.94), Math.floor(sH * 0.06)],
      [Math.floor(sW * 0.12), Math.min(sH - 1, Math.max(1, sry))],
      [Math.floor(sW * 0.88), Math.min(sH - 1, Math.max(1, sry))],
    ];

    let sR = 0;
    let sG = 0;
    let sB = 0;
    for (let i = 0; i < sampleCoords.length; i++) {
      const idx = (sampleCoords[i][1] * sW + sampleCoords[i][0]) * 4;
      sR += fullSmallData[idx];
      sG += fullSmallData[idx + 1];
      sB += fullSmallData[idx + 2];
    }
    sR /= sampleCoords.length;
    sG /= sampleCoords.length;
    sB /= sampleCoords.length;

    const patch = rawCtx.getImageData(srx, sry, srw, srh);
    const data = patch.data;
    const thresh = Math.max(12, 108 - sensitivity * 0.95);
    const feather = 26;

    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - sR;
      const dg = data[i + 1] - sG;
      const db = data[i + 2] - sB;
      const dist = Math.sqrt(dr * dr * 0.32 + dg * dg * 0.42 + db * db * 0.26) * 1.65;

      let alpha = 0;
      if (dist > thresh + feather) {
        alpha = 255;
      } else if (dist > thresh) {
        alpha = Math.round(((dist - thresh) / feather) * 255);
      }
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = alpha;
    }

    if (!maskHelperCanvasRef.current) {
      maskHelperCanvasRef.current = document.createElement('canvas');
    }
    const maskC = maskHelperCanvasRef.current;
    ensureCanvasSize(maskC, srw, srh);
    const mCtx = maskC.getContext('2d')!;
    mCtx.clearRect(0, 0, srw, srh);
    mCtx.putImageData(patch, 0, 0);

    if (!stickerScratchCanvasRef.current) {
      stickerScratchCanvasRef.current = document.createElement('canvas');
    }
    const hiPatch = stickerScratchCanvasRef.current;
    const outW = Math.max(2, Math.round(rw * scaleFactor));
    const outH = Math.max(2, Math.round(rh * scaleFactor));
    ensureCanvasSize(hiPatch, outW, outH);
    const hiCtx = hiPatch.getContext('2d')!;
    hiCtx.clearRect(0, 0, outW, outH);
    hiCtx.imageSmoothingEnabled = true;
    hiCtx.imageSmoothingQuality = 'high';

    hiCtx.drawImage(maskC, 0, 0, srw, srh, 0, 0, outW, outH);
    hiCtx.globalCompositeOperation = 'source-in';
    hiCtx.drawImage(styledBgCanvas, rx * scaleFactor, ry * scaleFactor, outW, outH, 0, 0, outW, outH);
    hiCtx.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(hiPatch, 0, 0, outW, outH, rx, ry, rw, rh);
    ctx.restore();
  };

  const drawTransformHandles = (ctx: CanvasRenderingContext2D, box: HitBox, mobileTouch: boolean) => {
    ctx.save();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    const handles = getHandlePositions(box);
    const size = mobileTouch ? 26 : 16;
    (Object.keys(handles) as HandleId[]).forEach((hKey) => {
      const pt = handles[hKey];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3.5;
      drawRoundedRectPath(ctx, pt.x - size / 2, pt.y - size / 2, size, size, 5);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(box.x + box.w / 2, box.y + box.h / 2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const renderSceneToCanvas = useCallback(
    async (targetCanvas: HTMLCanvasElement, exportMode: boolean, scaleFactor = 1, jobVersion?: number) => {
      const ctx = targetCanvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const W = currentSpec.width;
      const H = currentSpec.height;
      const realW = Math.round(W * scaleFactor);
      const realH = Math.round(H * scaleFactor);

      const sourcesToLoad = new Set<string>();
      if (bgOpacity > 0 && bgSrc) sourcesToLoad.add(bgSrc);
      layers.forEach((l) => {
        if (l.visible && l.type === 'sticker' && l.src) sourcesToLoad.add(l.src);
      });
      await Promise.all(Array.from(sourcesToLoad).map((s) => loadImg(s).catch(() => null)));

      if (jobVersion !== undefined && jobVersion !== renderVersionRef.current) return;

      const safeBgBase = sanitizeHex(bgBaseColor, '#030712');
      const safeGradA = sanitizeHex(gradColorA, '#38BDF8');
      const safeGradB = sanitizeHex(gradColorB, '#041536');
      const safeFrameCol = sanitizeHex(frameColor, '#38BDF8');

      ensureCanvasSize(targetCanvas, realW, realH);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, realW, realH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = exportMode ? 'high' : 'medium';

      if (!bgCompositeCanvasRef.current) {
        bgCompositeCanvasRef.current = document.createElement('canvas');
      }
      const bgCanvas = bgCompositeCanvasRef.current;
      ensureCanvasSize(bgCanvas, realW, realH);
      const bgCtx = bgCanvas.getContext('2d')!;
      bgCtx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
      bgCtx.imageSmoothingEnabled = true;
      bgCtx.imageSmoothingQuality = exportMode ? 'high' : 'medium';

      const needsDepthMask = layers.some((l) => l.visible && l.type === 'text' && l.behindSubject);
      const depthDownscaleW = exportMode ? 700 : 320;
      const depthDownscaleH = Math.max(180, Math.round((H / W) * depthDownscaleW));

      if (needsDepthMask) {
        if (!depthSmallCanvasRef.current) {
          depthSmallCanvasRef.current = document.createElement('canvas');
        }
        ensureCanvasSize(depthSmallCanvasRef.current, depthDownscaleW, depthDownscaleH);
        const dCtx = depthSmallCanvasRef.current.getContext('2d', { willReadFrequently: true })!;
        dCtx.setTransform(depthDownscaleW / W, 0, 0, depthDownscaleH / H, 0, 0);
        dCtx.fillStyle = safeBgBase;
        dCtx.fillRect(0, 0, W, H);
      }

      bgCtx.fillStyle = safeBgBase;
      bgCtx.fillRect(0, 0, W, H);

      const bgImg = imageCache.current[bgSrc];
      if (bgOpacity > 0 && bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const imgRatio = bgImg.width / bgImg.height;
        const canvasRatio = W / H;
        let drawW = W;
        let drawH = H;

        if (imgRatio > canvasRatio) {
          drawH = H;
          drawW = H * imgRatio;
        } else {
          drawW = W;
          drawH = W / imgRatio;
        }

        drawW *= bgScale;
        drawH *= bgScale;

        const drawX = (W - drawW) / 2 + (bgOffsetX / 100) * W;
        const drawY = (H - drawH) / 2 + (bgOffsetY / 100) * H;

        bgCtx.save();
        bgCtx.globalAlpha = bgOpacity / 100;
        if (bgBrightness !== 100 || bgContrast !== 100 || bgSaturation !== 100) {
          bgCtx.filter = `brightness(${bgBrightness}%) contrast(${bgContrast}%) saturate(${bgSaturation}%)`;
        }
        bgCtx.drawImage(bgImg, drawX, drawY, drawW, drawH);
        bgCtx.restore();

        if (needsDepthMask && depthSmallCanvasRef.current) {
          const dCtx = depthSmallCanvasRef.current.getContext('2d', { willReadFrequently: true })!;
          dCtx.drawImage(bgImg, drawX, drawY, drawW, drawH);
        }
      }

      if (gradOverlayOpacity > 0) {
        const rad = (gradAngle * Math.PI) / 180;
        const cx = W / 2;
        const cy = H / 2;
        const len = Math.hypot(W, H) / 2;
        const duotone = bgCtx.createLinearGradient(
          cx - Math.cos(rad) * len,
          cy - Math.sin(rad) * len,
          cx + Math.cos(rad) * len,
          cy + Math.sin(rad) * len
        );
        duotone.addColorStop(0, hexToRgba(safeGradA, gradOverlayOpacity / 100));
        duotone.addColorStop(1, hexToRgba(safeGradB, (gradOverlayOpacity / 100) * 0.9));
        bgCtx.fillStyle = duotone;
        bgCtx.fillRect(0, 0, W, H);
      }

      if (radialVignette > 0) {
        const outerR = Math.hypot(W, H) * 0.62;
        const innerR = Math.min(W, H) * 0.22;
        const radGrad = bgCtx.createRadialGradient(W / 2, H / 2, innerR, W / 2, H / 2, outerR);
        radGrad.addColorStop(0, 'rgba(3, 7, 18, 0)');
        radGrad.addColorStop(1, `rgba(2, 5, 14, ${(radialVignette / 100) * 0.92})`);
        bgCtx.fillStyle = radGrad;
        bgCtx.fillRect(0, 0, W, H);
      }

      if (topGradient > 0) {
        const gradTop = bgCtx.createLinearGradient(0, 0, 0, H * 0.42);
        gradTop.addColorStop(0, `rgba(2, 6, 17, ${(topGradient / 100) * 0.92})`);
        gradTop.addColorStop(1, 'rgba(2, 6, 17, 0)');
        bgCtx.fillStyle = gradTop;
        bgCtx.fillRect(0, 0, W, H * 0.42);
      }

      if (bottomShadow > 0 && bottomShadowHeight > 0) {
        const startY = H * (1 - bottomShadowHeight / 100);
        const gradBot = bgCtx.createLinearGradient(0, startY, 0, H);
        gradBot.addColorStop(0, 'rgba(2, 6, 17, 0)');
        gradBot.addColorStop(0.55, `rgba(2, 6, 17, ${(bottomShadow / 100) * 0.68})`);
        gradBot.addColorStop(1, `rgba(2, 6, 17, ${Math.min(0.99, (bottomShadow / 100) * 1.05)})`);
        bgCtx.fillStyle = gradBot;
        bgCtx.fillRect(0, startY, W, H - startY);
      }

      ctx.save();
      ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
      if (artboardRadius > 0) {
        drawRoundedRectPath(ctx, 0, 0, W, H, artboardRadius);
        ctx.clip();
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(bgCanvas, 0, 0);
      ctx.restore();

      const nextBounds: Record<string, HitBox> = {};
      const isActivelyDragging = !!dragState && !exportMode;

      for (const layer of layers) {
        if (!layer.visible) continue;
        const posX = (layer.x / 100) * W;
        const posY = (layer.y / 100) * H;
        const layerAlpha = Math.max(0, Math.min(1, (layer.opacity ?? 100) / 100));

        ctx.save();
        ctx.globalAlpha = layerAlpha;
        ctx.globalCompositeOperation = layer.blendMode || 'source-over';

        if (layer.type === 'glass') {
          const boxW = ((layer.boxWidth ?? 80) / 100) * W;
          const boxH = ((layer.boxHeight ?? 22) / 100) * H;
          const boxX = posX - boxW / 2;
          const boxY = posY - boxH / 2;

          ctx.save();
          drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, layer.borderRadius ?? 28);
          ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
          ctx.shadowBlur = 32 * scaleFactor;
          ctx.shadowOffsetY = 12 * scaleFactor;
          ctx.fillStyle = 'rgba(0,0,0,0.01)';
          ctx.fill();
          ctx.restore();

          renderGlassBox(
            ctx,
            bgCanvas,
            boxX,
            boxY,
            boxW,
            boxH,
            layer.borderRadius ?? 28,
            layer.glassBlur ?? 18,
            sanitizeHex(layer.glassTint, '#0F172A'),
            (layer.glassOpacity ?? 40) / 100,
            (layer.glassBorderOpacity ?? 35) / 100,
            scaleFactor
          );

          if (!exportMode) nextBounds[layer.id] = { x: boxX, y: boxY, w: boxW, h: boxH };
        }

        if (layer.type === 'sticker' && layer.src) {
          const stImg = imageCache.current[layer.src];
          if (stImg && stImg.complete && stImg.naturalWidth > 0) {
            const scale = layer.scale ?? 0.5;
            const targetW = stImg.width * scale;
            const targetH = stImg.height * scale;
            const drawX = posX - targetW / 2;
            const drawY = posY - targetH / 2;
            const radius = layer.borderRadius ?? 0;

            const hasShadow = layer.shadow !== false;
            const sBlur = (layer.shadowBlur ?? 32) * scaleFactor;
            const sOffY = (layer.shadowOffsetY ?? 6) * scaleFactor;
            const sAlpha = (layer.shadowOpacity ?? 45) / 100;
            const sColor = hexToRgba(sanitizeHex(layer.shadowColor, '#000000'), sAlpha);
            const safeStickerBorderCol = sanitizeHex(layer.stickerBorderColor, '#FFFFFF');

            if (!stickerScratchCanvasRef.current) {
              stickerScratchCanvasRef.current = document.createElement('canvas');
            }
            const tempC = stickerScratchCanvasRef.current;
            const scW = Math.max(1, Math.ceil(targetW * scaleFactor));
            const scH = Math.max(1, Math.ceil(targetH * scaleFactor));
            ensureCanvasSize(tempC, scW, scH);
            const tCtx = tempC.getContext('2d');

            if (tCtx) {
              tCtx.setTransform(1, 0, 0, 1, 0, 0);
              tCtx.clearRect(0, 0, scW, scH);
              tCtx.scale(scaleFactor, scaleFactor);
              if (radius > 0) {
                drawRoundedRectPath(tCtx, 0, 0, targetW, targetH, radius);
                tCtx.clip();
              }
              tCtx.drawImage(stImg, 0, 0, targetW, targetH);

              if (radius > 0 && (layer.stickerBorder ?? 0) > 0) {
                drawRoundedRectPath(tCtx, 0, 0, targetW, targetH, radius);
                tCtx.strokeStyle = safeStickerBorderCol;
                tCtx.lineWidth = layer.stickerBorder!;
                tCtx.stroke();
              }
            }

            ctx.save();
            if (hasShadow) {
              ctx.shadowColor = sColor;
              ctx.shadowBlur = sBlur;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = sOffY;
            }
            ctx.drawImage(tempC, 0, 0, scW, scH, drawX, drawY, targetW, targetH);
            ctx.restore();

            if (radius === 0 && (layer.stickerBorder ?? 0) > 0) {
              ctx.save();
              ctx.strokeStyle = safeStickerBorderCol;
              ctx.lineWidth = layer.stickerBorder!;
              ctx.strokeRect(drawX, drawY, targetW, targetH);
              ctx.restore();
            }

            if (!exportMode) nextBounds[layer.id] = { x: drawX, y: drawY, w: targetW, h: targetH };
          }
        }

        if (layer.type === 'text' && layer.text !== undefined) {
          const fontSize = layer.fontSize ?? 64;
          const fontFam = layer.fontFamily || 'Comum';
          ctx.font = `bold ${fontSize}px "${fontFam}", sans-serif`;
          ctx.textAlign = layer.align || 'center';
          ctx.textBaseline = 'middle';

          if ('letterSpacing' in ctx) {
            (ctx as any).letterSpacing = `${layer.letterSpacing ?? 0}px`;
          }

          const rawText = layer.uppercase ? layer.text.toUpperCase() : layer.text;
          const lines = (rawText || ' ').split('\n');
          const lhFactor = layer.lineHeight ?? 1.12;
          const lineHeight = fontSize * lhFactor;
          const totalHeight = Math.max(fontSize, lines.length * lineHeight);
          const startY = posY - totalHeight / 2 + lineHeight / 2;

          let maxLineW = 40;
          lines.forEach((line) => {
            const m = ctx.measureText(line || ' ');
            if (m.width > maxLineW) maxLineW = m.width;
          });

          let boxX = posX - maxLineW / 2;
          if (layer.align === 'left') boxX = posX;
          if (layer.align === 'right') boxX = posX - maxLineW;
          const boxY = posY - totalHeight / 2;

          const extraTrailPad = layer.motionTrail ? (layer.motionDistance ?? 95) + 20 : 0;
          const computedTextBounds: HitBox = {
            x: boxX - 20 - extraTrailPad,
            y: boxY - 16 - extraTrailPad * 0.35,
            w: maxLineW + 40 + extraTrailPad * 2,
            h: totalHeight + 32 + extraTrailPad * 0.7,
          };

          const pad = layer.textBgPadding ?? 24;
          const bgRad = layer.textBgRadius ?? 22;
          if (layer.textBgGlass) {
            renderGlassBox(
              ctx,
              bgCanvas,
              boxX - pad * 1.3,
              boxY - pad * 0.75,
              maxLineW + pad * 2.6,
              totalHeight + pad * 1.5,
              bgRad,
              16,
              '#0F172A',
              0.48,
              0.4,
              scaleFactor
            );
          }

          if (layer.anamorphicStreak) {
            renderAnamorphicStreak(
              ctx,
              posX,
              posY,
              W,
              layer.streakWidth ?? 88,
              sanitizeHex(layer.streakColor, '#7DD3FC'),
              layer.streakOpacity ?? 75
            );
          }

          const isEditingThis = !exportMode && editingTextId === layer.id;

          if (!isEditingThis) {
            const safePrimaryColor = sanitizeHex(layer.color, '#FFFFFF');
            const safeSecondaryColor = sanitizeHex(layer.color2, '#38BDF8');
            const safeStrokeColor = sanitizeHex(layer.strokeColor, '#030712');
            const safeGlowColor = sanitizeHex(layer.glowColor, '#0EA5E9');
            const safeShadowColor = sanitizeHex(layer.shadowColor, '#000000');

            let paintStyle: string | CanvasGradient = safePrimaryColor;
            if (layer.useGradient) {
              const ang = ((layer.gradientAngle ?? 180) * Math.PI) / 180;
              const cx = boxX + maxLineW / 2;
              const cy = boxY + totalHeight / 2;
              const r = Math.max(2, Math.max(maxLineW, totalHeight) / 2);
              const tGrad = ctx.createLinearGradient(
                cx - Math.cos(ang) * r,
                cy - Math.sin(ang) * r,
                cx + Math.cos(ang) * r,
                cy + Math.sin(ang) * r
              );
              tGrad.addColorStop(0, safePrimaryColor);
              tGrad.addColorStop(1, safeSecondaryColor);
              paintStyle = tGrad;
            }

            if (layer.motionTrail && (layer.motionDistance ?? 0) > 0) {
              const dist = layer.motionDistance ?? 95;
              const angRad = ((layer.motionAngle ?? 180) * Math.PI) / 180;
              const dx = Math.cos(angRad);
              const dy = Math.sin(angRad);
              const maxTrailAlpha = ((layer.motionOpacity ?? 58) / 100) * layerAlpha;
              const steps = exportMode ? 28 : isActivelyDragging ? 10 : 18;

              ctx.save();
              ctx.shadowBlur = 0;
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;

              for (let s = steps; s >= 1; s--) {
                const t = s / steps;
                const offsetDist = t * dist;
                const falloff = Math.pow(1 - t, 2.15);
                ctx.globalAlpha = Math.max(0.005, maxTrailAlpha * falloff * (28 / steps) * 0.24);

                if (layer.hollowText) {
                  ctx.lineWidth = Math.max(2, layer.strokeWidth || 4);
                  ctx.strokeStyle = paintStyle;
                  lines.forEach((line, idx) =>
                    ctx.strokeText(line, posX + dx * offsetDist, startY + idx * lineHeight + dy * offsetDist)
                  );
                } else {
                  ctx.fillStyle = paintStyle;
                  lines.forEach((line, idx) =>
                    ctx.fillText(line, posX + dx * offsetDist, startY + idx * lineHeight + dy * offsetDist)
                  );
                }
              }
              ctx.restore();
            }

            if (layer.hollowText) {
              const hollowStrokeW = Math.max(2, layer.strokeWidth || 4);
              ctx.save();
              ctx.lineWidth = hollowStrokeW;
              ctx.strokeStyle = (layer.strokeWidth ?? 0) > 0 && layer.strokeColor ? safeStrokeColor : paintStyle;
              ctx.lineJoin = 'round';
              if (layer.glow) {
                ctx.shadowColor = safeGlowColor;
                ctx.shadowBlur = (layer.glowBlur ?? 28) * scaleFactor;
              } else if (layer.shadow) {
                const textShadowAlpha = (layer.shadowOpacity ?? 75) / 100;
                ctx.shadowColor = hexToRgba(safeShadowColor, textShadowAlpha);
                ctx.shadowBlur = (layer.shadowBlur ?? 20) * scaleFactor;
                ctx.shadowOffsetY = (layer.shadowOffsetY ?? 6) * scaleFactor;
              }
              lines.forEach((line, idx) => ctx.strokeText(line, posX, startY + idx * lineHeight));
              ctx.restore();
            } else {
              ctx.fillStyle = paintStyle;

              if (layer.glow) {
                ctx.save();
                ctx.shadowColor = safeGlowColor;
                ctx.shadowBlur = (layer.glowBlur ?? 32) * scaleFactor;
                lines.forEach((line, idx) => ctx.fillText(line, posX, startY + idx * lineHeight));
                ctx.restore();
              }

              ctx.save();
              if (layer.shadow) {
                const textShadowAlpha = (layer.shadowOpacity ?? 75) / 100;
                ctx.shadowColor = hexToRgba(safeShadowColor, textShadowAlpha);
                ctx.shadowBlur = (layer.shadowBlur ?? 24) * scaleFactor;
                ctx.shadowOffsetY = (layer.shadowOffsetY ?? 8) * scaleFactor;
              }
              lines.forEach((line, idx) => ctx.fillText(line, posX, startY + idx * lineHeight));
              ctx.restore();

              if ((layer.strokeWidth ?? 0) > 0) {
                ctx.save();
                ctx.lineWidth = layer.strokeWidth!;
                ctx.strokeStyle = safeStrokeColor;
                ctx.lineJoin = 'round';
                lines.forEach((line, idx) => ctx.strokeText(line, posX, startY + idx * lineHeight));
                ctx.restore();
              }
            }

            if (layer.behindSubject && depthSmallCanvasRef.current) {
              applyFastSubjectForegroundMask(
                ctx,
                depthSmallCanvasRef.current,
                bgCanvas,
                computedTextBounds,
                W,
                H,
                layer.depthSensitivity ?? 42,
                scaleFactor
              );
            }
          }

          if (!exportMode) {
            nextBounds[layer.id] = { x: boxX - 18, y: boxY - 14, w: maxLineW + 36, h: totalHeight + 28 };
          }
        }

        ctx.restore();
      }

      if (!exportMode) {
        layerBoundsRef.current = nextBounds;
      }

      if (rgbShift > 0) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.22;
        const shiftPx = rgbShift * scaleFactor;
        ctx.drawImage(targetCanvas, shiftPx, 0);
        ctx.restore();
      }

      if (diagLines > 0) {
        ctx.save();
        const step = Math.max(5, diagSpacing);
        const alpha = (diagLines / 100) * 0.24;
        ctx.strokeStyle = `rgba(186, 230, 253, ${alpha})`;
        ctx.lineWidth = 1.4;
        const diagSpan = W + H;
        ctx.beginPath();
        for (let x = -H; x < diagSpan; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x + H * 0.42, H);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (scanlines > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${(scanlines / 100) * 0.3})`;
        for (let y = 0; y < H; y += 6) {
          ctx.fillRect(0, y, W, 2);
        }
        ctx.restore();
      }

      if (filmGrain > 0) {
        const pattern = getNoisePattern(ctx);
        if (pattern) {
          ctx.save();
          ctx.globalAlpha = (filmGrain / 100) * 0.16;
          ctx.globalCompositeOperation = 'overlay';
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }

      if (frameEnabled && frameOpacity > 0) {
        ctx.save();
        const inset = frameInset;
        const fw = Math.max(40, W - inset * 2);
        const fh = Math.max(40, H - inset * 2);
        drawRoundedRectPath(ctx, inset, inset, fw, fh, frameRadius);
        const fGrad = ctx.createLinearGradient(inset, inset, inset + fw, inset + fh);
        fGrad.addColorStop(0, hexToRgba(safeFrameCol, frameOpacity / 100));
        fGrad.addColorStop(1, hexToRgba('#2563EB', (frameOpacity / 100) * 0.85));
        ctx.strokeStyle = fGrad;
        ctx.lineWidth = frameThickness;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      if (!exportMode) {
        ctx.save();
        ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);

        if (showSafeGuides) {
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(W / 2, 0);
          ctx.lineTo(W / 2, H);
          ctx.moveTo(0, H / 2);
          ctx.lineTo(W, H / 2);
          ctx.stroke();

          if (preset === 'reels') {
            const cropTop = (H - W) / 2;
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
            ctx.lineWidth = 3;
            ctx.strokeRect(20, cropTop, W - 40, W);
            ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
            ctx.font = 'bold 24px sans-serif';
            ctx.fillText('CORTE 1:1 DA GRELHA DO PERFIL', 40, cropTop + 36);
          }
        }

        if (selectedId && selectedId !== editingTextId && nextBounds[selectedId]) {
          drawTransformHandles(ctx, nextBounds[selectedId], isMobile);
        }
        ctx.restore();
      }
    },
    [
      currentSpec, bgSrc, bgBaseColor, bgOpacity, bgScale, bgOffsetX, bgOffsetY, bgBrightness, bgContrast, bgSaturation, artboardRadius,
      diagLines, diagSpacing, scanlines, rgbShift, frameEnabled, frameColor, frameOpacity, frameInset, frameRadius, frameThickness,
      bottomShadow, bottomShadowHeight, topGradient, radialVignette, gradOverlayOpacity,
      gradColorA, gradColorB, gradAngle, filmGrain, layers, selectedId, editingTextId, showSafeGuides, preset, isMobile, dragState, loadImg
    ]
  );

  useEffect(() => {
    document.title = 'Social Studio | CIOEDAFS';
    const nextJob = ++renderVersionRef.current;
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      if (canvasRef.current) {
        renderSceneToCanvas(canvasRef.current, false, 1, nextJob);
      }
    });
  }, [renderSceneToCanvas]);

  useEffect(() => {
    document.fonts?.ready.then(() => {
      const nextJob = ++renderVersionRef.current;
      if (canvasRef.current) renderSceneToCanvas(canvasRef.current, false, 1, nextJob);
    });
  }, [renderSceneToCanvas]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (isTyping || editingTextId) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        setLayers((prev) => prev.filter((l) => l.id !== selectedId));
        setSelectedId(null);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'Enter' && selectedLayer?.type === 'text') {
        e.preventDefault();
        setEditingTextId(selectedLayer.id);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        setLayers((prev) => {
          const orig = prev.find((l) => l.id === selectedId);
          if (!orig) return prev;
          const copyId = `${orig.type}-${Date.now()}`;
          const copy: StudioLayer = { ...orig, id: copyId, name: `${orig.name} (Cópia)`, x: Math.min(95, orig.x + 3), y: Math.min(95, orig.y + 3) };
          setTimeout(() => setSelectedId(copyId), 0);
          return [...prev, copy];
        });
      } else if (selectedId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 2.0 : 0.35;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        setLayers((prev) =>
          prev.map((l) => (l.id === selectedId ? { ...l, x: Math.max(0, Math.min(100, l.x + dx)), y: Math.max(0, Math.min(100, l.y + dy)) } : l))
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, selectedLayer, editingTextId]);

  const getCanvasPointer = (e: React.MouseEvent<HTMLCanvasElement> | React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const pxX = ((e.clientX - rect.left) / rect.width) * currentSpec.width;
    const pxY = ((e.clientY - rect.top) / rect.height) * currentSpec.height;
    const pctX = (pxX / currentSpec.width) * 100;
    const pctY = (pxY / currentSpec.height) * 100;
    return { pxX, pxY, pctX, pctY };
  };

  const hitTestHandles = (pxX: number, pxY: number): HandleId | null => {
    if (!selectedId || editingTextId) return null;
    const box = layerBoundsRef.current[selectedId];
    if (!box) return null;
    const handles = getHandlePositions(box);
    const hitRadius = isMobile ? 38 : 22;
    for (const hKey of Object.keys(handles) as HandleId[]) {
      const pt = handles[hKey];
      if (Math.abs(pxX - pt.x) <= hitRadius && Math.abs(pxY - pt.y) <= hitRadius) {
        return hKey;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editingTextId) {
      setEditingTextId(null);
      return;
    }

    const { pxX, pxY, pctX, pctY } = getCanvasPointer(e);

    const hitHandle = hitTestHandles(pxX, pxY);
    if (hitHandle && selectedId) {
      const origLayer = layers.find((l) => l.id === selectedId);
      const origBox = layerBoundsRef.current[selectedId];
      if (origLayer && origBox) {
        setDragState({
          mode: 'resize',
          id: selectedId,
          layerType: origLayer.type,
          handle: hitHandle,
          startPxX: pxX,
          startPxY: pxY,
          origBox: { ...origBox },
          origLayer: { ...origLayer },
        });
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (!l.visible) continue;
      const b = layerBoundsRef.current[l.id];
      if (b && pxX >= b.x - 10 && pxX <= b.x + b.w + 10 && pxY >= b.y - 10 && pxY <= b.y + b.h + 10) {
        setSelectedId(l.id);
        if (isMobile) setMobileTab('inspector');
        setDragState({ mode: 'layer', id: l.id, startPctX: pctX, startPctY: pctY, origX: l.x, origY: l.y });
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    setSelectedId(null);
    setDragState({ mode: 'bg', startPctX: pctX, startPctY: pctY, origX: bgOffsetX, origY: bgOffsetY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { pxX, pxY, pctX, pctY } = getCanvasPointer(e);

    if (!dragState) {
      const h = hitTestHandles(pxX, pxY);
      const nextCursor = h
        ? HANDLE_CURSORS[h]
        : (() => {
            for (let i = layers.length - 1; i >= 0; i--) {
              const l = layers[i];
              if (!l.visible) continue;
              const b = layerBoundsRef.current[l.id];
              if (b && pxX >= b.x && pxX <= b.x + b.w && pxY >= b.y && pxY <= b.y + b.h) {
                return 'move';
              }
            }
            return 'grab';
          })();
      if (nextCursor !== hoverCursor) setHoverCursor(nextCursor);
      return;
    }

    if (dragState.mode === 'layer') {
      const deltaX = pctX - dragState.startPctX;
      const deltaY = pctY - dragState.startPctY;
      let nextX = Math.max(1, Math.min(99, dragState.origX + deltaX));
      let nextY = Math.max(1, Math.min(99, dragState.origY + deltaY));
      if (Math.abs(nextX - 50) < 1.3) nextX = 50;
      if (Math.abs(nextY - 50) < 1.3) nextY = 50;
      setLayers((prev) => prev.map((l) => (l.id === dragState.id ? { ...l, x: nextX, y: nextY } : l)));
      return;
    }

    if (dragState.mode === 'bg') {
      const deltaX = pctX - dragState.startPctX;
      const deltaY = pctY - dragState.startPctY;
      setBgOffsetX(Math.max(-85, Math.min(85, Math.round(dragState.origX + deltaX))));
      setBgOffsetY(Math.max(-85, Math.min(85, Math.round(dragState.origY + deltaY))));
      return;
    }

    if (dragState.mode === 'resize') {
      const { handle, origBox, origLayer, id } = dragState;
      const W = currentSpec.width;
      const H = currentSpec.height;
      const symmetric = e.altKey;

      let left = origBox.x;
      let right = origBox.x + origBox.w;
      let top = origBox.y;
      let bottom = origBox.y + origBox.h;
      const cx = origBox.x + origBox.w / 2;
      const cy = origBox.y + origBox.h / 2;

      if (handle.includes('w')) {
        left = Math.min(pxX, right - 40);
        if (symmetric) right = cx + (cx - left);
      }
      if (handle.includes('e')) {
        right = Math.max(pxX, left + 40);
        if (symmetric) left = cx - (right - cx);
      }
      if (handle.includes('n')) {
        top = Math.min(pxY, bottom - 30);
        if (symmetric) bottom = cy + (cy - top);
      }
      if (handle.includes('s')) {
        bottom = Math.max(pxY, top + 30);
        if (symmetric) top = cy - (bottom - cy);
      }

      const newW = Math.max(40, right - left);
      const newH = Math.max(30, bottom - top);
      const newCenterX = ((left + newW / 2) / W) * 100;
      const newCenterY = ((top + newH / 2) / H) * 100;

      if (origLayer.type === 'glass') {
        setLayers((prev) =>
          prev.map((l) =>
            l.id === id
              ? {
                  ...l,
                  x: Math.max(2, Math.min(98, newCenterX)),
                  y: Math.max(2, Math.min(98, newCenterY)),
                  boxWidth: Math.max(6, Math.min(100, Number(((newW / W) * 100).toFixed(1)))),
                  boxHeight: Math.max(4, Math.min(100, Number(((newH / H) * 100).toFixed(1)))),
                }
              : l
          )
        );
        return;
      }

      let ratio = 1;
      if (handle === 'e' || handle === 'w') {
        ratio = newW / Math.max(1, origBox.w);
      } else if (handle === 'n' || handle === 's') {
        ratio = newH / Math.max(1, origBox.h);
      } else {
        ratio = Math.max(newW / Math.max(1, origBox.w), newH / Math.max(1, origBox.h));
      }

      if (origLayer.type === 'sticker') {
        const baseScale = origLayer.scale ?? 0.5;
        const nextScale = Math.max(0.06, Math.min(3.5, Number((baseScale * ratio).toFixed(3))));
        setLayers((prev) =>
          prev.map((l) =>
            l.id === id
              ? {
                  ...l,
                  scale: nextScale,
                  x: symmetric ? origLayer.x : newCenterX,
                  y: symmetric ? origLayer.y : newCenterY,
                }
              : l
          )
        );
      } else if (origLayer.type === 'text') {
        const baseFont = origLayer.fontSize ?? 64;
        const nextFont = Math.max(14, Math.min(420, Math.round(baseFont * ratio)));
        setLayers((prev) =>
          prev.map((l) =>
            l.id === id
              ? {
                  ...l,
                  fontSize: nextFont,
                  x: symmetric || origLayer.align !== 'center' ? origLayer.x : newCenterX,
                  y: symmetric ? origLayer.y : newCenterY,
                }
              : l
          )
        );
      }
    }
  };

  const handlePointerUp = () => setDragState(null);

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { pxX, pxY } = getCanvasPointer(e);
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (!l.visible || l.type !== 'text') continue;
      const b = layerBoundsRef.current[l.id];
      if (b && pxX >= b.x - 10 && pxX <= b.x + b.w + 10 && pxY >= b.y - 10 && pxY <= b.y + b.h + 10) {
        setSelectedId(l.id);
        setDragState(null);
        setEditingTextId(l.id);
        if (canvasRef.current) {
          const rect = canvasRef.current.getBoundingClientRect();
          setArtboardDisplaySize({ w: rect.width, h: rect.height });
        }
        return;
      }
    }
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (editingTextId) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setBgScale((prev) => Math.max(0.6, Math.min(3.0, Number((prev + delta).toFixed(2)))));
  };

  const handleDropFile = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDropHover(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = registerObjectUrl(file);

    if (e.shiftKey) {
      addStickerLayer(file.name.substring(0, 16), url);
    } else {
      setBgSrc(url);
      setBgScale(1);
      setBgOffsetX(0);
      setBgOffsetY(0);
    }
  };

  const updateSelectedLayer = useCallback((patch: Partial<StudioLayer>) => {
    if (!selectedId) return;
    setLayers((prev) => prev.map((l) => (l.id === selectedId ? { ...l, ...patch } : l)));
  }, [selectedId]);

  const moveLayerOrder = (id: string, dir: 'up' | 'down') => {
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const duplicateLayer = (id: string) => {
    const orig = layers.find((l) => l.id === id);
    if (!orig) return;
    const newId = `${orig.type}-${Date.now()}`;
    setLayers((prev) => [...prev, { ...orig, id: newId, name: `${orig.name} (Cópia)`, x: Math.min(94, orig.x + 3), y: Math.min(94, orig.y + 3) }]);
    setSelectedId(newId);
  };

  const addTextLayer = () => {
    const id = `txt-${Date.now()}`;
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: 'text',
        name: 'Novo Texto',
        visible: true,
        x: 50,
        y: 50,
        text: 'CLIQUE 2X PARA EDITAR',
        fontFamily: 'StratumNo2',
        fontSize: 78,
        color: '#FFFFFF',
        useGradient: false,
        color2: '#38BDF8',
        gradientAngle: 180,
        align: 'center',
        uppercase: true,
        hollowText: false,
        behindSubject: false,
        depthSensitivity: 42,
        motionTrail: false,
        motionDistance: 105,
        motionAngle: 180,
        motionOpacity: 60,
        anamorphicStreak: false,
        streakWidth: 88,
        streakColor: '#7DD3FC',
        streakOpacity: 75,
        shadow: true,
        shadowColor: '#000000',
        shadowOpacity: 75,
        shadowBlur: 24,
        shadowOffsetY: 8,
        letterSpacing: 2,
        lineHeight: 1.1,
        textBgRadius: 22,
        opacity: 100,
      },
    ]);
    setSelectedId(id);
    if (isMobile) setMobileTab('inspector');
  };

  const addGlassCardLayer = () => {
    const id = `glass-${Date.now()}`;
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: 'glass',
        name: 'Painel Glassmorphism',
        visible: true,
        x: 50,
        y: 50,
        boxWidth: 80,
        boxHeight: 22,
        borderRadius: 32,
        glassBlur: 18,
        glassTint: '#0F172A',
        glassOpacity: 42,
        glassBorderOpacity: 40,
        opacity: 100,
      },
    ]);
    setSelectedId(id);
    if (isMobile) setMobileTab('inspector');
  };

  const addStickerLayer = (name: string, src: string) => {
    const id = `stk-${Date.now()}`;
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: 'sticker',
        name,
        visible: true,
        x: 50,
        y: 50,
        src,
        scale: 0.45,
        borderRadius: 0,
        stickerBorder: 0,
        stickerBorderColor: '#FFFFFF',
        shadow: true,
        shadowOpacity: 45,
        shadowBlur: 32,
        shadowOffsetY: 6,
        opacity: 100,
      },
    ]);
    setSelectedId(id);
    if (isMobile) setMobileTab('inspector');
  };

  const handleUploadBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgSrc(registerObjectUrl(file));
    setBgScale(1);
    setBgOffsetX(0);
    setBgOffsetY(0);
  };

  const handleUploadSticker = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addStickerLayer(file.name.substring(0, 14), registerObjectUrl(file));
  };

  const resetCleanOverlays = () => {
    setDiagLines(0);
    setScanlines(0);
    setRgbShift(0);
    setFilmGrain(0);
    setFrameEnabled(false);
    setBgBrightness(102);
    setBgContrast(105);
    setBgSaturation(106);
  };

  const applyQuickTemplate = (kind: TemplateKind) => {
    setEditingTextId(null);
    resetCleanOverlays();

    switch (kind) {
      case 'reels_pov_cockpit':
        setPreset('reels');
        setBgSrc(tucano7);
        setBottomShadow(80);
        setTopGradient(40);
        setGradOverlayOpacity(14);
        setGradColorA('#0EA5E9');
        setGradColorB('#020617');
        setLayers([
          { id: 'rpc1', type: 'text', name: 'Tag POV', visible: true, x: 50, y: 39, text: 'POV • NA ALA DO LÍDER', fontFamily: 'Comum', fontSize: 28, color: '#FFFFFF', textBgGlass: true, textBgPadding: 18, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
          { id: 'rpc2', type: 'text', name: 'Título Central 1:1', visible: true, x: 50, y: 51, text: 'DENTRO DO\nCOCKPIT', fontFamily: 'StratumNo2', fontSize: 118, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 85, shadowBlur: 30, lineHeight: 0.94, letterSpacing: 3, opacity: 100 },
          { id: 'rpc3', type: 'text', name: 'Sub Reels', visible: true, x: 50, y: 61, text: 'A-29 SUPER TUCANO • EDAFS', fontFamily: 'Comum', fontSize: 27, color: '#38BDF8', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 96 },
        ]);
        break;

      case 'reels_smoke_speed':
        setPreset('reels');
        setBgSrc(tucano11);
        setDiagLines(28);
        setBottomShadow(82);
        setGradOverlayOpacity(22);
        setGradColorA('#38BDF8');
        setGradColorB('#041536');
        setLayers([
          { id: 'rss1', type: 'sticker', name: 'Brasão Topo', visible: true, x: 50, y: 35, src: logoEdafs, scale: 0.36, shadow: true, opacity: 100 },
          { id: 'rss2', type: 'text', name: 'Título com Fumaça/Arrasto', visible: true, x: 52, y: 50, text: 'FUMAÇA\nJÁ!', fontFamily: 'StratumNo2', fontSize: 138, color: '#FFFFFF', useGradient: true, color2: '#7DD3FC', gradientAngle: 0, motionTrail: true, motionDistance: 105, motionAngle: 180, motionOpacity: 58, align: 'center', uppercase: true, shadow: true, lineHeight: 0.92, letterSpacing: 5, opacity: 98 },
          { id: 'rss3', type: 'text', name: 'Sub Feixe', visible: true, x: 50, y: 61, text: 'REELS OFICIAL • DEMONSTRAÇÃO', fontFamily: 'Comum', fontSize: 28, color: '#F8FAFC', anamorphicStreak: true, streakWidth: 88, streakColor: '#38BDF8', streakOpacity: 75, align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
        ]);
        break;

      case 'reels_bastidores':
        setPreset('reels');
        setBgSrc(tucano6);
        setBottomShadow(85);
        setBottomShadowHeight(55);
        setGradOverlayOpacity(12);
        setLayers([
          { id: 'rb1', type: 'glass', name: 'Card Central 1:1', visible: true, x: 50, y: 55, boxWidth: 86, boxHeight: 20, borderRadius: 34, glassBlur: 18, glassTint: '#0B1120', glassOpacity: 50, glassBorderOpacity: 38, opacity: 100 },
          { id: 'rb2', type: 'text', name: 'Tag Bastidores', visible: true, x: 50, y: 49, text: 'BASTIDORES DO TREINO', fontFamily: 'Comum', fontSize: 26, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 6, opacity: 100 },
          { id: 'rb3', type: 'text', name: 'Título Bastidores', visible: true, x: 50, y: 55.5, text: 'BRIEFING & VOO', fontFamily: 'StratumNo2', fontSize: 92, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
          { id: 'rb4', type: 'text', name: 'Sub Bastidores', visible: true, x: 50, y: 61.5, text: 'COMO TREINAMOS NO SIMULADOR', fontFamily: 'Regular', fontSize: 24, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 4, opacity: 95 },
        ]);
        break;

      case 'reels_agenda_drop':
        setPreset('reels');
        setBgSrc(tucano15);
        setBottomShadow(88);
        setGradOverlayOpacity(18);
        setGradColorA('#0284C7');
        setGradColorB('#020617');
        setLayers([
          { id: 'rad1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 28, src: logoEdafs, scale: 0.38, shadow: true, opacity: 100 },
          { id: 'rad2', type: 'text', name: 'Cabeçalho Agenda', visible: true, x: 50, y: 40, text: 'AGENDA DO FIM DE SEMANA', fontFamily: 'Comum', fontSize: 30, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 6, shadow: true, opacity: 100 },
          { id: 'rad3', type: 'glass', name: 'Lista Glass', visible: true, x: 50, y: 54, boxWidth: 86, boxHeight: 21, borderRadius: 32, glassBlur: 20, glassTint: '#0F172A', glassOpacity: 52, glassBorderOpacity: 40, opacity: 100 },
          { id: 'rad4', type: 'text', name: 'Cidades', visible: true, x: 50, y: 54, text: 'SEX • PIRASSUNUNGA (SBYS)\nSÁB • BAURU (SBBU)\nDOM • FLORIANÓPOLIS (SBFL)', fontFamily: 'StratumNo2', fontSize: 44, color: '#FFFFFF', align: 'center', uppercase: true, lineHeight: 1.35, letterSpacing: 2, opacity: 100 },
          { id: 'rad5', type: 'text', name: 'Rodapé Agenda', visible: true, x: 50, y: 69, text: 'ATIVE O LEMBRETE NO PERFIL', fontFamily: 'Comum', fontSize: 26, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 5, shadow: true, opacity: 95 },
        ]);
        break;

      case 'reels_manobra_dia':
        setPreset('reels');
        setBgSrc(tucano9);
        setBottomShadow(75);
        setGradOverlayOpacity(12);
        setLayers([
          { id: 'rmd1', type: 'text', name: 'Manobra Atrás do Avião', visible: true, x: 50, y: 47, text: 'LOOPING', fontFamily: 'StratumNo2', fontSize: 190, color: '#FFFFFF', behindSubject: true, depthSensitivity: 42, align: 'center', uppercase: true, shadow: true, letterSpacing: 8, opacity: 96 },
          { id: 'rmd2', type: 'text', name: 'Selo Série', visible: true, x: 50, y: 60, text: 'MANOBRA DO DIA • #04', fontFamily: 'Comum', fontSize: 28, color: '#FFFFFF', textBgGlass: true, textBgPadding: 18, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
        ]);
        break;

      case 'reels_onboard_audio':
        setPreset('reels');
        setBgSrc(tucano16);
        setBottomShadow(85);
        setTopGradient(35);
        setLayers([
          { id: 'roa1', type: 'text', name: 'Tag Fonia', visible: true, x: 50, y: 41, text: '● ESCUTE A FONIA REAL', fontFamily: 'Comum', fontSize: 26, color: '#FDE047', glow: true, glowColor: '#F59E0B', glowBlur: 20, align: 'center', uppercase: true, letterSpacing: 6, opacity: 100 },
          { id: 'roa2', type: 'text', name: 'Frase Líder', visible: true, x: 50, y: 51, text: '"ESQUADRILHA,\nPUXANDO!"', fontFamily: 'StratumNo2', fontSize: 104, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, lineHeight: 0.96, letterSpacing: 3, opacity: 100 },
          { id: 'roa3', type: 'text', name: 'Crédito', visible: true, x: 50, y: 61, text: 'COORDENAÇÃO LÍDER #1 • EDAFS', fontFamily: 'Regular', fontSize: 24, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 4, opacity: 92 },
        ]);
        break;

      case 'reels_recrutamento':
        setPreset('reels');
        setBgSrc(tucano13);
        setBottomShadow(88);
        setGradOverlayOpacity(20);
        setGradColorA('#0EA5E9');
        setGradColorB('#020617');
        setLayers([
          { id: 'rr1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 34, src: logoEdafs, scale: 0.4, shadow: true, opacity: 100 },
          { id: 'rr2', type: 'text', name: 'Título Recrutamento', visible: true, x: 50, y: 49, text: 'SEJA PILOTO\nDA FUMAÇA', fontFamily: 'StratumNo2', fontSize: 112, color: '#FFFFFF', useGradient: true, color2: '#7DD3FC', gradientAngle: 180, align: 'center', uppercase: true, shadow: true, lineHeight: 0.95, letterSpacing: 3, opacity: 100 },
          { id: 'rr3', type: 'text', name: 'Botão Bio', visible: true, x: 50, y: 60, text: 'ALISTAMENTO NO LINK DA BIO', fontFamily: 'Comum', fontSize: 27, color: '#FFFFFF', textBgGlass: true, textBgPadding: 20, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 4, opacity: 100 },
        ]);
        break;

      case 'reels_highlights_1x1':
        setPreset('reels');
        setBgSrc(tucano17);
        setBottomShadow(80);
        setFrameEnabled(true);
        setFrameColor('#FFFFFF');
        setFrameOpacity(30);
        setFrameInset(34);
        setFrameRadius(42);
        setLayers([
          { id: 'rh1', type: 'text', name: 'Tag Topo 1:1', visible: true, x: 50, y: 43, text: 'MELHORES MOMENTOS', fontFamily: 'Comum', fontSize: 28, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 7, shadow: true, opacity: 100 },
          { id: 'rh2', type: 'text', name: 'Cidade Highlights', visible: true, x: 50, y: 51, text: 'SHOW AÉREO', fontFamily: 'StratumNo2', fontSize: 122, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 100 },
          { id: 'rh3', type: 'text', name: 'Ano', visible: true, x: 50, y: 58.5, text: 'TEMPORADA OFICIAL • EDAFS', fontFamily: 'Regular', fontSize: 25, color: '#E2E8F0', align: 'center', uppercase: true, letterSpacing: 5, shadow: true, opacity: 95 },
        ]);
        break;

      case 'insta_carrossel_capa':
        setPreset('portrait');
        setBgSrc(tucano12);
        setBottomShadow(84);
        setBottomShadowHeight(52);
        setGradOverlayOpacity(12);
        setLayers([
          { id: 'icc1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 11, src: logoEdafs, scale: 0.38, shadow: true, opacity: 96 },
          { id: 'icc2', type: 'text', name: 'Overline', visible: true, x: 50, y: 74, text: 'ESQUADRILHA DA FUMAÇA VIRTUAL', fontFamily: 'Comum', fontSize: 27, color: '#38BDF8', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 100 },
          { id: 'icc3', type: 'text', name: 'Título Carrossel', visible: true, x: 50, y: 82.5, text: 'POR DENTRO\nDA FORMAÇÃO', fontFamily: 'StratumNo2', fontSize: 100, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, lineHeight: 0.96, letterSpacing: 3, opacity: 100 },
          { id: 'icc4', type: 'text', name: 'Selo Arraste', visible: true, x: 50, y: 92.5, text: 'DESLIZE PARA O LADO →', fontFamily: 'Comum', fontSize: 23, color: '#FFFFFF', textBgGlass: true, textBgPadding: 15, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 5, opacity: 96 },
        ]);
        break;

      case 'insta_smoke_trail_feed':
        setPreset('portrait');
        setBgSrc(tucano2);
        setDiagLines(26);
        setBottomShadow(78);
        setGradOverlayOpacity(18);
        setGradColorA('#38BDF8');
        setGradColorB('#030712');
        setLayers([
          { id: 'ist1', type: 'text', name: 'Título com Arrasto Fumaça', visible: true, x: 53, y: 24, text: 'RASANTE', fontFamily: 'StratumNo2', fontSize: 185, color: '#FFFFFF', useGradient: true, color2: '#93C5FD', gradientAngle: 0, behindSubject: true, depthSensitivity: 42, motionTrail: true, motionDistance: 95, motionAngle: 180, motionOpacity: 55, align: 'center', uppercase: true, shadow: true, letterSpacing: 8, opacity: 96 },
          { id: 'ist2', type: 'sticker', name: 'Brasão Base', visible: true, x: 50, y: 81, src: logoEdafs, scale: 0.34, shadow: true, opacity: 98 },
          { id: 'ist3', type: 'text', name: 'Assinatura', visible: true, x: 50, y: 90, text: 'ADRENALINA E PRECISÃO NO MSFS', fontFamily: 'Comum', fontSize: 28, color: '#E2E8F0', anamorphicStreak: true, streakWidth: 82, streakColor: '#38BDF8', streakOpacity: 65, align: 'center', uppercase: true, letterSpacing: 6, opacity: 98 },
        ]);
        break;

      case 'insta_post_impacto':
        setPreset('portrait');
        setBgSrc(tucano5);
        setBottomShadow(88);
        setBottomShadowHeight(56);
        setLayers([
          { id: 'ipi1', type: 'text', name: 'Tag Topo', visible: true, x: 8, y: 8, text: 'EDAFS // REGISTO OFICIAL', fontFamily: 'Comum', fontSize: 24, color: '#FFFFFF', align: 'left', uppercase: true, shadow: true, letterSpacing: 5, opacity: 90 },
          { id: 'ipi2', type: 'text', name: 'Manchete Esquerda', visible: true, x: 8, y: 81, text: '7 AERONAVES.\nUMA SÓ ASA.', fontFamily: 'StratumNo2', fontSize: 112, color: '#FFFFFF', align: 'left', uppercase: true, shadow: true, lineHeight: 0.94, letterSpacing: 2, opacity: 100 },
          { id: 'ipi3', type: 'text', name: 'Sub Esquerda', visible: true, x: 8, y: 91.5, text: 'ACROBACIA AÉREA VIRTUAL DE ALTA PRECISÃO', fontFamily: 'Regular', fontSize: 24, color: '#38BDF8', align: 'left', uppercase: true, letterSpacing: 4, shadow: true, opacity: 95 },
        ]);
        break;

      case 'insta_checkin_icao':
        setPreset('portrait');
        setBgSrc(tucano3);
        setBottomShadow(85);
        setGradOverlayOpacity(14);
        setLayers([
          { id: 'ici1', type: 'text', name: 'ICAO Gigante', visible: true, x: 50, y: 20, text: 'SBRJ', fontFamily: 'StratumNo2', fontSize: 250, color: '#FFFFFF', behindSubject: true, depthSensitivity: 42, align: 'center', uppercase: true, shadow: true, letterSpacing: 14, opacity: 92 },
          { id: 'ici2', type: 'text', name: 'Tag Check-in', visible: true, x: 50, y: 78, text: 'ATERRAGEM CONFIRMADA EM', fontFamily: 'Comum', fontSize: 28, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 7, shadow: true, opacity: 100 },
          { id: 'ici3', type: 'text', name: 'Nome Cidade', visible: true, x: 50, y: 86, text: 'RIO DE JANEIRO', fontFamily: 'StratumNo2', fontSize: 102, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
        ]);
        break;

      case 'insta_citacao_piloto':
        setPreset('square');
        setBgSrc(tucano10);
        setBottomShadow(88);
        setRadialVignette(45);
        setGradOverlayOpacity(28);
        setGradColorA('#0F172A');
        setGradColorB('#020617');
        setLayers([
          { id: 'icp1', type: 'glass', name: 'Card Frase', visible: true, x: 50, y: 76, boxWidth: 88, boxHeight: 34, borderRadius: 28, glassBlur: 20, glassTint: '#090D16', glassOpacity: 55, glassBorderOpacity: 35, opacity: 100 },
          { id: 'icp2', type: 'text', name: 'Citação', visible: true, x: 50, y: 72, text: '"A EXCELÊNCIA NASCE DA\nDISCIPLINA EM CADA TREINO."', fontFamily: 'StratumNo2', fontSize: 64, color: '#FFFFFF', align: 'center', uppercase: true, lineHeight: 1.06, letterSpacing: 2, opacity: 100 },
          { id: 'icp3', type: 'text', name: 'Autoria', visible: true, x: 50, y: 85, text: 'DOUTRINA EDAFS • ESQUADRILHA VIRTUAL', fontFamily: 'Comum', fontSize: 24, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 6, opacity: 95 },
        ]);
        break;

      case 'insta_ficha_aeronave':
        setPreset('portrait');
        setBgSrc(tucano8);
        setBottomShadow(88);
        setBottomShadowHeight(55);
        setLayers([
          { id: 'ifa1', type: 'sticker', name: 'Logo RP', visible: true, x: 50, y: 10, src: rpLogo, scale: 0.35, shadow: true, opacity: 95 },
          { id: 'ifa2', type: 'text', name: 'Modelo', visible: true, x: 50, y: 72, text: 'A-29 SUPER TUCANO', fontFamily: 'StratumNo2', fontSize: 98, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
          { id: 'ifa3', type: 'glass', name: 'Barra Specs', visible: true, x: 50, y: 86, boxWidth: 88, boxHeight: 14, borderRadius: 24, glassBlur: 18, glassTint: '#0F172A', glassOpacity: 50, glassBorderOpacity: 38, opacity: 100 },
          { id: 'ifa4', type: 'text', name: 'Specs Linha', visible: true, x: 50, y: 86, text: '1.600 SHP   •   280 KT   •   +7G / -3.5G   •   35.000 FT', fontFamily: 'Comum', fontSize: 27, color: '#7DD3FC', align: 'center', uppercase: true, letterSpacing: 3, opacity: 100 },
        ]);
        break;

      case 'insta_save_the_date':
        setPreset('square');
        setBgSrc(tucano14);
        setBottomShadow(82);
        setGradOverlayOpacity(16);
        setLayers([
          { id: 'isd1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 15, src: logoEdafs, scale: 0.36, shadow: true, opacity: 100 },
          { id: 'isd2', type: 'glass', name: 'Card Data', visible: true, x: 50, y: 77, boxWidth: 84, boxHeight: 28, borderRadius: 30, glassBlur: 20, glassTint: '#0F172A', glassOpacity: 50, glassBorderOpacity: 40, opacity: 100 },
          { id: 'isd3', type: 'text', name: 'Save the Date', visible: true, x: 50, y: 68, text: 'SAVE THE DATE • SHOW AÉREO', fontFamily: 'Comum', fontSize: 26, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 6, opacity: 100 },
          { id: 'isd4', type: 'text', name: 'Data Grande', visible: true, x: 50, y: 78, text: '24 • MAIO', fontFamily: 'StratumNo2', fontSize: 118, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 100 },
          { id: 'isd5', type: 'text', name: 'Local', visible: true, x: 50, y: 86.5, text: 'EM DIRETO NO YOUTUBE & TWITCH', fontFamily: 'Regular', fontSize: 22, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 5, opacity: 95 },
        ]);
        break;

      case 'clean_airshow':
        setPreset('portrait');
        setBgSrc(img5);
        setBottomShadow(78);
        setBottomShadowHeight(48);
        setTopGradient(18);
        setRadialVignette(18);
        setGradOverlayOpacity(10);
        setGradColorA('#38BDF8');
        setGradColorB('#030712');
        setLayers([
          { id: 'ca1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 11, src: logoEdafs, scale: 0.38, shadow: true, opacity: 96 },
          { id: 'ca2', type: 'text', name: 'Tag Superior', visible: true, x: 50, y: 75, text: 'DEMONSTRAÇÃO AÉREA OFICIAL', fontFamily: 'Comum', fontSize: 28, color: '#38BDF8', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 100 },
          { id: 'ca3', type: 'text', name: 'Título Sólido', visible: true, x: 50, y: 83, text: 'ESQUADRILHA\nDA FUMAÇA', fontFamily: 'StratumNo2', fontSize: 102, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 75, shadowBlur: 26, letterSpacing: 3, lineHeight: 0.96, opacity: 100 },
          { id: 'ca4', type: 'text', name: 'Rodapé', visible: true, x: 50, y: 92.5, text: 'DOMINGO • 16H00Z • MICROSOFT FLIGHT SIMULATOR', fontFamily: 'Regular', fontSize: 23, color: '#E2E8F0', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 92 },
        ]);
        break;

      case 'clean_institucional':
        setPreset('square');
        setBgSrc(tucano8Jpg);
        setBottomShadow(80);
        setBottomShadowHeight(45);
        setTopGradient(15);
        setRadialVignette(15);
        setGradOverlayOpacity(8);
        setLayers([
          { id: 'ci1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 13, y: 12, src: logoEdafs, scale: 0.3, shadow: true, opacity: 95 },
          { id: 'ci2', type: 'text', name: 'Título Sólido', visible: true, x: 50, y: 81, text: 'PRECISÃO EM VOO', fontFamily: 'StratumNo2', fontSize: 96, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 100 },
          { id: 'ci3', type: 'text', name: 'Subtítulo', visible: true, x: 50, y: 89, text: 'A-29 SUPER TUCANO • ESQUADRILHA VIRTUAL', fontFamily: 'Comum', fontSize: 27, color: '#7DD3FC', align: 'center', uppercase: true, shadow: true, letterSpacing: 5, opacity: 95 },
        ]);
        break;

      case 'clean_agenda':
        setPreset('portrait');
        setBgSrc(img2);
        setBottomShadow(85);
        setBottomShadowHeight(52);
        setGradOverlayOpacity(12);
        setGradColorA('#0EA5E9');
        setGradColorB('#020617');
        setLayers([
          { id: 'cg1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 11, src: logoEdafs, scale: 0.36, shadow: true, opacity: 95 },
          { id: 'cg2', type: 'text', name: 'Chamada', visible: true, x: 50, y: 72, text: 'PRÓXIMA EXIBIÇÃO', fontFamily: 'Comum', fontSize: 28, color: '#FDE047', align: 'center', uppercase: true, shadow: true, letterSpacing: 7, opacity: 100 },
          { id: 'cg3', type: 'text', name: 'Cidade Sólida', visible: true, x: 50, y: 80.5, text: 'PIRASSUNUNGA', fontFamily: 'StratumNo2', fontSize: 108, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
          { id: 'cg4', type: 'text', name: 'Data e ICAO', visible: true, x: 50, y: 89.5, text: 'SÁBADO • 19H00 BRT • ACADEMIA DA FORÇA AÉREA (SBYS)', fontFamily: 'Regular', fontSize: 24, color: '#E2E8F0', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 95 },
        ]);
        break;

      case 'clean_youtube':
        setPreset('landscape');
        setBgSrc(socialCover1);
        setBottomShadow(75);
        setBottomShadowHeight(55);
        setGradOverlayOpacity(14);
        setGradColorA('#0284C7');
        setGradColorB('#020617');
        setLayers([
          { id: 'cy1', type: 'sticker', name: 'Logo MSFS 2024', visible: true, x: 86, y: 14, src: mfLogo24, scale: 0.36, shadow: true, opacity: 95 },
          { id: 'cy2', type: 'text', name: 'Tag Vídeo', visible: true, x: 8, y: 66, text: 'VOO COMPLETO NA ALA', fontFamily: 'Comum', fontSize: 34, color: '#38BDF8', align: 'left', uppercase: true, shadow: true, letterSpacing: 5, opacity: 100 },
          { id: 'cy3', type: 'text', name: 'Título Thumbnail', visible: true, x: 8, y: 80, text: 'SUPER TUCANO\nEM FORMAÇÃO', fontFamily: 'StratumNo2', fontSize: 124, color: '#FFFFFF', align: 'left', uppercase: true, shadow: true, shadowOpacity: 85, shadowBlur: 28, lineHeight: 0.92, letterSpacing: 3, opacity: 100 },
        ]);
        break;

      case 'clean_story_invite':
        setPreset('reels');
        setBgSrc(img1);
        setBottomShadow(82);
        setBottomShadowHeight(46);
        setGradOverlayOpacity(10);
        setLayers([
          { id: 'cs1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 13, src: logoEdafs, scale: 0.42, shadow: true, opacity: 96 },
          { id: 'cs2', type: 'text', name: 'Título Story', visible: true, x: 50, y: 76, text: 'ASSISTA EM DIRETO', fontFamily: 'StratumNo2', fontSize: 104, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
          { id: 'cs3', type: 'text', name: 'Botão Link', visible: true, x: 50, y: 84, text: 'TRANSMISSÃO OFICIAL ÀS 20H', fontFamily: 'Comum', fontSize: 28, color: '#FFFFFF', textBgGlass: true, textBgPadding: 22, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 4, opacity: 100 },
        ]);
        break;

      case 'clean_manobra':
        setPreset('square');
        setBgSrc(img4);
        setBottomShadow(65);
        setBottomShadowHeight(40);
        setGradOverlayOpacity(10);
        setLayers([
          { id: 'cm1', type: 'text', name: 'Nome Manobra Sólido', visible: true, x: 50, y: 26, text: 'DORSO', fontFamily: 'StratumNo2', fontSize: 235, color: '#FFFFFF', behindSubject: true, depthSensitivity: 42, align: 'center', uppercase: true, shadow: true, shadowOpacity: 35, letterSpacing: 12, opacity: 95 },
          { id: 'cm2', type: 'text', name: 'Assinatura Base', visible: true, x: 50, y: 90, text: 'ESQUADRILHA DA FUMAÇA VIRTUAL • EDAFS', fontFamily: 'Comum', fontSize: 26, color: '#E2E8F0', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 92 },
        ]);
        break;

      case 'clean_photo_showcase':
        setPreset('landscape');
        setBgSrc(img6);
        setBottomShadow(50);
        setBottomShadowHeight(30);
        setTopGradient(0);
        setRadialVignette(12);
        setGradOverlayOpacity(0);
        setLayers([
          { id: 'cp1', type: 'sticker', name: 'Brasão Discreto', visible: true, x: 7, y: 88, src: logoEdafs, scale: 0.25, shadow: true, opacity: 92 },
          { id: 'cp2', type: 'text', name: 'Crédito Fotografia', visible: true, x: 12, y: 88, text: 'EDAFS • REGISTO OFICIAL DE VOO', fontFamily: 'Comum', fontSize: 30, color: '#FFFFFF', align: 'left', uppercase: true, shadow: true, letterSpacing: 5, opacity: 92 },
        ]);
        break;

      case 'clean_anuncio':
        setPreset('portrait');
        setBgSrc(tucano4);
        setBottomShadow(78);
        setBottomShadowHeight(48);
        setGradOverlayOpacity(12);
        setLayers([
          { id: 'cn1', type: 'glass', name: 'Card Limpo', visible: true, x: 50, y: 82, boxWidth: 86, boxHeight: 22, borderRadius: 28, glassBlur: 18, glassTint: '#0F172A', glassOpacity: 46, glassBorderOpacity: 32, opacity: 100 },
          { id: 'cn2', type: 'text', name: 'Tag Card', visible: true, x: 50, y: 76, text: 'COMUNICADO EDAFS', fontFamily: 'Comum', fontSize: 26, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 6, opacity: 100 },
          { id: 'cn3', type: 'text', name: 'Título Card', visible: true, x: 50, y: 83.5, text: 'RECRUTAMENTO ABERTO', fontFamily: 'StratumNo2', fontSize: 78, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 2, opacity: 100 },
          { id: 'cn4', type: 'text', name: 'Info Card', visible: true, x: 50, y: 89.5, text: 'INSCRIÇÕES PELO SITE OFICIAL', fontFamily: 'Regular', fontSize: 22, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 4, opacity: 92 },
        ]);
        break;

      case 'speed_em_acao':
        setPreset('landscape');
        setBgSrc(img5);
        setDiagLines(36);
        setDiagSpacing(12);
        setFrameEnabled(true);
        setFrameColor('#38BDF8');
        setFrameOpacity(65);
        setFrameInset(32);
        setFrameRadius(42);
        setBottomShadow(40);
        setGradOverlayOpacity(22);
        setGradColorA('#38BDF8');
        setGradColorB('#041536');
        setGradAngle(25);
        setLayers([
          { id: 'sa1', type: 'text', name: 'Título Arrasto (EM AÇÃO)', visible: true, x: 64, y: 61, text: 'EM AÇÃO', fontFamily: 'StratumNo2', fontSize: 235, color: '#67E8F9', useGradient: true, color2: '#1D4ED8', gradientAngle: 0, align: 'center', uppercase: true, behindSubject: true, depthSensitivity: 44, motionTrail: true, motionDistance: 105, motionAngle: 180, motionOpacity: 55, shadow: true, shadowColor: '#020617', shadowOpacity: 40, shadowBlur: 24, shadowOffsetY: 8, letterSpacing: 10, lineHeight: 0.95, opacity: 96 },
          { id: 'sa2', type: 'text', name: 'Subtítulo com Feixe', visible: true, x: 64, y: 73, text: 'DEMONSTRAÇÕES DO 1° SEMESTRE', fontFamily: 'Comum', fontSize: 34, color: '#F8FAFC', align: 'center', uppercase: true, behindSubject: true, depthSensitivity: 44, anamorphicStreak: true, streakWidth: 90, streakColor: '#7DD3FC', streakOpacity: 70, shadow: true, shadowOpacity: 70, shadowBlur: 14, shadowOffsetY: 3, letterSpacing: 9, opacity: 98 },
          { id: 'sa3', type: 'text', name: 'Assinatura Fumaça', visible: true, x: 18, y: 86, text: 'FUMAÇA VIRTUAL', fontFamily: 'StratumNo2', fontSize: 44, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 65, shadowBlur: 16, shadowOffsetY: 4, letterSpacing: 4, opacity: 95 },
        ]);
        break;

      case 'broadcast_bauru':
        setPreset('landscape');
        setBgSrc(tucano10);
        setDiagLines(38);
        setDiagSpacing(12);
        setFrameEnabled(true);
        setFrameColor('#38BDF8');
        setFrameOpacity(70);
        setFrameInset(32);
        setFrameRadius(42);
        setBottomShadow(45);
        setGradOverlayOpacity(22);
        setGradColorA('#0284C7');
        setGradColorB('#041324');
        setLayers([
          { id: 'bb1', type: 'text', name: 'Evento Topo', visible: true, x: 38, y: 12, text: '10° ARRAIÁ AÉREO', fontFamily: 'Comum', fontSize: 48, color: '#F8FAFC', align: 'center', uppercase: true, shadow: true, shadowOpacity: 55, shadowBlur: 18, shadowOffsetY: 4, letterSpacing: 14, opacity: 95 },
          { id: 'bb2', type: 'text', name: 'Cidade Atrás do Avião', visible: true, x: 50, y: 29, text: 'BAURU', fontFamily: 'StratumNo2', fontSize: 315, color: '#FFFFFF', useGradient: true, color2: '#DBEAFE', gradientAngle: 180, align: 'center', uppercase: true, behindSubject: true, depthSensitivity: 42, shadow: true, shadowOpacity: 40, shadowBlur: 24, shadowOffsetY: 8, letterSpacing: 16, lineHeight: 0.95, opacity: 96 },
          { id: 'bb3', type: 'text', name: 'Assinatura Canto', visible: true, x: 16, y: 83, text: 'FUMAÇA VIRTUAL', fontFamily: 'StratumNo2', fontSize: 44, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 65, shadowBlur: 16, shadowOffsetY: 4, letterSpacing: 4, opacity: 95 },
        ]);
        break;

      case 'topgun_sunset':
        setPreset('portrait');
        setBgSrc(img9);
        setFrameEnabled(true);
        setFrameColor('#FBBF24');
        setFrameOpacity(45);
        setFrameInset(30);
        setFrameRadius(24);
        setBottomShadow(85);
        setBottomShadowHeight(55);
        setGradOverlayOpacity(32);
        setGradColorA('#F97316');
        setGradColorB('#1E1B4B');
        setGradAngle(165);
        setLayers([
          { id: 'tg1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 12, src: logoEdafs, scale: 0.38, shadow: true, opacity: 95 },
          { id: 'tg2', type: 'text', name: 'Tag Sunset', visible: true, x: 50, y: 72, text: 'GOLDEN HOUR • OPERAÇÃO AÉREA', fontFamily: 'Comum', fontSize: 26, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 7, shadow: true, opacity: 100 },
          { id: 'tg3', type: 'text', name: 'Título Sólido', visible: true, x: 50, y: 81, text: 'ASAS DO BRASIL', fontFamily: 'StratumNo2', fontSize: 112, color: '#FFFFFF', useGradient: true, color2: '#FDE68A', gradientAngle: 180, align: 'center', uppercase: true, shadow: true, shadowOpacity: 80, shadowBlur: 28, letterSpacing: 4, opacity: 100 },
          { id: 'tg4', type: 'text', name: 'Rodapé', visible: true, x: 50, y: 90, text: 'ESQUADRILHA DA FUMAÇA VIRTUAL • EDAFS', fontFamily: 'Regular', fontSize: 24, color: '#FED7AA', align: 'center', uppercase: true, letterSpacing: 4, opacity: 90 },
        ]);
        break;

      case 'minimal_squadron':
        setPreset('portrait');
        setBgSrc(headerJpg);
        setFrameEnabled(true);
        setFrameColor('#FFFFFF');
        setFrameOpacity(22);
        setFrameInset(38);
        setFrameRadius(0);
        setBottomShadow(70);
        setGradOverlayOpacity(10);
        setLayers([
          { id: 'ms1', type: 'text', name: 'Topo Editorial', visible: true, x: 50, y: 9, text: 'DOUTRINA  •  DISCIPLINA  •  PRECISÃO', fontFamily: 'Regular', fontSize: 22, color: '#E2E8F0', align: 'center', uppercase: true, letterSpacing: 8, opacity: 85 },
          { id: 'ms2', type: 'text', name: 'Título Clean', visible: true, x: 50, y: 82, text: 'NA ALA', fontFamily: 'StratumNo2', fontSize: 155, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 55, shadowBlur: 30, letterSpacing: 10, lineHeight: 0.95, opacity: 98 },
          { id: 'ms3', type: 'text', name: 'Assinatura Fina', visible: true, x: 50, y: 91, text: 'ESQUADRILHA DA FUMAÇA VIRTUAL', fontFamily: 'Comum', fontSize: 26, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 7, opacity: 95 },
        ]);
        break;

      case 'story_countdown':
        setPreset('reels');
        setBgSrc(img1);
        setBottomShadow(85);
        setGradOverlayOpacity(18);
        setGradColorA('#0EA5E9');
        setGradColorB('#020617');
        setLayers([
          { id: 'sc1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 15, src: logoEdafs, scale: 0.44, shadow: true, opacity: 100 },
          { id: 'sc2', type: 'glass', name: 'Card Contagem', visible: true, x: 50, y: 75, boxWidth: 84, boxHeight: 26, borderRadius: 40, glassBlur: 20, glassTint: '#0F172A', glassOpacity: 50, glassBorderOpacity: 40, opacity: 100 },
          { id: 'sc3', type: 'text', name: 'Faltam Poucas Horas', visible: true, x: 50, y: 66.5, text: 'HOJE HÁ DEMONSTRAÇÃO', fontFamily: 'Comum', fontSize: 32, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
          { id: 'sc4', type: 'text', name: 'Horário Gigante', visible: true, x: 50, y: 75, text: '16H00Z', fontFamily: 'StratumNo2', fontSize: 144, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 100 },
          { id: 'sc5', type: 'text', name: 'Aeródromo', visible: true, x: 50, y: 83.5, text: 'EM DIRETO DE PIRASSUNUNGA • SBYS', fontFamily: 'Regular', fontSize: 26, color: '#FDE047', align: 'center', uppercase: true, letterSpacing: 4, opacity: 100 },
        ]);
        break;

      case 'pilot_dossier':
        setPreset('portrait');
        setBgSrc(img8);
        setBottomShadow(90);
        setBottomShadowHeight(60);
        setGradOverlayOpacity(15);
        setLayers([
          { id: 'pd1', type: 'text', name: 'Número Posição Sólido', visible: true, x: 20, y: 16, text: '#01', fontFamily: 'PosicaoFont', fontSize: 150, color: '#38BDF8', align: 'center', uppercase: true, shadow: true, opacity: 90 },
          { id: 'pd2', type: 'sticker', name: 'Brasão Canto', visible: true, x: 84, y: 13, src: logoEdafs, scale: 0.3, shadow: true, opacity: 95 },
          { id: 'pd3', type: 'text', name: 'Função na Ala', visible: true, x: 50, y: 74, text: 'POSIÇÃO #1 • LÍDER DA ESQUADRILHA', fontFamily: 'Comum', fontSize: 28, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
          { id: 'pd4', type: 'text', name: 'Nome de Guerra', visible: true, x: 50, y: 82.5, text: 'CMTE. SILVA', fontFamily: 'StratumNo2', fontSize: 108, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 3, opacity: 100 },
          { id: 'pd5', type: 'text', name: 'Dados Piloto', visible: true, x: 50, y: 90, text: 'A-29 SUPER TUCANO • +1.200H DE VOO VIRTUAL', fontFamily: 'Regular', fontSize: 24, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 4, opacity: 95 },
        ]);
        break;

      case 'breaking_aviation':
        setPreset('square');
        setBgSrc(img3);
        setBottomShadow(92);
        setBottomShadowHeight(62);
        setGradOverlayOpacity(18);
        setGradColorA('#DC2626');
        setGradColorB('#020617');
        setLayers([
          { id: 'ba1', type: 'text', name: 'Selo Urgente', visible: true, x: 50, y: 69, text: 'COMUNICADO OFICIAL EDAFS', fontFamily: 'Comum', fontSize: 28, color: '#FFFFFF', textBgGlass: true, textBgPadding: 16, textBgRadius: 10, align: 'center', uppercase: true, letterSpacing: 6, opacity: 100 },
          { id: 'ba2', type: 'text', name: 'Manchete Impacto', visible: true, x: 50, y: 81, text: 'NOVA AGENDA\nCONFIRMADA', fontFamily: 'StratumNo2', fontSize: 104, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, lineHeight: 0.96, letterSpacing: 2, opacity: 100 },
          { id: 'ba3', type: 'text', name: 'Chamada Site', visible: true, x: 50, y: 93, text: 'CONFIRA DATAS E HORÁRIOS NO PORTAL OFICIAL', fontFamily: 'Regular', fontSize: 23, color: '#FCA5A5', align: 'center', uppercase: true, letterSpacing: 4, opacity: 95 },
        ]);
        break;

      case 'cinema_widescreen':
        setPreset('landscape');
        setBgSrc(img6);
        setTopGradient(55);
        setBottomShadow(82);
        setBottomShadowHeight(45);
        setRadialVignette(45);
        setGradOverlayOpacity(16);
        setGradColorA('#38BDF8');
        setGradColorB('#020617');
        setLayers([
          { id: 'cw1', type: 'text', name: 'Título Cinema', visible: true, x: 50, y: 79, text: 'ALÉM DAS NUVENS', fontFamily: 'Comum', fontSize: 88, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, shadowOpacity: 85, shadowBlur: 30, letterSpacing: 20, opacity: 98 },
          { id: 'cw2', type: 'text', name: 'Créditos Filme', visible: true, x: 50, y: 88.5, text: 'ESQUADRILHA DA FUMAÇA VIRTUAL  •  MICROSOFT FLIGHT SIMULATOR', fontFamily: 'Regular', fontSize: 22, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 7, opacity: 88 },
        ]);
        break;

      case 'nextgen_2024':
        setPreset('landscape');
        setBgSrc(tucano10);
        setBottomShadow(78);
        setGradOverlayOpacity(16);
        setGradColorA('#0284C7');
        setGradColorB('#090D16');
        setLayers([
          { id: 'ng1', type: 'sticker', name: 'Logo MSFS 2024', visible: true, x: 50, y: 14, src: mfLogo24, scale: 0.42, shadow: true, opacity: 100 },
          { id: 'ng2', type: 'text', name: 'Chamada Principal', visible: true, x: 50, y: 81, text: 'NOVA TEMPORADA DE DEMONSTRAÇÕES', fontFamily: 'StratumNo2', fontSize: 86, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 4, opacity: 100 },
          { id: 'ng3', type: 'text', name: 'Sub 2024', visible: true, x: 50, y: 90, text: 'OPERAÇÕES INTEGRADAS • MSFS 2020 & 2024', fontFamily: 'Comum', fontSize: 28, color: '#38BDF8', align: 'center', uppercase: true, letterSpacing: 6, opacity: 95 },
        ]);
        break;

      case 'retro_duotone':
        setPreset('portrait');
        setBgSrc(img5);
        setFrameEnabled(true);
        setFrameColor('#FACC15');
        setFrameOpacity(65);
        setFrameInset(30);
        setFrameRadius(20);
        setGradOverlayOpacity(36);
        setGradColorA('#1D4ED8');
        setGradColorB('#EAB308');
        setGradAngle(140);
        setBottomShadow(80);
        setLayers([
          { id: 'rd1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 13, src: logoEdafs, scale: 0.4, shadow: true, opacity: 100 },
          { id: 'rd2', type: 'text', name: 'Título Clássico', visible: true, x: 50, y: 78, text: 'FUMAÇA\nBRASIL', fontFamily: 'StratumNo2', fontSize: 136, color: '#FEF08A', strokeWidth: 5, strokeColor: '#0F172A', align: 'center', uppercase: true, lineHeight: 0.92, letterSpacing: 5, opacity: 100 },
          { id: 'rd3', type: 'text', name: 'Tag Clássica', visible: true, x: 50, y: 91, text: 'TRADIÇÃO ACROBÁTICA VIRTUAL', fontFamily: 'Comum', fontSize: 28, color: '#FFFFFF', align: 'center', uppercase: true, letterSpacing: 6, shadow: true, opacity: 100 },
        ]);
        break;

      case 'glass_reels':
        setPreset('reels');
        setBottomShadow(80);
        setGradOverlayOpacity(16);
        setGradColorA('#0EA5E9');
        setGradColorB('#020617');
        setLayers([
          { id: 'gr1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 34, src: logoEdafs, scale: 0.36, shadow: true, opacity: 100 },
          { id: 'gr2', type: 'glass', name: 'Card Central 1:1', visible: true, x: 50, y: 54, boxWidth: 86, boxHeight: 19, borderRadius: 36, glassBlur: 20, glassTint: '#0B1120', glassOpacity: 45, glassBorderOpacity: 42, opacity: 100 },
          { id: 'gr3', type: 'text', name: 'Título Reels', visible: true, x: 50, y: 52, text: 'NA ALA DO LÍDER', fontFamily: 'StratumNo2', fontSize: 82, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 2, lineHeight: 1.05, opacity: 100 },
          { id: 'gr4', type: 'text', name: 'Subtítulo', visible: true, x: 50, y: 59, text: 'REELS OFICIAL • A-29 SUPER TUCANO', fontFamily: 'Comum', fontSize: 28, color: '#38BDF8', align: 'center', uppercase: true, shadow: true, letterSpacing: 5, lineHeight: 1.2, opacity: 100 },
        ]);
        break;

      case 'agenda_gold':
        setPreset('portrait');
        setBottomShadow(90);
        setBottomShadowHeight(60);
        setGradOverlayOpacity(15);
        setGradColorA('#F59E0B');
        setGradColorB('#030712');
        setLayers([
          { id: 'ag1', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 11, src: logoEdafs, scale: 0.4, shadow: true, opacity: 100 },
          { id: 'ag2', type: 'text', name: 'Overline', visible: true, x: 50, y: 71, text: 'DEMONSTRAÇÃO CONFIRMADA', fontFamily: 'Comum', fontSize: 30, color: '#FDE047', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 100 },
          { id: 'ag3', type: 'text', name: 'Localidade', visible: true, x: 50, y: 80, text: 'FLORIANÓPOLIS', fontFamily: 'StratumNo2', fontSize: 98, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 2, opacity: 100 },
          { id: 'ag4', type: 'text', name: 'Info Voo', visible: true, x: 50, y: 90, text: 'SÁBADO • 19H30 BRT • SBFL', fontFamily: 'Regular', fontSize: 28, color: '#FFFFFF', textBgGlass: true, textBgPadding: 18, textBgRadius: 999, align: 'center', uppercase: true, letterSpacing: 4, opacity: 100 },
        ]);
        break;

      case 'notam_hud':
        setPreset('square');
        setBgSrc(img7);
        setRadialVignette(55);
        setGradOverlayOpacity(24);
        setGradColorA('#EF4444');
        setGradColorB('#030712');
        setLayers([
          { id: 'nh1', type: 'glass', name: 'Painel NOTAM', visible: true, x: 50, y: 54, boxWidth: 84, boxHeight: 58, borderRadius: 28, glassBlur: 22, glassTint: '#090D16', glassOpacity: 60, glassBorderOpacity: 32, opacity: 100 },
          { id: 'nh2', type: 'sticker', name: 'Brasão EDAFS', visible: true, x: 50, y: 33, src: logoEdafs, scale: 0.35, shadow: true, opacity: 100 },
          { id: 'nh3', type: 'text', name: 'Tag NOTAM', visible: true, x: 50, y: 47, text: 'COMUNICADO OPERACIONAL', fontFamily: 'Comum', fontSize: 30, color: '#F87171', align: 'center', uppercase: true, shadow: true, letterSpacing: 6, opacity: 100 },
          { id: 'nh4', type: 'text', name: 'Mensagem', visible: true, x: 50, y: 59, text: 'RECRUTAMENTO\nENCERRADO', fontFamily: 'StratumNo2', fontSize: 84, color: '#FFFFFF', align: 'center', uppercase: true, shadow: true, letterSpacing: 2, lineHeight: 1.08, opacity: 100 },
          { id: 'nh5', type: 'text', name: 'Assinatura', visible: true, x: 50, y: 75, text: 'COMANDO GERAL • EDAFS', fontFamily: 'Regular', fontSize: 24, color: '#CBD5E1', align: 'center', uppercase: true, letterSpacing: 5, opacity: 100 },
        ]);
        break;
    }
    setSelectedId(null);
  };

  const handleExportMaxQualityPNG = async () => {
    setEditingTextId(null);
    setIsExporting(true);
    try {
      const mult = parseInt(exportScale, 10) || 2;
      const offscreen = document.createElement('canvas');
      await renderSceneToCanvas(offscreen, true, mult);

      offscreen.toBlob(
        (blob) => {
          offscreen.width = 1;
          offscreen.height = 1;
          if (!blob) {
            setIsExporting(false);
            return;
          }
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          const finalW = currentSpec.width * mult;
          const finalH = currentSpec.height * mult;
          link.download = `EDAFS-${preset}-${finalW}x${finalH}-MAX.png`;
          link.href = blobUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
          setIsExporting(false);
          const nextJob = ++renderVersionRef.current;
          if (canvasRef.current) renderSceneToCanvas(canvasRef.current, false, 1, nextJob);
        },
        'image/png',
        1.0
      );
    } catch {
      setIsExporting(false);
    }
  };

  const scaleDisplayFactor = artboardDisplaySize.w / currentSpec.width;
  const filteredTemplates = TEMPLATE_CATALOG.filter((t) => presetFilter === 'all' || t.format === presetFilter);

  const getBadgeStyle = (badge?: string) => {
    if (badge === 'REELS') return { bg: 'rgba(236, 72, 153, 0.22)', color: '#f472b6', border: 'rgba(236, 72, 153, 0.38)' };
    if (badge === 'INSTA') return { bg: 'rgba(168, 85, 247, 0.22)', color: '#c084fc', border: 'rgba(168, 85, 247, 0.38)' };
    if (badge === 'CLEAN') return { bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: 'rgba(52, 211, 153, 0.32)' };
    return { bg: 'rgba(14, 165, 233, 0.25)', color: '#7dd3fc', border: 'rgba(56, 189, 248, 0.45)' };
  };

  const renderBgPanel = () => (
    <>
      <div className="panel-section">
        <span className="studio-label">Carregar ou Arrastar para o Palco</span>
        <label className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', borderStyle: 'dashed', borderRadius: '11px' }}>
          <Upload size={15} color="#0ea5e9" /> Escolher Foto da Galeria / PC
          <input type="file" accept="image/*" onChange={handleUploadBg} style={{ display: 'none' }} />
        </label>
      </div>

      <div className="panel-section">
        <div className="studio-label">
          <span>Transparência, Enquadramento & Cor</span>
          <button
            onClick={() => {
              setBgOpacity(100);
              setBgBaseColor('#030712');
              setBgScale(1);
              setBgOffsetX(0);
              setBgOffsetY(0);
              setBgBrightness(100);
              setBgContrast(100);
              setBgSaturation(100);
              setArtboardRadius(0);
            }}
            style={{ background: 'none', border: 'none', color: '#0ea5e9', fontSize: '0.68rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
          >
            <RotateCcw size={11} /> Repor
          </button>
        </div>
        <PrettySlider label="Opacidade da Foto de Fundo" valueDisplay={`${bgOpacity}%`} min={0} max={100} defaultValue={100} value={bgOpacity} onChange={setBgOpacity} />
        <ColorPill label="Cor Sólida de Base (Atrás da Foto)" color={bgBaseColor} onChange={setBgBaseColor} />
        <PrettySlider label="Zoom da Foto" valueDisplay={`${Math.round(bgScale * 100)}%`} min={0.6} max={3} step={0.02} defaultValue={1} value={bgScale} onChange={setBgScale} />
        <PrettySlider label="Arredondamento da Arte" valueDisplay={`${artboardRadius}px`} min={0} max={120} defaultValue={0} value={artboardRadius} onChange={setArtboardRadius} />
        <PrettySlider label="Brilho" valueDisplay={`${bgBrightness}%`} min={40} max={160} defaultValue={100} value={bgBrightness} onChange={setBgBrightness} />
        <PrettySlider label="Contraste" valueDisplay={`${bgContrast}%`} min={50} max={170} defaultValue={100} value={bgContrast} onChange={setBgContrast} />
        <PrettySlider label="Saturação" valueDisplay={`${bgSaturation}%`} min={0} max={180} defaultValue={100} value={bgSaturation} onChange={setBgSaturation} />
      </div>

      <div>
        <span className="studio-label">Acervo Completo ({GALLERY_PRESETS.length} Fotos)</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem', marginTop: '0.35rem' }}>
          {GALLERY_PRESETS.map((item, idx) => (
            <div
              key={idx}
              onClick={() => setBgSrc(item.src)}
              title={item.name}
              style={{
                position: 'relative',
                aspectRatio: '1/1',
                borderRadius: '10px',
                overflow: 'hidden',
                cursor: 'pointer',
                background: '#060911',
                border: bgSrc === item.src ? '2px solid #0ea5e9' : '1px solid rgba(255,255,255,0.1)',
                boxShadow: bgSrc === item.src ? '0 0 0 3px rgba(14,165,233,0.25)' : 'none',
              }}
            >
              <img src={item.src} alt={item.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <span
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '3px 4px',
                  fontSize: '0.58rem',
                  textAlign: 'center',
                  background: 'linear-gradient(to top, rgba(2,6,23,0.9), transparent)',
                  color: '#e2e8f0',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  const renderOverlaysPanel = () => (
    <>
      <div className="panel-section">
        <span className="studio-label" style={{ color: '#10b981' }}>Sombra Inferior & Vinheta</span>
        <PrettySlider label="Intensidade Sombra Inferior" valueDisplay={`${bottomShadow}%`} min={0} max={100} defaultValue={78} value={bottomShadow} onChange={setBottomShadow} accent="#10b981" />
        <PrettySlider label="Altura Sombra Inferior" valueDisplay={`${bottomShadowHeight}%`} min={15} max={90} defaultValue={48} value={bottomShadowHeight} onChange={setBottomShadowHeight} accent="#10b981" />
        <PrettySlider label="Sombra do Topo" valueDisplay={`${topGradient}%`} min={0} max={100} defaultValue={18} value={topGradient} onChange={setTopGradient} accent="#10b981" />
        <PrettySlider label="Vinheta Radial nas Bordas" valueDisplay={`${radialVignette}%`} min={0} max={100} defaultValue={20} value={radialVignette} onChange={setRadialVignette} accent="#10b981" />
      </div>

      <div className="panel-section">
        <span className="studio-label" style={{ color: '#f59e0b' }}>Sobreposição Degradê (Duotone)</span>
        <PrettySlider label="Opacidade do Degradê" valueDisplay={`${gradOverlayOpacity}%`} min={0} max={85} defaultValue={12} value={gradOverlayOpacity} onChange={setGradOverlayOpacity} accent="#f59e0b" />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <ColorPill label="Cor Inicial" color={gradColorA} onChange={setGradColorA} />
          <ColorPill label="Cor Final" color={gradColorB} onChange={setGradColorB} />
        </div>
        <PrettySlider label="Ângulo do Degradê" valueDisplay={`${gradAngle}°`} min={0} max={360} defaultValue={160} value={gradAngle} onChange={setGradAngle} accent="#f59e0b" />
      </div>

      <div className="panel-section">
        <span className="studio-label" style={{ color: '#38bdf8' }}>Texturas Opcionais & Moldura</span>
        <PrettySlider label="Linhas Diagonais" valueDisplay={`${diagLines}%`} min={0} max={100} defaultValue={0} value={diagLines} onChange={(v) => { setDiagLines(v); if (v > 0 && scanlines > 0) setScanlines(0); }} />
        {diagLines > 0 && (
          <PrettySlider label="Espaçamento Diagonal" valueDisplay={`${diagSpacing}px`} min={6} max={26} defaultValue={12} value={diagSpacing} onChange={setDiagSpacing} />
        )}
        <PrettySlider label="Linhas Horizontais (CRT)" valueDisplay={`${scanlines}%`} min={0} max={100} defaultValue={0} value={scanlines} onChange={(v) => { setScanlines(v); if (v > 0 && diagLines > 0) setDiagLines(0); }} />
        <PrettySlider label="Aberração Cromática (RGB)" valueDisplay={`${rgbShift}px`} min={0} max={10} step={0.5} defaultValue={0} value={rgbShift} onChange={setRgbShift} />
        <PrettySlider label="Granulação Suave" valueDisplay={`${filmGrain}%`} min={0} max={100} defaultValue={0} value={filmGrain} onChange={setFilmGrain} />

        <StudioToggle label="Moldura Interna" checked={frameEnabled} onChange={setFrameEnabled} />
        {frameEnabled && (
          <>
            <ColorPill label="Cor da Moldura" color={frameColor} onChange={setFrameColor} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <PrettySlider label="Opacidade" valueDisplay={`${frameOpacity}%`} min={10} max={100} defaultValue={60} value={frameOpacity} onChange={setFrameOpacity} />
              <PrettySlider label="Espessura" valueDisplay={`${frameThickness}px`} min={1} max={10} step={0.5} defaultValue={2.5} value={frameThickness} onChange={setFrameThickness} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <PrettySlider label="Margem Interna" valueDisplay={`${frameInset}px`} min={10} max={90} defaultValue={32} value={frameInset} onChange={setFrameInset} />
              <PrettySlider label="Arredondamento" valueDisplay={`${frameRadius}px`} min={0} max={100} defaultValue={36} value={frameRadius} onChange={setFrameRadius} />
            </div>
          </>
        )}
      </div>
    </>
  );

  const renderElementsPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <button onClick={addTextLayer} className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', background: 'rgba(14,165,233,0.14)', borderColor: 'rgba(14,165,233,0.4)', color: '#fff', borderRadius: '12px' }}>
        <Type size={16} /> Nova Camada de Texto
      </button>

      <button onClick={addGlassCardLayer} className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.2)', color: '#fff', borderRadius: '12px' }}>
        <Square size={16} color="#38bdf8" /> Novo Card Glassmorphism
      </button>

      <div className="panel-section">
        <span className="studio-label">Insígnias, Logos & Recortes PNG</span>
        {STICKER_PRESETS.map((stk, i) => (
          <button
            key={i}
            onClick={() => addStickerLayer(stk.name, stk.src)}
            className="tool-pill"
            style={{ justifyContent: 'space-between', padding: '0.65rem', borderRadius: '10px' }}
          >
            <span>{stk.name}</span>
            <img src={stk.src} alt={stk.name} style={{ height: `${stk.previewH}px`, maxWidth: '64px', objectFit: 'contain' }} />
          </button>
        ))}

        <label className="tool-pill" style={{ justifyContent: 'center', padding: '0.7rem', borderStyle: 'dashed', borderRadius: '10px' }}>
          <Upload size={14} color="#0ea5e9" /> Importar Avião PNG / Sticker do PC
          <input type="file" accept="image/*" onChange={handleUploadSticker} style={{ display: 'none' }} />
        </label>
      </div>
    </div>
  );

  const renderTemplatesPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.3rem' }}>
        {([
          { key: 'all', label: 'Todos' },
          { key: 'reels', label: 'Reels' },
          { key: 'portrait', label: '4:5' },
          { key: 'square', label: '1:1' },
          { key: 'landscape', label: '16:9' },
        ] as const).map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setPresetFilter(f.key)}
            className={`tool-pill ${presetFilter === f.key ? 'active' : ''}`}
            style={{ justifyContent: 'center', padding: '0.4rem 0.2rem', fontSize: '0.7rem' }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {filteredTemplates.map((tpl) => {
          const bStyle = getBadgeStyle(tpl.badge);
          return (
            <button
              key={tpl.id}
              type="button"
              className="preset-card-btn"
              style={{
                borderColor: tpl.badge ? bStyle.border : 'rgba(255,255,255,0.08)',
                background: tpl.badge ? bStyle.bg.replace('0.22', '0.07').replace('0.2', '0.06') : 'rgba(255,255,255,0.025)',
              }}
              onClick={() => applyQuickTemplate(tpl.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '0.5rem' }}>
                <strong style={{ color: '#f8fafc', fontSize: '0.79rem', lineHeight: 1.25 }}>{tpl.title}</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  <span style={{ fontSize: '0.62rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '2px 5px', borderRadius: '5px', fontWeight: 600 }}>
                    {PRESETS[tpl.format].shortLabel}
                  </span>
                  {tpl.badge && (
                    <span
                      style={{
                        fontSize: '0.58rem',
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: '999px',
                        background: bStyle.bg,
                        color: bStyle.color,
                      }}
                    >
                      {tpl.badge}
                    </span>
                  )}
                </div>
              </div>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', lineHeight: 1.35 }}>{tpl.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderInspectorPanel = () => {
    if (!selectedLayer) {
      return (
        <div style={{ padding: '2rem 0.75rem', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', lineHeight: 1.5 }}>
          Toque ou clique em qualquer elemento na imagem para editar cores, tamanho, arrasto de velocidade ou efeitos — ou dê <strong>2 cliques num texto</strong> para editar diretamente no palco.
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={() => updateSelectedLayer({ x: 50 })} className="tool-pill" style={{ flex: 1, justifyContent: 'center' }}>Centrar X</button>
          <button onClick={() => updateSelectedLayer({ y: 50 })} className="tool-pill" style={{ flex: 1, justifyContent: 'center' }}>Centrar Y</button>
          <button onClick={() => duplicateLayer(selectedLayer.id)} className="tool-pill" title="Duplicar"><Copy size={14} /></button>
          <button
            onClick={() => { setLayers((prev) => prev.filter((l) => l.id !== selectedLayer.id)); setSelectedId(null); }}
            className="tool-pill"
            style={{ color: '#ef4444', borderColor: 'rgba(239,68,68,0.35)' }}
            title="Eliminar"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="panel-section">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <PrettySlider label="Posição X" valueDisplay={`${selectedLayer.x.toFixed(0)}%`} min={0} max={100} step={0.5} defaultValue={50} value={selectedLayer.x} onChange={(v) => updateSelectedLayer({ x: v })} />
            <PrettySlider label="Posição Y" valueDisplay={`${selectedLayer.y.toFixed(0)}%`} min={0} max={100} step={0.5} defaultValue={50} value={selectedLayer.y} onChange={(v) => updateSelectedLayer({ y: v })} />
          </div>
          <PrettySlider
            label={selectedLayer.type === 'sticker' ? 'Opacidade da Imagem / Logo' : 'Opacidade da Camada'}
            valueDisplay={`${selectedLayer.opacity ?? 100}%`}
            min={0}
            max={100}
            defaultValue={100}
            value={selectedLayer.opacity ?? 100}
            onChange={(v) => updateSelectedLayer({ opacity: v })}
          />
          <div>
            <span className="studio-label">Modo de Mistura (Blend)</span>
            <StudioSelect
              value={selectedLayer.blendMode || 'source-over'}
              options={BLEND_OPTIONS}
              onChange={(val) => updateSelectedLayer({ blendMode: val as GlobalCompositeOperation })}
            />
          </div>
        </div>

        {selectedLayer.type === 'text' && (
          <>
            <div className="panel-section">
              <div className="studio-label">
                <span>Conteúdo & Tipografia</span>
                <button onClick={() => setEditingTextId(selectedLayer.id)} style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.7rem', cursor: 'pointer', fontWeight: 600 }}>
                  Editar no Palco
                </button>
              </div>
              <textarea rows={2} className="studio-input" value={selectedLayer.text || ''} onChange={(e) => updateSelectedLayer({ text: e.target.value })} />

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.45rem', alignItems: 'center' }}>
                <StudioSelect
                  value={selectedLayer.fontFamily || 'Comum'}
                  options={FONT_OPTIONS}
                  onChange={(val) => updateSelectedLayer({ fontFamily: val })}
                />
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button className={`tool-pill ${selectedLayer.align === 'left' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.48rem 0' }} onClick={() => updateSelectedLayer({ align: 'left' })}><AlignLeft size={14} /></button>
                  <button className={`tool-pill ${selectedLayer.align === 'center' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.48rem 0' }} onClick={() => updateSelectedLayer({ align: 'center' })}><AlignCenter size={14} /></button>
                  <button className={`tool-pill ${selectedLayer.align === 'right' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.48rem 0' }} onClick={() => updateSelectedLayer({ align: 'right' })}><AlignRight size={14} /></button>
                  <button className={`tool-pill ${selectedLayer.uppercase ? 'active' : ''}`} style={{ padding: '0.48rem 0.45rem' }} onClick={() => updateSelectedLayer({ uppercase: !selectedLayer.uppercase })}>AA</button>
                </div>
              </div>

              <PrettySlider label="Tamanho da Fonte" valueDisplay={`${selectedLayer.fontSize || 64}px`} min={14} max={400} defaultValue={84} value={selectedLayer.fontSize || 64} onChange={(v) => updateSelectedLayer({ fontSize: v })} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <PrettySlider label="Espaçamento" valueDisplay={`${selectedLayer.letterSpacing || 0}px`} min={0} max={40} defaultValue={3} value={selectedLayer.letterSpacing || 0} onChange={(v) => updateSelectedLayer({ letterSpacing: v })} />
                <PrettySlider label="Entrelinha" valueDisplay={(selectedLayer.lineHeight ?? 1.12).toFixed(2)} min={0.8} max={1.8} step={0.03} defaultValue={1.05} value={selectedLayer.lineHeight ?? 1.12} onChange={(v) => updateSelectedLayer({ lineHeight: v })} />
              </div>
            </div>

            <div className="panel-section">
              <StudioToggle label="Degradê de Duas Cores" checked={!!selectedLayer.useGradient} onChange={(v) => updateSelectedLayer({ useGradient: v })} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <ColorPill label={selectedLayer.useGradient ? 'Cor 1' : 'Cor Principal'} color={selectedLayer.color || '#FFFFFF'} onChange={(hex) => updateSelectedLayer({ color: hex })} />
                {selectedLayer.useGradient && (
                  <ColorPill label="Cor 2" color={selectedLayer.color2 || '#38BDF8'} onChange={(hex) => updateSelectedLayer({ color2: hex })} />
                )}
              </div>
              {selectedLayer.useGradient && (
                <PrettySlider label="Ângulo do Degradê" valueDisplay={`${selectedLayer.gradientAngle ?? 180}°`} min={0} max={360} defaultValue={180} value={selectedLayer.gradientAngle ?? 180} onChange={(v) => updateSelectedLayer({ gradientAngle: v })} />
              )}
            </div>

            <div className="panel-section" style={{ borderColor: 'rgba(56, 189, 248, 0.28)', background: 'rgba(14, 165, 233, 0.05)' }}>
              <span className="studio-label" style={{ color: '#38bdf8' }}>Fumo / Arrasto & Profundidade</span>

              <StudioToggle
                label="Arrasto de Fumo / Velocidade"
                checked={!!selectedLayer.motionTrail}
                onChange={(v) => updateSelectedLayer({ motionTrail: v })}
              />
              {selectedLayer.motionTrail && (
                <>
                  <PrettySlider
                    label="Comprimento do Arrasto"
                    valueDisplay={`${selectedLayer.motionDistance ?? 110}px`}
                    min={15}
                    max={260}
                    defaultValue={110}
                    value={selectedLayer.motionDistance ?? 110}
                    onChange={(v) => updateSelectedLayer({ motionDistance: v })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <PrettySlider
                      label="Direção (Ângulo)"
                      valueDisplay={`${selectedLayer.motionAngle ?? 180}°`}
                      min={0}
                      max={360}
                      defaultValue={180}
                      value={selectedLayer.motionAngle ?? 180}
                      onChange={(v) => updateSelectedLayer({ motionAngle: v })}
                    />
                    <PrettySlider
                      label="Força do Rasto"
                      valueDisplay={`${selectedLayer.motionOpacity ?? 62}%`}
                      min={10}
                      max={100}
                      defaultValue={62}
                      value={selectedLayer.motionOpacity ?? 62}
                      onChange={(v) => updateSelectedLayer({ motionOpacity: v })}
                    />
                  </div>
                </>
              )}

              <StudioToggle
                label="Colocar Texto Atrás do Avião"
                checked={!!selectedLayer.behindSubject}
                onChange={(v) => updateSelectedLayer({ behindSubject: v })}
              />
              {selectedLayer.behindSubject && (
                <PrettySlider
                  label="Sensibilidade Avião / Fumo"
                  valueDisplay={`${selectedLayer.depthSensitivity ?? 42}%`}
                  min={10}
                  max={85}
                  defaultValue={42}
                  value={selectedLayer.depthSensitivity ?? 42}
                  onChange={(v) => updateSelectedLayer({ depthSensitivity: v })}
                />
              )}

              <StudioToggle
                label="Feixe de Luz Horizontal (Lens Streak)"
                checked={!!selectedLayer.anamorphicStreak}
                onChange={(v) => updateSelectedLayer({ anamorphicStreak: v })}
              />
              {selectedLayer.anamorphicStreak && (
                <>
                  <ColorPill label="Cor do Feixe" color={selectedLayer.streakColor || '#7DD3FC'} onChange={(hex) => updateSelectedLayer({ streakColor: hex })} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <PrettySlider
                      label="Largura do Feixe"
                      valueDisplay={`${selectedLayer.streakWidth ?? 90}%`}
                      min={20}
                      max={100}
                      defaultValue={90}
                      value={selectedLayer.streakWidth ?? 90}
                      onChange={(v) => updateSelectedLayer({ streakWidth: v })}
                    />
                    <PrettySlider
                      label="Brilho do Feixe"
                      valueDisplay={`${selectedLayer.streakOpacity ?? 75}%`}
                      min={10}
                      max={100}
                      defaultValue={75}
                      value={selectedLayer.streakOpacity ?? 75}
                      onChange={(v) => updateSelectedLayer({ streakOpacity: v })}
                    />
                  </div>
                </>
              )}

              <StudioToggle
                label="Texto Vazado (Só Contorno)"
                checked={!!selectedLayer.hollowText}
                onChange={(v) =>
                  updateSelectedLayer({
                    hollowText: v,
                    strokeWidth: v && !selectedLayer.strokeWidth ? 4 : selectedLayer.strokeWidth,
                  })
                }
              />
              {selectedLayer.hollowText && (
                <PrettySlider
                  label="Espessura da Linha Vazada"
                  valueDisplay={`${selectedLayer.strokeWidth || 4}px`}
                  min={1}
                  max={18}
                  defaultValue={4}
                  value={selectedLayer.strokeWidth || 4}
                  onChange={(v) => updateSelectedLayer({ strokeWidth: v })}
                />
              )}
            </div>

            <div className="panel-section">
              <span className="studio-label" style={{ color: '#38bdf8' }}>Caixa de Vidro & Sombra</span>

              <StudioToggle label="Caixa Glassmorphism no Texto" checked={!!selectedLayer.textBgGlass} onChange={(v) => updateSelectedLayer({ textBgGlass: v })} />
              {selectedLayer.textBgGlass && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <PrettySlider label="Espaço Interno" valueDisplay={`${selectedLayer.textBgPadding ?? 24}px`} min={8} max={65} defaultValue={24} value={selectedLayer.textBgPadding ?? 24} onChange={(v) => updateSelectedLayer({ textBgPadding: v })} />
                  <PrettySlider label="Arredondamento" valueDisplay={`${selectedLayer.textBgRadius ?? 22}px`} min={0} max={120} defaultValue={22} value={selectedLayer.textBgRadius ?? 22} onChange={(v) => updateSelectedLayer({ textBgRadius: v })} />
                </div>
              )}

              <StudioToggle label="Brilho Néon (Outer Glow)" checked={!!selectedLayer.glow} onChange={(v) => updateSelectedLayer({ glow: v })} />
              {selectedLayer.glow && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <ColorPill label="Cor do Brilho" color={selectedLayer.glowColor || '#0EA5E9'} onChange={(hex) => updateSelectedLayer({ glowColor: hex })} />
                  <PrettySlider label="Intensidade do Brilho" valueDisplay={`${selectedLayer.glowBlur ?? 28}px`} min={5} max={75} defaultValue={28} value={selectedLayer.glowBlur ?? 28} onChange={(v) => updateSelectedLayer({ glowBlur: v })} />
                </div>
              )}

              {!selectedLayer.hollowText && (
                <>
                  <PrettySlider label="Espessura do Contorno (Stroke)" valueDisplay={`${selectedLayer.strokeWidth || 0}px`} min={0} max={16} defaultValue={0} value={selectedLayer.strokeWidth || 0} onChange={(v) => updateSelectedLayer({ strokeWidth: v })} />
                  {(selectedLayer.strokeWidth ?? 0) > 0 && (
                    <ColorPill label="Cor do Contorno" color={selectedLayer.strokeColor || '#030712'} onChange={(hex) => updateSelectedLayer({ strokeColor: hex })} />
                  )}
                </>
              )}

              <StudioToggle label="Sombra Projetada" checked={!!selectedLayer.shadow} onChange={(v) => updateSelectedLayer({ shadow: v })} />
              {selectedLayer.shadow && (
                <>
                  <PrettySlider
                    label="Intensidade da Sombra"
                    valueDisplay={`${selectedLayer.shadowOpacity ?? 75}%`}
                    min={5}
                    max={100}
                    defaultValue={75}
                    value={selectedLayer.shadowOpacity ?? 75}
                    onChange={(v) => updateSelectedLayer({ shadowOpacity: v })}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <PrettySlider label="Suavidade" valueDisplay={`${selectedLayer.shadowBlur ?? 24}px`} min={0} max={60} defaultValue={24} value={selectedLayer.shadowBlur ?? 24} onChange={(v) => updateSelectedLayer({ shadowBlur: v })} />
                    <PrettySlider label="Distância Y" valueDisplay={`${selectedLayer.shadowOffsetY ?? 8}px`} min={0} max={35} defaultValue={8} value={selectedLayer.shadowOffsetY ?? 8} onChange={(v) => updateSelectedLayer({ shadowOffsetY: v })} />
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {selectedLayer.type === 'sticker' && (
          <div className="panel-section">
            <span className="studio-label" style={{ color: '#f59e0b' }}>Imagem: Escala, Bordas & Sombra</span>
            <PrettySlider label="Escala da Imagem" valueDisplay={`${Math.round((selectedLayer.scale || 0.5) * 100)}%`} min={0.06} max={3} step={0.02} defaultValue={0.4} value={selectedLayer.scale || 0.5} onChange={(v) => updateSelectedLayer({ scale: v })} accent="#f59e0b" />
            <PrettySlider
              label="Transparência"
              valueDisplay={`${100 - (selectedLayer.opacity ?? 100)}%`}
              min={0}
              max={100}
              defaultValue={0}
              value={100 - (selectedLayer.opacity ?? 100)}
              onChange={(transp) => updateSelectedLayer({ opacity: 100 - transp })}
              accent="#f59e0b"
            />
            <PrettySlider label="Arredondamento dos Cantos" valueDisplay={`${selectedLayer.borderRadius ?? 0}px`} min={0} max={250} defaultValue={0} value={selectedLayer.borderRadius ?? 0} onChange={(v) => updateSelectedLayer({ borderRadius: v })} accent="#f59e0b" />

            <StudioToggle label="Sombra Suave na Imagem" checked={selectedLayer.shadow !== false} onChange={(v) => updateSelectedLayer({ shadow: v })} />
            {selectedLayer.shadow !== false && (
              <>
                <PrettySlider
                  label="Intensidade da Sombra"
                  valueDisplay={`${selectedLayer.shadowOpacity ?? 45}%`}
                  min={5}
                  max={95}
                  defaultValue={45}
                  value={selectedLayer.shadowOpacity ?? 45}
                  onChange={(v) => updateSelectedLayer({ shadowOpacity: v })}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <PrettySlider label="Difusão (Blur)" valueDisplay={`${selectedLayer.shadowBlur ?? 32}px`} min={0} max={80} defaultValue={32} value={selectedLayer.shadowBlur ?? 32} onChange={(v) => updateSelectedLayer({ shadowBlur: v })} />
                  <PrettySlider label="Distância Y" valueDisplay={`${selectedLayer.shadowOffsetY ?? 6}px`} min={0} max={40} defaultValue={6} value={selectedLayer.shadowOffsetY ?? 6} onChange={(v) => updateSelectedLayer({ shadowOffsetY: v })} />
                </div>
              </>
            )}

            <PrettySlider label="Espessura da Moldura" valueDisplay={`${selectedLayer.stickerBorder ?? 0}px`} min={0} max={20} defaultValue={0} value={selectedLayer.stickerBorder ?? 0} onChange={(v) => updateSelectedLayer({ stickerBorder: v })} />
            {(selectedLayer.stickerBorder ?? 0) > 0 && (
              <ColorPill label="Cor da Moldura" color={selectedLayer.stickerBorderColor || '#FFFFFF'} onChange={(hex) => updateSelectedLayer({ stickerBorderColor: hex })} />
            )}
          </div>
        )}

        {selectedLayer.type === 'glass' && (
          <div className="panel-section">
            <span className="studio-label" style={{ color: '#38bdf8' }}>Dimensões, Arredondamento & Vidro</span>
            <PrettySlider label="Largura do Box" valueDisplay={`${selectedLayer.boxWidth ?? 80}%`} min={6} max={100} step={0.5} defaultValue={80} value={selectedLayer.boxWidth ?? 80} onChange={(v) => updateSelectedLayer({ boxWidth: v })} />
            <PrettySlider label="Altura do Box" valueDisplay={`${selectedLayer.boxHeight ?? 22}%`} min={4} max={100} step={0.5} defaultValue={22} value={selectedLayer.boxHeight ?? 22} onChange={(v) => updateSelectedLayer({ boxHeight: v })} />
            <PrettySlider label="Arredondamento dos Cantos" valueDisplay={`${selectedLayer.borderRadius ?? 32}px`} min={0} max={180} defaultValue={32} value={selectedLayer.borderRadius ?? 32} onChange={(v) => updateSelectedLayer({ borderRadius: v })} />
            <PrettySlider label="Desfoque do Fundo (Blur)" valueDisplay={`${selectedLayer.glassBlur ?? 18}px`} min={0} max={45} defaultValue={18} value={selectedLayer.glassBlur ?? 18} onChange={(v) => updateSelectedLayer({ glassBlur: v })} />
            <ColorPill label="Tonalidade do Vidro" color={selectedLayer.glassTint || '#0F172A'} onChange={(hex) => updateSelectedLayer({ glassTint: hex })} />
            <PrettySlider label="Preenchimento do Vidro" valueDisplay={`${selectedLayer.glassOpacity ?? 42}%`} min={5} max={90} defaultValue={42} value={selectedLayer.glassOpacity ?? 42} onChange={(v) => updateSelectedLayer({ glassOpacity: v })} />
            <PrettySlider label="Brilho da Borda" valueDisplay={`${selectedLayer.glassBorderOpacity ?? 35}%`} min={0} max={100} defaultValue={35} value={selectedLayer.glassBorderOpacity ?? 35} onChange={(v) => updateSelectedLayer({ glassBorderOpacity: v })} />
          </div>
        )}
      </div>
    );
  };

  const renderLayersList = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      {[...layers].reverse().map((layer) => (
        <div
          key={layer.id}
          onClick={() => {
            setEditingTextId(null);
            setSelectedId(layer.id);
            if (isMobile) setMobileTab('inspector');
          }}
          onDoubleClick={() => {
            if (layer.type === 'text') {
              setSelectedId(layer.id);
              setEditingTextId(layer.id);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.52rem 0.65rem',
            borderRadius: '10px',
            cursor: 'pointer',
            background: selectedId === layer.id ? 'rgba(14, 165, 233, 0.16)' : 'rgba(255,255,255,0.03)',
            border: selectedId === layer.id ? '1px solid rgba(14,165,233,0.55)' : '1px solid rgba(255,255,255,0.05)',
            transition: 'all 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            {layer.type === 'text' ? <Type size={14} color="#0ea5e9" /> : layer.type === 'glass' ? <Square size={14} color="#38bdf8" /> : <ImageIcon size={14} color="#f59e0b" />}
            <span style={{ fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: layer.visible ? '#f8fafc' : '#64748b' }}>
              {layer.type === 'text' ? (layer.text?.replace(/\n/g, ' ') || layer.name) : layer.name}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexShrink: 0 }}>
            <button onClick={(e) => { e.stopPropagation(); moveLayerOrder(layer.id, 'up'); }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '3px' }} title="Subir camada"><ChevronUp size={14} /></button>
            <button onClick={(e) => { e.stopPropagation(); moveLayerOrder(layer.id, 'down'); }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '3px' }} title="Descer camada"><ChevronDown size={14} /></button>
            <button onClick={(e) => { e.stopPropagation(); setLayers((prev) => prev.map((l) => (l.id === layer.id ? { ...l, visible: !l.visible } : l))); }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '3px' }}>
              {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setLayers((prev) => prev.filter((l) => l.id !== layer.id)); if (selectedId === layer.id) setSelectedId(null); }} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '3px' }}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', width: '100vw', background: '#060911', color: '#f8fafc', overflow: 'hidden' }}>
      <style>{`
        @font-face { font-family: 'Regular'; src: url('/fonts/regular.otf') format('opentype'); font-display: swap; }
        @font-face { font-family: 'Comum'; src: url('/fonts/comum.otf') format('opentype'); }
        @font-face { font-family: 'StratumNo2'; src: url('/fonts/stratumno2_regular.otf') format('opentype'); }
        @font-face { font-family: 'PosicaoFont'; src: url('/fonts/posicao.otf') format('opentype'); }

        * { box-sizing: border-box; font-family: 'Regular', system-ui, sans-serif; }

        .studio-input {
          width: 100%;
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(255,255,255,0.11);
          color: #f8fafc;
          padding: 0.6rem 0.75rem;
          border-radius: 10px;
          font-size: 0.82rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .studio-input:focus {
          border-color: #0ea5e9;
          box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.18);
        }

        .studio-label {
          font-size: 0.68rem;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          font-weight: 600;
          margin-bottom: 0.3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .slider-track-wrap {
          display: flex;
          align-items: center;
          padding: 3px 0;
        }
        .pretty-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 8px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.65);
          outline: none;
          cursor: pointer;
          margin: 0;
        }
        .pretty-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%);
          border: 2.5px solid #0ea5e9;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.7), 0 0 0 3px rgba(14, 165, 233, 0.16);
          cursor: grab;
          transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
        }
        .pretty-range::-webkit-slider-thumb:hover {
          transform: scale(1.12);
          border-color: #38bdf8;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.8), 0 0 0 5px rgba(56, 189, 248, 0.25);
        }
        .pretty-range:active::-webkit-slider-thumb {
          cursor: grabbing;
          transform: scale(1.18);
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.85), 0 0 0 7px rgba(14, 165, 233, 0.32);
        }
        .pretty-range::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #ffffff;
          border: 2.5px solid #0ea5e9;
          box-shadow: 0 2px 8px rgba(0,0,0,0.7);
          cursor: grab;
          transition: transform 0.14s ease;
        }

        .tool-pill {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          color: #cbd5e1;
          padding: 0.46rem 0.78rem;
          border-radius: 10px;
          cursor: pointer;
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          transition: all 0.18s ease;
        }
        .tool-pill:hover { background: rgba(255,255,255,0.09); color: #fff; }
        .tool-pill.active {
          background: rgba(14, 165, 233, 0.18);
          border-color: #0ea5e9;
          color: #ffffff;
          font-weight: 600;
          box-shadow: 0 4px 14px rgba(14, 165, 233, 0.16);
        }

        .preset-card-btn {
          width: 100%;
          flex-shrink: 0;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 0.75rem 0.85rem;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.32rem;
          text-align: left;
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
        }
        .preset-card-btn:hover {
          transform: translateY(-1px);
          border-color: rgba(56, 189, 248, 0.45) !important;
          background: rgba(255,255,255,0.06) !important;
        }

        .panel-section {
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.065);
          border-radius: 13px;
          padding: 0.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
          flex-shrink: 0;
        }

        .studio-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .studio-scroll::-webkit-scrollbar-track { background: transparent; }
        .studio-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.14); border-radius: 999px; }
      `}</style>

      <header
        style={{
          minHeight: isMobile ? '54px' : '60px',
          background: '#0b0f19',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isMobile ? '0.4rem 0.75rem' : '0 1.25rem',
          gap: '0.5rem',
          flexShrink: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
          <button onClick={() => navigate('/intranet')} className="tool-pill" style={{ padding: isMobile ? '0.42rem 0.6rem' : undefined }}>
            <ArrowLeft size={15} /> {!isMobile && 'Workspace'}
          </button>
          {!isMobile && <div style={{ height: '20px', width: '1px', background: 'rgba(255,255,255,0.1)' }} />}
          <span style={{ fontFamily: '"StratumNo2", sans-serif', fontSize: isMobile ? '0.92rem' : '1.05rem', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
            EDAFS <span style={{ color: '#0ea5e9' }}>STUDIO</span>
          </span>
        </div>

        <div className="studio-scroll" style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', overflowY: 'hidden', padding: '2px 0' }}>
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              className={`tool-pill ${preset === key ? 'active' : ''}`}
              style={{ padding: isMobile ? '0.38rem 0.55rem' : undefined, flexShrink: 0, whiteSpace: 'nowrap' }}
              onClick={() => {
                setEditingTextId(null);
                setPreset(key);
              }}
            >
              <span>{isMobile ? PRESETS[key].shortLabel : PRESETS[key].label}</span>
              {!isMobile && <span style={{ fontSize: '0.68rem', opacity: 0.6 }}>{PRESETS[key].sub}</span>}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
          <button
            className={`tool-pill ${showSafeGuides ? 'active' : ''}`}
            style={{ padding: isMobile ? '0.42rem 0.55rem' : undefined }}
            onClick={() => setShowSafeGuides(!showSafeGuides)}
            title="Mostrar/Ocultar Guias e Corte 1:1"
          >
            <Grid size={14} /> {!isMobile && 'Guias'}
          </button>

          {!isMobile && (
            <StudioSelect compact value={exportScale} options={QUALITY_OPTIONS} onChange={setExportScale} />
          )}

          <button
            onClick={handleExportMaxQualityPNG}
            disabled={isExporting}
            style={{
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              color: '#fff',
              border: 'none',
              padding: isMobile ? '0.45rem 0.75rem' : '0.54rem 1.1rem',
              borderRadius: '10px',
              fontWeight: 600,
              fontSize: isMobile ? '0.76rem' : '0.82rem',
              cursor: isExporting ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: '0 6px 18px rgba(14, 165, 233, 0.32)',
              whiteSpace: 'nowrap',
            }}
          >
            <Download size={15} /> {isExporting ? 'A gerar...' : isMobile ? 'Baixar HD' : 'Exportar PNG'}
          </button>
        </div>
      </header>

      {!isMobile ? (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <aside style={{ width: '350px', flexShrink: 0, background: '#0b0f19', borderRight: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '0.5rem', gap: '0.3rem', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
              <button className={`tool-pill ${activeLeftTab === 'templates' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.45rem 0.2rem', fontSize: '0.72rem' }} onClick={() => setActiveLeftTab('templates')}>
                <Sparkles size={13} /> Presets
              </button>
              <button className={`tool-pill ${activeLeftTab === 'bg' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.45rem 0.2rem', fontSize: '0.72rem' }} onClick={() => setActiveLeftTab('bg')}>
                <ImageIcon size={13} /> Foto
              </button>
              <button className={`tool-pill ${activeLeftTab === 'overlays' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.45rem 0.2rem', fontSize: '0.72rem' }} onClick={() => setActiveLeftTab('overlays')}>
                <Wand2 size={13} /> Efeitos
              </button>
              <button className={`tool-pill ${activeLeftTab === 'elements' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.45rem 0.2rem', fontSize: '0.72rem' }} onClick={() => setActiveLeftTab('elements')}>
                <Plus size={13} /> Inserir
              </button>
            </div>

            <div className="studio-scroll" style={{ padding: '0.9rem', overflowY: 'auto', overflowX: 'hidden', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {activeLeftTab === 'bg' && renderBgPanel()}
              {activeLeftTab === 'overlays' && renderOverlaysPanel()}
              {activeLeftTab === 'elements' && renderElementsPanel()}
              {activeLeftTab === 'templates' && renderTemplatesPanel()}
            </div>
          </aside>

          <main
            onDragOver={(e) => { e.preventDefault(); setIsDropHover(true); }}
            onDragLeave={() => setIsDropHover(false)}
            onDrop={handleDropFile}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
              background: isDropHover
                ? 'radial-gradient(circle at center, rgba(14,165,233,0.22) 0%, #05070c 100%)'
                : 'radial-gradient(circle at center, #111827 0%, #05070c 100%)',
              border: isDropHover ? '2px dashed #0ea5e9' : '2px solid transparent',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              ref={artboardWrapRef}
              style={{
                position: 'relative',
                maxHeight: 'calc(100vh - 118px)',
                maxWidth: '100%',
                aspectRatio: `${currentSpec.width} / ${currentSpec.height}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 25px 60px rgba(0,0,0,0.85)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: `${artboardRadius * scaleDisplayFactor}px`,
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onDoubleClick={handleDoubleClick}
                onWheel={handleWheelZoom}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  cursor: dragState ? (dragState.mode === 'resize' ? HANDLE_CURSORS[dragState.handle] : 'grabbing') : hoverCursor,
                  touchAction: 'none',
                  display: 'block',
                }}
              />

              {editingLayer && (
                <textarea
                  ref={inlineTextareaRef}
                  value={editingLayer.text || ''}
                  onChange={(e) => setLayers((prev) => prev.map((l) => (l.id === editingLayer.id ? { ...l, text: e.target.value } : l)))}
                  onBlur={() => setEditingTextId(null)}
                  onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); setEditingTextId(null); } }}
                  rows={Math.max(1, (editingLayer.text || '').split('\n').length)}
                  style={{
                    position: 'absolute',
                    left: `${editingLayer.x}%`,
                    top: `${editingLayer.y}%`,
                    transform: editingLayer.align === 'left' ? 'translate(0%, -50%)' : editingLayer.align === 'right' ? 'translate(-100%, -50%)' : 'translate(-50%, -50%)',
                    minWidth: '180px',
                    width: '88%',
                    background: 'rgba(3, 7, 18, 0.55)',
                    backdropFilter: 'blur(6px)',
                    border: '2px solid #0ea5e9',
                    borderRadius: '10px',
                    outline: 'none',
                    resize: 'none',
                    overflow: 'hidden',
                    padding: '6px 10px',
                    color: sanitizeHex(editingLayer.color, '#FFFFFF'),
                    fontFamily: `"${editingLayer.fontFamily || 'Comum'}", sans-serif`,
                    fontWeight: 'bold',
                    fontSize: `${Math.max(12, (editingLayer.fontSize ?? 64) * scaleDisplayFactor)}px`,
                    lineHeight: editingLayer.lineHeight ?? 1.12,
                    letterSpacing: `${(editingLayer.letterSpacing ?? 0) * scaleDisplayFactor}px`,
                    textAlign: editingLayer.align || 'center',
                    textTransform: editingLayer.uppercase ? 'uppercase' : 'none',
                    zIndex: 30,
                    boxShadow: '0 0 0 4px rgba(14, 165, 233, 0.25)',
                  }}
                />
              )}
            </div>

            <div style={{ marginTop: '0.65rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.1rem', alignItems: 'center', fontSize: '0.72rem', color: '#64748b' }}>
              <span><Keyboard size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> <strong>2x Clique no Texto:</strong> Editar na Tela</span>
              <span><strong>2x Clique no Slider:</strong> Repor Valor</span>
              <span><strong>Alças:</strong> Redimensionar</span>
              <span><strong>Ctrl+D:</strong> Duplicar</span>
            </div>
          </main>

          <aside style={{ width: '360px', flexShrink: 0, background: '#0b0f19', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="studio-scroll" style={{ padding: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.08)', flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
              <span className="studio-label" style={{ marginBottom: '0.6rem' }}>Propriedades do Elemento</span>
              {renderInspectorPanel()}
            </div>

            <div style={{ height: '215px', flexShrink: 0, padding: '0.85rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span className="studio-label" style={{ marginBottom: '0.45rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Layers size={13} color="#0ea5e9" /> Camadas ({layers.length})</span>
              </span>
              <div className="studio-scroll" style={{ overflowY: 'auto', overflowX: 'hidden', flex: 1 }}>
                {renderLayersList()}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div
            style={{
              height: '43dvh',
              minHeight: '225px',
              background: 'radial-gradient(circle at center, #111827 0%, #05070c 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.65rem',
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <div
              ref={artboardWrapRef}
              style={{
                position: 'relative',
                maxHeight: '100%',
                maxWidth: '100%',
                aspectRatio: `${currentSpec.width} / ${currentSpec.height}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 35px rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onDoubleClick={handleDoubleClick}
                style={{ width: '100%', height: '100%', objectFit: 'contain', touchAction: 'none', display: 'block' }}
              />

              {editingLayer && (
                <textarea
                  ref={inlineTextareaRef}
                  value={editingLayer.text || ''}
                  onChange={(e) => setLayers((prev) => prev.map((l) => (l.id === editingLayer.id ? { ...l, text: e.target.value } : l)))}
                  onBlur={() => setEditingTextId(null)}
                  rows={Math.max(1, (editingLayer.text || '').split('\n').length)}
                  style={{
                    position: 'absolute',
                    left: `${editingLayer.x}%`,
                    top: `${editingLayer.y}%`,
                    transform: 'translate(-50%, -50%)',
                    width: '92%',
                    background: 'rgba(3, 7, 18, 0.72)',
                    border: '2px solid #0ea5e9',
                    borderRadius: '10px',
                    outline: 'none',
                    resize: 'none',
                    padding: '6px 8px',
                    color: sanitizeHex(editingLayer.color, '#FFFFFF'),
                    fontFamily: `"${editingLayer.fontFamily || 'Comum'}", sans-serif`,
                    fontWeight: 'bold',
                    fontSize: `${Math.max(13, (editingLayer.fontSize ?? 64) * scaleDisplayFactor)}px`,
                    textAlign: editingLayer.align || 'center',
                    textTransform: editingLayer.uppercase ? 'uppercase' : 'none',
                    zIndex: 30,
                  }}
                />
              )}
            </div>
          </div>

          <div
            className="studio-scroll"
            style={{
              display: 'flex',
              gap: '0.35rem',
              padding: '0.5rem 0.65rem',
              background: '#0b0f19',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              overflowX: 'auto',
              overflowY: 'hidden',
              flexShrink: 0,
            }}
          >
            <button className={`tool-pill ${mobileTab === 'templates' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('templates')}>
              <Sparkles size={13} /> Presets ({TEMPLATE_CATALOG.length})
            </button>
            <button className={`tool-pill ${mobileTab === 'inspector' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('inspector')}>
              <Sliders size={13} /> Editar Item
            </button>
            <button className={`tool-pill ${mobileTab === 'bg' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('bg')}>
              <ImageIcon size={13} /> Foto ({GALLERY_PRESETS.length})
            </button>
            <button className={`tool-pill ${mobileTab === 'overlays' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('overlays')}>
              <Wand2 size={13} /> Efeitos
            </button>
            <button className={`tool-pill ${mobileTab === 'elements' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('elements')}>
              <Plus size={13} /> Inserir
            </button>
            <button className={`tool-pill ${mobileTab === 'layers' ? 'active' : ''}`} style={{ flexShrink: 0, whiteSpace: 'nowrap' }} onClick={() => setMobileTab('layers')}>
              <Layers size={13} /> Camadas ({layers.length})
            </button>
          </div>

          <div className="studio-scroll" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '0.85rem', background: '#090d16', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {mobileTab === 'inspector' && renderInspectorPanel()}
            {mobileTab === 'elements' && renderElementsPanel()}
            {mobileTab === 'bg' && renderBgPanel()}
            {mobileTab === 'overlays' && renderOverlaysPanel()}
            {mobileTab === 'templates' && renderTemplatesPanel()}
            {mobileTab === 'layers' && (
              <div className="panel-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <span className="studio-label" style={{ margin: 0 }}>Qualidade de Exportação</span>
                  <StudioSelect compact value={exportScale} options={QUALITY_OPTIONS} onChange={setExportScale} />
                </div>
                {renderLayersList()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}