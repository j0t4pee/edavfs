"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, Upload, Plus, Trash2, Layers, Type, Image as ImageIcon,
  Eye, EyeOff, AlignLeft, AlignCenter, AlignRight, Grid, Sparkles,
  RotateCcw, Copy, ChevronUp, ChevronDown, Square, Wand2, Keyboard, Sliders, Check, Search, Dices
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
type TemplateCategory = 'all' | 'agenda' | 'diagonal' | 'horizontal' | 'capas' | 'editorial' | 'reels';
type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
type MobileTab = 'templates' | 'inspector' | 'bg' | 'overlays' | 'elements' | 'layers';

interface FormatPreset {
  label: string;
  shortLabel: string;
  sub: string;
  width: number;
  height: number;
}

const PRESETS: Record<PresetKey, FormatPreset> = {
  portrait: { label: 'Feed 4:5', shortLabel: '4:5', sub: '1080×1350', width: 1080, height: 1350 },
  landscape: { label: 'Capa 16:9', shortLabel: '16:9', sub: '1920×1080', width: 1920, height: 1080 },
  square: { label: 'Quadrado 1:1', shortLabel: '1:1', sub: '1080×1080', width: 1080, height: 1080 },
  reels: { label: 'Reels / Story', shortLabel: '9:16', sub: '1080×1920', width: 1080, height: 1920 },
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
  fontWeight?: number;
  fontSize?: number;
  color?: string;
  useGradient?: boolean;
  color2?: string;
  gradientAngle?: number;
  align?: 'left' | 'center' | 'right';
  uppercase?: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  lineSlant?: number;
  skewX?: number;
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
  hardShadow?: boolean;
  hardShadowColor?: string;
  hardShadowOffset?: number;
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
  textBgSolid?: boolean;
  textBgColor?: string;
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

interface HitBox { x: number; y: number; w: number; h: number; }

type DragAction =
  | { mode: 'layer'; id: string; startPctX: number; startPctY: number; origX: number; origY: number }
  | { mode: 'bg'; startPctX: number; startPctY: number; origX: number; origY: number }
  | { mode: 'resize'; id: string; handle: HandleId; origBox: HitBox; origLayer: StudioLayer };

interface FxState {
  bottomShadow: number;
  bottomShadowHeight: number;
  topGradient: number;
  radialVignette: number;
  gradOverlayOpacity: number;
  gradColorA: string;
  gradColorB: string;
  gradAngle: number;
  diagLines: number;
  diagSpacing: number;
  scanlines: number;
  scanSpacing: number;
  techGrid: number;
  sunflare: number;
  sunflareColor: string;
  filmGrain: number;
  hudReticle: number;
  hudColor: string;
  letterbox: number;
  footerBand: boolean;       // Faixa Azul, Amarela e Verde no rodapé
  footerBandHeight: number;  // Espessura da faixa de rodapé
  frameEnabled: boolean;
  frameCornersOnly: boolean;
  frameColor: string;
  frameOpacity: number;
  frameInset: number;
  frameRadius: number;
  frameThickness: number;
}

const DEFAULT_FX: FxState = {
  bottomShadow: 78,
  bottomShadowHeight: 46,
  topGradient: 20,
  radialVignette: 16,
  gradOverlayOpacity: 8,
  gradColorA: '#0EA5E9',
  gradColorB: '#020617',
  gradAngle: 160,
  diagLines: 0,
  diagSpacing: 13,
  scanlines: 0,
  scanSpacing: 6,
  techGrid: 0,
  sunflare: 0,
  sunflareColor: '#38BDF8',
  filmGrain: 0,
  hudReticle: 0,
  hudColor: '#38BDF8',
  letterbox: 0,
  footerBand: false,
  footerBandHeight: 14,
  frameEnabled: false,
  frameCornersOnly: false,
  frameColor: '#FFFFFF',
  frameOpacity: 36,
  frameInset: 34,
  frameRadius: 22,
  frameThickness: 1.8,
};

interface TemplateDef {
  id: string;
  category: Exclude<TemplateCategory, 'all'>;
  format: PresetKey;
  title: string;
  desc: string;
  badge: string;
  apply: () => {
    bg: string;
    fx?: Partial<FxState>;
    layers: StudioLayer[];
  };
}

const GALLERY_PRESETS = [
  { name: 'Tucano 01', src: tucano1 }, { name: 'Tucano 02', src: tucano2 }, { name: 'Tucano 03', src: tucano3 },
  { name: 'Tucano 04', src: tucano4 }, { name: 'Tucano 05', src: tucano5 }, { name: 'Tucano 06', src: tucano6 },
  { name: 'Tucano 07 (HUD)', src: tucano7 }, { name: 'Tucano 08 (Pátio)', src: tucano8Jpg }, { name: 'Tucano 08 (Voo)', src: tucano8 },
  { name: 'Tucano 09', src: tucano9 }, { name: 'Tucano 10', src: tucano10 }, { name: 'Tucano 11', src: tucano11 },
  { name: 'Tucano 12', src: tucano12 }, { name: 'Tucano 13', src: tucano13 }, { name: 'Tucano 14', src: tucano14 },
  { name: 'Tucano 15', src: tucano15 }, { name: 'Tucano 16', src: tucano16 }, { name: 'Tucano 17', src: tucano17 },
  { name: 'Formação 01', src: img1 }, { name: 'Formação 02', src: img2 }, { name: 'Formação 03', src: img3 },
  { name: 'Formação 04', src: img4 }, { name: 'Formação 05', src: img5 }, { name: 'Formação 06', src: img6 },
  { name: 'Hangar 07', src: img7 }, { name: 'Alinhamento 08', src: img8 }, { name: 'Pôr do Sol 09', src: img9 },
  { name: 'Capa Social', src: socialCover1 }, { name: 'Fumaça Cores', src: a29SmokeJpg }, { name: 'Esquadrão Topo', src: headerJpg },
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

const FONT_OPTIONS = [
  { value: 'Space Grotesk', label: 'Space Grotesk (Tabela / Tech)', fontPreview: 'Space Grotesk' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta (Editorial Clean)', fontPreview: 'Plus Jakarta Sans' },
  { value: 'Inter', label: 'Inter (UI Precisão)', fontPreview: 'Inter' },
  { value: 'Quantico', label: 'Quantico (Militar / Tática)', fontPreview: 'Quantico' },
  { value: 'Chakra Petch', label: 'Chakra Petch (Monitor / HUD)', fontPreview: 'Chakra Petch' },
  { value: 'Rajdhani', label: 'Rajdhani (Dados / Horários)', fontPreview: 'Rajdhani' },
  { value: 'Barlow Condensed', label: 'Barlow Condensed (Manchete)', fontPreview: 'Barlow Condensed' },
  { value: 'Archivo Black', label: 'Archivo Black (Impacto)', fontPreview: 'Archivo Black' },
  { value: 'Kanit', label: 'Kanit (Aerodinâmica)', fontPreview: 'Kanit' },
  { value: 'Bebas Neue', label: 'Bebas Neue (Display Alta)', fontPreview: 'Bebas Neue' },
  { value: 'Teko', label: 'Teko (Números / Datas)', fontPreview: 'Teko' },
  { value: 'Orbitron', label: 'Orbitron (Radar / Digital)', fontPreview: 'Orbitron' },
  { value: 'Black Ops One', label: 'Black Ops (Estêncil)', fontPreview: 'Black Ops One' },
  { value: 'Saira Stencil One', label: 'Saira Stencil (Pista)', fontPreview: 'Saira Stencil One' },
  { value: 'Russo One', label: 'Russo One (Forte)', fontPreview: 'Russo One' },
  { value: 'Anton', label: 'Anton (Poster)', fontPreview: 'Anton' },
  { value: 'Syne', label: 'Syne (Cinema)', fontPreview: 'Syne' },
  { value: 'Montserrat', label: 'Montserrat (Geométrica)', fontPreview: 'Montserrat' },
  { value: 'Oswald', label: 'Oswald (Clássica)', fontPreview: 'Oswald' },
  { value: 'StratumNo2', label: 'Stratum (EDAFS)', fontPreview: 'StratumNo2' },
  { value: 'Comum', label: 'Comum (Títulos EDAFS)', fontPreview: 'Comum' },
  { value: 'Regular', label: 'Regular (Texto EDAFS)', fontPreview: 'Regular' },
  { value: 'PosicaoFont', label: 'Posição (Numeração)', fontPreview: 'PosicaoFont' },
];

const WEIGHT_OPTIONS = [
  { value: '300', label: 'Light (300)' },
  { value: '400', label: 'Regular (400)' },
  { value: '600', label: 'SemiBold (600)' },
  { value: '700', label: 'Bold (700)' },
  { value: '800', label: 'ExtraBold (800)' },
];

const BLEND_OPTIONS = [
  { value: 'source-over', label: 'Normal (Padrão)' },
  { value: 'overlay', label: 'Overlay (Mesclar Luz)' },
  { value: 'soft-light', label: 'Luz Suave' },
  { value: 'screen', label: 'Screen (Clarear)' },
];

const QUALITY_OPTIONS = [
  { value: '2', label: 'Ultra HD 2x' },
  { value: '1', label: 'Original 1x' },
];

const HANDLE_CURSORS: Record<HandleId, string> = {
  nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize',
  n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
};

const txt = (id: string, name: string, text: string, x: number, y: number, extra: Partial<StudioLayer> = {}): StudioLayer => ({
  id, type: 'text', name, visible: true, x, y, text,
  fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 68, color: '#FFFFFF', align: 'center',
  uppercase: true, shadow: true, shadowColor: '#000000', shadowOpacity: 58, shadowBlur: 20, shadowOffsetY: 5,
  letterSpacing: 1.5, lineHeight: 1.06, opacity: 100, ...extra,
});

const stk = (id: string, name: string, src: string, x: number, y: number, scale = 0.28, extra: Partial<StudioLayer> = {}): StudioLayer => ({
  id, type: 'sticker', name, visible: true, x, y, src, scale,
  shadow: true, shadowOpacity: 42, shadowBlur: 20, shadowOffsetY: 4, opacity: 100, ...extra,
});

const gls = (id: string, name: string, x: number, y: number, boxWidth: number, boxHeight: number, extra: Partial<StudioLayer> = {}): StudioLayer => ({
  id, type: 'glass', name, visible: true, x, y, boxWidth, boxHeight,
  borderRadius: 18, glassBlur: 20, glassTint: '#060D1B', glassOpacity: 60, glassBorderOpacity: 28, opacity: 100, ...extra,
});

// ============================================================================
// 60 TEMPLATES REVISADOS E ESPAÇADOS (ZONA DO LOGO 100% LIVRE DE COLISÕES)
// ============================================================================
const TEMPLATES: TemplateDef[] = [
  // ==================== 01 A 10: CALENDÁRIOS & AGENDAS ORGANIZADAS ====================
  {
    id: 'cal_01', category: 'agenda', format: 'portrait', badge: 'AGENDA 4:5',
    title: '01 • Tabela Oficial 4 Linhas + Faixa Cores',
    desc: 'Cabeçalho separado no topo, 4 linhas em vidro alinhadas e faixa Azul/Amarela/Verde no rodapé',
    apply: () => ({
      bg: tucano15,
      fx: { bottomShadow: 92, bottomShadowHeight: 70, topGradient: 38, diagLines: 35, diagSpacing: 14, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('c1_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('c1_tg', 'Subtopo', 'CRONOGRAMA OFICIAL • EDAFS', 90, 7, { fontFamily: 'Quantico', fontSize: 18, align: 'right', color: '#38BDF8', letterSpacing: 4 }),
        txt('c1_tt', 'Título', 'AGENDA DEZEMBRO', 90, 11, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 38, align: 'right', letterSpacing: 1 }),

        gls('c1_r1', 'Linha 01', 50, 46, 88, 9, { borderRadius: 14, glassOpacity: 68 }),
        txt('c1_d1', 'Data 01', '05 DEZ', 15, 46, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 9, textBgRadius: 7, shadow: false }),
        txt('c1_l1', 'Local 01', 'UBERLÂNDIA - MG', 27, 46, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 26, align: 'left', shadow: false }),
        txt('c1_h1', 'Hora 01', '16H00 • SBUL', 89, 46, { fontFamily: 'Space Grotesk', fontSize: 21, align: 'right', color: '#7DD3FC', shadow: false }),

        gls('c1_r2', 'Linha 02', 50, 57.5, 88, 9, { borderRadius: 14, glassOpacity: 68 }),
        txt('c1_d2', 'Data 02', '12 DEZ', 15, 57.5, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 9, textBgRadius: 7, shadow: false }),
        txt('c1_l2', 'Local 02', 'RIO DE JANEIRO - RJ', 27, 57.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 26, align: 'left', shadow: false }),
        txt('c1_h2', 'Hora 02', '16H30 • SBRJ', 89, 57.5, { fontFamily: 'Space Grotesk', fontSize: 21, align: 'right', color: '#7DD3FC', shadow: false }),

        gls('c1_r3', 'Linha 03', 50, 69, 88, 9, { borderRadius: 14, glassOpacity: 68 }),
        txt('c1_d3', 'Data 03', '19 DEZ', 15, 69, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 9, textBgRadius: 7, shadow: false }),
        txt('c1_l3', 'Local 03', 'FLORIANÓPOLIS - SC', 27, 69, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 26, align: 'left', shadow: false }),
        txt('c1_h3', 'Hora 03', '17H00 • SBFL', 89, 69, { fontFamily: 'Space Grotesk', fontSize: 21, align: 'right', color: '#7DD3FC', shadow: false }),

        gls('c1_r4', 'Linha 04', 50, 80.5, 88, 9, { borderRadius: 14, glassOpacity: 68 }),
        txt('c1_d4', 'Data 04', '27 DEZ', 15, 80.5, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#38BDF8', textBgPadding: 9, textBgRadius: 7, shadow: false }),
        txt('c1_l4', 'Local 04', 'PIRASSUNUNGA - SP', 27, 80.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 26, align: 'left', shadow: false }),
        txt('c1_h4', 'Hora 04', '16H00 • SBYS', 89, 80.5, { fontFamily: 'Space Grotesk', fontSize: 21, align: 'right', color: '#FDE047', shadow: false }),

        txt('c1_ft', 'Rodapé', 'HORÁRIO OFICIAL DE BRASÍLIA (GMT-3)  •  EDAFS.COM.BR', 50, 91.5, { fontFamily: 'Inter', fontWeight: 500, fontSize: 18, color: '#CBD5E1', letterSpacing: 3, shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_02', category: 'agenda', format: 'landscape', badge: 'PAINEL 16:9',
    title: '02 • Painel de Voos Aeroporto (16:9)',
    desc: 'Quadro panorâmico tabular com colunas separadas, linhas horizontais suaves e faixa no rodapé',
    apply: () => ({
      bg: headerJpg,
      fx: { bottomShadow: 92, bottomShadowHeight: 82, topGradient: 50, scanlines: 36, scanSpacing: 6, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('c2_lg', 'Brasão', logoEdafs, 7, 12, 0.28),
        txt('c2_tt', 'Título', 'CRONOGRAMA DE DEMONSTRAÇÕES', 13, 10.5, { fontFamily: 'Chakra Petch', fontSize: 40, align: 'left', letterSpacing: 2 }),
        txt('c2_sb', 'Sub', 'MICROSOFT FLIGHT SIMULATOR 2024  //  HORÁRIO GMT-3', 13, 15.5, { fontFamily: 'Quantico', fontSize: 18, align: 'left', color: '#38BDF8', letterSpacing: 4, shadow: false }),

        gls('c2_hd', 'Cabeçalho Tabela', 50, 28, 88, 7, { glassTint: '#0EA5E9', glassOpacity: 26, borderRadius: 10 }),
        txt('c2_hc', 'Colunas', 'DATA                    LOCALIDADE                                      ICAO                HORÁRIO                STATUS', 50, 28, { fontFamily: 'Quantico', fontSize: 20, color: '#BAE6FD', letterSpacing: 3, shadow: false }),

        gls('c2_b1', 'Fundo Tabela', 50, 60, 88, 50, { glassTint: '#040914', glassOpacity: 74, borderRadius: 14 }),
        txt('c2_col1', 'Datas', '05/12/2026\n12/12/2026\n19/12/2026\n26/12/2026\n27/12/2026', 9, 60, { fontFamily: 'Orbitron', fontSize: 24, align: 'left', color: '#FFDF00', lineHeight: 2.1, shadow: false }),
        txt('c2_col2', 'Cidades', 'UBERLÂNDIA - MG\nRIO DE JANEIRO - RJ\nCURITIBA - PR\nPORTO ALEGRE - RS\nPIRASSUNUNGA - SP', 26, 60, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 26, align: 'left', lineHeight: 1.94, shadow: false }),
        txt('c2_col3', 'ICAO', 'SBUL\nSBRJ\nSBBI\nSBPA\nSBYS', 60, 60, { fontFamily: 'Chakra Petch', fontSize: 26, color: '#7DD3FC', lineHeight: 1.94, shadow: false }),
        txt('c2_col4', 'Horas', '16:00 BRT\n16:30 BRT\n16:00 BRT\n17:00 BRT\n16:00 BRT', 74, 60, { fontFamily: 'Chakra Petch', fontSize: 25, color: '#E2E8F0', lineHeight: 2.0, shadow: false }),
        txt('c2_col5', 'Status', '● CONFIRMADO\n● CONFIRMADO\n● CONFIRMADO\n● PREVISTO\n● ENCERRAMENTO', 91, 60, { fontFamily: 'Quantico', fontSize: 21, align: 'right', color: '#34D399', lineHeight: 2.4, shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_03', category: 'agenda', format: 'portrait', badge: 'GRADE 2x2',
    title: '03 • Grade 2x2 Cards Simétricos',
    desc: 'Logo isolado no topo esquerdo, título à direita e 4 cards na metade inferior',
    apply: () => ({
      bg: img2,
      fx: { bottomShadow: 90, bottomShadowHeight: 64, topGradient: 32, techGrid: 38, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('c3_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('c3_tt', 'Título', 'TURNÊ DE VERÃO', 90, 8.5, { fontFamily: 'Barlow Condensed', fontSize: 54, align: 'right', letterSpacing: 2 }),

        gls('c3_g1', 'Card 1', 28, 56, 41, 18, { borderRadius: 16, glassOpacity: 68 }),
        txt('c3_t1', 'Txt 1', '05 DEZ • SÁB\nUBERLÂNDIA\n16H00 • SBUL', 28, 56, { fontFamily: 'Space Grotesk', fontSize: 25, lineHeight: 1.38, shadow: false }),

        gls('c3_g2', 'Card 2', 72, 56, 41, 18, { borderRadius: 16, glassOpacity: 68 }),
        txt('c3_t2', 'Txt 2', '06 DEZ • DOM\nBRASÍLIA\n16H00 • SBBR', 72, 56, { fontFamily: 'Space Grotesk', fontSize: 25, lineHeight: 1.38, shadow: false }),

        gls('c3_g3', 'Card 3', 28, 77, 41, 18, { borderRadius: 16, glassOpacity: 68 }),
        txt('c3_t3', 'Txt 3', '12 DEZ • SÁB\nGOIÂNIA\n16H30 • SBGO', 28, 77, { fontFamily: 'Space Grotesk', fontSize: 25, lineHeight: 1.38, shadow: false }),

        gls('c3_g4', 'Card 4', 72, 77, 41, 18, { borderRadius: 16, glassOpacity: 68 }),
        txt('c3_t4', 'Txt 4', '13 DEZ • DOM\nPALMAS\n17H00 • SBPJ', 72, 77, { fontFamily: 'Space Grotesk', fontSize: 25, lineHeight: 1.38, color: '#FFDF00', shadow: false }),

        txt('c3_ft', 'Rodapé', 'TRANSMISSÃO OFICIAL NO YOUTUBE & TWITCH', 50, 91.5, { fontFamily: 'Quantico', fontSize: 20, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'cal_04', category: 'agenda', format: 'square', badge: 'AGENDA 1:1',
    title: '04 • Coluna Lateral Direita Limpa',
    desc: 'Aviões livres à esquerda com logo no canto e coluna escura estruturada à direita',
    apply: () => ({
      bg: tucano2,
      fx: { bottomShadow: 65, diagLines: 40, diagSpacing: 11, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('c4_lg', 'Brasão', logoEdafs, 10, 10, 0.26),
        gls('c4_pn', 'Coluna Direita', 72, 50, 48, 82, { glassTint: '#050B16', glassOpacity: 78, borderRadius: 20 }),
        txt('c4_tg', 'Mês', 'DEZEMBRO 2026', 72, 16, { fontFamily: 'Quantico', fontSize: 20, color: '#FFDF00', letterSpacing: 5, shadow: false }),
        txt('c4_tt', 'AGENDA', 'AGENDA', 72, 24.5, { fontFamily: 'Bebas Neue', fontSize: 96, letterSpacing: 4, shadow: false }),
        txt('c4_ls', 'Lista', '05 DEZ  •  UBERLÂNDIA - MG\n12 DEZ  •  RIO DE JANEIRO - RJ\n19 DEZ  •  CURITIBA - PR\n20 DEZ  •  FLORIANÓPOLIS - SC\n27 DEZ  •  PIRASSUNUNGA - SP', 72, 58, { fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 29, lineHeight: 2.05, shadow: false }),
        txt('c4_ft', 'Fuso', 'HORÁRIO DE BRASÍLIA (GMT-3)', 72, 85, { fontFamily: 'Quantico', fontSize: 18, color: '#38BDF8', letterSpacing: 3, shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_05', category: 'agenda', format: 'portrait', badge: 'RODADA DUPLA',
    title: '05 • Fim de Semana Duplo (Sáb & Dom)',
    desc: 'Destaque espaçado na base para duas demonstrações do fim de semana',
    apply: () => ({
      bg: img5,
      fx: { bottomShadow: 90, bottomShadowHeight: 54, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('c5_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('c5_tp', 'Topo', 'FIM DE SEMANA • EDAFS', 90, 8.5, { fontFamily: 'Quantico', fontSize: 20, align: 'right', color: '#FFDF00', letterSpacing: 4 }),

        gls('c5_b1', 'Box Sábado', 50, 70, 86, 10.5, { borderRadius: 15, glassOpacity: 70 }),
        txt('c5_s1', 'Sab', 'SÁBADO • 05/12', 13, 70, { fontFamily: 'Quantico', fontSize: 22, align: 'left', color: '#38BDF8', shadow: false }),
        txt('c5_c1', 'Cid1', 'UBERLÂNDIA • 16H', 87, 70, { fontFamily: 'Archivo Black', fontSize: 28, align: 'right', shadow: false }),

        gls('c5_b2', 'Box Domingo', 50, 83, 86, 10.5, { borderRadius: 15, glassOpacity: 70 }),
        txt('c5_s2', 'Dom', 'DOMINGO • 06/12', 13, 83, { fontFamily: 'Quantico', fontSize: 22, align: 'left', color: '#FFDF00', shadow: false }),
        txt('c5_c2', 'Cid2', 'BRASÍLIA • 16H', 87, 83, { fontFamily: 'Archivo Black', fontSize: 28, align: 'right', shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_06', category: 'agenda', format: 'portrait', badge: 'SAVE THE DATE',
    title: '06 • Folha de Calendário Próxima Data',
    desc: 'Card inferior dividido entre Dia Gigante à esquerda e Localidade à direita',
    apply: () => ({
      bg: tucano4,
      fx: { bottomShadow: 86, sunflare: 45, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('c6_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        gls('c6_bx', 'Folha', 50, 77, 86, 28, { borderRadius: 24, glassOpacity: 68 }),
        txt('c6_ms', 'Mês Topo', 'PRÓXIMA EXIBIÇÃO • 16H00 BRT', 50, 63, { fontFamily: 'Quantico', fontSize: 20, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 11, textBgRadius: 999, shadow: false, letterSpacing: 4 }),
        txt('c6_dy', 'Dia', '05', 24, 78, { fontFamily: 'Bebas Neue', fontSize: 150, color: '#38BDF8', shadow: false }),
        txt('c6_cd', 'Cidade', 'UBERLÂNDIA\nMINAS GERAIS', 42, 75.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 40, align: 'left', lineHeight: 1.06, shadow: false }),
        txt('c6_ic', 'ICAO', 'DEZEMBRO 2026  •  SBUL', 42, 84.5, { fontFamily: 'Space Grotesk', fontSize: 20, align: 'left', color: '#CBD5E1', letterSpacing: 3, shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_07', category: 'agenda', format: 'landscape', badge: 'RÉGUA 16:9',
    title: '07 • Régua Inferior de 4 Cidades (16:9)',
    desc: 'Fotografia 80% livre com barra horizontal inferior dividida em 4 datas',
    apply: () => ({
      bg: img6,
      fx: { bottomShadow: 90, bottomShadowHeight: 36, topGradient: 24, footerBand: true, footerBandHeight: 12 },
      layers: [
        stk('c7_lg', 'Brasão', logoEdafs, 6, 11, 0.26),
        txt('c7_tt', 'Topo', 'CALENDÁRIO OFICIAL EDAFS  •  MSFS 2024', 11, 11, { fontFamily: 'Space Grotesk', fontSize: 22, align: 'left', letterSpacing: 5 }),
        gls('c7_br', 'Régua Base', 50, 85, 92, 17, { borderRadius: 18, glassOpacity: 70 }),
        txt('c7_1', 'P1', '05 DEZ • 16H\nUBERLÂNDIA - MG', 16, 85, { fontFamily: 'Quantico', fontSize: 25, color: '#FFDF00', lineHeight: 1.3, shadow: false }),
        txt('c7_2', 'P2', '12 DEZ • 16H30\nRIO DE JANEIRO - RJ', 38.5, 85, { fontFamily: 'Quantico', fontSize: 25, lineHeight: 1.3, shadow: false }),
        txt('c7_3', 'P3', '19 DEZ • 17H\nFLORIANÓPOLIS - SC', 61.5, 85, { fontFamily: 'Quantico', fontSize: 25, lineHeight: 1.3, shadow: false }),
        txt('c7_4', 'P4', '27 DEZ • 16H\nPIRASSUNUNGA - SP', 84, 85, { fontFamily: 'Quantico', fontSize: 25, color: '#7DD3FC', lineHeight: 1.3, shadow: false }),
      ],
    }),
  },
  {
    id: 'cal_08', category: 'agenda', format: 'portrait', badge: 'CLEAN AGENDA',
    title: '08 • Agenda Tipográfica Minimalista',
    desc: 'Alinhamento tabular limpo sobre sombra escura suave sem excesso de caixas',
    apply: () => ({
      bg: tucano10,
      fx: { bottomShadow: 94, bottomShadowHeight: 62, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('c8_lg', 'Brasão', logoEdafs, 11, 8.5, 0.25),
        txt('c8_ov', 'Over', 'PRÓXIMAS APRESENTAÇÕES', 10, 60, { fontFamily: 'Inter', fontWeight: 600, fontSize: 19, align: 'left', color: '#38BDF8', letterSpacing: 5 }),
        txt('c8_tt', 'Mês', 'Agenda Dezembro', 10, 66, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 66, align: 'left', uppercase: false }),
        txt('c8_dt', 'Datas', '05.12\n12.12\n19.12\n27.12', 10, 81.5, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 30, align: 'left', color: '#FFDF00', lineHeight: 1.8 }),
        txt('c8_lc', 'Locais', 'Uberlândia, MG — 16h00\nRio de Janeiro, RJ — 16h30\nFlorianópolis, SC — 17h00\nPirassununga, SP — 16h00', 26, 81.5, { fontFamily: 'Inter', fontWeight: 400, fontSize: 28, align: 'left', uppercase: false, lineHeight: 1.92 }),
      ],
    }),
  },
  {
    id: 'cal_09', category: 'agenda', format: 'square', badge: 'É HOJE',
    title: '09 • Alerta de Exibição Hoje (1:1)',
    desc: 'Aviso direto para o dia do evento com horário em destaque e logo isolado',
    apply: () => ({
      bg: img3,
      fx: { bottomShadow: 90, bottomShadowHeight: 55, diagLines: 30, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('c9_lg', 'Brasão', logoEdafs, 11, 10, 0.26),
        txt('c9_pl', 'Ao Vivo', '● É HOJE • AO VIVO', 82, 10, { fontFamily: 'Quantico', fontSize: 20, color: '#FFFFFF', textBgSolid: true, textBgColor: '#DC2626', textBgPadding: 10, textBgRadius: 999, shadow: false }),
        txt('c9_hr', 'Hora', '16H00 BRT', 50, 74, { fontFamily: 'Bebas Neue', fontSize: 148, color: '#FFDF00', lineHeight: 0.9 }),
        txt('c9_cd', 'Local', 'UBERLÂNDIA - MG  •  AEROPORTO SBUL', 50, 86.5, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 27, letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'cal_10', category: 'agenda', format: 'portrait', badge: 'MENSAL',
    title: '10 • Card Único de Agenda Consolidada',
    desc: 'Bloco único inferior em vidro fosco com colunas esquerda/direita equilibradas',
    apply: () => ({
      bg: tucano1,
      fx: { bottomShadow: 88, scanlines: 28, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('c10_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('c10_tp', 'Tag', 'TEMPORADA 2026', 90, 8.5, { fontFamily: 'Quantico', fontSize: 20, align: 'right', color: '#7DD3FC', letterSpacing: 4 }),
        gls('c10_bx', 'Card Base', 50, 75, 88, 34, { borderRadius: 22, glassOpacity: 72 }),
        txt('c10_hd', 'Cab', 'PROGRAMAÇÃO CONFIRMADA (GMT-3)', 50, 62.5, { fontFamily: 'Quantico', fontSize: 21, color: '#FFDF00', letterSpacing: 4, shadow: false }),
        txt('c10_d', 'Datas', '05 DEZ • 16H\n12 DEZ • 16H30\n19 DEZ • 17H\n27 DEZ • 16H', 13, 77.5, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 27, align: 'left', color: '#7DD3FC', lineHeight: 1.85, shadow: false }),
        txt('c10_c', 'Cidades', 'UBERLÂNDIA - MG\nRIO DE JANEIRO - RJ\nFLORIANÓPOLIS - SC\nPIRASSUNUNGA - SP', 87, 77.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 26, align: 'right', lineHeight: 1.92, shadow: false }),
      ],
    }),
  },

  // ==================== 11 A 20: LINHAS DIAGONAIS & DINÂMICA ====================
  {
    id: 'dia_11', category: 'diagonal', format: 'portrait', badge: 'DIAGONAL',
    title: '11 • Rasante com Arrasto & Diagonais',
    desc: 'Malha diagonal esportiva, logo livre no canto superior e título veloz na base',
    apply: () => ({
      bg: img1,
      fx: { diagLines: 60, diagSpacing: 11, bottomShadow: 86, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('d11_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('d11_tg', 'Topo', 'ACROBACIA AÉREA VIRTUAL', 90, 8.5, { fontFamily: 'Quantico', fontSize: 18, align: 'right', color: '#CBD5E1', letterSpacing: 4 }),
        txt('d11_tt', 'Título', 'RASANTE!', 52, 78, { fontFamily: 'Kanit', fontWeight: 800, fontSize: 124, skewX: -10, motionTrail: true, motionDistance: 90, motionAngle: 180, motionOpacity: 52 }),
        txt('d11_sb', 'Sub', 'EMBRAER A-29 SUPER TUCANO  •  EDAFS', 50, 88.5, { fontFamily: 'Quantico', fontSize: 22, color: '#FFDF00', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'dia_12', category: 'diagonal', format: 'portrait', badge: 'DIAGONAL',
    title: '12 • BRASIL Recortado Atrás do Avião',
    desc: 'Palavra monumental no céu atrás do A-29 sem encostar no brasão inferior',
    apply: () => ({
      bg: tucano2,
      fx: { diagLines: 48, diagSpacing: 14, bottomShadow: 86, footerBand: true, footerBandHeight: 16 },
      layers: [
        txt('d12_bg', 'Atrás', 'BRASIL', 50, 23, { fontFamily: 'Archivo Black', fontSize: 205, behindSubject: true, depthSensitivity: 42, letterSpacing: 6 }),
        stk('d12_lg', 'Brasão', logoEdafs, 12, 83, 0.27),
        txt('d12_t1', 'Título', 'ASAS QUE INSPIRAM', 23, 81, { fontFamily: 'Barlow Condensed', fontSize: 66, align: 'left', letterSpacing: 2 }),
        txt('d12_t2', 'Sub', 'ESQUADRILHA DA FUMAÇA NO FLIGHT SIMULATOR', 23, 87, { fontFamily: 'Quantico', fontSize: 19, align: 'left', color: '#7DD3FC', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'dia_13', category: 'diagonal', format: 'square', badge: 'DIAGONAL 1:1',
    title: '13 • Voo de Dorso + Sombra 3D',
    desc: 'Linhas diagonais sutis, logo isolado à esquerda e manchete com bloco 3D',
    apply: () => ({
      bg: img4,
      fx: { diagLines: 52, diagSpacing: 12, bottomShadow: 82, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('d13_lg', 'Brasão', logoEdafs, 10, 10, 0.26),
        txt('d13_pl', 'Série', 'MANOBRA OFICIAL', 88, 10, { fontFamily: 'Quantico', fontSize: 18, align: 'right', color: '#FFDF00', letterSpacing: 4 }),
        txt('d13_tt', 'Título', 'VOO INVERTIDO', 50, 82, { fontFamily: 'Archivo Black', fontSize: 84, skewX: -8, hardShadow: true, hardShadowColor: '#0033A0', hardShadowOffset: 7 }),
      ],
    }),
  },
  {
    id: 'dia_14', category: 'diagonal', format: 'portrait', badge: 'CARROSSEL',
    title: '14 • Capa de Carrossel Assimétrica',
    desc: 'Paginação limpa no topo, logo à direita e chamada forte na base',
    apply: () => ({
      bg: tucano12,
      fx: { diagLines: 42, diagSpacing: 15, bottomShadow: 90, bottomShadowHeight: 55, footerBand: true, footerBandHeight: 16 },
      layers: [
        txt('d14_pg', 'Num', '01 — 05  •  BASTIDORES', 10, 8, { fontFamily: 'Space Grotesk', fontSize: 20, align: 'left', color: '#FFDF00', letterSpacing: 3 }),
        stk('d14_lg', 'Brasão', logoEdafs, 89, 8.5, 0.25),
        txt('d14_tt', 'Manchete', 'COMO TREINAMOS\nNA FORMAÇÃO', 10, 78, { fontFamily: 'Barlow Condensed', fontSize: 96, align: 'left', skewX: -6, lineHeight: 0.92 }),
        txt('d14_bt', 'Botão', 'ARRASTE PARA O LADO  →', 10, 89.5, { fontFamily: 'Quantico', fontSize: 19, align: 'left', color: '#040B1A', textBgSolid: true, textBgColor: '#38BDF8', textBgPadding: 11, textBgRadius: 8, shadow: false }),
      ],
    }),
  },
  {
    id: 'dia_15', category: 'diagonal', format: 'portrait', badge: 'SELETIVA',
    title: '15 • Alistamento de Pilotos (Ouro & Azul)',
    desc: 'Convocação organizada com brasão livre no topo e informações claras embaixo',
    apply: () => ({
      bg: tucano13,
      fx: { diagLines: 55, diagSpacing: 10, bottomShadow: 92, gradOverlayOpacity: 18, gradColorA: '#0033A0', gradColorB: '#020617', footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('d15_lg', 'Brasão', logoEdafs, 11, 8.5, 0.27),
        txt('d15_st', 'Status', 'VAGAS ABERTAS • 2026', 90, 8.5, { fontFamily: 'Quantico', fontSize: 19, align: 'right', color: '#FFDF00', letterSpacing: 3 }),
        txt('d15_bg', 'Pill', 'PROCESSO SELETIVO EDAFS', 50, 70, { fontFamily: 'Quantico', fontSize: 20, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 11, textBgRadius: 6, shadow: false, letterSpacing: 4 }),
        txt('d15_tt', 'Título', 'VENHA VOAR NA ALA', 50, 79.5, { fontFamily: 'Barlow Condensed', fontSize: 96, letterSpacing: 2 }),
        txt('d15_lk', 'Site', 'INSCRIÇÕES PELO SITE EDAFS.COM.BR', 50, 88.5, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'dia_16', category: 'diagonal', format: 'portrait', badge: 'PILOTO',
    title: '16 • Card Oficial de Fumaceiro (#Posição)',
    desc: 'Número à esquerda, brasão à direita, recorte do piloto ao centro e bio limpa na base',
    apply: () => ({
      bg: img8,
      fx: { diagLines: 58, diagSpacing: 10, bottomShadow: 94, bottomShadowHeight: 58, footerBand: true, footerBandHeight: 16 },
      layers: [
        txt('d16_nm', 'Pos', '#01', 16, 11, { fontFamily: 'PosicaoFont', fontSize: 135, color: '#FFDF00' }),
        stk('d16_lg', 'Brasão', logoEdafs, 87, 9.5, 0.27),
        stk('d16_pl', 'Piloto', pilotoPng, 50, 51, 0.66),
        gls('d16_bx', 'Card', 50, 82.5, 88, 17, { borderRadius: 18, glassOpacity: 76 }),
        txt('d16_cg', 'Ala', 'LÍDER DA ESQUADRILHA  •  FUMAÇA #1', 50, 77.5, { fontFamily: 'Quantico', fontSize: 20, color: '#38BDF8', letterSpacing: 4, shadow: false }),
        txt('d16_id', 'Nome', 'MAJ. AV. JEAN MAIA', 50, 85, { fontFamily: 'Russo One', fontSize: 54 }),
      ],
    }),
  },
  {
    id: 'dia_17', category: 'diagonal', format: 'landscape', badge: '16:9',
    title: '17 • Feixe Anamórfico & Diagonais',
    desc: 'Arte widescreen moderna com feixe luminoso sob o título e cantos limpos',
    apply: () => ({
      bg: tucano5,
      fx: { diagLines: 50, diagSpacing: 12, bottomShadow: 78, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('d17_lg', 'Brasão', logoEdafs, 7, 12, 0.27),
        stk('d17_ms', 'MSFS', mfLogo24, 91, 12, 0.32),
        txt('d17_tt', 'Título', 'FORMAÇÃO EM AÇÃO', 50, 77, { fontFamily: 'Russo One', fontSize: 90, skewX: -6, anamorphicStreak: true, streakWidth: 85, streakColor: '#38BDF8', streakOpacity: 80 }),
        txt('d17_sb', 'Sub', '7 AERONAVES A-29B CORTANDO OS CÉUS VIRTUAIS', 50, 87, { fontFamily: 'Quantico', fontSize: 23, color: '#BAE6FD', letterSpacing: 5 }),
      ],
    }),
  },
  {
    id: 'dia_18', category: 'diagonal', format: 'square', badge: 'CONTAGEM',
    title: '18 • Contagem Regressiva Limpa (1:1)',
    desc: 'Destaque numérico forte sem colisão com o topo',
    apply: () => ({
      bg: a29SmokeJpg,
      fx: { diagLines: 48, diagSpacing: 12, bottomShadow: 88, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('d18_lg', 'Brasão', logoEdafs, 11, 10, 0.26),
        txt('d18_tg', 'Tag', 'PREPAREM-SE', 89, 10, { fontFamily: 'Quantico', fontSize: 20, align: 'right', color: '#FFDF00', letterSpacing: 4 }),
        txt('d18_nm', 'Dias', 'FALTAM 2 DIAS', 50, 75, { fontFamily: 'Bebas Neue', fontSize: 148, color: '#FFFFFF', skewX: -6 }),
        txt('d18_sb', 'Sub', 'DEMONSTRAÇÃO ESPECIAL DOMINGO ÀS 16H00', 50, 87, { fontFamily: 'Space Grotesk', fontSize: 23, color: '#7DD3FC', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'dia_19', category: 'diagonal', format: 'portrait', badge: 'MARCO',
    title: '19 • Marco Comemorativo Dourado',
    desc: 'Celebração de número de demonstrações ou seguidores com degradê ouro',
    apply: () => ({
      bg: img9,
      fx: { diagLines: 40, diagSpacing: 14, bottomShadow: 90, sunflare: 60, sunflareColor: '#FFDF00', footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('d19_lg', 'Brasão', logoEdafs, 50, 9.5, 0.29),
        txt('d19_nm', 'Num', '100 VOOS', 50, 74, { fontFamily: 'Bebas Neue', fontSize: 185, useGradient: true, color: '#FFFBEB', color2: '#F59E0B', lineHeight: 0.85 }),
        txt('d19_sb', 'Sub', 'OBRIGADO POR VOAREM CONOSCO NESSA JORNADA!', 50, 88, { fontFamily: 'Quantico', fontSize: 22, color: '#FDE047', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'dia_20', category: 'diagonal', format: 'portrait', badge: 'MANOBRA',
    title: '20 • Enciclopédia de Acrobacias',
    desc: 'Card técnico de manobra com linhas diagonais e dados estruturados',
    apply: () => ({
      bg: tucano9,
      fx: { diagLines: 52, diagSpacing: 11, bottomShadow: 88, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('d20_lg', 'Brasão', logoEdafs, 11, 8.5, 0.25),
        txt('d20_sr', 'Série', 'MANOBRA #07  •  EDAFS', 90, 8.5, { fontFamily: 'Quantico', fontSize: 19, align: 'right', color: '#38BDF8', letterSpacing: 3 }),
        gls('d20_bx', 'Box', 50, 81, 88, 19, { borderRadius: 18, glassOpacity: 72 }),
        txt('d20_tt', 'Nome', 'DNA / CORAÇÃO', 50, 76.5, { fontFamily: 'Archivo Black', fontSize: 58, shadow: false }),
        txt('d20_dt', 'Dados', '7 AERONAVES   •   VELOCIDADE 270 KT   •   +4.8G', 50, 85.5, { fontFamily: 'Chakra Petch', fontSize: 22, color: '#FFDF00', letterSpacing: 3, shadow: false }),
      ],
    }),
  },

  // ==================== 21 A 30: LINHAS HORIZONTAIS (SCAN / HUD / TÁTICO) ====================
  {
    id: 'hor_21', category: 'horizontal', format: 'portrait', badge: 'HUD SCAN',
    title: '21 • HUD Aviônica Verde + Scanlines',
    desc: 'Linhas horizontais de monitor militar, mira central e cantoneiras sem poluição',
    apply: () => ({
      bg: tucano7,
      fx: { scanlines: 52, scanSpacing: 5, hudReticle: 70, hudColor: '#10B981', bottomShadow: 86, frameEnabled: true, frameCornersOnly: true, frameColor: '#10B981', frameInset: 30, frameThickness: 3 },
      layers: [
        txt('h21_tp', 'HUD', 'SYS // A-29B HUD // REC ●', 50, 7.5, { fontFamily: 'Chakra Petch', fontSize: 20, color: '#34D399', letterSpacing: 5 }),
        txt('h21_tt', 'Título', 'NA MIRA DO\nLÍDER', 50, 80, { fontFamily: 'Quantico', fontSize: 90, lineHeight: 0.94, glow: true, glowColor: '#10B981', glowBlur: 22 }),
        txt('h21_dt', 'Dados', 'ALT 1.500FT   •   SPD 290 KTS   •   HDG 360°', 50, 91, { fontFamily: 'Orbitron', fontSize: 19, color: '#A7F3D0', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'hor_22', category: 'horizontal', format: 'portrait', badge: 'RÁDIO SCAN',
    title: '22 • Frequência de Fonia Real',
    desc: 'Linhas horizontais finas com pílula de frequência VHF no topo e frase limpa embaixo',
    apply: () => ({
      bg: tucano16,
      fx: { scanlines: 45, scanSpacing: 6, bottomShadow: 90, topGradient: 32, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('h22_lg', 'Brasão', logoEdafs, 11, 8.5, 0.25),
        txt('h22_fq', 'Freq', '122.800 MHz • FONIA', 88, 8.5, { fontFamily: 'Orbitron', fontSize: 18, align: 'right', color: '#FFDF00', letterSpacing: 2 }),
        txt('h22_qt', 'Frase', '"ESQUADRILHA,\nATENÇÃO PUXANDO!"', 50, 79, { fontFamily: 'Barlow Condensed', fontSize: 82, lineHeight: 0.96 }),
        txt('h22_sb', 'Sub', 'COORDENAÇÃO REAL NO COCKPIT • EDAFS', 50, 89.5, { fontFamily: 'Chakra Petch', fontSize: 21, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'hor_23', category: 'horizontal', format: 'square', badge: 'SPECS 1:1',
    title: '23 • Ficha Técnica A-29B (Scanlines)',
    desc: 'Especificações organizadas da aeronave com logo RPSimulations isolado no topo',
    apply: () => ({
      bg: tucano8,
      fx: { scanlines: 42, scanSpacing: 6, techGrid: 28, bottomShadow: 88, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('h23_lg', 'Brasão', logoEdafs, 11, 10, 0.25),
        stk('h23_rp', 'RP Logo', rpLogo, 88, 10, 0.26),
        txt('h23_md', 'Modelo', 'SUPER TUCANO A-29B', 50, 72, { fontFamily: 'Orbitron', fontSize: 58, letterSpacing: 2 }),
        gls('h23_bx', 'Specs', 50, 84.5, 88, 13, { borderRadius: 14, glassOpacity: 72 }),
        txt('h23_sp', 'Dados', '1.600 SHP   |   590 KM/H   |   +7G / -3.5G   |   MSFS 2024', 50, 84.5, { fontFamily: 'Chakra Petch', fontSize: 24, color: '#FFDF00', letterSpacing: 2, shadow: false }),
      ],
    }),
  },
  {
    id: 'hor_24', category: 'horizontal', format: 'landscape', badge: 'TV LIVE 16:9',
    title: '24 • Gerador de Caracteres Broadcast',
    desc: 'Tarja televisiva inferior estruturada com scanlines horizontais sutis',
    apply: () => ({
      bg: tucano10,
      fx: { scanlines: 38, scanSpacing: 6, bottomShadow: 84, footerBand: true, footerBandHeight: 12 },
      layers: [
        stk('h24_lg', 'Brasão', logoEdafs, 7, 12, 0.28),
        txt('h24_lv', 'Ao Vivo', '● SINAL AO VIVO', 90, 12, { fontFamily: 'Quantico', fontSize: 21, color: '#FFFFFF', textBgSolid: true, textBgColor: '#DC2626', textBgPadding: 11, textBgRadius: 6, shadow: false }),
        gls('h24_gc', 'Lower Third', 50, 83, 90, 18, { borderRadius: 14, glassTint: '#040914', glassOpacity: 80 }),
        txt('h24_t1', 'Manchete', 'EXIBIÇÃO OFICIAL DA ESQUADRILHA DA FUMAÇA', 8, 80, { fontFamily: 'Barlow Condensed', fontSize: 56, align: 'left', color: '#FFDF00', shadow: false }),
        txt('h24_t2', 'Sub', 'ACOMPANHE SETE AERONAVES EM TEMPO REAL NO SIMULADOR', 8, 87.5, { fontFamily: 'Chakra Petch', fontSize: 22, align: 'left', color: '#E2E8F0', letterSpacing: 3, shadow: false }),
      ],
    }),
  },
  {
    id: 'hor_25', category: 'horizontal', format: 'portrait', badge: 'BRIEFING',
    title: '25 • Briefing Operacional de Pátio',
    desc: 'Clima militar de hangar com linhas horizontais e tipografia estêncil limpa',
    apply: () => ({
      bg: img7,
      fx: { scanlines: 48, scanSpacing: 5, bottomShadow: 92, radialVignette: 40, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('h25_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('h25_hr', 'Hora', 'BRIEFING // PRÉ-VOO', 90, 8.5, { fontFamily: 'Orbitron', fontSize: 18, align: 'right', color: '#38BDF8', letterSpacing: 3 }),
        txt('h25_tt', 'Título', 'PRONTOS PARA\nA DECOLAGEM', 10, 79, { fontFamily: 'Saira Stencil One', fontSize: 78, align: 'left', lineHeight: 0.96 }),
        txt('h25_sb', 'Sub', 'ALINHAMENTO COMPLETO NO PÁTIO • EDAFS', 10, 89.5, { fontFamily: 'Chakra Petch', fontSize: 21, align: 'left', color: '#94A3B8', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'hor_26', category: 'horizontal', format: 'square', badge: 'COMUNICADO',
    title: '26 • Nota Oficial Centralizada (1:1)',
    desc: 'Brasão acima do card (sem sobreposição) e texto centralizado com nitidez',
    apply: () => ({
      bg: tucano8Jpg,
      fx: { scanlines: 40, scanSpacing: 6, radialVignette: 48, bottomShadow: 86, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('h26_lg', 'Brasão', logoEdafs, 50, 14, 0.3),
        gls('h26_bx', 'Painel', 50, 62, 86, 46, { glassTint: '#050B16', glassOpacity: 78, borderRadius: 20 }),
        txt('h26_tg', 'Tag', 'COMUNICADO OFICIAL EDAFS', 50, 48, { fontFamily: 'Quantico', fontSize: 21, color: '#FFDF00', letterSpacing: 5, shadow: false }),
        txt('h26_tt', 'Texto', 'INSCRIÇÕES ENCERRADAS\nPARA A TURMA 2026', 50, 61, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 52, lineHeight: 1.1, shadow: false }),
        txt('h26_rd', 'Base', 'AGRADECEMOS A TODOS OS CANDIDATOS INSCRITOS', 50, 75, { fontFamily: 'Chakra Petch', fontSize: 20, color: '#94A3B8', letterSpacing: 3, shadow: false }),
      ],
    }),
  },
  {
    id: 'hor_27', category: 'horizontal', format: 'portrait', badge: 'NVG OPS',
    title: '27 • Operação Visão Noturna (Verde)',
    desc: 'Filtro tático noturno com linhas horizontais de sensor infravermelho',
    apply: () => ({
      bg: tucano6,
      fx: { scanlines: 62, scanSpacing: 5, gradOverlayOpacity: 52, gradColorA: '#065F46', gradColorB: '#022C22', filmGrain: 30, bottomShadow: 85 },
      layers: [
        txt('h27_nv', 'Tag', '● NVG SENSOR // NIGHT OPS', 10, 8, { fontFamily: 'Orbitron', fontSize: 19, align: 'left', color: '#6EE7B7', letterSpacing: 4 }),
        txt('h27_tt', 'Título', 'NAVEGAÇÃO\nNOTURNA', 10, 81, { fontFamily: 'Quantico', fontSize: 88, align: 'left', color: '#ECFDF5', lineHeight: 0.94 }),
      ],
    }),
  },
  {
    id: 'hor_28', category: 'horizontal', format: 'portrait', badge: 'RADAR',
    title: '28 • Mira de Interceptação Azul',
    desc: 'Retículo central com scanlines horizontais e cantos livres',
    apply: () => ({
      bg: tucano14,
      fx: { scanlines: 44, scanSpacing: 6, hudReticle: 65, hudColor: '#38BDF8', bottomShadow: 88, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('h28_lg', 'Brasão', logoEdafs, 11, 8.5, 0.25),
        txt('h28_tp', 'Topo', 'LOCK ON // 7 AERONAVES', 90, 8.5, { fontFamily: 'Chakra Petch', fontSize: 19, align: 'right', color: '#38BDF8', letterSpacing: 4 }),
        txt('h28_tt', 'Título', 'PRECISÃO MILITAR', 50, 84, { fontFamily: 'Quantico', fontSize: 80, letterSpacing: 2 }),
      ],
    }),
  },
  {
    id: 'hor_29', category: 'horizontal', format: 'landscape', badge: 'TELEMETRIA',
    title: '29 • Monitor Widescreen de Voo',
    desc: 'Dados técnicos nos cantos superiores e título limpo na base',
    apply: () => ({
      bg: socialCover1,
      fx: { scanlines: 45, scanSpacing: 6, techGrid: 30, bottomShadow: 82, frameEnabled: true, frameCornersOnly: true, frameInset: 28, frameColor: '#38BDF8', frameOpacity: 55 },
      layers: [
        stk('h29_lg', 'Brasão', logoEdafs, 7, 12, 0.26),
        txt('h29_c1', 'Dados', 'SYS: ONLINE  |  60 FPS  |  LIVE WEATHER', 92, 11, { fontFamily: 'Orbitron', fontSize: 19, align: 'right', color: '#38BDF8', letterSpacing: 3 }),
        txt('h29_tt', 'Centro', 'ENGENHARIA & ACROBACIA VIRTUAL', 50, 84, { fontFamily: 'Chakra Petch', fontSize: 64, letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'hor_30', category: 'horizontal', format: 'square', badge: 'ESQUADRÃO',
    title: '30 • Alinhamento de Pista 7 Aviões',
    desc: 'Composição simétrica com linhas horizontais sutis e faixa nacional no rodapé',
    apply: () => ({
      bg: headerJpg,
      fx: { scanlines: 35, scanSpacing: 6, bottomShadow: 88, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('h30_lg', 'Brasão', logoEdafs, 50, 11, 0.28),
        txt('h30_tt', 'Título', 'ESQUADRÃO EDAFS', 50, 79, { fontFamily: 'Russo One', fontSize: 78, letterSpacing: 2 }),
        txt('h30_sb', 'Sub', 'SETE PILOTOS  •  UMA SÓ MISSÃO NO SIMULADOR', 50, 88, { fontFamily: 'Quantico', fontSize: 21, color: '#FFDF00', letterSpacing: 4 }),
      ],
    }),
  },

  // ==================== 31 A 40: CAPAS 16:9 YOUTUBE & LIVES ====================
  {
    id: 'cap_31', category: 'capas', format: 'landscape', badge: 'YOUTUBE',
    title: '31 • Thumbnail Impacto Lateral Limpa',
    desc: 'Selo no topo esquerdo, título forte embaixo e logos separados sem colisão',
    apply: () => ({
      bg: tucano5,
      fx: { bottomShadow: 84, topGradient: 26, sunflare: 50, sunflareColor: '#FFDF00', footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp31_lg', 'Brasão', logoEdafs, 6.5, 12, 0.28),
        txt('cp31_bg', 'Badge', '● VOO COMPLETO 4K', 20, 12, { fontFamily: 'Quantico', fontSize: 22, color: '#FFFFFF', textBgSolid: true, textBgColor: '#DC2626', textBgPadding: 11, textBgRadius: 8, shadow: false }),
        stk('cp31_ms', 'MSFS', mfLogo24, 91, 12, 0.34),
        txt('cp31_t1', 'L1', 'DENTRO DA', 6, 61, { fontFamily: 'Barlow Condensed', fontSize: 84, align: 'left', strokeWidth: 5, strokeColor: '#020617' }),
        txt('cp31_t2', 'L2', 'FORMAÇÃO!', 6, 78, { fontFamily: 'Archivo Black', fontSize: 122, align: 'left', color: '#FFDF00', skewX: -6, strokeWidth: 6, strokeColor: '#020617', hardShadow: true, hardShadowColor: '#0033A0', hardShadowOffset: 8 }),
      ],
    }),
  },
  {
    id: 'cap_32', category: 'capas', format: 'landscape', badge: 'LIVE 16:9',
    title: '32 • Live Show Aéreo Cidade no Céu',
    desc: 'Cidade gigante atrás do A-29 e cabeçalho espaçado nas extremidades',
    apply: () => ({
      bg: tucano10,
      fx: { bottomShadow: 80, sunflare: 45, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp32_lg', 'Brasão', logoEdafs, 6.5, 12, 0.28),
        txt('cp32_lv', 'Live', 'TRANSMISSÃO AO VIVO', 88, 12, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 12, textBgRadius: 8, shadow: false }),
        txt('cp32_cd', 'Cidade', 'UBERLÂNDIA', 50, 31, { fontFamily: 'Bebas Neue', fontSize: 255, behindSubject: true, depthSensitivity: 42, letterSpacing: 10 }),
        txt('cp32_sb', 'Base', 'DEMONSTRAÇÃO COMPLETA  •  DOMINGO 16H00 BRT', 50, 86, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 32, color: '#FFFFFF', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'cap_33', category: 'capas', format: 'landscape', badge: 'CINEMA 21:9',
    title: '33 • Documentário Letterbox Cinema',
    desc: 'Barras pretas 21:9 com tipografia cinematográfica espaçada',
    apply: () => ({
      bg: img9,
      fx: { letterbox: 11, sunflare: 60, sunflareColor: '#F59E0B', radialVignette: 42, filmGrain: 20 },
      layers: [
        txt('cp33_tp', 'Topo', 'FILME OFICIAL EDAFS  •  4K', 50, 17, { fontFamily: 'Inter', fontWeight: 500, fontSize: 20, color: '#FDE047', letterSpacing: 10 }),
        txt('cp33_tt', 'Filme', 'ALÉM DO HORIZONTE', 50, 76, { fontFamily: 'Syne', fontSize: 84, letterSpacing: 9 }),
        txt('cp33_cr', 'Créd', 'ESQUADRILHA DA FUMAÇA NO MICROSOFT FLIGHT SIMULATOR', 50, 84.5, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#CBD5E1', letterSpacing: 6 }),
      ],
    }),
  },
  {
    id: 'cap_34', category: 'capas', format: 'landscape', badge: 'POV 16:9',
    title: '34 • Cockpit Onboard + Fonia Real',
    desc: 'Thumbnail limpa para vídeos gravados dentro da cabine na ala',
    apply: () => ({
      bg: tucano6,
      fx: { bottomShadow: 84, diagLines: 28, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp34_lg', 'Brasão', logoEdafs, 6.5, 12, 0.28),
        txt('cp34_pl', 'Selo', 'ÁUDIO DA FONIA REAL', 87, 12, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#38BDF8', textBgPadding: 12, textBgRadius: 8, shadow: false }),
        txt('cp34_tt', 'Título', 'POV: NA ALA DIREITA', 7, 78, { fontFamily: 'Archivo Black', fontSize: 98, align: 'left', strokeWidth: 6, strokeColor: '#020617' }),
      ],
    }),
  },
  {
    id: 'cap_35', category: 'capas', format: 'landscape', badge: 'BANNER',
    title: '35 • Capa Institucional Oficial (Site/Discord)',
    desc: 'Cabeçalho institucional sóbrio com logo à esquerda e faixa tricolor na base',
    apply: () => ({
      bg: img6,
      fx: { bottomShadow: 80, bottomShadowHeight: 45, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp35_lg', 'Brasão', logoEdafs, 8, 79, 0.32),
        txt('cp35_tt', 'Nome', 'Esquadrilha da Fumaça Virtual', 14.5, 76.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 56, align: 'left', uppercase: false }),
        txt('cp35_sb', 'Sub', 'PRECISÃO, DEDICAÇÃO E ESPÍRITO DE EQUIPE  •  EDAFS.COM.BR', 14.5, 84, { fontFamily: 'Inter', fontWeight: 500, fontSize: 21, align: 'left', color: '#FFDF00', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'cap_36', category: 'capas', format: 'landscape', badge: 'REVIEW',
    title: '36 • Showcase A-29B RPSimulations',
    desc: 'Card lateral esquerdo organizado com especificações da aeronave',
    apply: () => ({
      bg: tucano8,
      fx: { bottomShadow: 72, techGrid: 28, footerBand: true, footerBandHeight: 14 },
      layers: [
        gls('cp36_bx', 'Card Esq', 25, 50, 40, 74, { borderRadius: 22, glassOpacity: 74 }),
        stk('cp36_rp', 'RP', rpLogo, 25, 22, 0.3),
        txt('cp36_tt', 'Avião', 'A-29B\nTUCANO', 25, 44, { fontFamily: 'Russo One', fontSize: 82, lineHeight: 0.94, shadow: false }),
        txt('cp36_sp', 'Specs', '• MOTOR PT6A 1.600 SHP\n• SISTEMA DE FUMAÇA\n• FÍSICA ACROBÁTICA MSFS', 25, 69, { fontFamily: 'Space Grotesk', fontSize: 24, color: '#BAE6FD', lineHeight: 1.65, shadow: false }),
      ],
    }),
  },
  {
    id: 'cap_37', category: 'capas', format: 'landscape', badge: 'MANOBRA',
    title: '37 • Destaque Espelho 6 Aeronaves',
    desc: 'Título centralizado na base deixando os aviões 100% visíveis',
    apply: () => ({
      bg: img4,
      fx: { bottomShadow: 84, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp37_lg', 'Brasão', logoEdafs, 6.5, 12, 0.28),
        txt('cp37_tt', 'Manchete', 'MANOBRA ESPELHO', 50, 80, { fontFamily: 'Anton', fontSize: 120, letterSpacing: 4, strokeWidth: 5, strokeColor: '#020617', useGradient: true, color: '#FFFFFF', color2: '#FFDF00' }),
      ],
    }),
  },
  {
    id: 'cap_38', category: 'capas', format: 'landscape', badge: 'STARTING',
    title: '38 • Tela "A Live Já Vai Começar"',
    desc: 'Painel centralizado espaçado com brasão acima do texto sem colisão',
    apply: () => ({
      bg: headerJpg,
      fx: { bottomShadow: 86, radialVignette: 45, scanlines: 25, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp38_lg', 'Brasão', logoEdafs, 50, 22, 0.34),
        gls('cp38_bx', 'Centro', 50, 58, 68, 36, { borderRadius: 24, glassOpacity: 70 }),
        txt('cp38_tt', 'Aviso', 'A TRANSMISSÃO JÁ VAI COMEÇAR', 50, 54, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 54, shadow: false }),
        txt('cp38_sb', 'Sub', 'PREPARE-SE PARA A DEMONSTRAÇÃO OFICIAL EDAFS', 50, 64, { fontFamily: 'Quantico', fontSize: 23, color: '#38BDF8', letterSpacing: 5, shadow: false }),
      ],
    }),
  },
  {
    id: 'cap_39', category: 'capas', format: 'landscape', badge: 'SÉRIE',
    title: '39 • Episódio Diário de Treino',
    desc: 'Moldura interna fina com título editorial no canto inferior esquerdo',
    apply: () => ({
      bg: tucano1,
      fx: { bottomShadow: 80, frameEnabled: true, frameInset: 34, frameRadius: 24, frameColor: '#FFFFFF', frameOpacity: 30 },
      layers: [
        stk('cp39_lg', 'Brasão', logoEdafs, 8, 15, 0.25),
        txt('cp39_tg', 'Série', 'DIÁRIO DE TREINO  •  EPISÓDIO 01', 8, 70, { fontFamily: 'Quantico', fontSize: 24, align: 'left', color: '#FFDF00', letterSpacing: 4 }),
        txt('cp39_tt', 'Título', 'SINCRONIA NA ALA', 8, 81, { fontFamily: 'Barlow Condensed', fontSize: 102, align: 'left', letterSpacing: 2 }),
      ],
    }),
  },
  {
    id: 'cap_40', category: 'capas', format: 'landscape', badge: 'MSFS 2024',
    title: '40 • Realidade vs Simulador 4K',
    desc: 'Selo MSFS 2024 no canto direito, brasão na esquerda e chamada limpa',
    apply: () => ({
      bg: tucano17,
      fx: { bottomShadow: 82, sunflare: 45, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('cp40_lg', 'Brasão', logoEdafs, 6.5, 12, 0.27),
        stk('cp40_ms', 'MSFS 24', mfLogo24, 91, 12, 0.34),
        txt('cp40_tt', 'Título', 'REAL OU SIMULADOR?', 50, 79, { fontFamily: 'Archivo Black', fontSize: 98, strokeWidth: 6, strokeColor: '#020617' }),
        txt('cp40_sb', 'Sub', 'O REALISMO IMPRESSIONANTE DO A-29 NO MSFS 2024', 50, 89, { fontFamily: 'Quantico', fontSize: 24, color: '#7DD3FC', letterSpacing: 5 }),
      ],
    }),
  },

  // ==================== 41 A 50: CLEAN EDITORIAL & FEED INSTAGRAM ====================
  {
    id: 'edi_41', category: 'editorial', format: 'portrait', badge: 'CLEAN 4:5',
    title: '41 • Editorial Contemporâneo + Faixa Cores',
    desc: 'Logo discreto no canto superior, foto limpa e título moderno com faixa tricolor',
    apply: () => ({
      bg: tucano2,
      fx: { bottomShadow: 76, bottomShadowHeight: 42, topGradient: 14, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('e41_lg', 'Brasão', logoEdafs, 10, 8, 0.24),
        txt('e41_tp', 'Topo', 'EDAFS  —  FLIGHT SIMULATOR', 90, 8, { fontFamily: 'Inter', fontWeight: 500, fontSize: 17, align: 'right', letterSpacing: 4 }),
        txt('e41_tt', 'Título', 'Paixão que Corta\no Horizonte.', 9, 82, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 70, align: 'left', uppercase: false, lineHeight: 1.04 }),
        txt('e41_sb', 'Sub', 'Esquadrilha da Fumaça Virtual  •  Brasil', 9, 91, { fontFamily: 'Inter', fontWeight: 400, fontSize: 21, align: 'left', uppercase: false, color: '#CBD5E1' }),
      ],
    }),
  },
  {
    id: 'edi_42', category: 'editorial', format: 'portrait', badge: 'FINE ART',
    title: '42 • Moldura Fina Galeria Fotográfica',
    desc: 'Linha arquitetônica de 1.5px ao redor da imagem sem sobrepor elementos',
    apply: () => ({
      bg: img6,
      fx: { bottomShadow: 70, frameEnabled: true, frameInset: 38, frameRadius: 20, frameThickness: 1.5, frameColor: '#FFFFFF', frameOpacity: 30 },
      layers: [
        stk('e42_lg', 'Brasão', logoEdafs, 50, 9.5, 0.24),
        txt('e42_tt', 'Título', 'SETE ASAS EM SINCRONIA', 50, 85, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 54, letterSpacing: 3 }),
        txt('e42_sb', 'Sub', 'ACERVO OFICIAL DE VOO  •  EDAFS', 50, 90, { fontFamily: 'Inter', fontWeight: 400, fontSize: 18, color: '#94A3B8', letterSpacing: 5 }),
      ],
    }),
  },
  {
    id: 'edi_43', category: 'editorial', format: 'square', badge: 'DOUTRINA 1:1',
    title: '43 • Card Citação Glass Fosco',
    desc: 'Brasão livre no topo e frase inspiradora dentro de painel translúcido na base',
    apply: () => ({
      bg: img9,
      fx: { bottomShadow: 78, radialVignette: 22, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('e43_lg', 'Brasão', logoEdafs, 10, 10, 0.25),
        gls('e43_bx', 'Glass', 50, 78, 88, 26, { glassOpacity: 48, glassBlur: 24, borderRadius: 22 }),
        txt('e43_qt', 'Frase', '"Treinar até que a precisão\nse torne natural."', 50, 75, { fontFamily: 'Plus Jakarta Sans', fontWeight: 600, fontSize: 46, uppercase: false, lineHeight: 1.14, shadow: false }),
        txt('e43_au', 'Autor', 'DOUTRINA EDAFS  •  ESQUADRÃO VIRTUAL', 50, 85.5, { fontFamily: 'Space Grotesk', fontSize: 18, color: '#FFDF00', letterSpacing: 5, shadow: false }),
      ],
    }),
  },
  {
    id: 'edi_44', category: 'editorial', format: 'portrait', badge: 'NOTÍCIA',
    title: '44 • Manchete Portal EDAFS',
    desc: 'Layout jornalístico limpo com faixa nacional no rodapé',
    apply: () => ({
      bg: tucano16,
      fx: { bottomShadow: 92, bottomShadowHeight: 56, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('e44_lg', 'Brasão', logoEdafs, 10, 8.5, 0.26),
        txt('e44_pl', 'Tag', 'ACONTECEU NO EDAFS', 9, 70, { fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 19, align: 'left', color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 10, textBgRadius: 6, shadow: false, letterSpacing: 3 }),
        txt('e44_tt', 'Título', 'Confira os Destaques da\nNossa Última Exibição', 9, 80.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 60, align: 'left', uppercase: false, lineHeight: 1.04 }),
        txt('e44_rd', 'Link', 'Matéria completa em edafs.com.br  →', 9, 90.5, { fontFamily: 'Inter', fontWeight: 500, fontSize: 21, align: 'left', uppercase: false, color: '#7DD3FC' }),
      ],
    }),
  },
  {
    id: 'edi_45', category: 'editorial', format: 'portrait', badge: 'CHECK-IN',
    title: '45 • Missão Cumprida / Obrigado Cidade',
    desc: 'Sigla ICAO atrás do avião e agradecimento limpo na base',
    apply: () => ({
      bg: tucano3,
      fx: { bottomShadow: 86, footerBand: true, footerBandHeight: 16 },
      layers: [
        txt('e45_ic', 'ICAO', 'SBUL', 50, 21, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 225, behindSubject: true, depthSensitivity: 42, letterSpacing: 8 }),
        stk('e45_lg', 'Brasão', logoEdafs, 50, 71, 0.26),
        txt('e45_ob', 'Sub', 'MISSÃO CUMPRIDA  •  OBRIGADO!', 50, 79, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#FFDF00', letterSpacing: 5 }),
        txt('e45_cd', 'Cidade', 'Uberlândia - MG', 50, 86, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 74, uppercase: false }),
      ],
    }),
  },
  {
    id: 'edi_46', category: 'editorial', format: 'portrait', badge: 'EVENTOS',
    title: '46 • Solicite uma Demonstração',
    desc: 'Divulgação institucional para organizadores de eventos virtuais',
    apply: () => ({
      bg: img5,
      fx: { bottomShadow: 90, bottomShadowHeight: 54, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('e46_lg', 'Brasão', logoEdafs, 11, 8.5, 0.26),
        txt('e46_pl', 'Pill', 'AGENDA ABERTA', 90, 8.5, { fontFamily: 'Quantico', fontSize: 18, align: 'right', color: '#34D399', letterSpacing: 4 }),
        txt('e46_tt', 'Título', 'Convide o EDAFS para\no Seu Evento Aéreo', 50, 79, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 62, uppercase: false, lineHeight: 1.05 }),
        txt('e46_sb', 'Sub', 'SOLICITE PELO PORTAL OFICIAL EDAFS.COM.BR', 50, 89.5, { fontFamily: 'Space Grotesk', fontSize: 20, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'edi_47', category: 'editorial', format: 'square', badge: 'PARCEIROS',
    title: '47 • Co-Branding EDAFS & RPSimulations',
    desc: 'Logos lado a lado com espaçamento amplo no topo e chamada limpa embaixo',
    apply: () => ({
      bg: tucano8Jpg,
      fx: { bottomShadow: 86, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('e47_l1', 'EDAFS', logoEdafs, 12, 11, 0.26),
        stk('e47_l2', 'RP', rpLogo, 86, 11, 0.27),
        txt('e47_tt', 'Título', 'FIDELIDADE EM VOO', 50, 80, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 72 }),
        txt('e47_sb', 'Sub', 'A-29B OFICIAL RPSIMULATIONS  •  MSFS 2024', 50, 88.5, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#FFDF00', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'edi_48', category: 'editorial', format: 'portrait', badge: 'FOTOGRAFIA',
    title: '48 • Screenshot Showcase Minimal',
    desc: 'Quase 100% fotografia pura com assinatura lateral discreta na base',
    apply: () => ({
      bg: tucano4,
      fx: { bottomShadow: 62, bottomShadowHeight: 30, topGradient: 0, footerBand: true, footerBandHeight: 12 },
      layers: [
        stk('e48_lg', 'Brasão', logoEdafs, 10, 89.5, 0.22),
        txt('e48_tt', 'Título', 'Alinhamento Perfeito', 18, 88, { fontFamily: 'Plus Jakarta Sans', fontWeight: 700, fontSize: 32, align: 'left', uppercase: false }),
        txt('e48_sb', 'Sub', 'ESQUADRILHA DA FUMAÇA VIRTUAL  •  MSFS', 18, 91.5, { fontFamily: 'Inter', fontWeight: 400, fontSize: 17, align: 'left', color: '#CBD5E1', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'edi_49', category: 'editorial', format: 'square', badge: 'HISTÓRIA',
    title: '49 • Institucional Sóbrio Azul & Ouro',
    desc: 'Composição equilibrada exaltando a tradição acrobática brasileira',
    apply: () => ({
      bg: tucano14,
      fx: { bottomShadow: 88, gradOverlayOpacity: 14, gradColorA: '#0033A0', gradColorB: '#020617', footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('e49_lg', 'Brasão', logoEdafs, 11, 11, 0.26),
        txt('e49_tg', 'Tag', 'TRADIÇÃO VIRTUAL', 89, 11, { fontFamily: 'Quantico', fontSize: 19, align: 'right', color: '#FFDF00', letterSpacing: 4 }),
        txt('e49_tt', 'Título', 'ORGULHO DE REPRESENTAR\nAS CORES DO BRASIL', 50, 81, { fontFamily: 'Barlow Condensed', fontSize: 70, lineHeight: 0.96, letterSpacing: 2 }),
      ],
    }),
  },
  {
    id: 'edi_50', category: 'editorial', format: 'portrait', badge: 'CARROSSEL CLEAN',
    title: '50 • Capa Carrossel Minimalista 4:5',
    desc: 'Tipografia limpa sem excessos com indicador sutil de deslize',
    apply: () => ({
      bg: tucano1,
      fx: { bottomShadow: 82, bottomShadowHeight: 48, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('e50_lg', 'Brasão', logoEdafs, 10, 8, 0.24),
        txt('e50_pg', 'Pag', 'GALERIA  •  01/06', 90, 8, { fontFamily: 'Space Grotesk', fontSize: 18, align: 'right', letterSpacing: 4 }),
        txt('e50_tt', 'Título', 'Detalhes da Nossa\nAeronave A-29B', 10, 80, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 66, align: 'left', uppercase: false, lineHeight: 1.02 }),
        txt('e50_ct', 'Deslize', 'Deslize para ver as fotos  →', 10, 90, { fontFamily: 'Inter', fontWeight: 500, fontSize: 21, align: 'left', uppercase: false, color: '#FFDF00' }),
      ],
    }),
  },

  // ==================== 51 A 60: REELS & STORIES VERTICAIS (9:16) ====================
  {
    id: 'rel_51', category: 'reels', format: 'reels', badge: 'REELS 1:1',
    title: '51 • Capa Reels Segura na Grade 1:1',
    desc: 'Brasão acima, título no centro exato (não corta no perfil) e faixa no rodapé',
    apply: () => ({
      bg: tucano11,
      fx: { bottomShadow: 82, topGradient: 38, diagLines: 38, footerBand: true, footerBandHeight: 18 },
      layers: [
        stk('r51_lg', 'Brasão', logoEdafs, 50, 33, 0.3),
        txt('r51_pl', 'Pill', 'REELS OFICIAL • EDAFS', 50, 41.5, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 11, textBgRadius: 999, shadow: false, letterSpacing: 3 }),
        txt('r51_tt', 'Título', 'NO LIMITE\nDA ASA!', 50, 51, { fontFamily: 'Archivo Black', fontSize: 102, lineHeight: 0.92, skewX: -8 }),
        txt('r51_sb', 'Sub', 'LIGUE O SOM E ACOMPANHE', 50, 60, { fontFamily: 'Space Grotesk', fontSize: 23, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'rel_52', category: 'reels', format: 'reels', badge: 'STORY LIVE',
    title: '52 • Story Entrando Ao Vivo Agora',
    desc: 'Logo isolado no topo e card de chamada na base com espaço para link do Instagram',
    apply: () => ({
      bg: img3,
      fx: { bottomShadow: 88, footerBand: true, footerBandHeight: 18 },
      layers: [
        stk('r52_lg', 'Brasão', logoEdafs, 50, 11, 0.34),
        gls('r52_bx', 'Card', 50, 72, 86, 20, { glassOpacity: 72, borderRadius: 28 }),
        txt('r52_bg', 'Badge', '● AO VIVO AGORA', 50, 65, { fontFamily: 'Quantico', fontSize: 24, color: '#FFFFFF', textBgSolid: true, textBgColor: '#DC2626', textBgPadding: 12, textBgRadius: 999, shadow: false }),
        txt('r52_hr', 'Hora', 'SHOW AÉREO', 50, 73.5, { fontFamily: 'Bebas Neue', fontSize: 124, color: '#FFDF00', shadow: false }),
        txt('r52_sb', 'Sub', 'ACESSE PELO LINK ABAIXO', 50, 79.5, { fontFamily: 'Quantico', fontSize: 21, shadow: false }),
      ],
    }),
  },
  {
    id: 'rel_53', category: 'reels', format: 'reels', badge: 'REELS POV',
    title: '53 • Reels Visão do Cockpit 1:1',
    desc: 'Enquadramento limpo para vídeos onboard gravados no simulador',
    apply: () => ({
      bg: tucano7,
      fx: { bottomShadow: 78, topGradient: 35, scanlines: 32 },
      layers: [
        txt('r53_tg', 'Tag', 'POV • NA ALA DO LÍDER', 50, 40.5, { fontFamily: 'Space Grotesk', fontSize: 24, textBgGlass: true, textBgPadding: 14, textBgRadius: 999, shadow: false }),
        txt('r53_tt', 'Título', 'DENTRO DO\nCOCKPIT', 50, 51, { fontFamily: 'Bebas Neue', fontSize: 142, lineHeight: 0.9 }),
        txt('r53_sb', 'Sub', 'A-29B SUPER TUCANO • MSFS 2024', 50, 60, { fontFamily: 'Quantico', fontSize: 23, color: '#38BDF8', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'rel_54', category: 'reels', format: 'reels', badge: 'REELS FONIA',
    title: '54 • Reels Fonia & Rádio Real',
    desc: 'Destaque central para áudios reais de coordenação da esquadrilha',
    apply: () => ({
      bg: tucano16,
      fx: { bottomShadow: 84, topGradient: 35, scanlines: 36, footerBand: true, footerBandHeight: 16 },
      layers: [
        txt('r54_fn', 'Fonia', '● ESCUTE A FONIA REAL', 50, 41, { fontFamily: 'Quantico', fontSize: 24, color: '#FFDF00', letterSpacing: 5 }),
        txt('r54_qt', 'Frase', '"FUMAÇA...\nJÁ!"', 50, 51, { fontFamily: 'Archivo Black', fontSize: 96, lineHeight: 0.94 }),
        txt('r54_sb', 'Sub', 'COMANDO LÍDER #1 • EDAFS', 50, 60, { fontFamily: 'Rajdhani', fontSize: 26, color: '#CBD5E1', letterSpacing: 5 }),
      ],
    }),
  },
  {
    id: 'rel_55', category: 'reels', format: 'reels', badge: 'STORY QUIZ',
    title: '55 • Story Pergunte aos Pilotos',
    desc: 'Topo organizado deixando todo o centro/base livre para caixinha de perguntas',
    apply: () => ({
      bg: tucano6,
      fx: { bottomShadow: 75, topGradient: 55, techGrid: 25, footerBand: true, footerBandHeight: 16 },
      layers: [
        stk('r55_lg', 'Brasão', logoEdafs, 50, 10, 0.31),
        txt('r55_tt', 'Título', 'PERGUNTE AO\nESQUADRÃO', 50, 21, { fontFamily: 'Barlow Condensed', fontSize: 92, lineHeight: 0.92 }),
        txt('r55_sb', 'Sub', 'DEIXE SUA DÚVIDA NA CAIXINHA ABAIXO', 50, 28.5, { fontFamily: 'Quantico', fontSize: 21, color: '#FFDF00', letterSpacing: 3 }),
      ],
    }),
  },
  {
    id: 'rel_56', category: 'reels', format: 'reels', badge: 'CLEAN 9:16',
    title: '56 • Reels Editorial Minimalista',
    desc: 'Tipografia Plus Jakarta leve centralizada para vídeos cinematográficos',
    apply: () => ({
      bg: img1,
      fx: { bottomShadow: 75, topGradient: 25, footerBand: true, footerBandHeight: 14 },
      layers: [
        txt('r56_pl', 'Pill', 'Bastidores EDAFS', 50, 42.5, { fontFamily: 'Inter', fontWeight: 500, fontSize: 23, uppercase: false, textBgGlass: true, textBgPadding: 13, textBgRadius: 999, shadow: false }),
        txt('r56_tt', 'Título', 'Precisão nas\nAlturas.', 50, 51.5, { fontFamily: 'Plus Jakarta Sans', fontWeight: 800, fontSize: 84, uppercase: false, lineHeight: 1.0 }),
        txt('r56_sb', 'Sub', 'MICROSOFT FLIGHT SIMULATOR', 50, 59.5, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#BAE6FD', letterSpacing: 5 }),
      ],
    }),
  },
  {
    id: 'rel_57', category: 'reels', format: 'reels', badge: 'SELETIVA 9:16',
    title: '57 • Story Recrutamento Aberto',
    desc: 'Arte vertical limpa convidando novos pilotos para inscrição',
    apply: () => ({
      bg: tucano13,
      fx: { bottomShadow: 90, diagLines: 45, footerBand: true, footerBandHeight: 18 },
      layers: [
        stk('r57_lg', 'Brasão', logoEdafs, 50, 11, 0.34),
        txt('r57_pl', 'Pill', 'PROCESSO SELETIVO ABERTO', 50, 72, { fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00', textBgPadding: 13, textBgRadius: 8, shadow: false }),
        txt('r57_tt', 'Título', 'VOE NA NOSSA ALA', 50, 79.5, { fontFamily: 'Barlow Condensed', fontSize: 92 }),
        txt('r57_sb', 'Sub', 'INSCREVA-SE EM EDAFS.COM.BR', 50, 86, { fontFamily: 'Space Grotesk', fontSize: 22, color: '#7DD3FC', letterSpacing: 4 }),
      ],
    }),
  },
  {
    id: 'rel_58', category: 'reels', format: 'reels', badge: 'HIGHLIGHTS',
    title: '58 • Capa de Destaques do Perfil',
    desc: 'Ícone e título perfeitamente centrados para capas de Destaques no Instagram',
    apply: () => ({
      bg: tucano17,
      fx: { bottomShadow: 85, topGradient: 45, radialVignette: 40 },
      layers: [
        stk('r58_lg', 'Brasão', logoEdafs, 50, 45, 0.42),
        txt('r58_tt', 'Nome', 'AGENDA', 50, 56, { fontFamily: 'Quantico', fontSize: 54, color: '#FFDF00', letterSpacing: 6 }),
      ],
    }),
  },
  {
    id: 'rel_59', category: 'reels', format: 'reels', badge: 'WALLPAPER',
    title: '59 • Wallpaper Mobile Oficial EDAFS',
    desc: 'Papel de parede limpo para fãs baixarem nos Stories',
    apply: () => ({
      bg: img9,
      fx: { bottomShadow: 48, topGradient: 32, sunflare: 45, footerBand: true, footerBandHeight: 14 },
      layers: [
        stk('r59_lg', 'Brasão', logoEdafs, 50, 10.5, 0.28),
        txt('r59_tx', 'Assinatura', 'ESQUADRILHA DA FUMAÇA VIRTUAL', 50, 15.5, { fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 18, letterSpacing: 5, opacity: 88 }),
      ],
    }),
  },
  {
    id: 'rel_60', category: 'reels', format: 'reels', badge: 'REPLAY',
    title: '60 • Reels Melhores Momentos Show',
    desc: 'Capa vibrante com linhas diagonais e faixa nacional no rodapé',
    apply: () => ({
      bg: img5,
      fx: { bottomShadow: 84, topGradient: 36, diagLines: 42, footerBand: true, footerBandHeight: 18 },
      layers: [
        stk('r60_lg', 'Brasão', logoEdafs, 50, 33, 0.29),
        txt('r60_tg', 'Tag', 'MELHORES MOMENTOS', 50, 41.5, { fontFamily: 'Quantico', fontSize: 23, color: '#FFDF00', letterSpacing: 5 }),
        txt('r60_tt', 'Cidade', 'SHOW AÉREO\nCOMPLETO', 50, 51, { fontFamily: 'Bebas Neue', fontSize: 126, lineHeight: 0.9 }),
        txt('r60_sb', 'Sub', 'CONFIRA OS CORTES DA EXIBIÇÃO', 50, 60, { fontFamily: 'Space Grotesk', fontSize: 21, textBgGlass: true, textBgPadding: 13, textBgRadius: 999, shadow: false }),
      ],
    }),
  },
];

// Textos e títulos pré-calibrados para o Gerador Randomizado Inteligente
const RANDOM_HEADLINES = [
  { over: 'DEMONSTRAÇÃO OFICIAL', main: 'PRECISÃO NOS CÉUS', sub: 'ESQUADRILHA DA FUMAÇA  •  MSFS 2024' },
  { over: 'NA ALA DO LÍDER', main: 'SETE AERONAVES', sub: 'EMBRAER A-29B SUPER TUCANO  •  EDAFS' },
  { over: 'ACROBACIA VIRTUAL', main: 'FUMAÇA... JÁ!', sub: 'SINCRONIA E TRADIÇÃO BRASILEIRA' },
  { over: 'BASTIDORES DO VOO', main: 'VOANDO EM ALA', sub: 'TREINAMENTO SEMANAL DE ALTA PRECISÃO' },
  { over: 'TRANSMISSÃO ESPECIAL', main: 'SHOW AÉREO', sub: 'ACOMPANHE AO VIVO EM NOSSOS CANAIS' },
  { over: 'DOUTRINA EDAFS', main: 'ASAS DO BRASIL', sub: 'REPRESENTAÇÃO VIRTUAL NO FLIGHT SIMULATOR' },
];

const sanitizeHex = (val?: string, fallback = '#FFFFFF'): string => {
  if (!val || typeof val !== 'string') return fallback;
  const clean = val.trim().replace(/[^0-9a-fA-F]/g, '');
  if (clean.length === 6) return `#${clean.toUpperCase()}`;
  if (clean.length === 3) return `#${clean.split('').map((c) => c + c).join('').toUpperCase()}`;
  return fallback;
};

const hexToRgba = (hex?: string, alpha = 1) => {
  const safe = sanitizeHex(hex, '#0F172A').slice(1);
  const n = parseInt(safe, 16);
  const a = Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const ensureCanvasSize = (c: HTMLCanvasElement, w: number, h: number) => {
  const tw = Math.max(1, Math.round(w));
  const th = Math.max(1, Math.round(h));
  if (c.width !== tw || c.height !== th) { c.width = tw; c.height = th; }
};

const getHandlePositions = (b: HitBox): Record<HandleId, { x: number; y: number }> => ({
  nw: { x: b.x, y: b.y }, n: { x: b.x + b.w / 2, y: b.y }, ne: { x: b.x + b.w, y: b.y },
  e: { x: b.x + b.w, y: b.y + b.h / 2 }, se: { x: b.x + b.w, y: b.y + b.h },
  s: { x: b.x + b.w / 2, y: b.y + b.h }, sw: { x: b.x, y: b.y + b.h }, w: { x: b.x, y: b.y + b.h / 2 },
});

const drawRoundedRectPath = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
};

const PrettySlider = React.memo(({
  label, valueDisplay, value, min, max, step = 1, defaultValue, onChange, accent = '#0ea5e9',
}: {
  label: string; valueDisplay: string | number; value: number; min: number; max: number;
  step?: number; defaultValue?: number; onChange: (v: number) => void; accent?: string;
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <div className="studio-label" style={{ marginBottom: 0 }}>
        <span>{label}</span>
        <span className="slider-badge">{valueDisplay}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onDoubleClick={() => defaultValue !== undefined && onChange(defaultValue)}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="pretty-range"
        style={{ background: `linear-gradient(90deg, ${accent} 0%, #38bdf8 ${pct}%, rgba(15,23,42,0.9) ${pct}%)` }}
      />
    </div>
  );
});

const StudioToggle = React.memo(({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <div onClick={() => onChange(!checked)} className={`studio-toggle ${checked ? 'on' : ''}`}>
    <span style={{ fontSize: '0.76rem', color: checked ? '#f8fafc' : '#cbd5e1' }}>{label}</span>
    <div className="toggle-track"><div className="toggle-thumb" /></div>
  </div>
));

const StudioSelect = ({ value, options, onChange, compact = false }: {
  value: string; options: { value: string; label: string; fontPreview?: string }[]; onChange: (v: string) => void; compact?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const current = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const close = (e: MouseEvent) => { if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false); };
    if (open) window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: compact ? 'auto' : '100%', zIndex: open ? 80 : 1 }}>
      <button type="button" onClick={() => setOpen(!open)} className="studio-select-btn" style={{ padding: compact ? '0.42rem 0.65rem' : '0.52rem 0.72rem' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: current?.fontPreview ? `"${current.fontPreview}", sans-serif` : 'inherit' }}>
          {current?.label}
        </span>
        <ChevronDown size={14} color="#94a3b8" style={{ transform: open ? 'rotate(180deg)' : 'none', flexShrink: 0 }} />
      </button>
      {open && (
        <div className="studio-select-menu studio-scroll">
          {options.map((opt) => (
            <button
              key={opt.value} type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`studio-select-opt ${opt.value === value ? 'sel' : ''}`}
              style={{ fontFamily: opt.fontPreview ? `"${opt.fontPreview}", sans-serif` : 'inherit' }}
            >
              <span>{opt.label}</span>
              {opt.value === value && <Check size={13} color="#38bdf8" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ColorPill = React.memo(({ label, color, onChange }: { label?: string; color: string; onChange: (hex: string) => void }) => {
  const safe = sanitizeHex(color, '#FFFFFF');
  const [draft, setDraft] = useState(safe);
  useEffect(() => { setDraft(sanitizeHex(color, '#FFFFFF')); }, [color]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.24rem', flex: 1, minWidth: 0 }}>
      {label && <span className="studio-label" style={{ marginBottom: 0 }}>{label}</span>}
      <div className="color-pill-box">
        <label style={{ width: 22, height: 22, borderRadius: 6, background: safe, border: '1px solid rgba(255,255,255,0.3)', cursor: 'pointer', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
          <input type="color" value={safe} onChange={(e) => { const nx = sanitizeHex(e.target.value); setDraft(nx); onChange(nx); }} style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }} />
        </label>
        <input
          type="text" value={draft} maxLength={7}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^#0-9a-fA-F]/g, '');
            const formatted = `#${raw.replace(/#/g, '').slice(0, 6).toUpperCase()}`;
            setDraft(formatted);
            if (formatted.length === 7) onChange(formatted);
          }}
          onBlur={() => { const s = sanitizeHex(draft, safe); setDraft(s); onChange(s); }}
          style={{ background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '0.74rem', fontFamily: 'monospace', width: '100%', outline: 'none' }}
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

  const [viewportW, setViewportW] = useState<number>(typeof window !== 'undefined' ? window.innerWidth : 1440);
  const isMobile = viewportW <= 960;
  const isCompactDesktop = viewportW > 960 && viewportW <= 1340;

  const [mobileTab, setMobileTab] = useState<MobileTab>('templates');
  const [activeLeftTab, setActiveLeftTab] = useState<'templates' | 'bg' | 'overlays' | 'elements'>('templates');
  const [catFilter, setCatFilter] = useState<TemplateCategory>('all');
  const [searchTpl, setSearchTpl] = useState<string>('');

  const starter = TEMPLATES[0];
  const initialCfg = starter.apply();

  const [preset, setPreset] = useState<PresetKey>(starter.format);
  const [exportScale, setExportScale] = useState<string>('2');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [bgSrc, setBgSrc] = useState<string>(initialCfg.bg);
  const [bgBaseColor, setBgBaseColor] = useState<string>('#040B1A');
  const [bgOpacity, setBgOpacity] = useState<number>(100);
  const [bgScale, setBgScale] = useState<number>(1.02);
  const [bgOffsetX, setBgOffsetX] = useState<number>(0);
  const [bgOffsetY, setBgOffsetY] = useState<number>(0);
  const [bgBrightness, setBgBrightness] = useState<number>(102);
  const [bgContrast, setBgContrast] = useState<number>(104);
  const [bgSaturation, setBgSaturation] = useState<number>(106);
  const [artboardRadius, setArtboardRadius] = useState<number>(0);

  const [fx, setFx] = useState<FxState>({ ...DEFAULT_FX, ...initialCfg.fx });
  const updateFx = useCallback((patch: Partial<FxState>) => setFx((prev) => ({ ...prev, ...patch })), []);

  const [layers, setLayers] = useState<StudioLayer[]>(initialCfg.layers);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragAction | null>(null);
  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(false);
  const [isDropHover, setIsDropHover] = useState<boolean>(false);
  const [hoverCursor, setHoverCursor] = useState<string>('default');
  const [artboardDisplaySize, setArtboardDisplaySize] = useState<{ w: number; h: number }>({ w: 540, h: 675 });
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;
  const editingLayer = layers.find((l) => l.id === editingTextId && l.type === 'text') || null;
  const currentSpec = PRESETS[preset];

  useEffect(() => {
    const id = 'edafs-studio-google-fonts-v60';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Barlow+Condensed:ital,wght@0,700;0,800;1,800&family=Bebas+Neue&family=Black+Ops+One&family=Chakra+Petch:wght@600;700&family=Inter:wght@300;400;500;600;700&family=Kanit:ital,wght@0,800;0,900;1,800&family=Montserrat:wght@400;700;800;900&family=Orbitron:wght@700;900&family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@300;400;600;700;800&family=Quantico:ital,wght@0,400;0,700;1,700&family=Rajdhani:wght@600;700&family=Russo+One&family=Saira+Stencil+One&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@700;800&family=Teko:wght@600;700&display=swap';
      document.head.appendChild(link);
    }
    const fontNames = [
      'Space Grotesk', 'Plus Jakarta Sans', 'Inter', 'Archivo Black', 'Barlow Condensed',
      'Kanit', 'Montserrat', 'Orbitron', 'Black Ops One', 'Saira Stencil One', 'Syne',
      'Quantico', 'Bebas Neue', 'Russo One', 'Anton', 'Teko', 'Oswald', 'Rajdhani', 'Chakra Petch'
    ];
    Promise.all(fontNames.map((f) => document.fonts?.load(`700 48px "${f}"`).catch(() => null))).then(() => {
      setFontsLoadedTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const registerObjectUrl = (file: File) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    return url;
  };

  useEffect(() => {
    const onResize = () => {
      setViewportW(window.innerWidth);
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        if (rect.width > 0) setArtboardDisplaySize({ w: rect.width, h: rect.height });
      }
    };
    onResize();
    const obs = new ResizeObserver(onResize);
    if (artboardWrapRef.current) obs.observe(artboardWrapRef.current);
    window.addEventListener('resize', onResize);
    return () => { obs.disconnect(); window.removeEventListener('resize', onResize); };
  }, [preset]);

  useEffect(() => {
    if (editingTextId && inlineTextareaRef.current) {
      const el = inlineTextareaRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editingTextId]);

  const loadImg = useCallback((src: string): Promise<HTMLImageElement> => {
    const cached = imageCache.current[src];
    if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { imageCache.current[src] = img; resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }, []);

  const getNoisePattern = (ctx: CanvasRenderingContext2D) => {
    if (noisePatternCacheRef.current) return noisePatternCacheRef.current;
    const nc = document.createElement('canvas');
    nc.width = 120; nc.height = 120;
    const nCtx = nc.getContext('2d');
    if (nCtx) {
      const d = nCtx.createImageData(120, 120);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      nCtx.putImageData(d, 0, 0);
      noisePatternCacheRef.current = ctx.createPattern(nc, 'repeat');
    }
    return noisePatternCacheRef.current;
  };

  // GERADOR INTELIGENTE DE TEMPLATE RANDOMIZADO (Sem sobreposição / Safe Zones garantidas)
  const handleGenerateRandomTemplate = useCallback(() => {
    setEditingTextId(null);
    setSelectedId(null);

    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const randomPhoto = pick(GALLERY_PRESETS).src;

    // 50% de chance de pegar uma base estruturada dos 60 templates + foto/efeitos novos,
    // 50% de chance de construir uma composição procedural inédita no formato atual!
    if (Math.random() < 0.5) {
      const pool = TEMPLATES.filter((t) => t.format === preset);
      const chosen = pick(pool.length > 0 ? pool : TEMPLATES);
      const cfg = chosen.apply();
      const useDiag = Math.random() < 0.4;
      const useScan = !useDiag && Math.random() < 0.35;
      setPreset(chosen.format);
      setBgSrc(randomPhoto);
      setBgScale(1.02); setBgOffsetX(0); setBgOffsetY(0);
      setFx({
        ...DEFAULT_FX,
        ...cfg.fx,
        diagLines: useDiag ? 35 + Math.floor(Math.random() * 25) : 0,
        scanlines: useScan ? 32 + Math.floor(Math.random() * 20) : 0,
        footerBand: Math.random() < 0.72,
        footerBandHeight: 14,
      });
      setLayers(cfg.layers);
      return;
    }

    // Construção Procedural Limpa (Safe Zones)
    const copy = pick(RANDOM_HEADLINES);
    const titleFont = pick(['Plus Jakarta Sans', 'Archivo Black', 'Barlow Condensed', 'Kanit', 'Russo One', 'Bebas Neue']);
    const accentCol = pick(['#FFDF00', '#38BDF8', '#34D399']);
    const layoutVariant = Math.floor(Math.random() * 4);
    const textureRoll = Math.random();

    setBgSrc(randomPhoto);
    setBgScale(1.02); setBgOffsetX(0); setBgOffsetY(0);
    setFx({
      ...DEFAULT_FX,
      bottomShadow: 84,
      bottomShadowHeight: 50,
      topGradient: 24,
      diagLines: textureRoll < 0.38 ? 44 : 0,
      diagSpacing: 13,
      scanlines: textureRoll >= 0.38 && textureRoll < 0.7 ? 38 : 0,
      techGrid: textureRoll >= 0.7 && textureRoll < 0.85 ? 30 : 0,
      sunflare: Math.random() < 0.45 ? 45 : 0,
      sunflareColor: accentCol,
      footerBand: Math.random() < 0.78,
      footerBandHeight: preset === 'reels' ? 18 : 15,
      frameEnabled: layoutVariant === 3,
      frameCornersOnly: Math.random() < 0.5,
      frameInset: 32,
      frameOpacity: 34,
    });

    const isReels = preset === 'reels';
    const isLand = preset === 'landscape';

    if (isReels) {
      setLayers([
        stk('rnd_lg', 'Brasão EDAFS', logoEdafs, 50, 32, 0.3),
        txt('rnd_ov', 'Tag', copy.over, 50, 41, {
          fontFamily: 'Quantico', fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: accentCol,
          textBgPadding: 11, textBgRadius: 999, shadow: false, letterSpacing: 4,
        }),
        txt('rnd_tt', 'Título', copy.main, 50, 50.5, { fontFamily: titleFont, fontSize: 92, skewX: titleFont === 'Kanit' ? -8 : 0 }),
        txt('rnd_sb', 'Subtítulo', copy.sub, 50, 59, { fontFamily: 'Space Grotesk', fontSize: 21, color: '#E2E8F0', letterSpacing: 4 }),
      ]);
    } else if (layoutVariant === 0) {
      // Alinhado à esquerda com logo isolado no topo esquerdo e tag no topo direito
      setLayers([
        stk('rnd_lg', 'Brasão EDAFS', logoEdafs, isLand ? 7 : 11, isLand ? 12 : 8.5, 0.26),
        txt('rnd_tp', 'Tag Topo', copy.over, isLand ? 92 : 90, isLand ? 12 : 8.5, {
          fontFamily: 'Quantico', fontSize: 19, align: 'right', color: accentCol, letterSpacing: 4,
        }),
        txt('rnd_tt', 'Manchete', copy.main, isLand ? 7 : 9, isLand ? 76 : 80, {
          fontFamily: titleFont, fontSize: isLand ? 96 : 78, align: 'left',
          hardShadow: Math.random() < 0.45, hardShadowColor: '#0033A0', hardShadowOffset: 6,
        }),
        txt('rnd_sb', 'Subtítulo', copy.sub, isLand ? 7 : 9, isLand ? 86.5 : 89, {
          fontFamily: 'Space Grotesk', fontSize: 21, align: 'left', color: '#CBD5E1', letterSpacing: 4,
        }),
      ]);
    } else if (layoutVariant === 1) {
      // Card Glass Inferior Estruturado
      setLayers([
        stk('rnd_lg', 'Brasão EDAFS', logoEdafs, isLand ? 7 : 11, isLand ? 12 : 8.5, 0.26),
        gls('rnd_gl', 'Card Glass', 50, 80, 88, 20, { borderRadius: 20, glassOpacity: 66 }),
        txt('rnd_ov', 'Overline', copy.over, 50, 74, { fontFamily: 'Quantico', fontSize: 20, color: accentCol, letterSpacing: 5, shadow: false }),
        txt('rnd_tt', 'Título', copy.main, 50, 81.5, { fontFamily: titleFont, fontSize: isLand ? 76 : 64, shadow: false }),
        txt('rnd_sb', 'Subtítulo', copy.sub, 50, 87.5, { fontFamily: 'Inter', fontWeight: 400, fontSize: 19, color: '#CBD5E1', letterSpacing: 3, shadow: false }),
      ]);
    } else {
      // Centralizado Clássico com Pílula Sólida
      setLayers([
        stk('rnd_lg', 'Brasão EDAFS', logoEdafs, 50, isLand ? 13 : 9.5, 0.27),
        txt('rnd_pl', 'Pílula', copy.over, 50, 71, {
          fontFamily: 'Quantico', fontSize: 20, color: '#040B1A', textBgSolid: true, textBgColor: accentCol,
          textBgPadding: 11, textBgRadius: 8, shadow: false, letterSpacing: 4,
        }),
        txt('rnd_tt', 'Título', copy.main, 50, 80.5, { fontFamily: titleFont, fontSize: isLand ? 92 : 76 }),
        txt('rnd_sb', 'Subtítulo', copy.sub, 50, 89, { fontFamily: 'Space Grotesk', fontSize: 20, color: '#E2E8F0', letterSpacing: 4 }),
      ]);
    }
  }, [preset]);

  const renderGlassBox = (
    ctx: CanvasRenderingContext2D, bgSource: HTMLCanvasElement,
    x: number, y: number, w: number, h: number, radius: number,
    blurPx: number, tintHex: string, tintAlpha: number, borderAlpha: number, mult = 1
  ) => {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    if (blurPx > 0) {
      ctx.filter = `blur(${blurPx * mult}px)`;
      const m = blurPx * 2;
      const sx = Math.max(0, (x - m) * mult);
      const sy = Math.max(0, (y - m) * mult);
      const sw = Math.min(bgSource.width - sx, (w + m * 2) * mult);
      const sh = Math.min(bgSource.height - sy, (h + m * 2) * mult);
      if (sw > 1 && sh > 1) ctx.drawImage(bgSource, sx, sy, sw, sh, x - m, y - m, w + m * 2, h + m * 2);
      ctx.filter = 'none';
    }
    ctx.fillStyle = hexToRgba(tintHex, tintAlpha);
    ctx.fillRect(x, y, w, h);
    const sheen = ctx.createLinearGradient(x, y, x + w * 0.8, y + h);
    sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    if (borderAlpha > 0) {
      ctx.save();
      drawRoundedRectPath(ctx, x, y, w, h, radius);
      ctx.strokeStyle = `rgba(255,255,255,${borderAlpha})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  };

  const applyFastSubjectForegroundMask = (
    ctx: CanvasRenderingContext2D, smallRaw: HTMLCanvasElement, styledBg: HTMLCanvasElement,
    region: HitBox, W: number, H: number, sensitivity: number, scaleFactor: number
  ) => {
    const rx = Math.max(0, Math.floor(region.x));
    const ry = Math.max(0, Math.floor(region.y));
    const rw = Math.min(W - rx, Math.ceil(region.w));
    const rh = Math.min(H - ry, Math.ceil(region.h));
    if (rw <= 4 || rh <= 4) return;

    const sW = smallRaw.width; const sH = smallRaw.height;
    const srx = Math.max(0, Math.floor(rx * (sW / W)));
    const sry = Math.max(0, Math.floor(ry * (sH / H)));
    const srw = Math.max(2, Math.min(sW - srx, Math.ceil(rw * (sW / W))));
    const srh = Math.max(2, Math.min(sH - sry, Math.ceil(rh * (sH / H))));

    const rawCtx = smallRaw.getContext('2d', { willReadFrequently: true });
    if (!rawCtx) return;
    const full = rawCtx.getImageData(0, 0, sW, sH).data;
    const samples = [
      [Math.floor(sW * 0.06), Math.floor(sH * 0.06)],
      [Math.floor(sW * 0.5), Math.floor(sH * 0.04)],
      [Math.floor(sW * 0.94), Math.floor(sH * 0.06)],
    ];
    let sR = 0, sG = 0, sB = 0;
    samples.forEach(([ sx, sy ]) => {
      const idx = (sy * sW + sx) * 4;
      sR += full[idx]; sG += full[idx + 1]; sB += full[idx + 2];
    });
    sR /= samples.length; sG /= samples.length; sB /= samples.length;

    const patch = rawCtx.getImageData(srx, sry, srw, srh);
    const d = patch.data;
    const thresh = Math.max(12, 108 - sensitivity * 0.95);
    const feather = 26;

    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.sqrt((d[i] - sR) ** 2 * 0.32 + (d[i + 1] - sG) ** 2 * 0.42 + (d[i + 2] - sB) ** 2 * 0.26) * 1.65;
      const alpha = dist > thresh + feather ? 255 : dist > thresh ? Math.round(((dist - thresh) / feather) * 255) : 0;
      d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; d[i + 3] = alpha;
    }

    if (!maskHelperCanvasRef.current) maskHelperCanvasRef.current = document.createElement('canvas');
    const maskC = maskHelperCanvasRef.current;
    ensureCanvasSize(maskC, srw, srh);
    maskC.getContext('2d')!.putImageData(patch, 0, 0);

    if (!stickerScratchCanvasRef.current) stickerScratchCanvasRef.current = document.createElement('canvas');
    const hiPatch = stickerScratchCanvasRef.current;
    const outW = Math.max(2, Math.round(rw * scaleFactor));
    const outH = Math.max(2, Math.round(rh * scaleFactor));
    ensureCanvasSize(hiPatch, outW, outH);
    const hiCtx = hiPatch.getContext('2d')!;
    hiCtx.clearRect(0, 0, outW, outH);
    hiCtx.drawImage(maskC, 0, 0, srw, srh, 0, 0, outW, outH);
    hiCtx.globalCompositeOperation = 'source-in';
    hiCtx.drawImage(styledBg, rx * scaleFactor, ry * scaleFactor, outW, outH, 0, 0, outW, outH);
    hiCtx.globalCompositeOperation = 'source-over';

    ctx.save();
    ctx.drawImage(hiPatch, 0, 0, outW, outH, rx, ry, rw, rh);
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

      const sources = new Set<string>();
      if (bgOpacity > 0 && bgSrc) sources.add(bgSrc);
      layers.forEach((l) => { if (l.visible && l.type === 'sticker' && l.src) sources.add(l.src); });
      await Promise.all(Array.from(sources).map((s) => loadImg(s).catch(() => null)));
      if (jobVersion !== undefined && jobVersion !== renderVersionRef.current) return;

      ensureCanvasSize(targetCanvas, realW, realH);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, realW, realH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = exportMode ? 'high' : 'medium';

      if (!bgCompositeCanvasRef.current) bgCompositeCanvasRef.current = document.createElement('canvas');
      const bgCanvas = bgCompositeCanvasRef.current;
      ensureCanvasSize(bgCanvas, realW, realH);
      const bgCtx = bgCanvas.getContext('2d')!;
      bgCtx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
      bgCtx.imageSmoothingEnabled = true;
      bgCtx.imageSmoothingQuality = exportMode ? 'high' : 'medium';

      const needsDepthMask = layers.some((l) => l.visible && l.type === 'text' && l.behindSubject);
      if (needsDepthMask) {
        if (!depthSmallCanvasRef.current) depthSmallCanvasRef.current = document.createElement('canvas');
        const dw = exportMode ? 680 : 320;
        const dh = Math.max(180, Math.round((H / W) * dw));
        ensureCanvasSize(depthSmallCanvasRef.current, dw, dh);
        const dCtx = depthSmallCanvasRef.current.getContext('2d', { willReadFrequently: true })!;
        dCtx.setTransform(dw / W, 0, 0, dh / H, 0, 0);
        dCtx.fillStyle = sanitizeHex(bgBaseColor, '#030712');
        dCtx.fillRect(0, 0, W, H);
      }

      // 1. FUNDO E FOTO
      bgCtx.fillStyle = sanitizeHex(bgBaseColor, '#030712');
      bgCtx.fillRect(0, 0, W, H);

      const bgImg = imageCache.current[bgSrc];
      if (bgOpacity > 0 && bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const imgRatio = bgImg.width / bgImg.height;
        const canvasRatio = W / H;
        let drawW = imgRatio > canvasRatio ? H * imgRatio : W;
        let drawH = imgRatio > canvasRatio ? H : W / imgRatio;
        drawW *= bgScale; drawH *= bgScale;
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
          depthSmallCanvasRef.current.getContext('2d')!.drawImage(bgImg, drawX, drawY, drawW, drawH);
        }
      }

      // 2. EFEITOS E LINHAS NO BGCTX (Sempre atrás das logomarcas e textos)
      if (fx.gradOverlayOpacity > 0) {
        const rad = (fx.gradAngle * Math.PI) / 180;
        const len = Math.hypot(W, H) / 2;
        const g = bgCtx.createLinearGradient(W / 2 - Math.cos(rad) * len, H / 2 - Math.sin(rad) * len, W / 2 + Math.cos(rad) * len, H / 2 + Math.sin(rad) * len);
        g.addColorStop(0, hexToRgba(fx.gradColorA, fx.gradOverlayOpacity / 100));
        g.addColorStop(1, hexToRgba(fx.gradColorB, (fx.gradOverlayOpacity / 100) * 0.9));
        bgCtx.fillStyle = g;
        bgCtx.fillRect(0, 0, W, H);
      }

      if (fx.sunflare > 0) {
        const sf = bgCtx.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, Math.max(W, H) * 0.65);
        sf.addColorStop(0, hexToRgba('#FFFFFF', (fx.sunflare / 100) * 0.65));
        sf.addColorStop(0.25, hexToRgba(fx.sunflareColor, (fx.sunflare / 100) * 0.45));
        sf.addColorStop(1, 'rgba(0,0,0,0)');
        bgCtx.save();
        bgCtx.globalCompositeOperation = 'screen';
        bgCtx.fillStyle = sf;
        bgCtx.fillRect(0, 0, W, H);
        bgCtx.restore();
      }

      if (fx.diagLines > 0) {
        bgCtx.save();
        const step = Math.max(6, fx.diagSpacing);
        bgCtx.strokeStyle = `rgba(186, 230, 253, ${(fx.diagLines / 100) * 0.24})`;
        bgCtx.lineWidth = 1.4;
        bgCtx.beginPath();
        for (let x = -H; x < W + H; x += step) {
          bgCtx.moveTo(x, 0);
          bgCtx.lineTo(x + H * 0.44, H);
        }
        bgCtx.stroke();
        bgCtx.restore();
      }

      if (fx.scanlines > 0) {
        bgCtx.save();
        const step = Math.max(4, fx.scanSpacing || 6);
        bgCtx.fillStyle = `rgba(2, 6, 18, ${(fx.scanlines / 100) * 0.34})`;
        for (let y = 0; y < H; y += step) {
          bgCtx.fillRect(0, y, W, Math.max(1.5, step * 0.34));
        }
        bgCtx.restore();
      }

      if (fx.techGrid > 0) {
        bgCtx.save();
        const step = 64;
        bgCtx.strokeStyle = `rgba(56, 189, 248, ${(fx.techGrid / 100) * 0.18})`;
        bgCtx.lineWidth = 1;
        bgCtx.beginPath();
        for (let x = 0; x <= W; x += step) { bgCtx.moveTo(x, 0); bgCtx.lineTo(x, H); }
        for (let y = 0; y <= H; y += step) { bgCtx.moveTo(0, y); bgCtx.lineTo(W, y); }
        bgCtx.stroke();
        bgCtx.restore();
      }

      if (fx.hudReticle > 0) {
        bgCtx.save();
        const cx = W / 2; const cy = H / 2;
        const r1 = Math.min(W, H) * 0.34;
        const r2 = Math.min(W, H) * 0.22;
        const alpha = (fx.hudReticle / 100) * 0.45;
        bgCtx.strokeStyle = hexToRgba(fx.hudColor, alpha);
        bgCtx.lineWidth = 1.8;
        bgCtx.setLineDash([10, 8]);
        bgCtx.beginPath(); bgCtx.arc(cx, cy, r1, 0, Math.PI * 2); bgCtx.stroke();
        bgCtx.setLineDash([]);
        bgCtx.beginPath(); bgCtx.arc(cx, cy, r2, 0, Math.PI * 2); bgCtx.stroke();

        const gap = 36;
        bgCtx.beginPath();
        bgCtx.moveTo(cx - r1 - 25, cy); bgCtx.lineTo(cx - gap, cy);
        bgCtx.moveTo(cx + gap, cy); bgCtx.lineTo(cx + r1 + 25, cy);
        bgCtx.moveTo(cx, cy - r1 - 25); bgCtx.lineTo(cx, cy - gap);
        bgCtx.moveTo(cx, cy + gap); bgCtx.lineTo(cx, cy + r1 + 25);
        bgCtx.stroke();
        bgCtx.restore();
      }

      if (fx.radialVignette > 0) {
        const rg = bgCtx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.hypot(W, H) * 0.62);
        rg.addColorStop(0, 'rgba(3,7,18,0)');
        rg.addColorStop(1, `rgba(2,5,14,${(fx.radialVignette / 100) * 0.9})`);
        bgCtx.fillStyle = rg;
        bgCtx.fillRect(0, 0, W, H);
      }

      if (fx.topGradient > 0) {
        const gt = bgCtx.createLinearGradient(0, 0, 0, H * 0.35);
        gt.addColorStop(0, `rgba(2,6,17,${(fx.topGradient / 100) * 0.88})`);
        gt.addColorStop(1, 'rgba(2,6,17,0)');
        bgCtx.fillStyle = gt;
        bgCtx.fillRect(0, 0, W, H * 0.35);
      }

      if (fx.bottomShadow > 0 && fx.bottomShadowHeight > 0) {
        const sy = H * (1 - fx.bottomShadowHeight / 100);
        const gb = bgCtx.createLinearGradient(0, sy, 0, H);
        gb.addColorStop(0, 'rgba(2,6,17,0)');
        gb.addColorStop(0.55, `rgba(2,6,17,${(fx.bottomShadow / 100) * 0.72})`);
        gb.addColorStop(1, `rgba(2,6,17,${Math.min(0.99, (fx.bottomShadow / 100) * 1.05)})`);
        bgCtx.fillStyle = gb;
        bgCtx.fillRect(0, sy, W, H - sy);
      }

      if (fx.letterbox > 0) {
        const barH = (fx.letterbox / 100) * H;
        bgCtx.fillStyle = '#02040A';
        bgCtx.fillRect(0, 0, W, barH);
        bgCtx.fillRect(0, H - barH, W, barH);
      }

      // FAIXA DE RODAPÉ NAS CORES AZUL, AMARELA E VERDE (Com cortes inclinados estilo A-29)
      if (fx.footerBand) {
        bgCtx.save();
        const bh = Math.max(6, fx.footerBandHeight || 14);
        const yTop = H - bh;
        const slant = 18;
        const s1 = W * 0.34;
        const s2 = W * 0.67;

        // 1. Azul Royal (#0033A0)
        bgCtx.beginPath();
        bgCtx.moveTo(0, yTop);
        bgCtx.lineTo(s1 + slant, yTop);
        bgCtx.lineTo(s1 - slant, H);
        bgCtx.lineTo(0, H);
        bgCtx.closePath();
        bgCtx.fillStyle = '#0033A0';
        bgCtx.fill();

        // 2. Amarelo Ouro (#FFDF00)
        bgCtx.beginPath();
        bgCtx.moveTo(s1 + slant, yTop);
        bgCtx.lineTo(s2 + slant, yTop);
        bgCtx.lineTo(s2 - slant, H);
        bgCtx.lineTo(s1 - slant, H);
        bgCtx.closePath();
        bgCtx.fillStyle = '#FFDF00';
        bgCtx.fill();

        // 3. Verde Bandeira (#009C3B)
        bgCtx.beginPath();
        bgCtx.moveTo(s2 + slant, yTop);
        bgCtx.lineTo(W, yTop);
        bgCtx.lineTo(W, H);
        bgCtx.lineTo(s2 - slant, H);
        bgCtx.closePath();
        bgCtx.fillStyle = '#009C3B';
        bgCtx.fill();

        // Filete branco sutil superior dando acabamento
        bgCtx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        bgCtx.fillRect(0, yTop - 1.5, W, 1.5);
        bgCtx.restore();
      }

      if (fx.filmGrain > 0) {
        const pat = getNoisePattern(bgCtx);
        if (pat) {
          bgCtx.save();
          bgCtx.globalAlpha = (fx.filmGrain / 100) * 0.15;
          bgCtx.globalCompositeOperation = 'overlay';
          bgCtx.fillStyle = pat;
          bgCtx.fillRect(0, 0, W, H);
          bgCtx.restore();
        }
      }

      if (fx.frameEnabled && fx.frameOpacity > 0) {
        bgCtx.save();
        const ins = fx.frameInset;
        const fw = Math.max(40, W - ins * 2);
        const fh = Math.max(40, H - ins * 2);
        bgCtx.strokeStyle = hexToRgba(fx.frameColor, fx.frameOpacity / 100);
        bgCtx.lineWidth = fx.frameThickness;

        if (fx.frameCornersOnly) {
          const cl = Math.min(fw, fh) * 0.08;
          bgCtx.beginPath();
          bgCtx.moveTo(ins, ins + cl); bgCtx.lineTo(ins, ins); bgCtx.lineTo(ins + cl, ins);
          bgCtx.moveTo(ins + fw - cl, ins); bgCtx.lineTo(ins + fw, ins); bgCtx.lineTo(ins + fw, ins + cl);
          bgCtx.moveTo(ins + fw, ins + fh - cl); bgCtx.lineTo(ins + fw, ins + fh); bgCtx.lineTo(ins + fw - cl, ins + fh);
          bgCtx.moveTo(ins + cl, ins + fh); bgCtx.lineTo(ins, ins + fh); bgCtx.lineTo(ins, ins + fh - cl);
          bgCtx.stroke();
        } else {
          drawRoundedRectPath(bgCtx, ins, ins, fw, fh, fx.frameRadius);
          bgCtx.stroke();
        }
        bgCtx.restore();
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

      // 3. CAMADAS (Glass, Logomarcas PNG e Textos sempre por cima de linhas e fundos)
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

          renderGlassBox(
            ctx, bgCanvas, boxX, boxY, boxW, boxH, layer.borderRadius ?? 18,
            layer.glassBlur ?? 20, sanitizeHex(layer.glassTint, '#060D1B'),
            (layer.glassOpacity ?? 60) / 100, (layer.glassBorderOpacity ?? 28) / 100, scaleFactor
          );
          if (!exportMode) nextBounds[layer.id] = { x: boxX, y: boxY, w: boxW, h: boxH };
        }

        if (layer.type === 'sticker' && layer.src) {
          const stImg = imageCache.current[layer.src];
          if (stImg && stImg.complete && stImg.naturalWidth > 0) {
            const sc = layer.scale ?? 0.3;
            const targetW = stImg.width * sc;
            const targetH = stImg.height * sc;
            const drawX = posX - targetW / 2;
            const drawY = posY - targetH / 2;
            const rad = layer.borderRadius ?? 0;

            if (!stickerScratchCanvasRef.current) stickerScratchCanvasRef.current = document.createElement('canvas');
            const tempC = stickerScratchCanvasRef.current;
            const scW = Math.max(1, Math.ceil(targetW * scaleFactor));
            const scH = Math.max(1, Math.ceil(targetH * scaleFactor));
            ensureCanvasSize(tempC, scW, scH);
            const tCtx = tempC.getContext('2d')!;
            tCtx.setTransform(1, 0, 0, 1, 0, 0);
            tCtx.clearRect(0, 0, scW, scH);
            tCtx.scale(scaleFactor, scaleFactor);
            if (rad > 0) { drawRoundedRectPath(tCtx, 0, 0, targetW, targetH, rad); tCtx.clip(); }
            tCtx.drawImage(stImg, 0, 0, targetW, targetH);

            ctx.save();
            if (layer.shadow !== false) {
              ctx.shadowColor = hexToRgba(layer.shadowColor || '#000000', (layer.shadowOpacity ?? 42) / 100);
              ctx.shadowBlur = (layer.shadowBlur ?? 20) * scaleFactor;
              ctx.shadowOffsetY = (layer.shadowOffsetY ?? 4) * scaleFactor;
            }
            ctx.drawImage(tempC, 0, 0, scW, scH, drawX, drawY, targetW, targetH);
            ctx.restore();

            if ((layer.stickerBorder ?? 0) > 0) {
              ctx.save();
              drawRoundedRectPath(ctx, drawX, drawY, targetW, targetH, rad);
              ctx.strokeStyle = sanitizeHex(layer.stickerBorderColor, '#FFFFFF');
              ctx.lineWidth = layer.stickerBorder!;
              ctx.stroke();
              ctx.restore();
            }
            if (!exportMode) nextBounds[layer.id] = { x: drawX, y: drawY, w: targetW, h: targetH };
          }
        }

        if (layer.type === 'text' && layer.text !== undefined) {
          const fontSize = layer.fontSize ?? 64;
          const fontFam = layer.fontFamily || 'Plus Jakarta Sans';
          const weight = layer.fontWeight ?? 700;
          ctx.font = `${weight} ${fontSize}px "${fontFam}", sans-serif`;
          ctx.textAlign = layer.align || 'center';
          ctx.textBaseline = 'middle';
          if ('letterSpacing' in ctx) (ctx as any).letterSpacing = `${layer.letterSpacing ?? 0}px`;

          const rawText = layer.uppercase ? layer.text.toUpperCase() : layer.text;
          const lines = (rawText || ' ').split('\n');
          const lineHeight = fontSize * (layer.lineHeight ?? 1.06);
          const totalHeight = Math.max(fontSize, lines.length * lineHeight);
          const startY = posY - totalHeight / 2 + lineHeight / 2;
          const slantPx = layer.lineSlant ?? 0;
          const skewDeg = layer.skewX ?? 0;
          const midLine = (lines.length - 1) / 2;

          let maxLineW = 40;
          lines.forEach((ln) => {
            const w = ctx.measureText(ln || ' ').width;
            if (w > maxLineW) maxLineW = w;
          });

          const slantSpan = Math.abs(slantPx) * Math.max(0, lines.length - 1);
          let boxX = posX - maxLineW / 2 - slantSpan / 2;
          if (layer.align === 'left') boxX = posX - slantSpan / 2;
          if (layer.align === 'right') boxX = posX - maxLineW - slantSpan / 2;
          const boxY = posY - totalHeight / 2;
          const totalBoxW = maxLineW + slantSpan;

          const pad = layer.textBgPadding ?? 12;
          const bgRad = layer.textBgRadius ?? 8;

          if (layer.textBgSolid) {
            ctx.save();
            if (skewDeg !== 0) {
              ctx.translate(posX, posY);
              ctx.transform(1, 0, Math.tan((skewDeg * Math.PI) / 180), 1, 0, 0);
              ctx.translate(-posX, -posY);
            }
            ctx.shadowColor = 'rgba(0,0,0,0.38)';
            ctx.shadowBlur = 14 * scaleFactor;
            ctx.shadowOffsetY = 4 * scaleFactor;
            drawRoundedRectPath(ctx, boxX - pad * 1.35, boxY - pad * 0.62, totalBoxW + pad * 2.7, totalHeight + pad * 1.24, bgRad);
            ctx.fillStyle = sanitizeHex(layer.textBgColor, '#FFDF00');
            ctx.fill();
            ctx.restore();
          } else if (layer.textBgGlass) {
            renderGlassBox(
              ctx, bgCanvas, boxX - pad * 1.35, boxY - pad * 0.65,
              totalBoxW + pad * 2.7, totalHeight + pad * 1.3,
              bgRad, 18, '#08101E', 0.5, 0.3, scaleFactor
            );
          }

          if (layer.anamorphicStreak) {
            const sw = ((layer.streakWidth ?? 85) / 100) * W;
            const x0 = posX - sw / 2;
            const alpha = ((layer.streakOpacity ?? 75) / 100) * 0.85;
            const sHex = sanitizeHex(layer.streakColor, '#7DD3FC');
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            const sg = ctx.createLinearGradient(x0, posY, x0 + sw, posY);
            sg.addColorStop(0, hexToRgba(sHex, 0));
            sg.addColorStop(0.5, hexToRgba('#FFFFFF', alpha));
            sg.addColorStop(1, hexToRgba(sHex, 0));
            ctx.fillStyle = sg;
            ctx.fillRect(x0, posY - 2, sw, 4);
            ctx.restore();
          }

          if (!(!exportMode && editingTextId === layer.id)) {
            ctx.save();
            if (skewDeg !== 0) {
              ctx.translate(posX, posY);
              ctx.transform(1, 0, Math.tan((skewDeg * Math.PI) / 180), 1, 0, 0);
              ctx.translate(-posX, -posY);
            }

            const c1 = sanitizeHex(layer.color, '#FFFFFF');
            const c2 = sanitizeHex(layer.color2, '#38BDF8');
            let paint: string | CanvasGradient = c1;
            if (layer.useGradient) {
              const ang = ((layer.gradientAngle ?? 180) * Math.PI) / 180;
              const r = Math.max(totalBoxW, totalHeight) / 2;
              const cx = boxX + totalBoxW / 2;
              const cy = boxY + totalHeight / 2;
              const tg = ctx.createLinearGradient(cx - Math.cos(ang) * r, cy - Math.sin(ang) * r, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
              tg.addColorStop(0, c1); tg.addColorStop(1, c2);
              paint = tg;
            }

            const lineX = (idx: number) => posX + (idx - midLine) * slantPx;

            if (layer.motionTrail && (layer.motionDistance ?? 0) > 0) {
              const dist = layer.motionDistance ?? 95;
              const rad = ((layer.motionAngle ?? 180) * Math.PI) / 180;
              const dx = Math.cos(rad); const dy = Math.sin(rad);
              const steps = exportMode ? 26 : isActivelyDragging ? 9 : 16;
              ctx.save();
              ctx.fillStyle = paint;
              for (let s = steps; s >= 1; s--) {
                const t = s / steps;
                ctx.globalAlpha = Math.max(0.005, ((layer.motionOpacity ?? 58) / 100) * layerAlpha * ((1 - t) ** 2.1) * 0.28);
                lines.forEach((ln, idx) => ctx.fillText(ln, lineX(idx) + dx * t * dist, startY + idx * lineHeight + dy * t * dist));
              }
              ctx.restore();
            }

            if (layer.hardShadow) {
              const off = layer.hardShadowOffset ?? 6;
              ctx.save();
              ctx.fillStyle = sanitizeHex(layer.hardShadowColor, '#0033A0');
              lines.forEach((ln, idx) => ctx.fillText(ln, lineX(idx) + off, startY + idx * lineHeight + off));
              ctx.restore();
            }

            if ((layer.strokeWidth ?? 0) > 0) {
              ctx.save();
              ctx.lineWidth = layer.strokeWidth! * 2;
              ctx.strokeStyle = sanitizeHex(layer.strokeColor, '#020617');
              ctx.lineJoin = 'round';
              lines.forEach((ln, idx) => ctx.strokeText(ln, lineX(idx), startY + idx * lineHeight));
              ctx.restore();
            }

            ctx.fillStyle = paint;
            if (layer.glow) {
              ctx.save();
              ctx.shadowColor = sanitizeHex(layer.glowColor, '#0EA5E9');
              ctx.shadowBlur = (layer.glowBlur ?? 28) * scaleFactor;
              lines.forEach((ln, idx) => ctx.fillText(ln, lineX(idx), startY + idx * lineHeight));
              ctx.restore();
            }

            ctx.save();
            if (layer.shadow) {
              ctx.shadowColor = hexToRgba(layer.shadowColor || '#000000', (layer.shadowOpacity ?? 58) / 100);
              ctx.shadowBlur = (layer.shadowBlur ?? 20) * scaleFactor;
              ctx.shadowOffsetY = (layer.shadowOffsetY ?? 5) * scaleFactor;
            }
            lines.forEach((ln, idx) => ctx.fillText(ln, lineX(idx), startY + idx * lineHeight));
            ctx.restore();

            ctx.restore();

            if (layer.behindSubject && depthSmallCanvasRef.current) {
              applyFastSubjectForegroundMask(
                ctx, depthSmallCanvasRef.current, bgCanvas,
                { x: boxX - 36, y: boxY - 22, w: totalBoxW + 72, h: totalHeight + 44 },
                W, H, layer.depthSensitivity ?? 42, scaleFactor
              );
            }
          }

          if (!exportMode) nextBounds[layer.id] = { x: boxX - 18, y: boxY - 14, w: totalBoxW + 36, h: totalHeight + 28 };
        }

        ctx.restore();
      }

      ctx.restore();

      if (!exportMode) {
        layerBoundsRef.current = nextBounds;
        ctx.save();
        ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);

        if (showSafeGuides) {
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.45)';
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H);
          ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2);
          ctx.stroke();

          if (preset === 'reels') {
            const cropTop = (H - W) / 2;
            ctx.strokeStyle = 'rgba(255, 223, 0, 0.85)';
            ctx.strokeRect(20, cropTop, W - 40, W);
          }
        }

        if (selectedId && selectedId !== editingTextId && nextBounds[selectedId]) {
          const b = nextBounds[selectedId];
          ctx.strokeStyle = '#0ea5e9';
          ctx.lineWidth = 3;
          ctx.setLineDash([]);
          ctx.strokeRect(b.x, b.y, b.w, b.h);
          const handles = getHandlePositions(b);
          const sz = isMobile ? 24 : 15;
          (Object.keys(handles) as HandleId[]).forEach((hk) => {
            const pt = handles[hk];
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3;
            drawRoundedRectPath(ctx, pt.x - sz / 2, pt.y - sz / 2, sz, sz, 4);
            ctx.fill(); ctx.stroke();
          });
        }
        ctx.restore();
      }
    },
    [
      currentSpec, bgSrc, bgBaseColor, bgOpacity, bgScale, bgOffsetX, bgOffsetY, bgBrightness, bgContrast, bgSaturation,
      artboardRadius, fx, layers, selectedId, editingTextId, showSafeGuides, preset, isMobile, dragState, loadImg, fontsLoadedTick
    ]
  );

  useEffect(() => {
    document.title = 'Social Studio | EDAFS';
    const nextJob = ++renderVersionRef.current;
    if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      if (canvasRef.current) renderSceneToCanvas(canvasRef.current, false, 1, nextJob);
    });
  }, [renderSceneToCanvas]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable || editingTextId) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        setLayers((p) => p.filter((l) => l.id !== selectedId));
        setSelectedId(null);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'Enter' && selectedLayer?.type === 'text') {
        e.preventDefault();
        setEditingTextId(selectedLayer.id);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        duplicateLayer(selectedId);
      } else if (selectedId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const st = e.shiftKey ? 2 : 0.35;
        const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0;
        const dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
        setLayers((p) => p.map((l) => (l.id === selectedId ? { ...l, x: Math.max(0, Math.min(100, l.x + dx)), y: Math.max(0, Math.min(100, l.y + dy)) } : l)));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, selectedLayer, editingTextId]);

  const getCanvasPointer = (e: React.MouseEvent<HTMLCanvasElement> | React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const pxX = ((e.clientX - rect.left) / rect.width) * currentSpec.width;
    const pxY = ((e.clientY - rect.top) / rect.height) * currentSpec.height;
    return { pxX, pxY, pctX: (pxX / currentSpec.width) * 100, pctY: (pxY / currentSpec.height) * 100 };
  };

  const hitTestHandles = (pxX: number, pxY: number): HandleId | null => {
    if (!selectedId || editingTextId) return null;
    const box = layerBoundsRef.current[selectedId];
    if (!box) return null;
    const handles = getHandlePositions(box);
    const rad = isMobile ? 36 : 20;
    for (const hk of Object.keys(handles) as HandleId[]) {
      if (Math.abs(pxX - handles[hk].x) <= rad && Math.abs(pxY - handles[hk].y) <= rad) return hk;
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editingTextId) { setEditingTextId(null); return; }
    const { pxX, pxY, pctX, pctY } = getCanvasPointer(e);

    const hitH = hitTestHandles(pxX, pxY);
    if (hitH && selectedId) {
      const origLayer = layers.find((l) => l.id === selectedId);
      const origBox = layerBoundsRef.current[selectedId];
      if (origLayer && origBox) {
        setDragState({ mode: 'resize', id: selectedId, handle: hitH, origBox: { ...origBox }, origLayer: { ...origLayer } });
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
      const nextC = h ? HANDLE_CURSORS[h] : layers.some((l) => {
        if (!l.visible) return false;
        const b = layerBoundsRef.current[l.id];
        return b && pxX >= b.x && pxX <= b.x + b.w && pxY >= b.y && pxY <= b.y + b.h;
      }) ? 'move' : 'grab';
      if (nextC !== hoverCursor) setHoverCursor(nextC);
      return;
    }

    if (dragState.mode === 'layer') {
      let nx = Math.max(1, Math.min(99, dragState.origX + (pctX - dragState.startPctX)));
      let ny = Math.max(1, Math.min(99, dragState.origY + (pctY - dragState.startPctY)));
      if (Math.abs(nx - 50) < 1.2) nx = 50;
      if (Math.abs(ny - 50) < 1.2) ny = 50;
      setLayers((p) => p.map((l) => (l.id === dragState.id ? { ...l, x: nx, y: ny } : l)));
    } else if (dragState.mode === 'bg') {
      setBgOffsetX(Math.max(-85, Math.min(85, Math.round(dragState.origX + (pctX - dragState.startPctX)))));
      setBgOffsetY(Math.max(-85, Math.min(85, Math.round(dragState.origY + (pctY - dragState.startPctY)))));
    } else if (dragState.mode === 'resize') {
      const { handle, origBox, origLayer, id } = dragState;
      const W = currentSpec.width; const H = currentSpec.height;
      let left = origBox.x, right = origBox.x + origBox.w, top = origBox.y, bottom = origBox.y + origBox.h;
      if (handle.includes('w')) left = Math.min(pxX, right - 40);
      if (handle.includes('e')) right = Math.max(pxX, left + 40);
      if (handle.includes('n')) top = Math.min(pxY, bottom - 30);
      if (handle.includes('s')) bottom = Math.max(pxY, top + 30);

      const newW = Math.max(40, right - left);
      const newH = Math.max(30, bottom - top);
      const ncx = ((left + newW / 2) / W) * 100;
      const ncy = ((top + newH / 2) / H) * 100;

      if (origLayer.type === 'glass') {
        setLayers((p) => p.map((l) => (l.id === id ? { ...l, x: ncx, y: ncy, boxWidth: Number(((newW / W) * 100).toFixed(1)), boxHeight: Number(((newH / H) * 100).toFixed(1)) } : l)));
      } else {
        const ratio = (handle === 'e' || handle === 'w') ? newW / Math.max(1, origBox.w)
          : (handle === 'n' || handle === 's') ? newH / Math.max(1, origBox.h)
          : Math.max(newW / Math.max(1, origBox.w), newH / Math.max(1, origBox.h));
        if (origLayer.type === 'sticker') {
          setLayers((p) => p.map((l) => (l.id === id ? { ...l, scale: Math.max(0.05, Math.min(3.5, Number(((origLayer.scale ?? 0.3) * ratio).toFixed(3)))), x: ncx, y: ncy } : l)));
        } else {
          setLayers((p) => p.map((l) => (l.id === id ? { ...l, fontSize: Math.max(14, Math.min(420, Math.round((origLayer.fontSize ?? 64) * ratio))), y: ncy } : l)));
        }
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { pxX, pxY } = getCanvasPointer(e);
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (!l.visible || l.type !== 'text') continue;
      const b = layerBoundsRef.current[l.id];
      if (b && pxX >= b.x - 10 && pxX <= b.x + b.w + 10 && pxY >= b.y - 10 && pxY <= b.y + b.h + 10) {
        setSelectedId(l.id); setDragState(null); setEditingTextId(l.id);
        return;
      }
    }
  };

  const updateSelectedLayer = useCallback((patch: Partial<StudioLayer>) => {
    if (!selectedId) return;
    setLayers((p) => p.map((l) => (l.id === selectedId ? { ...l, ...patch } : l)));
  }, [selectedId]);

  const moveLayerOrder = (id: string, dir: 'up' | 'down') => {
    setLayers((p) => {
      const idx = p.findIndex((l) => l.id === id);
      const tIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (idx === -1 || tIdx < 0 || tIdx >= p.length) return p;
      const copy = [...p];
      const [item] = copy.splice(idx, 1);
      copy.splice(tIdx, 0, item);
      return copy;
    });
  };

  const duplicateLayer = (id: string) => {
    const orig = layers.find((l) => l.id === id);
    if (!orig) return;
    const newId = `${orig.type}-${Date.now()}`;
    setLayers((p) => [...p, { ...orig, id: newId, name: `${orig.name} (Cópia)`, x: Math.min(94, orig.x + 3), y: Math.min(94, orig.y + 3) }]);
    setSelectedId(newId);
  };

  const addStickerLayer = (name: string, src: string) => {
    const id = `stk-${Date.now()}`;
    setLayers((p) => [...p, stk(id, name, src, 50, 50, 0.34)]);
    setSelectedId(id);
    if (isMobile) setMobileTab('inspector');
  };

  const applyTemplate = (tpl: TemplateDef) => {
    setEditingTextId(null);
    setPreset(tpl.format);
    const cfg = tpl.apply();
    setBgSrc(cfg.bg);
    setBgScale(1.02); setBgOffsetX(0); setBgOffsetY(0);
    setFx({ ...DEFAULT_FX, ...cfg.fx });
    setLayers(cfg.layers);
    setSelectedId(null);
  };

  const handleExportPNG = async () => {
    setEditingTextId(null);
    setIsExporting(true);
    try {
      const mult = parseInt(exportScale, 10) || 2;
      const off = document.createElement('canvas');
      await renderSceneToCanvas(off, true, mult);
      off.toBlob((blob) => {
        off.width = 1; off.height = 1;
        if (!blob) { setIsExporting(false); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.download = `EDAFS-${preset}-${currentSpec.width * mult}x${currentSpec.height * mult}.png`;
        a.href = url;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        setIsExporting(false);
      }, 'image/png', 1.0);
    } catch {
      setIsExporting(false);
    }
  };

  const scaleDisplayFactor = artboardDisplaySize.w / currentSpec.width;
  const qNorm = searchTpl.trim().toLowerCase();
  const filteredTemplates = TEMPLATES.filter((t) => {
    const matchCat = catFilter === 'all' || t.category === catFilter;
    const matchSearch = !qNorm || t.title.toLowerCase().includes(qNorm) || t.desc.toLowerCase().includes(qNorm) || t.badge.toLowerCase().includes(qNorm);
    return matchCat && matchSearch;
  });
  const sidebarW = isCompactDesktop ? '300px' : '352px';

  const renderTemplatesPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <button
        type="button"
        onClick={handleGenerateRandomTemplate}
        style={{
          width: '100%',
          background: 'linear-gradient(90deg, #0033A0 0%, #0284c7 55%, #059669 100%)',
          border: '1px solid rgba(255, 223, 0, 0.45)',
          color: '#ffffff',
          padding: '0.68rem 0.85rem',
          borderRadius: '10px',
          fontSize: '0.78rem',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          boxShadow: '0 8px 20px rgba(2, 132, 199, 0.28)',
        }}
      >
        <Dices size={16} color="#FFDF00" /> Gerar Template Randomizado
      </button>

      <div style={{ position: 'relative' }}>
        <Search size={13} color="#64748b" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="text"
          value={searchTpl}
          onChange={(e) => setSearchTpl(e.target.value)}
          placeholder="Buscar entre os 60 templates..."
          className="studio-input"
          style={{ paddingLeft: '2rem', fontSize: '0.76rem' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.26rem' }}>
        {([
          { k: 'all', l: `Todos (${TEMPLATES.length})` },
          { k: 'agenda', l: 'Calendários' },
          { k: 'diagonal', l: 'Diagonais' },
          { k: 'horizontal', l: 'Horizontais' },
          { k: 'capas', l: 'Capas 16:9' },
          { k: 'editorial', l: 'Clean / Feed' },
          { k: 'reels', l: 'Reels 9:16' },
        ] as const).map((c) => (
          <button key={c.k} type="button" onClick={() => setCatFilter(c.k)} className={`tool-pill ${catFilter === c.k ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.36rem 0.15rem', fontSize: '0.66rem' }}>
            {c.l}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {filteredTemplates.map((tpl) => {
          const isAge = tpl.category === 'agenda';
          const isDia = tpl.category === 'diagonal';
          const isHor = tpl.category === 'horizontal';
          const isCap = tpl.category === 'capas';
          const isRel = tpl.category === 'reels';
          return (
            <button
              key={tpl.id} type="button" className="preset-card-btn"
              style={{
                borderColor: isAge ? 'rgba(250, 204, 21, 0.35)' : isDia ? 'rgba(56, 189, 248, 0.35)' : isHor ? 'rgba(16, 185, 129, 0.35)' : isCap ? 'rgba(239, 68, 68, 0.35)' : isRel ? 'rgba(168, 85, 247, 0.35)' : 'rgba(255, 255, 255, 0.12)',
                background: isAge ? 'rgba(250, 204, 21, 0.05)' : isDia ? 'rgba(56, 189, 248, 0.05)' : isHor ? 'rgba(16, 185, 129, 0.05)' : isCap ? 'rgba(239, 68, 68, 0.05)' : isRel ? 'rgba(168, 85, 247, 0.05)' : 'rgba(255, 255, 255, 0.03)',
              }}
              onClick={() => applyTemplate(tpl)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '0.4rem' }}>
                <strong style={{ color: '#f8fafc', fontSize: '0.76rem' }}>{tpl.title}</strong>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <span className="tpl-chip">{PRESETS[tpl.format].shortLabel}</span>
                  <span className="tpl-chip" style={{
                    background: isAge ? 'rgba(250,204,21,0.22)' : isDia ? 'rgba(14,165,233,0.22)' : isHor ? 'rgba(16,185,129,0.22)' : isCap ? 'rgba(239,68,68,0.22)' : isRel ? 'rgba(168,85,247,0.22)' : 'rgba(148,163,184,0.2)',
                    color: isAge ? '#fde047' : isDia ? '#7dd3fc' : isHor ? '#6ee7b7' : isCap ? '#fca5a5' : isRel ? '#d8b4fe' : '#e2e8f0',
                  }}>
                    {tpl.badge}
                  </span>
                </div>
              </div>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8', lineHeight: 1.35 }}>{tpl.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderBgPanel = () => (
    <>
      <div className="panel-section">
        <span className="studio-label">Upload de Fundo</span>
        <label className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem', borderStyle: 'dashed' }}>
          <Upload size={15} color="#0ea5e9" /> Escolher Foto do Dispositivo
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setBgSrc(registerObjectUrl(f)); setBgScale(1); setBgOffsetX(0); setBgOffsetY(0); } }} style={{ display: 'none' }} />
        </label>
      </div>

      <div className="panel-section">
        <div className="studio-label">
          <span>Ajuste da Foto</span>
          <button onClick={() => { setBgOpacity(100); setBgScale(1); setBgOffsetX(0); setBgOffsetY(0); setBgBrightness(100); setBgContrast(100); setBgSaturation(100); }} style={{ background: 'none', border: 'none', color: '#0ea5e9', fontSize: '0.68rem', cursor: 'pointer' }}>
            <RotateCcw size={11} /> Repor
          </button>
        </div>
        <PrettySlider label="Opacidade da Foto" valueDisplay={`${bgOpacity}%`} min={0} max={100} defaultValue={100} value={bgOpacity} onChange={setBgOpacity} />
        <ColorPill label="Cor de Base" color={bgBaseColor} onChange={setBgBaseColor} />
        <PrettySlider label="Zoom" valueDisplay={`${Math.round(bgScale * 100)}%`} min={0.6} max={3} step={0.02} defaultValue={1} value={bgScale} onChange={setBgScale} />
        <PrettySlider label="Brilho" valueDisplay={`${bgBrightness}%`} min={40} max={160} defaultValue={100} value={bgBrightness} onChange={setBgBrightness} />
        <PrettySlider label="Contraste" valueDisplay={`${bgContrast}%`} min={50} max={170} defaultValue={100} value={bgContrast} onChange={setBgContrast} />
        <PrettySlider label="Saturação" valueDisplay={`${bgSaturation}%`} min={0} max={180} defaultValue={100} value={bgSaturation} onChange={setBgSaturation} />
      </div>

      <div>
        <span className="studio-label">Acervo EDAFS ({GALLERY_PRESETS.length})</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', marginTop: '0.35rem' }}>
          {GALLERY_PRESETS.map((item, idx) => (
            <div key={idx} onClick={() => setBgSrc(item.src)} className={`gallery-thumb ${bgSrc === item.src ? 'sel' : ''}`}>
              <img src={item.src} alt={item.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>
    </>
  );

  const renderOverlaysPanel = () => (
    <>
      <div className="panel-section" style={{ borderColor: 'rgba(255, 223, 0, 0.35)' }}>
        <span className="studio-label" style={{ color: '#FFDF00' }}>Faixa de Rodapé EDAFS (Azul / Amarelo / Verde)</span>
        <StudioToggle label="Ativar Faixa Tricolor no Rodapé" checked={fx.footerBand} onChange={(v) => updateFx({ footerBand: v })} />
        {fx.footerBand && (
          <PrettySlider label="Espessura da Faixa" valueDisplay={`${fx.footerBandHeight}px`} min={6} max={36} defaultValue={14} value={fx.footerBandHeight} onChange={(v) => updateFx({ footerBandHeight: v })} accent="#eab308" />
        )}
      </div>

      <div className="panel-section" style={{ borderColor: 'rgba(56, 189, 248, 0.3)' }}>
        <span className="studio-label" style={{ color: '#38bdf8' }}>Linhas Diagonais, Horizontais & Grade</span>
        <PrettySlider label="Linhas Diagonais" valueDisplay={`${fx.diagLines}%`} min={0} max={100} defaultValue={0} value={fx.diagLines} onChange={(v) => updateFx({ diagLines: v })} />
        {fx.diagLines > 0 && (
          <PrettySlider label="Espaçamento Diagonal" valueDisplay={`${fx.diagSpacing}px`} min={6} max={28} defaultValue={13} value={fx.diagSpacing} onChange={(v) => updateFx({ diagSpacing: v })} />
        )}

        <PrettySlider label="Linhas Horizontais (Scan)" valueDisplay={`${fx.scanlines}%`} min={0} max={100} defaultValue={0} value={fx.scanlines} onChange={(v) => updateFx({ scanlines: v })} accent="#10b981" />
        {fx.scanlines > 0 && (
          <PrettySlider label="Espaçamento Horizontal" valueDisplay={`${fx.scanSpacing}px`} min={4} max={16} defaultValue={6} value={fx.scanSpacing} onChange={(v) => updateFx({ scanSpacing: v })} accent="#10b981" />
        )}

        <PrettySlider label="Grade Tática (HUD Grid)" valueDisplay={`${fx.techGrid}%`} min={0} max={100} defaultValue={0} value={fx.techGrid} onChange={(v) => updateFx({ techGrid: v })} />
        <PrettySlider label="Mira / Radar Central" valueDisplay={`${fx.hudReticle}%`} min={0} max={100} defaultValue={0} value={fx.hudReticle} onChange={(v) => updateFx({ hudReticle: v })} accent="#10b981" />
        {fx.hudReticle > 0 && <ColorPill label="Cor da Mira" color={fx.hudColor} onChange={(c) => updateFx({ hudColor: c })} />}
      </div>

      <div className="panel-section">
        <span className="studio-label" style={{ color: '#f59e0b' }}>Iluminação, Sombras & Degradê</span>
        <PrettySlider label="Sombra Inferior" valueDisplay={`${fx.bottomShadow}%`} min={0} max={100} defaultValue={78} value={fx.bottomShadow} onChange={(v) => updateFx({ bottomShadow: v })} accent="#10b981" />
        <PrettySlider label="Altura Sombra Inferior" valueDisplay={`${fx.bottomShadowHeight}%`} min={15} max={90} defaultValue={46} value={fx.bottomShadowHeight} onChange={(v) => updateFx({ bottomShadowHeight: v })} accent="#10b981" />
        <PrettySlider label="Sombra Superior" valueDisplay={`${fx.topGradient}%`} min={0} max={100} defaultValue={20} value={fx.topGradient} onChange={(v) => updateFx({ topGradient: v })} />
        <PrettySlider label="Luz Solar (Sunflare)" valueDisplay={`${fx.sunflare}%`} min={0} max={100} defaultValue={0} value={fx.sunflare} onChange={(v) => updateFx({ sunflare: v })} accent="#f59e0b" />
        <PrettySlider label="Degradê Duotone" valueDisplay={`${fx.gradOverlayOpacity}%`} min={0} max={85} defaultValue={8} value={fx.gradOverlayOpacity} onChange={(v) => updateFx({ gradOverlayOpacity: v })} />
        {fx.gradOverlayOpacity > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <ColorPill label="Cor A" color={fx.gradColorA} onChange={(c) => updateFx({ gradColorA: c })} />
            <ColorPill label="Cor B" color={fx.gradColorB} onChange={(c) => updateFx({ gradColorB: c })} />
          </div>
        )}
      </div>

      <div className="panel-section">
        <span className="studio-label">Moldura, Cinema & Granulação</span>
        <PrettySlider label="Barras Cinema (Letterbox)" valueDisplay={`${fx.letterbox}%`} min={0} max={22} defaultValue={0} value={fx.letterbox} onChange={(v) => updateFx({ letterbox: v })} />
        <PrettySlider label="Granulação de Filme" valueDisplay={`${fx.filmGrain}%`} min={0} max={100} defaultValue={0} value={fx.filmGrain} onChange={(v) => updateFx({ filmGrain: v })} />
        <StudioToggle label="Moldura Interna" checked={fx.frameEnabled} onChange={(v) => updateFx({ frameEnabled: v })} />
        {fx.frameEnabled && (
          <>
            <StudioToggle label="Apenas Cantoneiras HUD" checked={fx.frameCornersOnly} onChange={(v) => updateFx({ frameCornersOnly: v })} />
            <ColorPill label="Cor da Moldura" color={fx.frameColor} onChange={(c) => updateFx({ frameColor: c })} />
            <PrettySlider label="Espessura" valueDisplay={`${fx.frameThickness}px`} min={1} max={8} step={0.5} value={fx.frameThickness} onChange={(v) => updateFx({ frameThickness: v })} />
          </>
        )}
      </div>
    </>
  );

  const renderElementsPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <button onClick={() => {
        const id = `txt-${Date.now()}`;
        setLayers((p) => [...p, txt(id, 'Novo Título', 'CLIQUE 2X PARA EDITAR', 50, 50)]);
        setSelectedId(id);
        if (isMobile) setMobileTab('inspector');
      }} className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', background: 'rgba(14,165,233,0.16)', borderColor: '#0ea5e9', color: '#fff' }}>
        <Type size={16} /> Nova Camada de Texto
      </button>

      <button onClick={() => {
        const id = `badge-${Date.now()}`;
        setLayers((p) => [...p, txt(id, 'Pílula Data / Tag', '05 DEZ • 16H', 50, 50, {
          fontFamily: 'Quantico', fontWeight: 700, fontSize: 22, color: '#040B1A', textBgSolid: true, textBgColor: '#FFDF00',
          textBgPadding: 11, textBgRadius: 8, shadow: false, letterSpacing: 3,
        })]);
        setSelectedId(id);
        if (isMobile) setMobileTab('inspector');
      }} className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', background: 'rgba(250,204,21,0.12)', borderColor: 'rgba(250,204,21,0.4)', color: '#fde047' }}>
        <Sparkles size={16} /> Nova Pílula / Data Sólida
      </button>

      <button onClick={() => {
        const id = `glass-${Date.now()}`;
        setLayers((p) => [...p, gls(id, 'Linha / Card Glass', 50, 50, 86, 11)]);
        setSelectedId(id);
        if (isMobile) setMobileTab('inspector');
      }} className="tool-pill" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem' }}>
        <Square size={16} color="#38bdf8" /> Nova Linha / Card Glass
      </button>

      <div className="panel-section">
        <span className="studio-label">Logos & Recortes Oficiais</span>
        {STICKER_PRESETS.map((s, i) => (
          <button key={i} onClick={() => addStickerLayer(s.name, s.src)} className="tool-pill" style={{ justifyContent: 'space-between', padding: '0.58rem 0.7rem' }}>
            <span>{s.name}</span>
            <img src={s.src} alt={s.name} style={{ height: s.previewH, maxWidth: 60, objectFit: 'contain' }} />
          </button>
        ))}
        <label className="tool-pill" style={{ justifyContent: 'center', padding: '0.65rem', borderStyle: 'dashed' }}>
          <Upload size={14} color="#0ea5e9" /> Importar Logo / PNG Externo
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) addStickerLayer(f.name.slice(0, 14), registerObjectUrl(f)); }} style={{ display: 'none' }} />
        </label>
      </div>
    </div>
  );

  const renderInspectorPanel = () => {
    if (!selectedLayer) {
      return (
        <div style={{ padding: '1.75rem 0.6rem', textAlign: 'center', color: '#64748b', fontSize: '0.78rem', lineHeight: 1.5 }}>
          Clique num elemento da arte para personalizar fontes, pesos, cores e efeitos — ou dê <strong>2 cliques num texto</strong> para digitar direto na tela.
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button onClick={() => updateSelectedLayer({ x: 50 })} className="tool-pill" style={{ flex: 1, justifyContent: 'center' }}>Centrar X</button>
          <button onClick={() => updateSelectedLayer({ y: 50 })} className="tool-pill" style={{ flex: 1, justifyContent: 'center' }}>Centrar Y</button>
          <button onClick={() => duplicateLayer(selectedLayer.id)} className="tool-pill" title="Duplicar"><Copy size={14} /></button>
          <button onClick={() => { setLayers((p) => p.filter((l) => l.id !== selectedLayer.id)); setSelectedId(null); }} className="tool-pill" style={{ color: '#ef4444' }}><Trash2 size={14} /></button>
        </div>

        <div className="panel-section">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
            <PrettySlider label="Posição X" valueDisplay={`${selectedLayer.x.toFixed(0)}%`} min={0} max={100} step={0.5} value={selectedLayer.x} onChange={(v) => updateSelectedLayer({ x: v })} />
            <PrettySlider label="Posição Y" valueDisplay={`${selectedLayer.y.toFixed(0)}%`} min={0} max={100} step={0.5} value={selectedLayer.y} onChange={(v) => updateSelectedLayer({ y: v })} />
          </div>
          <PrettySlider label="Opacidade" valueDisplay={`${selectedLayer.opacity ?? 100}%`} min={0} max={100} value={selectedLayer.opacity ?? 100} onChange={(v) => updateSelectedLayer({ opacity: v })} />
          <StudioSelect value={selectedLayer.blendMode || 'source-over'} options={BLEND_OPTIONS} onChange={(val) => updateSelectedLayer({ blendMode: val as GlobalCompositeOperation })} />
        </div>

        {selectedLayer.type === 'text' && (
          <>
            <div className="panel-section">
              <span className="studio-label">Texto & Tipografia ({FONT_OPTIONS.length} Fontes)</span>
              <textarea rows={3} className="studio-input" value={selectedLayer.text || ''} onChange={(e) => updateSelectedLayer({ text: e.target.value })} />
              <StudioSelect value={selectedLayer.fontFamily || 'Plus Jakarta Sans'} options={FONT_OPTIONS} onChange={(val) => updateSelectedLayer({ fontFamily: val })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '0.35rem' }}>
                <StudioSelect
                  value={String(selectedLayer.fontWeight ?? 700)}
                  options={WEIGHT_OPTIONS}
                  onChange={(val) => updateSelectedLayer({ fontWeight: Number(val) })}
                />
                <div style={{ display: 'flex', gap: '0.22rem' }}>
                  <button className={`tool-pill ${selectedLayer.align === 'left' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.4rem 0' }} onClick={() => updateSelectedLayer({ align: 'left' })}><AlignLeft size={13} /></button>
                  <button className={`tool-pill ${selectedLayer.align === 'center' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.4rem 0' }} onClick={() => updateSelectedLayer({ align: 'center' })}><AlignCenter size={13} /></button>
                  <button className={`tool-pill ${selectedLayer.align === 'right' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center', padding: '0.4rem 0' }} onClick={() => updateSelectedLayer({ align: 'right' })}><AlignRight size={13} /></button>
                  <button className={`tool-pill ${selectedLayer.uppercase ? 'active' : ''}`} style={{ padding: '0.4rem 0.4rem' }} onClick={() => updateSelectedLayer({ uppercase: !selectedLayer.uppercase })}>AA</button>
                </div>
              </div>
              <PrettySlider label="Tamanho" valueDisplay={`${selectedLayer.fontSize || 64}px`} min={14} max={380} value={selectedLayer.fontSize || 64} onChange={(v) => updateSelectedLayer({ fontSize: v })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <PrettySlider label="Espaçamento" valueDisplay={`${selectedLayer.letterSpacing || 0}px`} min={0} max={35} value={selectedLayer.letterSpacing || 0} onChange={(v) => updateSelectedLayer({ letterSpacing: v })} />
                <PrettySlider label="Entrelinha" valueDisplay={(selectedLayer.lineHeight ?? 1.06).toFixed(2)} min={0.8} max={2.5} step={0.02} value={selectedLayer.lineHeight ?? 1.06} onChange={(v) => updateSelectedLayer({ lineHeight: v })} />
              </div>
              <PrettySlider label="Inclinar Itálico (Velocidade)" valueDisplay={`${selectedLayer.skewX ?? 0}°`} min={-25} max={25} defaultValue={0} value={selectedLayer.skewX ?? 0} onChange={(v) => updateSelectedLayer({ skewX: v })} accent="#10b981" />
            </div>

            <div className="panel-section">
              <StudioToggle label="Degradê no Texto" checked={!!selectedLayer.useGradient} onChange={(v) => updateSelectedLayer({ useGradient: v })} />
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <ColorPill label="Cor Principal" color={selectedLayer.color || '#FFFFFF'} onChange={(c) => updateSelectedLayer({ color: c })} />
                {selectedLayer.useGradient && <ColorPill label="Cor 2" color={selectedLayer.color2 || '#38BDF8'} onChange={(c) => updateSelectedLayer({ color2: c })} />}
              </div>
            </div>

            <div className="panel-section">
              <span className="studio-label" style={{ color: '#FFDF00' }}>Pílulas, 3D & Profundidade</span>
              <StudioToggle label="Pílula / Selo Sólido" checked={!!selectedLayer.textBgSolid} onChange={(v) => updateSelectedLayer({ textBgSolid: v, textBgGlass: v ? false : selectedLayer.textBgGlass })} />
              {selectedLayer.textBgSolid && (
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-end' }}>
                  <ColorPill label="Cor do Selo" color={selectedLayer.textBgColor || '#FFDF00'} onChange={(c) => updateSelectedLayer({ textBgColor: c })} />
                  <div style={{ flex: 1 }}>
                    <PrettySlider label="Cantos" valueDisplay={`${selectedLayer.textBgRadius ?? 8}px`} min={0} max={99} value={selectedLayer.textBgRadius ?? 8} onChange={(v) => updateSelectedLayer({ textBgRadius: v })} />
                  </div>
                </div>
              )}
              <StudioToggle label="Pílula Glassmorphism" checked={!!selectedLayer.textBgGlass} onChange={(v) => updateSelectedLayer({ textBgGlass: v, textBgSolid: v ? false : selectedLayer.textBgSolid })} />
              <StudioToggle label="Atrás do Avião (Profundidade)" checked={!!selectedLayer.behindSubject} onChange={(v) => updateSelectedLayer({ behindSubject: v })} />
              {selectedLayer.behindSubject && (
                <PrettySlider label="Sensibilidade Recorte" valueDisplay={`${selectedLayer.depthSensitivity ?? 42}%`} min={10} max={85} value={selectedLayer.depthSensitivity ?? 42} onChange={(v) => updateSelectedLayer({ depthSensitivity: v })} />
              )}
              <StudioToggle label="Sombra Sólida 3D" checked={!!selectedLayer.hardShadow} onChange={(v) => updateSelectedLayer({ hardShadow: v })} />
              {selectedLayer.hardShadow && (
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-end' }}>
                  <ColorPill label="Cor 3D" color={selectedLayer.hardShadowColor || '#0033A0'} onChange={(c) => updateSelectedLayer({ hardShadowColor: c })} />
                  <div style={{ flex: 1 }}><PrettySlider label="Offset" valueDisplay={`${selectedLayer.hardShadowOffset ?? 6}px`} min={2} max={18} value={selectedLayer.hardShadowOffset ?? 6} onChange={(v) => updateSelectedLayer({ hardShadowOffset: v })} /></div>
                </div>
              )}
              <StudioToggle label="Arrasto de Movimento" checked={!!selectedLayer.motionTrail} onChange={(v) => updateSelectedLayer({ motionTrail: v })} />
              <StudioToggle label="Feixe Ótico Horizontal" checked={!!selectedLayer.anamorphicStreak} onChange={(v) => updateSelectedLayer({ anamorphicStreak: v })} />
              <StudioToggle label="Brilho Néon (Glow)" checked={!!selectedLayer.glow} onChange={(v) => updateSelectedLayer({ glow: v })} />
              <StudioToggle label="Sombra Suave" checked={!!selectedLayer.shadow} onChange={(v) => updateSelectedLayer({ shadow: v })} />
              <PrettySlider label="Contorno Sólido" valueDisplay={`${selectedLayer.strokeWidth || 0}px`} min={0} max={14} value={selectedLayer.strokeWidth || 0} onChange={(v) => updateSelectedLayer({ strokeWidth: v })} />
            </div>
          </>
        )}

        {selectedLayer.type === 'sticker' && (
          <div className="panel-section">
            <span className="studio-label" style={{ color: '#f59e0b' }}>Ajustes da Logomarca / PNG</span>
            <PrettySlider label="Escala" valueDisplay={`${Math.round((selectedLayer.scale || 0.3) * 100)}%`} min={0.05} max={3} step={0.02} value={selectedLayer.scale || 0.3} onChange={(v) => updateSelectedLayer({ scale: v })} accent="#f59e0b" />
            <PrettySlider label="Arredondamento" valueDisplay={`${selectedLayer.borderRadius ?? 0}px`} min={0} max={200} value={selectedLayer.borderRadius ?? 0} onChange={(v) => updateSelectedLayer({ borderRadius: v })} accent="#f59e0b" />
            <StudioToggle label="Sombra Projetada" checked={selectedLayer.shadow !== false} onChange={(v) => updateSelectedLayer({ shadow: v })} />
          </div>
        )}

        {selectedLayer.type === 'glass' && (
          <div className="panel-section">
            <PrettySlider label="Largura" valueDisplay={`${selectedLayer.boxWidth ?? 80}%`} min={6} max={100} step={0.5} value={selectedLayer.boxWidth ?? 80} onChange={(v) => updateSelectedLayer({ boxWidth: v })} />
            <PrettySlider label="Altura" valueDisplay={`${selectedLayer.boxHeight ?? 22}%`} min={4} max={100} step={0.5} value={selectedLayer.boxHeight ?? 22} onChange={(v) => updateSelectedLayer({ boxHeight: v })} />
            <PrettySlider label="Arredondamento" valueDisplay={`${selectedLayer.borderRadius ?? 18}px`} min={0} max={80} value={selectedLayer.borderRadius ?? 18} onChange={(v) => updateSelectedLayer({ borderRadius: v })} />
            <PrettySlider label="Desfoque (Blur)" valueDisplay={`${selectedLayer.glassBlur ?? 20}px`} min={0} max={40} value={selectedLayer.glassBlur ?? 20} onChange={(v) => updateSelectedLayer({ glassBlur: v })} />
            <PrettySlider label="Opacidade Vidro" valueDisplay={`${selectedLayer.glassOpacity ?? 60}%`} min={5} max={94} value={selectedLayer.glassOpacity ?? 60} onChange={(v) => updateSelectedLayer({ glassOpacity: v })} />
            <ColorPill label="Cor do Vidro" color={selectedLayer.glassTint || '#060D1B'} onChange={(c) => updateSelectedLayer({ glassTint: c })} />
          </div>
        )}
      </div>
    );
  };

  const renderLayersList = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
      {[...layers].reverse().map((layer) => (
        <div
          key={layer.id}
          onClick={() => { setEditingTextId(null); setSelectedId(layer.id); if (isMobile) setMobileTab('inspector'); }}
          className={`layer-row ${selectedId === layer.id ? 'sel' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
            {layer.type === 'text' ? <Type size={13} color="#0ea5e9" /> : layer.type === 'glass' ? <Square size={13} color="#38bdf8" /> : <ImageIcon size={13} color="#f59e0b" />}
            <span style={{ fontSize: '0.76rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: layer.visible ? '#f8fafc' : '#64748b' }}>
              {layer.type === 'text' ? (layer.text?.split('\n')[0] || layer.name) : layer.name}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
            <button onClick={(e) => { e.stopPropagation(); moveLayerOrder(layer.id, 'up'); }} className="icon-mini"><ChevronUp size={13} /></button>
            <button onClick={(e) => { e.stopPropagation(); moveLayerOrder(layer.id, 'down'); }} className="icon-mini"><ChevronDown size={13} /></button>
            <button onClick={(e) => { e.stopPropagation(); setLayers((p) => p.map((l) => (l.id === layer.id ? { ...l, visible: !l.visible } : l))); }} className="icon-mini">
              {layer.visible ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setLayers((p) => p.filter((l) => l.id !== layer.id)); if (selectedId === layer.id) setSelectedId(null); }} className="icon-mini" style={{ color: '#ef4444' }}>
              <Trash2 size={13} />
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
          width: 100%; background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.12);
          color: #f8fafc; padding: 0.52rem 0.7rem; border-radius: 9px; font-size: 0.8rem; outline: none;
        }
        .studio-input:focus { border-color: #0ea5e9; }

        .studio-label {
          font-size: 0.66rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em;
          font-weight: 600; margin-bottom: 0.25rem; display: flex; justify-content: space-between; align-items: center;
        }
        .slider-badge {
          color: #f8fafc; font-size: 0.66rem; background: rgba(255,255,255,0.07);
          padding: 1px 6px; border-radius: 5px; font-variant-numeric: tabular-nums;
        }
        .pretty-range {
          -webkit-appearance: none; appearance: none; width: 100%; height: 7px;
          border-radius: 999px; outline: none; cursor: pointer; margin: 2px 0;
        }
        .pretty-range::-webkit-slider-thumb {
          -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%;
          background: #fff; border: 2.5px solid #0ea5e9; cursor: grab;
        }
        .studio-toggle {
          display: flex; align-items: center; justify-content: space-between; padding: 0.44rem 0.65rem;
          border-radius: 10px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.07); cursor: pointer;
        }
        .studio-toggle.on { background: rgba(14,165,233,0.12); border-color: rgba(14,165,233,0.38); }
        .toggle-track { width: 34px; height: 18px; border-radius: 999px; background: rgba(255,255,255,0.15); position: relative; transition: 0.2s; }
        .studio-toggle.on .toggle-track { background: #0ea5e9; }
        .toggle-thumb { width: 12px; height: 12px; border-radius: 50%; background: #fff; position: absolute; top: 3px; left: 3px; transition: 0.2s; }
        .studio-toggle.on .toggle-thumb { left: 19px; }

        .studio-select-btn {
          width: 100%; background: rgba(15,23,42,0.8); border: 1px solid rgba(255,255,255,0.12);
          color: #f8fafc; border-radius: 9px; font-size: 0.78rem; display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; cursor: pointer;
        }
        .studio-select-menu {
          position: absolute; top: calc(100% + 5px); left: 0; right: 0; max-height: 260px; overflow-y: auto;
          background: #0b0f19; border: 1px solid rgba(14,165,233,0.4); border-radius: 10px; padding: 0.3rem; box-shadow: 0 16px 36px rgba(0,0,0,0.75);
          display: flex; flex-direction: column; gap: 2px;
        }
        .studio-select-opt {
          background: transparent; border: none; color: #e2e8f0; padding: 0.48rem 0.6rem; border-radius: 7px;
          font-size: 0.8rem; text-align: left; cursor: pointer; display: flex; justify-content: space-between; align-items: center;
        }
        .studio-select-opt:hover, .studio-select-opt.sel { background: rgba(14,165,233,0.18); color: #38bdf8; }

        .color-pill-box {
          display: flex; align-items: center; gap: 0.4rem; background: rgba(0,0,0,0.35);
          border: 1px solid rgba(255,255,255,0.1); border-radius: 9px; padding: 0.26rem 0.45rem;
        }
        .tool-pill {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); color: #cbd5e1;
          padding: 0.42rem 0.7rem; border-radius: 9px; cursor: pointer; font-size: 0.75rem;
          display: inline-flex; align-items: center; gap: 0.35rem; transition: 0.16s;
        }
        .tool-pill:hover { background: rgba(255,255,255,0.09); color: #fff; }
        .tool-pill.active { background: rgba(14,165,233,0.2); border-color: #0ea5e9; color: #fff; }

        .preset-card-btn {
          width: 100%; border: 1px solid rgba(255,255,255,0.08); border-radius: 11px; padding: 0.65rem 0.75rem;
          display: flex; flex-direction: column; align-items: flex-start; gap: 0.26rem; text-align: left; cursor: pointer; transition: 0.15s;
        }
        .preset-card-btn:hover { border-color: rgba(56,189,248,0.55) !important; transform: translateY(-1px); }
        .tpl-chip { font-size: 0.58rem; padding: 2px 6px; border-radius: 6px; background: rgba(255,255,255,0.07); color: #cbd5e1; font-weight: 700; }

        .panel-section {
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.065);
          border-radius: 11px; padding: 0.72rem; display: flex; flex-direction: column; gap: 0.6rem;
        }
        .gallery-thumb { aspect-ratio: 1/1; border-radius: 8px; overflow: hidden; cursor: pointer; border: 1px solid rgba(255,255,255,0.1); }
        .gallery-thumb.sel { border: 2px solid #0ea5e9; }
        .layer-row {
          display: flex; align-items: center; justify-content: space-between; padding: 0.45rem 0.58rem;
          border-radius: 8px; cursor: pointer; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05);
        }
        .layer-row.sel { background: rgba(14,165,233,0.16); border-color: rgba(14,165,233,0.55); }
        .icon-mini { background: none; border: none; color: #94a3b8; cursor: pointer; padding: 2px; display: inline-flex; }
        .studio-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .studio-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 99px; }
      `}</style>

      <header style={{
        minHeight: isMobile ? '50px' : '56px', background: '#0b0f19', borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: isMobile ? '0.35rem 0.65rem' : '0 1rem', gap: '0.5rem', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
          <button onClick={() => navigate('/intranet')} className="tool-pill" style={{ padding: '0.38rem 0.6rem' }}>
            <ArrowLeft size={15} /> {!isMobile && 'Workspace'}
          </button>
          <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: isMobile ? '0.88rem' : '0.98rem', letterSpacing: '0.04em' }}>
            EDAFS <span style={{ color: '#FFDF00' }}>STUDIO</span>
          </span>
        </div>

        <div className="studio-scroll" style={{ display: 'flex', gap: '0.3rem', overflowX: 'auto' }}>
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button key={key} className={`tool-pill ${preset === key ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => { setEditingTextId(null); setPreset(key); }}>
              <span>{isMobile || isCompactDesktop ? PRESETS[key].shortLabel : PRESETS[key].label}</span>
              {!isMobile && !isCompactDesktop && <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>{PRESETS[key].sub}</span>}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
          <button
            onClick={handleGenerateRandomTemplate}
            className="tool-pill"
            style={{ borderColor: 'rgba(255,223,0,0.38)', color: '#fde047' }}
            title="Gerar Template Randomizado"
          >
            <Dices size={14} /> {!isMobile && 'Randomizar'}
          </button>

          <button className={`tool-pill ${showSafeGuides ? 'active' : ''}`} onClick={() => setShowSafeGuides(!showSafeGuides)} title="Guias">
            <Grid size={14} /> {!isMobile && !isCompactDesktop && 'Guias'}
          </button>

          {!isMobile && <StudioSelect compact value={exportScale} options={QUALITY_OPTIONS} onChange={setExportScale} />}

          <button onClick={handleExportPNG} disabled={isExporting} style={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', color: '#fff', border: 'none',
            padding: isMobile ? '0.42rem 0.7rem' : '0.48rem 0.95rem', borderRadius: '9px', fontSize: '0.78rem',
            fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap',
          }}>
            <Download size={14} /> {isExporting ? 'Gerando...' : isMobile ? 'Baixar' : 'Exportar PNG'}
          </button>
        </div>
      </header>

      {!isMobile ? (
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <aside style={{ width: sidebarW, flexShrink: 0, background: '#0b0f19', borderRight: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '0.45rem', gap: '0.25rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <button className={`tool-pill ${activeLeftTab === 'templates' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.4rem 0.1rem', fontSize: '0.7rem' }} onClick={() => setActiveLeftTab('templates')}><Sparkles size={12} /> 60 Modelos</button>
              <button className={`tool-pill ${activeLeftTab === 'bg' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.4rem 0.1rem', fontSize: '0.7rem' }} onClick={() => setActiveLeftTab('bg')}><ImageIcon size={12} /> Foto</button>
              <button className={`tool-pill ${activeLeftTab === 'overlays' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.4rem 0.1rem', fontSize: '0.7rem' }} onClick={() => setActiveLeftTab('overlays')}><Wand2 size={12} /> Linhas/FX</button>
              <button className={`tool-pill ${activeLeftTab === 'elements' ? 'active' : ''}`} style={{ justifyContent: 'center', padding: '0.4rem 0.1rem', fontSize: '0.7rem' }} onClick={() => setActiveLeftTab('elements')}><Plus size={12} /> Inserir</button>
            </div>
            <div className="studio-scroll" style={{ padding: '0.8rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {activeLeftTab === 'templates' && renderTemplatesPanel()}
              {activeLeftTab === 'bg' && renderBgPanel()}
              {activeLeftTab === 'overlays' && renderOverlaysPanel()}
              {activeLeftTab === 'elements' && renderElementsPanel()}
            </div>
          </aside>

          <main
            onDragOver={(e) => { e.preventDefault(); setIsDropHover(true); }}
            onDragLeave={() => setIsDropHover(false)}
            onDrop={(e) => {
              e.preventDefault(); setIsDropHover(false);
              const f = e.dataTransfer.files?.[0];
              if (!f || !f.type.startsWith('image/')) return;
              const url = registerObjectUrl(f);
              if (e.shiftKey) addStickerLayer(f.name.slice(0, 14), url);
              else { setBgSrc(url); setBgScale(1); setBgOffsetX(0); setBgOffsetY(0); }
            }}
            style={{
              flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: isCompactDesktop ? '0.75rem' : '1.15rem',
              background: isDropHover ? 'radial-gradient(circle, rgba(14,165,233,0.2) 0%, #05070c 100%)' : 'radial-gradient(circle, #111827 0%, #05070c 100%)',
              overflow: 'hidden',
            }}
          >
            <div ref={artboardWrapRef} style={{
              position: 'relative', maxHeight: 'calc(100dvh - 108px)', maxWidth: '100%',
              aspectRatio: `${currentSpec.width} / ${currentSpec.height}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 22px 55px rgba(0,0,0,0.85)', border: '1px solid rgba(255,255,255,0.12)',
            }}>
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => setDragState(null)}
                onDoubleClick={handleDoubleClick}
                onWheel={(e) => { if (!editingTextId) { e.preventDefault(); setBgScale((p) => Math.max(0.6, Math.min(3, Number((p + (e.deltaY < 0 ? 0.05 : -0.05)).toFixed(2))))); } }}
                style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: dragState ? 'grabbing' : hoverCursor, touchAction: 'none', display: 'block' }}
              />
              {editingLayer && (
                <textarea
                  ref={inlineTextareaRef}
                  value={editingLayer.text || ''}
                  onChange={(e) => setLayers((p) => p.map((l) => (l.id === editingLayer.id ? { ...l, text: e.target.value } : l)))}
                  onBlur={() => setEditingTextId(null)}
                  onKeyDown={(e) => { if (e.key === 'Escape') setEditingTextId(null); }}
                  rows={Math.max(1, (editingLayer.text || '').split('\n').length)}
                  style={{
                    position: 'absolute', left: `${editingLayer.x}%`, top: `${editingLayer.y}%`,
                    transform: editingLayer.align === 'left' ? 'translate(0,-50%)' : editingLayer.align === 'right' ? 'translate(-100%,-50%)' : 'translate(-50%,-50%)',
                    width: '86%', background: 'rgba(3,7,18,0.85)', border: '2px solid #0ea5e9', borderRadius: '8px',
                    outline: 'none', resize: 'none', padding: '6px 10px', color: '#fff',
                    fontFamily: `"${editingLayer.fontFamily || 'Plus Jakarta Sans'}", sans-serif`,
                    fontWeight: editingLayer.fontWeight ?? 700,
                    fontSize: `${Math.max(13, (editingLayer.fontSize ?? 64) * scaleDisplayFactor)}px`,
                    textAlign: editingLayer.align || 'center', zIndex: 30,
                  }}
                />
              )}
            </div>
            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', fontSize: '0.68rem', color: '#64748b' }}>
              <span><Keyboard size={11} style={{ verticalAlign: 'middle' }} /> <strong>2x Clique:</strong> Editar Texto</span>
              <span><strong>Scroll:</strong> Zoom Fundo</span>
              <span><strong>Ctrl+D:</strong> Duplicar</span>
            </div>
          </main>

          <aside style={{ width: sidebarW, flexShrink: 0, background: '#0b0f19', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="studio-scroll" style={{ padding: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.08)', flex: 1, overflowY: 'auto' }}>
              <span className="studio-label" style={{ marginBottom: '0.5rem' }}>Propriedades</span>
              {renderInspectorPanel()}
            </div>
            <div style={{ height: isCompactDesktop ? '185px' : '210px', flexShrink: 0, padding: '0.75rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span className="studio-label"><span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Layers size={12} color="#0ea5e9" /> Camadas ({layers.length})</span></span>
              <div className="studio-scroll" style={{ overflowY: 'auto', flex: 1 }}>{renderLayersList()}</div>
            </div>
          </aside>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={{ height: '40dvh', minHeight: '210px', background: '#070b14', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem', flexShrink: 0 }}>
            <div ref={artboardWrapRef} style={{ position: 'relative', maxHeight: '100%', maxWidth: '100%', aspectRatio: `${currentSpec.width} / ${currentSpec.height}`, display: 'flex' }}>
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => setDragState(null)}
                onDoubleClick={handleDoubleClick}
                style={{ width: '100%', height: '100%', objectFit: 'contain', touchAction: 'none' }}
              />
            </div>
          </div>

          <div className="studio-scroll" style={{ display: 'flex', gap: '0.3rem', padding: '0.45rem 0.6rem', background: '#0b0f19', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.06)', overflowX: 'auto', flexShrink: 0 }}>
            <button className={`tool-pill ${mobileTab === 'templates' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('templates')}><Sparkles size={13} /> 60 Modelos</button>
            <button className={`tool-pill ${mobileTab === 'inspector' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('inspector')}><Sliders size={13} /> Editar</button>
            <button className={`tool-pill ${mobileTab === 'bg' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('bg')}><ImageIcon size={13} /> Foto</button>
            <button className={`tool-pill ${mobileTab === 'overlays' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('overlays')}><Wand2 size={13} /> Linhas/FX</button>
            <button className={`tool-pill ${mobileTab === 'elements' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('elements')}><Plus size={13} /> Inserir</button>
            <button className={`tool-pill ${mobileTab === 'layers' ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={() => setMobileTab('layers')}><Layers size={13} /> Camadas ({layers.length})</button>
          </div>

          <div className="studio-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', background: '#090d16', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {mobileTab === 'templates' && renderTemplatesPanel()}
            {mobileTab === 'inspector' && renderInspectorPanel()}
            {mobileTab === 'bg' && renderBgPanel()}
            {mobileTab === 'overlays' && renderOverlaysPanel()}
            {mobileTab === 'elements' && renderElementsPanel()}
            {mobileTab === 'layers' && renderLayersList()}
          </div>
        </div>
      )}
    </div>
  );
}