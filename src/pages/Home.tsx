"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import {
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp, CheckCircle2, Calendar,
  X, ShieldCheck, Shield, FileText, AlertTriangle, Cookie,
  Play, Camera, History, Link2, Share2, Check,
  ExternalLink, Plane, LayoutGrid, Plus, ClipboardCheck, ArrowRight,
  RefreshCw, Lock, Menu, Mail
} from 'lucide-react';

import { collection, onSnapshot, addDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

import Footer from './Footer';

import logoImage from '../images/logo.png';
import faviconImage from '../images/favicon.png';
import pilotoImg from '../images/piloto.png';
import a29TopDown from '../images/a-29.png';
import socialCoverImg from '../images/1.jpg';
import heroA291 from '../images/voo2.jpg';

import site1Png from '../images/site1.png';
import site2Png from '../images/site2.png';
import site3Png from '../images/site3.png';

import heroImg1Jpg from '../images/img1.jpg';
import heroImg2Jpg from '../images/img2.jpg';
import heroImg3Jpg from '../images/img3.jpg';
import heroImg4Jpg from '../images/img4.jpg';
import heroImg5Jpg from '../images/img5.jpg';
import heroImg6Jpg from '../images/img6.jpg';
import heroImg7Jpg from '../images/img7.jpg';

import tucano6jpeg from '../images/tucano6.jpeg';
import heroTucano8Jpg from '../images/tucano8.jpg';
import tucano8png from '../images/tucano8.png';
import tucano9png from '../images/tucano9.png';
import tucano10png from '../images/tucano10.png';
import tucano11png from '../images/tucano11.png';
import tucano12png from '../images/tucano12.png';
import tucano13png from '../images/tucano13.png';
import tucano14png from '../images/tucano14.png';
import tucano15png from '../images/tucano15.png';
import heroTucano16 from '../images/tucano16.jpg';
import tucano17jpg from '../images/tucano17.jpg';

import img1 from '../images/1.png';
import img2 from '../images/2.png';
import img3 from '../images/3.png';
import img4 from '../images/4.png';
import img5 from '../images/5.png';
import img6 from '../images/6.png';
import img7 from '../images/7.png';
import img8 from '../images/8.png';
import img9 from '../images/9.png';

const orbitronHeroUrl = new URL('../fonts/orbitron-2.otf', import.meta.url).href;
const stratumBoldUrl = new URL('../fonts/stratumbold.otf', import.meta.url).href;
const regularFontUrl = new URL('../fonts/regular.otf', import.meta.url).href;

const SEO_TITLE = "EDAFS | Esquadrilha da Fumaça no Flight Simulator";
const SEO_DESCRIPTION = "Conheça o EDAFS, a Esquadrilha da Fumaça no Microsoft Flight Simulator 2024. Acompanhe nossa agenda de demonstrações aéreas, nossos pilotos e participe das nossas exibições.";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@fumacavirtualmsfs";
const YOUTUBE_SUBSCRIBE_URL = "https://www.youtube.com/@fumacavirtualmsfs?sub_confirmation=1";
const INSTAGRAM_URL = "https://www.instagram.com/eda.msfs/";
const CONTACT_EMAIL = "mailto:fumacavirtualmfs@gmail.com";

const DEMO_REQUEST_CACHE_KEY = "edafs_demo_request_sent_v1";

const HERO_SLIDE_DURATION_MS = 10000;
const AGENDA_GLOBAL_PER_PAGE = 12;
const AGENDA_MONTH_PER_PAGE = 3;
const SOLICITACOES_PER_PAGE = 6;
const NOTICIAS_PER_PAGE = 3;
const VIDEOS_PER_PAGE = 2;
const GALERIA_PER_PAGE = 6;
const MESES_PT = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

const FAQ_SOBRE_ITEMS = [
  {
    id: 'sobre-nos',
    pergunta: 'Sobre Nós',
    resposta: 'O EDAFS reproduz com fidelidade técnica a rotina e as demonstrações aéreas da Esquadrilha da Fumaça no ambiente virtual, aplicando briefing detalhado, fonia padronizada e referências reais de voo em formação com sete aeronaves.'
  },
  {
    id: 'onde-simulamos',
    pergunta: 'Onde simulamos',
    resposta: 'Nossos treinamentos e exibições oficiais acontecem em multiplayer no Microsoft Flight Simulator 2024, operando o Embraer A-29B Super Tucano desenvolvido pela RPSIMULATIONS.'
  },
  {
    id: 'idade-minima',
    pergunta: 'Qual a idade mínima para fazer parte',
    resposta: 'A idade mínima para ingressar no EDAFS e participar dos nossos processos seletivos é de 17 anos completos.'
  }
];

export const HERO_ASSET_PRESETS: Record<string, string> = {
  'preset:site1': site1Png,
  'preset:site2': site2Png,
  'preset:site3': site3Png,
  'preset:voo2': heroA291,
  'preset:img1': heroImg1Jpg,
  'preset:img2': heroImg2Jpg,
  'preset:img3': heroImg3Jpg,
  'preset:img4': heroImg4Jpg,
  'preset:img5': heroImg5Jpg,
  'preset:img6': heroImg6Jpg,
  'preset:img7': heroImg7Jpg,
  'preset:tucano16': heroTucano16,
  'preset:tucano17': tucano17jpg,
};

const ESTADOS_BR = [
  { uf: 'AC', nome: 'Acre' },
  { uf: 'AL', nome: 'Alagoas' },
  { uf: 'AP', nome: 'Amapá' },
  { uf: 'AM', nome: 'Amazonas' },
  { uf: 'BA', nome: 'Bahia' },
  { uf: 'CE', nome: 'Ceará' },
  { uf: 'DF', nome: 'Distrito Federal' },
  { uf: 'ES', nome: 'Espírito Santo' },
  { uf: 'GO', nome: 'Goiás' },
  { uf: 'MA', nome: 'Maranhão' },
  { uf: 'MT', nome: 'Mato Grosso' },
  { uf: 'MS', nome: 'Mato Grosso do Sul' },
  { uf: 'MG', nome: 'Minas Gerais' },
  { uf: 'PA', nome: 'Pará' },
  { uf: 'PB', nome: 'Paraíba' },
  { uf: 'PR', nome: 'Paraná' },
  { uf: 'PE', nome: 'Pernambuco' },
  { uf: 'PI', nome: 'Piauí' },
  { uf: 'RJ', nome: 'Rio de Janeiro' },
  { uf: 'RN', nome: 'Rio Grande do Norte' },
  { uf: 'RS', nome: 'Rio Grande do Sul' },
  { uf: 'RO', nome: 'Rondônia' },
  { uf: 'RR', nome: 'Roraima' },
  { uf: 'SC', nome: 'Santa Catarina' },
  { uf: 'SP', nome: 'São Paulo' },
  { uf: 'SE', nome: 'Sergipe' },
  { uf: 'TO', nome: 'Tocantins' },
];

export interface HeroSlideConfig {
  id?: string;
  url: string;
  ativo?: boolean;
  ordem?: number;
  titulo?: string;
}

interface Piloto {
  id?: string;
  posicao: string;
  nome: string;
  nomeVisivel?: string;
  cidade?: string;
  uf?: string;
  oculto?: boolean;
  plataforma?: string;
  idade?: number;
  descricao?: string;
  ocultarBio?: boolean;
  simulador?: string;
  patente?: string;
  ocultarSimulador?: boolean;
}

interface Demonstracao {
  id?: string;
  cidade: string;
  coordsText: string;
  lat: number;
  lng: number;
  status: string;
  cssClass: string;
  dataHora: string;
  tipo: string;
  plataforma?: string;
  ocultarSimulador?: boolean;
}

interface SolicitacaoItem {
  id?: string;
  cidade: string;
  estado?: string;
  aeroportoApoio?: string;
  dataDesejada?: string;
  status?: string;
  timestamp: number;
}

interface Video {
  id?: string;
  url: string;
  ativo?: boolean;
}

interface NoticiaItem {
  id?: string;
  categoria: string;
  data: string;
  titulo: string;
  resumo: string;
  conteudo: string;
  imagem: string;
  autor?: string;
  linkExterno?: string;
  ordemTimestamp: number;
}

const resolveHeroImageSource = (raw?: string | null): string => {
  if (!raw) return '';
  const clean = String(raw).trim();
  if (!clean) return '';
  if (HERO_ASSET_PRESETS[clean]) return HERO_ASSET_PRESETS[clean];
  return clean;
};

const extractHeroSlidesFromConfig = (docData: any): string[] => {
  if (!docData) return [];

  const rawList = docData.heroSlides || docData.heroImages || docData.slidesHero;
  if (Array.isArray(rawList) && rawList.length > 0) {
    const normalized: Array<{ url: string; ordem: number }> = [];
    rawList.forEach((entry: any, idx: number) => {
      if (typeof entry === 'string') {
        const resolved = resolveHeroImageSource(entry);
        if (resolved) normalized.push({ url: resolved, ordem: idx });
      } else if (entry && typeof entry === 'object' && entry.ativo !== false) {
        const candidate = resolveHeroImageSource(entry.url || entry.imagem || entry.imageUrl || entry.src || entry.preset);
        if (candidate) {
          normalized.push({
            url: candidate,
            ordem: typeof entry.ordem === 'number' ? entry.ordem : idx,
          });
        }
      }
    });
    normalized.sort((a, b) => a.ordem - b.ordem);
    if (normalized.length > 0) return normalized.map(item => item.url);
  }

  const numberedSlots = [
    docData.heroImage1,
    docData.heroImage2,
    docData.heroImage3,
    docData.heroImage4,
    docData.heroImage5,
  ]
    .map(resolveHeroImageSource)
    .filter(Boolean);

  if (numberedSlots.length > 0) return numberedSlots;

  if (docData.headerImageUrl) {
    const legacy = resolveHeroImageSource(docData.headerImageUrl);
    if (legacy) return [legacy, site2Png, site3Png];
  }

  return [];
};

const normalizeTextSearch = (str: string) =>
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const matchEstadoInput = (raw: string): { uf: string; nome: string } | null => {
  const q = normalizeTextSearch(raw);
  if (!q) return null;
  const exactUf = ESTADOS_BR.find(e => e.uf.toLowerCase() === q);
  if (exactUf) return exactUf;
  const exactNome = ESTADOS_BR.find(e => normalizeTextSearch(e.nome) === q);
  if (exactNome) return exactNome;
  const formattedMatch = ESTADOS_BR.find(
    e => normalizeTextSearch(`${e.uf} - ${e.nome}`) === q || normalizeTextSearch(`${e.nome} - ${e.uf}`) === q
  );
  return formattedMatch || null;
};

const WhatsAppSvg = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

const FacebookSvg = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramSvg = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YouTubeSvg = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0, display: 'block' }}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const formatCidadeEstado = (raw?: string, ufSeparate?: string): string => {
  if (!raw) return '';
  const cleaned = raw.trim().replace(/\s*[-–/]\s*([A-Za-z]{2})$/, (_, uf: string) => ` - ${uf.toUpperCase()}`);
  if (ufSeparate && !/\s-\s[A-Z]{2}$/.test(cleaned)) {
    return `${cleaned} - ${ufSeparate.trim().toUpperCase()}`;
  }
  return cleaned;
};

const formatSolicitacaoStatusLabel = (status?: string): string => {
  const s = (status || '').trim();
  if (!s || s.toLowerCase() === 'pendente') return 'EM ANÁLISE';
  return s.toUpperCase();
};

const formatDateMaskBR = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

const isValidDateBR = (val: string): boolean => {
  const m = val.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return false;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2025) return false;
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
};

const generateMathChallenge = () => {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  return { a, b, sum: a + b };
};

const getRoleByPosicao = (posicao: string) => {
  switch (posicao) {
    case '1': return 'Líder';
    case '2': return 'Ala Direita';
    case '3': return 'Ala Esquerda';
    case '4': return 'Ferrolho';
    case '5': return 'Externa Esquerda';
    case '6': return 'Externa Direita';
    case '7': return 'Isolado';
    default: return `Posição #${posicao}`;
  }
};

const parseEventDate = (dataHoraStr: string) => {
  if (!dataHoraStr) return 0;
  const [datePart] = dataHoraStr.split(' às ');
  const parts = datePart.split('/');
  if (parts.length !== 3) return 0;
  return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 23, 59, 59).getTime();
};

const formatWorkspaceDate = (raw: any): { label: string; timestamp: number } => {
  if (!raw) return { label: 'NOTÍCIA', timestamp: 0 };

  if (typeof raw === 'object' && typeof raw.seconds === 'number') {
    const d = new Date(raw.seconds * 1000);
    return { label: d.toLocaleDateString('pt-BR'), timestamp: d.getTime() };
  }

  if (typeof raw === 'number') {
    const d = new Date(raw);
    return {
      label: isNaN(d.getTime()) ? 'NOTÍCIA' : d.toLocaleDateString('pt-BR'),
      timestamp: isNaN(d.getTime()) ? 0 : d.getTime(),
    };
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    const brMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (brMatch) {
      const ts = new Date(Number(brMatch[3]), Number(brMatch[2]) - 1, Number(brMatch[1])).getTime();
      return { label: trimmed, timestamp: isNaN(ts) ? 0 : ts };
    }
    const parsed = Date.parse(trimmed);
    if (!isNaN(parsed)) {
      return { label: new Date(parsed).toLocaleDateString('pt-BR'), timestamp: parsed };
    }
    return { label: trimmed.toUpperCase(), timestamp: 0 };
  }

  return { label: 'NOTÍCIA', timestamp: 0 };
};

const normalizeWorkspaceNoticia = (id: string, data: any): NoticiaItem | null => {
  if (!data) return null;
  if (data.ativo === false || data.publicado === false || data.oculto === true || data.status === 'Rascunho' || data.status === 'Inativo') {
    return null;
  }

  const titulo = (data.titulo || data.title || data.manchete || '').toString().trim();
  if (!titulo) return null;

  const conteudo = (data.conteudo || data.texto || data.corpo || data.body || data.descricao || data.resumo || '').toString().trim();
  const resumoRaw = (data.resumo || data.subtitulo || data.chamada || data.descricao || conteudo).toString().trim();
  const resumo = resumoRaw.length > 180 ? `${resumoRaw.slice(0, 177)}...` : resumoRaw;

  const imagem = (
    data.imagem || data.imagemUrl || data.imageUrl || data.capa || data.capaUrl ||
    data.banner || data.foto || data.thumbnail || data.urlImagem || ''
  ).toString().trim();

  const categoria = (data.categoria || data.tag || data.tipo || data.secao || 'DESTAQUE').toString().trim().toUpperCase();
  const rawDate = data.dataPublicacao || data.data || data.criadoEm || data.createdAt || data.dataEnvio || data.timestamp;
  const { label: dataFormatada, timestamp } = formatWorkspaceDate(rawDate);
  const ordemManual = typeof data.ordem === 'number' ? -data.ordem : 0;

  return {
    id,
    categoria,
    data: dataFormatada,
    titulo,
    resumo,
    conteudo: conteudo || resumo,
    imagem,
    autor: data.autor ? String(data.autor) : undefined,
    linkExterno: data.link || data.linkExterno || data.url ? String(data.link || data.linkExterno || data.url) : undefined,
    ordemTimestamp: timestamp || ordemManual,
  };
};

const getPatenteAbbr = (patente?: string) => {
  if (patente === 'Capitão Aviador') return 'Cap. Av.';
  if (patente === 'Major Aviador') return 'Maj. Av.';
  if (patente === 'Tenente-Coronel Aviador') return 'Ten. Cel. Av.';
  if (patente === 'Oficial de Relações Públicas') return 'Of. RP';
  return '';
};

const getInitials3 = (name: string) => {
  if (!name) return '';
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return name.substring(0, 3).toUpperCase();
  if (words.length >= 3) return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
  return (words[0].substring(0, 2) + words[1].substring(0, 1)).toUpperCase();
};

const animateWindowScrollTo = (targetY: number, duration = 760) => {
  if (typeof window === 'undefined') return;
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 4) return;

  let startTime: number | null = null;
  const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

  const step = (timestamp: number) => {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + diff * easeOutQuint(progress));
    if (progress < 1) window.requestAnimationFrame(step);
  };

  window.requestAnimationFrame(step);
};

const SectionHeaderEditorial = React.memo(({
  title,
  subtitle,
  rightMenu
}: {
  overline?: string;
  title: string;
  subtitle?: string;
  rightMenu?: React.ReactNode;
}) => (
  <div className="section-header-row noselect reveal-on-scroll">
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', minWidth: 0 }}>
      <h2 className="section-title-comum" style={{ letterSpacing: '-0.01em', color: '#f8fafc', fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)', margin: subtitle ? '0 0 0.42rem 0' : 0, lineHeight: 1.12 }}>
        {title}
      </h2>
      {subtitle && (
        <p style={{ color: '#94a3b8', fontSize: '0.93rem', margin: 0, fontWeight: 400, fontFamily: '"Regular", Arial, sans-serif', lineHeight: 1.6, maxWidth: '580px' }}>
          {subtitle}
        </p>
      )}
    </div>
    {rightMenu && (
      <div className="section-header-right-menu">
        {rightMenu}
      </div>
    )}
  </div>
));

const galeriaImagens = [
  site1Png, site2Png, site3Png,
  heroImg1Jpg, heroImg2Jpg, heroImg3Jpg, heroImg4Jpg, heroImg5Jpg, heroImg6Jpg, heroImg7Jpg,
  heroA291, img1, img2, img3, img4, img5, img6, img7, img8, img9,
  tucano6jpeg, heroTucano8Jpg, tucano8png, tucano9png, tucano10png, tucano11png,
  tucano12png, tucano13png, tucano14png, tucano15png, heroTucano16, tucano17jpg,
  socialCoverImg
];

const legalContent = {
  privacidade: {
    title: "Política de Privacidade",
    subtitle: "Como tratamos as suas informações.",
    body: (
      <>
        <p>Respeitamos a sua privacidade. Este documento explica de forma direta como tratamos as informações enviadas pelo nosso site.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>1. Finalidade das Informações</h4>
        <p>Os dados informados nos formulários destinam-se apenas à avaliação de novos integrantes, agendamento de demonstrações e organização das atividades do grupo. Nenhuma informação é vendida ou repassada a terceiros.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>2. Armazenamento e Segurança</h4>
        <p>As informações ficam armazenadas no Google Firebase, com acesso restrito aos administradores responsáveis pela equipe.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>3. Exclusão de Dados</h4>
        <p>Você pode solicitar a exclusão dos seus dados a qualquer momento por e-mail ou pelo nosso Discord.</p>
      </>
    )
  },
  termos: {
    title: "Termos de Uso",
    subtitle: "Regras de convivência e participação no grupo.",
    body: (
      <>
        <p>A participação nas atividades e canais do EDAFS exige respeito mútuo, organização e espírito de equipe.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>1. Convivência</h4>
        <p>Valorizamos a parceria e o bom relacionamento entre integrantes e convidados. Atitudes desrespeitosas ou ofensivas resultam no desligamento imediato.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>2. Simulação</h4>
        <p>Nossos treinos e apresentações exigem dedicação e uso de cópia original do Microsoft Flight Simulator 2024.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>3. Participação</h4>
        <p>A presença regular nos treinos é essencial para o entrosamento do grupo. Ausências longas sem aviso prévio podem levar o integrante para a reserva.</p>
      </>
    )
  },
  cookies: {
    title: "Política de Cookies",
    subtitle: "Recursos básicos para o funcionamento da página.",
    body: (
      <>
        <p>Utilizamos armazenamento local apenas para garantir que o site funcione corretamente durante a sua visita.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>1. Cookies Essenciais</h4>
        <p>Esses arquivos guardam apenas preferências simples, como a confirmação deste aviso, controle de envio único de solicitações e o login da administração.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>2. Privacidade na Navegação</h4>
        <p>Não utilizamos cookies de anúncios nem rastreadores externos. Sua visita aqui é totalmente privada.</p>
      </>
    )
  },
  disclaimer: {
    title: "Aviso Legal",
    subtitle: "Projeto independente de simulação aérea.",
    body: (
      <>
        <p>O EDAFS é um grupo independente dedicado à simulação de voo no Microsoft Flight Simulator 2024.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>1. Iniciativa sem Fins Lucrativos</h4>
        <p>Todas as nossas atividades têm caráter exclusivamente recreativo e voltado ao entretenimento digital.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>2. Inexistência de Vínculo Oficial</h4>
        <p>Declaramos expressamente que o EDAFS não possui qualquer vínculo, patrocínio ou ligação com a Força Aérea Brasileira (FAB), Ministério da Defesa ou órgãos públicos.</p>
        <h4 style={{ color: '#f8fafc', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 400 }}>3. Propriedade Intelectual</h4>
        <p>As pinturas, aeronaves e nomenclaturas usadas no simulador são uma homenagem à aviação brasileira. Todas as marcas pertencem aos seus respectivos proprietários.</p>
      </>
    )
  }
};

const PilotBioModal = React.memo(({ piloto, onClose }: { piloto: Piloto | null; onClose: () => void }) => {
  if (!piloto) return null;

  const displayName = piloto.nomeVisivel || piloto.nome;
  const hideBioSection = Boolean(piloto.ocultarBio);

  return (
    <div className="modal-overlay active" style={{ zIndex: 100000 }} onClick={onClose}>
      <div
        className="modal-content glass-panel modal-content-pilot"
        style={{
          padding: 0,
          maxWidth: '850px',
          width: '95%',
          position: 'relative',
          overflow: 'hidden',
          animation: 'scaleIn 0.25s ease',
          display: 'flex',
          minHeight: hideBioSection ? '320px' : '420px',
          maxHeight: '90svh',
          borderRadius: '10px',
          border: 'none',
          outline: 'none'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pilot-bg-img" style={{ backgroundImage: `url(${pilotoImg})` }} />

        <button
          onClick={onClose}
          className="nb-icon-btn"
          style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10 }}
          aria-label="Fechar"
        >
          <X size={18} />
        </button>

        <div className="bio-container-content" style={{ position: 'relative', zIndex: 1, padding: '2.85rem', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', marginLeft: 'auto', maxWidth: '650px', overflowY: 'auto' }}>
          <div className="bio-header" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.75rem' }}>
            <span style={{
              fontSize: '2.4rem',
              fontFamily: '"PosicaoFont", sans-serif',
              background: 'linear-gradient(135deg, #fde047 0%, #d97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              letterSpacing: '0.05em',
              flexShrink: 0
            }}>
              {getInitials3(displayName)}
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', minWidth: 0 }}>
              <h3 style={{ margin: 0, fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: '#ffffff', fontWeight: 400, lineHeight: 1.15 }}>
                {displayName}
              </h3>
              <span style={{ color: '#38bdf8', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '0.14em', fontSize: '0.8rem', display: 'block', marginTop: '6px' }}>
                {piloto.patente ? `${piloto.patente} • ` : ''}Fumaça #{piloto.posicao}
              </span>
            </div>
          </div>

          <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(56,189,248,0.35) 0%, transparent 100%)', marginBottom: '1.75rem' }} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2.25rem', textAlign: 'left', marginBottom: hideBioSection ? 0 : '1.75rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Idade</span>
              <div style={{ color: '#f8fafc', marginTop: '4px', fontSize: '1.05rem' }}>{piloto.idade || '--'} anos</div>
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Localidade</span>
              <div style={{ color: '#f8fafc', marginTop: '4px', fontSize: '1.05rem' }}>{piloto.cidade || '--'} {piloto.uf ? `- ${piloto.uf}` : ''}</div>
            </div>
            {!piloto.ocultarSimulador && (
              <div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Simulador</span>
                <div style={{ color: '#f8fafc', marginTop: '4px', fontSize: '1.05rem' }}>MSFS 2024</div>
              </div>
            )}
          </div>

          {!hideBioSection && (
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.72rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'block', marginBottom: '0.5rem' }}>Perfil do Piloto</span>
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem', lineHeight: 1.75, textAlign: 'justify' }}>
                {piloto.descricao?.trim() || 'Integrante da Esquadrilha da Fumaça no Flight Simulator (EDAFS). A biografia completa deste piloto estará disponível em breve.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default function Home() {
  const navigate = useNavigate();

  const [isAppLoading, setIsAppLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(1);

  const [cookiesAccepted, setCookiesAccepted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('edafs_cookies_accepted') === 'true';
    }
    return false;
  });

  const [activeSection, setActiveSection] = useState('top');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isNavPinned, setIsNavPinned] = useState(false);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>('sobre-nos');

  const [pilotoViewMode, setPilotoViewMode] = useState<'formacao' | 'cards'>('cards');
  const [activeCardPos, setActiveCardPos] = useState<string | null>(null);
  const [cardsColsCount, setCardsColsCount] = useState(3);

  const [agendaTab, setAgendaTab] = useState<'proximas' | 'historico' | 'solicitar'>('proximas');
  const [midiaTab, setMidiaTab] = useState<'videos' | 'galeria' | 'youtube'>('galeria');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [activeSlotPos, setActiveSlotPos] = useState<string | null>(null);

  const [agendaPage, setAgendaPage] = useState(1);
  const [solicitacoesPage, setSolicitacoesPage] = useState(1);
  const [collapsedMonths, setCollapsedMonths] = useState<Record<string, boolean>>({});
  const [monthPages, setMonthPages] = useState<Record<string, number>>({});

  const [noticiaPage, setNoticiaPage] = useState(1);
  const [videoPage, setVideoPage] = useState(1);
  const [galeriaPage, setGaleriaPage] = useState(1);

  const [shareToast, setShareToast] = useState<string | null>(null);
  const [copiedNewsId, setCopiedNewsId] = useState<string | null>(null);

  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [activeLegalTab, setActiveLegalTab] = useState<'privacidade' | 'termos' | 'cookies' | 'disclaimer'>('privacidade');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  const [dbPilotos, setDbPilotos] = useState<Piloto[]>([]);
  const [selectedPiloto, setSelectedPiloto] = useState<Piloto | null>(null);

  const [dbDemonstracoes, setDbDemonstracoes] = useState<Demonstracao[]>([]);
  const [dbSolicitacoes, setDbSolicitacoes] = useState<SolicitacaoItem[]>([]);
  const [dbVideos, setDbVideos] = useState<Video[]>([]);
  const [dbNoticias, setDbNoticias] = useState<NoticiaItem[]>([]);
  const [selectedNoticia, setSelectedNoticia] = useState<NoticiaItem | null>(null);

  const [alistamentoAberto, setAlistamentoAberto] = useState(false);
  const [solicitacaoAberta, setSolicitacaoAberta] = useState(true);
  const [mostrarNoticiasConfig, setMostrarNoticiasConfig] = useState(true);

  const [configHeroSlides, setConfigHeroSlides] = useState<string[]>([]);
  const [collectionHeroSlides, setCollectionHeroSlides] = useState<string[]>([]);

  const [modalAlistamento, setModalAlistamento] = useState(false);
  const [modalIdadeOpen, setModalIdadeOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const heroStageRef = useRef<HTMLElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const estadoBoxRef = useRef<HTMLDivElement>(null);
  const openedUrlNewsRef = useRef(false);

  const [nomeSobrenome, setNomeSobrenome] = useState('');
  const [idadeCandidato, setIdadeCandidato] = useState('');
  const [discord, setDiscord] = useState('');
  const [possuiFS24, setPossuiFS24] = useState<'sim' | 'nao' | ''>('');
  const [possuiA29, setPossuiA29] = useState<'sim' | 'nao' | ''>('');
  const [experienciaAcrobatica, setExperienciaAcrobatica] = useState('');
  const [disponibilidadeHorarios, setDisponibilidadeHorarios] = useState<'sim' | 'nao' | ''>('');
  const [comoConheceu, setComoConheceu] = useState('');

  const [demoAlreadyRequested, setDemoAlreadyRequested] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return Boolean(localStorage.getItem(DEMO_REQUEST_CACHE_KEY));
    }
    return false;
  });
  const [demoCachedInfo, setDemoCachedInfo] = useState<{ cidade?: string; estado?: string; aeroporto?: string; data?: string } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(DEMO_REQUEST_CACHE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [demoCidade, setDemoCidade] = useState('');
  const [demoEstadoUf, setDemoEstadoUf] = useState('');
  const [demoEstadoQuery, setDemoEstadoQuery] = useState('');
  const [estadoDropdownOpen, setEstadoDropdownOpen] = useState(false);
  const [demoAeroportoApoio, setDemoAeroportoApoio] = useState('');
  const [demoDataDesejada, setDemoDataDesejada] = useState('');
  const [mathChallenge, setMathChallenge] = useState(generateMathChallenge);
  const [mathAnswer, setMathAnswer] = useState('');
  const [isSubmittingDemo, setIsSubmittingDemo] = useState(false);

  const refreshMathCaptcha = useCallback(() => {
    setMathChallenge(generateMathChallenge());
    setMathAnswer('');
  }, []);

  const heroSlides = useMemo(() => {
    if (collectionHeroSlides.length > 0) return collectionHeroSlides;
    if (configHeroSlides.length > 0) return configHeroSlides;
    return [site1Png, site2Png, site3Png];
  }, [collectionHeroSlides, configHeroSlides]);

  useEffect(() => {
    if (heroSlideIndex >= heroSlides.length) {
      setHeroSlideIndex(0);
    }
  }, [heroSlideIndex, heroSlides.length]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const nextIdx = (heroSlideIndex + 1) % heroSlides.length;
    const preload = new Image();
    preload.src = heroSlides[nextIdx];
  }, [heroSlideIndex, heroSlides]);

  useEffect(() => {
    const updateColumns = () => {
      if (typeof window === 'undefined') return;
      const next = window.innerWidth <= 680 ? 1 : window.innerWidth <= 1020 ? 2 : 3;
      setCardsColsCount(prev => (prev === next ? prev : next));
    };
    updateColumns();
    window.addEventListener('resize', updateColumns, { passive: true });
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setTimeout(() => {
      setHeroSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, HERO_SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [heroSlideIndex, heroSlides.length]);

  const filteredEstadosOptions = useMemo(() => {
    const q = normalizeTextSearch(demoEstadoQuery);
    if (!q) return ESTADOS_BR;
    const matchedExact = matchEstadoInput(demoEstadoQuery);
    if (matchedExact && demoEstadoUf === matchedExact.uf && demoEstadoQuery === `${matchedExact.uf} - ${matchedExact.nome}`) {
      return ESTADOS_BR;
    }
    return ESTADOS_BR.filter(
      e => e.uf.toLowerCase().includes(q) || normalizeTextSearch(e.nome).includes(q)
    );
  }, [demoEstadoQuery, demoEstadoUf]);

  const handleSelectEstadoOption = useCallback((uf: string, nome: string) => {
    setDemoEstadoUf(uf);
    setDemoEstadoQuery(`${uf} - ${nome}`);
    setEstadoDropdownOpen(false);
  }, []);

  const handleEstadoInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDemoEstadoQuery(val);
    setEstadoDropdownOpen(true);
    const matched = matchEstadoInput(val);
    setDemoEstadoUf(matched ? matched.uf : '');
  };

  const handleEstadoInputBlur = () => {
    setTimeout(() => {
      const matched = matchEstadoInput(demoEstadoQuery);
      if (matched) {
        setDemoEstadoUf(matched.uf);
        setDemoEstadoQuery(`${matched.uf} - ${matched.nome}`);
      } else if (!demoEstadoUf) {
        setDemoEstadoQuery('');
      }
      setEstadoDropdownOpen(false);
    }, 150);
  };

  const showShareFeedback = useCallback((msg: string) => {
    setShareToast(msg);
    setTimeout(() => setShareToast(null), 3200);
  }, []);

  const getNoticiaShareUrl = (noticia: NoticiaItem) => {
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return noticia.id ? `${base}?noticia=${encodeURIComponent(noticia.id)}#noticias` : `${base}#noticias`;
  };

  const handleOpenNoticia = useCallback((item: NoticiaItem) => {
    setSelectedNoticia(item);
    if (typeof window !== 'undefined' && item.id) {
      window.history.replaceState({}, '', `${window.location.pathname}?noticia=${encodeURIComponent(item.id)}`);
    }
  }, []);

  const handleCloseNoticia = useCallback(() => {
    setSelectedNoticia(null);
    if (typeof window !== 'undefined' && window.location.search.includes('noticia=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleShareNoticia = async (
    e: React.MouseEvent,
    noticia: NoticiaItem,
    platform: 'copy' | 'whatsapp' | 'facebook' | 'instagram'
  ) => {
    e.stopPropagation();
    const url = getNoticiaShareUrl(noticia);
    const shareText = `${noticia.titulo} — EDAFS`;

    if (platform === 'copy') {
      try {
        await navigator.clipboard.writeText(url);
        setCopiedNewsId(noticia.id || noticia.titulo);
        setTimeout(() => setCopiedNewsId(null), 2200);
        showShareFeedback('Link da notícia copiado para a área de transferência!');
      } catch {
        showShareFeedback('Não foi possível copiar o link automaticamente.');
      }
      return;
    }

    if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n${url}`)}`, '_blank', 'noopener,noreferrer');
      return;
    }

    if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
      return;
    }

    if (platform === 'instagram') {
      try { await navigator.clipboard.writeText(`${shareText}\n${url}`); } catch {}
      if (typeof navigator !== 'undefined' && (navigator as any).share) {
        try {
          await (navigator as any).share({ title: noticia.titulo, text: shareText, url });
          return;
        } catch {}
      }
      showShareFeedback('Link copiado! Cole nos Stories ou Direct do Instagram.');
      window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    const closePopups = (ev: MouseEvent) => {
      setActiveSlotPos(null);
      setActiveCardPos(null);
      if (estadoBoxRef.current && !estadoBoxRef.current.contains(ev.target as Node)) {
        setEstadoDropdownOpen(false);
      }
    };
    window.addEventListener('click', closePopups);
    return () => window.removeEventListener('click', closePopups);
  }, []);

  useEffect(() => {
    if (openedUrlNewsRef.current || dbNoticias.length === 0 || typeof window === 'undefined') return;
    const noticiaId = new URLSearchParams(window.location.search).get('noticia');
    if (noticiaId) {
      const target = dbNoticias.find(n => n.id === noticiaId);
      if (target) {
        setSelectedNoticia(target);
        openedUrlNewsRef.current = true;
      }
    }
  }, [dbNoticias]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'C' || e.key === 'J'))) {
        e.preventDefault();
      }

      if (e.key === 'Escape' && sideDrawerOpen) {
        setSideDrawerOpen(false);
      }

      if (lightboxIndex !== null) {
        if (e.key === 'ArrowLeft') setLightboxIndex(prev => prev === 0 ? galeriaImagens.length - 1 : prev! - 1);
        else if (e.key === 'ArrowRight') setLightboxIndex(prev => prev === galeriaImagens.length - 1 ? 0 : prev! + 1);
        else if (e.key === 'Escape') setLightboxIndex(null);
      }

      if (selectedNoticia !== null && e.key === 'Escape') {
        handleCloseNoticia();
      }
    };

    const blockRightClick = (e: MouseEvent) => e.preventDefault();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', blockRightClick);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', blockRightClick);
    };
  }, [lightboxIndex, selectedNoticia, handleCloseNoticia, sideDrawerOpen]);

  const aceitarCookies = useCallback(() => {
    setCookiesAccepted(true);
    localStorage.setItem('edafs_cookies_accepted', 'true');
    setLegalModalOpen(false);
  }, []);

  const recusarCookies = useCallback(() => {
    setCookiesAccepted(true);
    localStorage.setItem('edafs_cookies_accepted', 'false');
    setLegalModalOpen(false);
  }, []);

  const fecharModalClicandoFora = (e: React.MouseEvent) => {
    if (modalContentRef.current && !modalContentRef.current.contains(e.target as Node)) {
      setLegalModalOpen(false);
    }
  };

  useEffect(() => {
    if (!isAppLoading) return;
    document.body.style.overflow = 'hidden';
    const totalSteps = Math.round(900 / 16);
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setLoadingProgress(Math.max(1, Math.min(100, Math.round((step / totalSteps) * 100))));

      if (step >= totalSteps) {
        clearInterval(timer);
        setLoadingProgress(100);
        setTimeout(() => {
          setIsAppLoading(false);
          document.body.style.overflow = '';
        }, 110);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isAppLoading]);

  useEffect(() => {
    document.title = SEO_TITLE;
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('lang', 'pt-BR');
    document.body.classList.remove('has-banner');

    let fav = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!fav) {
      fav = document.createElement('link');
      fav.rel = 'icon';
      document.head.appendChild(fav);
    }
    fav.type = 'image/png';
    fav.href = faviconImage;

    const origin = window.location.origin;
    const canonicalUrl = `${origin}/`;
    const absoluteCover = `${origin}/og-cover.jpg`;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('name', 'description', SEO_DESCRIPTION);
    upsertMeta('name', 'keywords', 'EDAFS, Esquadrilha da Fumaça no Flight Simulator, MSFS 2024, RPSIMULATIONS, demonstração aérea virtual, acrobacia aérea virtual, aviação virtual Brasil');
    upsertMeta('name', 'robots', 'index, follow');
    upsertMeta('name', 'author', 'EDAFS');
    upsertMeta('name', 'theme-color', '#030712');

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', 'EDAFS');
    upsertMeta('property', 'og:title', SEO_TITLE);
    upsertMeta('property', 'og:description', SEO_DESCRIPTION);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteCover);
    upsertMeta('property', 'og:locale', 'pt-BR');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', SEO_TITLE);
    upsertMeta('name', 'twitter:description', SEO_DESCRIPTION);
    upsertMeta('name', 'twitter:image', absoluteCover);

    if (localStorage.getItem('edafs_age_blocked') === 'true') {
      setIsBlocked(true);
    }

    const unsubPilotos = onSnapshot(collection(db, 'pilotos'), (snapshot: any) => {
      const arr: Piloto[] = [];
      snapshot.forEach((d: any) => arr.push({ id: d.id, ...d.data() } as Piloto));
      arr.sort((a, b) => parseInt(a.posicao) - parseInt(b.posicao));
      setDbPilotos(arr);
    });

    const unsubAgenda = onSnapshot(collection(db, 'agenda'), (snapshot: any) => {
      const arr: Demonstracao[] = [];
      snapshot.forEach((d: any) => arr.push({ id: d.id, ...d.data() } as Demonstracao));
      setDbDemonstracoes(arr);
    });

    const unsubSolicitacoes = onSnapshot(collection(db, 'solicitacoes'), (snapshot: any) => {
      const arr: SolicitacaoItem[] = [];
      snapshot.forEach((d: any) => {
        const data = d.data();
        if (!data || data.oculto === true) return;
        const ufField = data.uf || data.estadoUf || data.estado || '';
        const cidade = formatCidadeEstado(data.cidade || data.evento || '', typeof ufField === 'string' && ufField.length === 2 ? ufField : undefined);
        if (!cidade) return;
        const parsedTs = data.dataEnvio ? Date.parse(data.dataEnvio) : 0;
        arr.push({
          id: d.id,
          cidade,
          estado: ufField ? String(ufField).toUpperCase().trim() : undefined,
          aeroportoApoio: data.aeroportoApoio || data.aeroporto || data.icao || undefined,
          dataDesejada: data.dataDesejada || data.dataEvento || data.dataHora || undefined,
          status: data.status ? String(data.status) : 'Pendente',
          timestamp: isNaN(parsedTs) ? 0 : parsedTs,
        });
      });
      arr.sort((a, b) => b.timestamp - a.timestamp);
      setDbSolicitacoes(arr);
    });

    const unsubVideos = onSnapshot(collection(db, 'videos'), (snapshot: any) => {
      const arr: Video[] = [];
      snapshot.forEach((d: any) => {
        const data = d.data();
        if (data.ativo !== false) arr.push({ id: d.id, ...data } as Video);
      });
      setDbVideos(arr);
    });

    const unsubNoticias = onSnapshot(collection(db, 'noticias'), (snapshot: any) => {
      const arr: NoticiaItem[] = [];
      snapshot.forEach((d: any) => {
        const normalized = normalizeWorkspaceNoticia(d.id, d.data());
        if (normalized) arr.push(normalized);
      });
      arr.sort((a, b) => b.ordemTimestamp - a.ordemTimestamp);
      setDbNoticias(arr);
    });

    const unsubConfig = onSnapshot(doc(db, 'config', 'geral'), (docSnap: any) => {
      if (docSnap.exists()) {
        const d = docSnap.data();
        setAlistamentoAberto(d.alistamentoAberto || false);
        setSolicitacaoAberta(d.solicitacaoAberta !== undefined ? d.solicitacaoAberta : true);
        if (d.mostrarNoticias !== undefined) setMostrarNoticiasConfig(d.mostrarNoticias);
        setConfigHeroSlides(extractHeroSlidesFromConfig(d));
      }
    });

    const unsubHeroCollection = onSnapshot(
      collection(db, 'hero_slides'),
      (snapshot: any) => {
        const items: Array<{ url: string; ordem: number }> = [];
        snapshot.forEach((d: any) => {
          const data = d.data();
          if (!data || data.ativo === false) return;
          const resolved = resolveHeroImageSource(data.url || data.imagem || data.imageUrl || data.preset);
          if (resolved) {
            items.push({
              url: resolved,
              ordem: typeof data.ordem === 'number' ? data.ordem : 999,
            });
          }
        });
        items.sort((a, b) => a.ordem - b.ordem);
        setCollectionHeroSlides(items.map(i => i.url));
      },
      () => {
        setCollectionHeroSlides([]);
      }
    );

    let ticking = false;
    const evaluateScroll = () => {
      const sy = window.scrollY;
      setShowBackToTop(prev => {
        const next = sy > 420;
        return prev === next ? prev : next;
      });

      if (heroStageRef.current) {
        const heroBottom = heroStageRef.current.offsetHeight;
        const shouldPin = sy >= heroBottom;
        setIsNavPinned(prev => (prev === shouldPin ? prev : shouldPin));
      }

      const sections = ['pilotos', 'agenda', 'noticias', 'sobre', 'midias'];
      let current = 'top';

      if (sy >= 130) {
        const threshold = window.innerHeight * 0.36;
        for (const section of sections) {
          const el = document.getElementById(section);
          if (el && el.getBoundingClientRect().top <= threshold) {
            current = section;
          }
        }
      }

      setActiveSection(prev => (prev === current ? prev : current));
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(evaluateScroll);
        ticking = true;
      }
    };

    evaluateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', evaluateScroll, { passive: true });
    return () => {
      unsubPilotos();
      unsubAgenda();
      unsubSolicitacoes();
      unsubVideos();
      unsubNoticias();
      unsubConfig();
      unsubHeroCollection();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', evaluateScroll);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [dbPilotos, dbDemonstracoes, dbSolicitacoes, dbVideos, dbNoticias, pilotoViewMode, cardsColsCount, agendaTab, agendaPage, solicitacoesPage, noticiaPage, videoPage, galeriaPage, midiaTab]);

  const hasVideos = dbVideos.length > 0;
  const hasGaleria = galeriaImagens.length > 0;
  const hasNoticias = mostrarNoticiasConfig && dbNoticias.length > 0;

  useEffect(() => {
    if (agendaTab === 'solicitar' && !solicitacaoAberta) setAgendaTab('proximas');
  }, [solicitacaoAberta, agendaTab]);

  useEffect(() => {
    if (midiaTab === 'videos' && !hasVideos && hasGaleria) setMidiaTab('galeria');
    if (midiaTab === 'galeria' && !hasGaleria && hasVideos) setMidiaTab('videos');
  }, [hasVideos, hasGaleria, midiaTab]);

  const scrollToSection = useCallback((id: string) => {
    setSideDrawerOpen(false);
    if (id === 'top') {
      animateWindowScrollTo(0, 720);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    animateWindowScrollTo(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 68), 760);
  }, []);

  const openAgendaSolicitacao = useCallback(() => {
    setSideDrawerOpen(false);
    setAgendaTab('solicitar');
    const el = document.getElementById('agenda');
    if (el) {
      animateWindowScrollTo(Math.max(0, el.getBoundingClientRect().top + window.scrollY - 68), 760);
    }
  }, []);

  const scrollToTop = useCallback(() => {
    animateWindowScrollTo(0, 720);
  }, []);

  const openLegalModal = useCallback((tab: 'privacidade' | 'termos' | 'cookies' | 'disclaimer') => {
    setActiveLegalTab(tab);
    setLegalModalOpen(true);
  }, []);

  const handleIdadeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIdadeCandidato(e.target.value.replace(/\D/g, '').slice(0, 2));
  };

  const isFormReady = useMemo(() => {
    if (
      !nomeSobrenome.trim() ||
      !idadeCandidato.trim() ||
      !discord.trim() ||
      !possuiFS24 ||
      !possuiA29 ||
      !experienciaAcrobatica.trim() ||
      !disponibilidadeHorarios ||
      !comoConheceu ||
      isBlocked
    ) {
      return false;
    }
    const ageNum = parseInt(idadeCandidato, 10);
    return !isNaN(ageNum) && ageNum > 0;
  }, [nomeSobrenome, idadeCandidato, discord, possuiFS24, possuiA29, experienciaAcrobatica, disponibilidadeHorarios, comoConheceu, isBlocked]);

  const submitAlistamento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormReady) return;

    const ageNum = parseInt(idadeCandidato, 10);
    if (isNaN(ageNum) || ageNum < 17) {
      setIsFormModalOpen(false);
      setModalIdadeOpen(true);
      return;
    }

    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'alistamentos'), {
        nome: nomeSobrenome.trim(),
        idade: ageNum,
        discord: discord.trim(),
        simulador: possuiFS24 === 'sim' ? 'MSFS 2024' : 'Não possui FS2024',
        possuiFS24: possuiFS24 === 'sim' ? 'Sim' : 'Não',
        possuiA29: possuiA29 === 'sim' ? 'Sim' : 'Não',
        vooAcrobatico: experienciaAcrobatica.trim(),
        disponibilidade: disponibilidadeHorarios === 'sim' ? 'Sim (Terças, Quintas e Finais de Semana)' : 'Não',
        comoConheceu,
        dataEnvio: new Date().toISOString(),
        status: 'Pendente'
      });

      setIsFormModalOpen(false);
      setModalAlistamento(true);
      setNomeSobrenome('');
      setIdadeCandidato('');
      setDiscord('');
      setPossuiFS24('');
      setPossuiA29('');
      setExperienciaAcrobatica('');
      setDisponibilidadeHorarios('');
      setComoConheceu('');
    } catch (error) {
      alert("Não foi possível enviar sua inscrição no momento. Verifique sua conexão e tente novamente.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isMathCorrect = useMemo(() => {
    const parsed = parseInt(mathAnswer.trim(), 10);
    return !isNaN(parsed) && parsed === mathChallenge.sum;
  }, [mathAnswer, mathChallenge.sum]);

  const resolvedEstadoObj = useMemo(() => {
    if (demoEstadoUf) {
      return ESTADOS_BR.find(e => e.uf === demoEstadoUf) || null;
    }
    return matchEstadoInput(demoEstadoQuery);
  }, [demoEstadoUf, demoEstadoQuery]);

  const isDemoFormReady = useMemo(() => {
    return Boolean(
      !demoAlreadyRequested &&
      demoCidade.trim().length >= 2 &&
      resolvedEstadoObj &&
      demoAeroportoApoio.trim().length >= 3 &&
      isValidDateBR(demoDataDesejada) &&
      isMathCorrect
    );
  }, [demoAlreadyRequested, demoCidade, resolvedEstadoObj, demoAeroportoApoio, demoDataDesejada, isMathCorrect]);

  const handleSubmitDemoRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demoAlreadyRequested) return;
    if (!isMathCorrect) {
      showShareFeedback('Verificação anti-spam incorreta. Tente novamente.');
      refreshMathCaptcha();
      return;
    }
    if (!isDemoFormReady || !resolvedEstadoObj) return;

    setIsSubmittingDemo(true);
    try {
      const cleanCityName = demoCidade.trim().replace(/\s*[-–/]\s*[A-Za-z]{2}$/, '');
      const uf = resolvedEstadoObj.uf;
      const formattedCityWithUf = `${cleanCityName} - ${uf}`;
      const cleanAirport = demoAeroportoApoio.trim();
      const cleanDate = demoDataDesejada.trim();

      const payload = {
        cidade: formattedCityWithUf,
        cidadeNome: cleanCityName,
        estado: resolvedEstadoObj.nome,
        uf,
        evento: formattedCityWithUf,
        aeroportoApoio: cleanAirport,
        icao: cleanAirport.length === 4 ? cleanAirport.toUpperCase() : cleanAirport,
        dataDesejada: cleanDate,
        dataEvento: cleanDate,
        dataHora: cleanDate,
        status: 'Pendente',
        dataEnvio: new Date().toISOString(),
      };

      await addDoc(collection(db, 'solicitacoes'), payload);

      const cacheReceipt = {
        cidade: formattedCityWithUf,
        estado: uf,
        aeroporto: cleanAirport,
        data: cleanDate,
        ts: Date.now(),
      };

      localStorage.setItem(DEMO_REQUEST_CACHE_KEY, JSON.stringify(cacheReceipt));
      setDemoCachedInfo(cacheReceipt);
      setDemoAlreadyRequested(true);
      setSolicitacoesPage(1);
      showShareFeedback('Solicitação enviada com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Não foi possível enviar a solicitação no momento. Verifique sua conexão.');
    } finally {
      setIsSubmittingDemo(false);
    }
  };

  const filteredPilotos = useMemo(
    () => dbPilotos.filter(p => !p.plataforma || p.plataforma === '2024' || p.plataforma === 'Ambos'),
    [dbPilotos]
  );

  const groupedPilotosByPos = useMemo(() => {
    const visible = filteredPilotos.filter(p => !p.oculto);
    const map = new Map<string, Piloto[]>();
    visible.forEach((p) => {
      const pos = p.posicao || '1';
      if (!map.has(pos)) map.set(pos, []);
      map.get(pos)!.push(p);
    });
    return Array.from(map.entries()).sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [filteredPilotos]);

  const distributedPilotColumns = useMemo(() => {
    const cols: Array<Array<[string, Piloto[]]>> = Array.from({ length: cardsColsCount }, () => []);
    groupedPilotosByPos.forEach((entry, index) => {
      cols[index % cardsColsCount].push(entry);
    });
    return cols;
  }, [groupedPilotosByPos, cardsColsCount]);

  const totalSolicitacoesPages = Math.ceil(dbSolicitacoes.length / SOLICITACOES_PER_PAGE) || 1;
  const safeSolicitacoesPage = Math.min(solicitacoesPage, totalSolicitacoesPages);
  const currentSolicitacoes = useMemo(() => {
    const start = (safeSolicitacoesPage - 1) * SOLICITACOES_PER_PAGE;
    return dbSolicitacoes.slice(start, start + SOLICITACOES_PER_PAGE);
  }, [dbSolicitacoes, safeSolicitacoesPage]);

  const sortedAgenda = useMemo(() => {
    if (agendaTab === 'solicitar') return [];
    const filtered = dbDemonstracoes.filter(a => {
      const is2024Compatible = !a.plataforma || a.plataforma === '2024' || a.plataforma === 'Ambos';
      if (!is2024Compatible) return false;

      const eventTime = parseEventDate(a.dataHora);
      const isPast = eventTime > 0 && eventTime < Date.now();

      return agendaTab === 'historico' ? isPast : !isPast;
    });

    return [...filtered].sort((a, b) => {
      const timeA = parseEventDate(a.dataHora);
      const timeB = parseEventDate(b.dataHora);
      return agendaTab === 'historico' ? timeB - timeA : timeA - timeB;
    });
  }, [dbDemonstracoes, agendaTab]);

  const totalAgendaPages = Math.ceil(sortedAgenda.length / AGENDA_GLOBAL_PER_PAGE) || 1;
  const safeAgendaPage = Math.min(agendaPage, totalAgendaPages);
  const currentAgendaItems = useMemo(() => {
    const start = (safeAgendaPage - 1) * AGENDA_GLOBAL_PER_PAGE;
    return sortedAgenda.slice(start, start + AGENDA_GLOBAL_PER_PAGE);
  }, [sortedAgenda, safeAgendaPage]);

  const groupedAgenda = useMemo(() => currentAgendaItems.reduce((acc: Record<string, Demonstracao[]>, dem) => {
    const parts = dem.dataHora.split('/');
    let monthName = "EVENTOS";
    if (parts.length >= 3) {
      const mIndex = parseInt(parts[1], 10) - 1;
      const year = parts[2].split(' ')[0];
      if (!isNaN(mIndex) && mIndex >= 0 && mIndex < 12) {
        monthName = `${MESES_PT[mIndex]} ${year}`;
      }
    }
    if (!acc[monthName]) acc[monthName] = [];
    acc[monthName].push(dem);
    return acc;
  }, {}), [currentAgendaItems]);

  const toggleMonthCollapse = (monthKey: string, defaultCollapsed: boolean) => {
    setCollapsedMonths(prev => {
      const current = prev[monthKey] !== undefined ? prev[monthKey] : defaultCollapsed;
      return { ...prev, [monthKey]: !current };
    });
  };

  const changeMonthSubPage = (monthKey: string, nextSubPage: number) => {
    setMonthPages(prev => ({ ...prev, [monthKey]: nextSubPage }));
  };

  const totalNoticiaPages = Math.ceil(dbNoticias.length / NOTICIAS_PER_PAGE) || 1;
  const safeNoticiaPage = Math.min(noticiaPage, totalNoticiaPages);
  const currentNoticias = useMemo(() => {
    const start = (safeNoticiaPage - 1) * NOTICIAS_PER_PAGE;
    return dbNoticias.slice(start, start + NOTICIAS_PER_PAGE);
  }, [dbNoticias, safeNoticiaPage]);

  const maxVideos = useMemo(() => dbVideos.slice(0, 50), [dbVideos]);
  const totalVideoPages = Math.ceil(maxVideos.length / VIDEOS_PER_PAGE) || 1;
  const safeVideoPage = Math.min(videoPage, totalVideoPages);
  const currentVideos = useMemo(() => {
    const start = (safeVideoPage - 1) * VIDEOS_PER_PAGE;
    return maxVideos.slice(start, start + VIDEOS_PER_PAGE);
  }, [maxVideos, safeVideoPage]);

  const totalGaleriaPages = Math.ceil(galeriaImagens.length / GALERIA_PER_PAGE) || 1;
  const startGaleriaIndex = (galeriaPage - 1) * GALERIA_PER_PAGE;
  const currentGaleria = useMemo(() => {
    return galeriaImagens.slice(startGaleriaIndex, startGaleriaIndex + GALERIA_PER_PAGE);
  }, [startGaleriaIndex]);

  const renderFormationSlot = (posicao: string) => {
    const pilotosSlot = filteredPilotos.filter(p => p.posicao === posicao && !p.oculto);
    const isOccupied = pilotosSlot.length > 0;
    const canEnlistSlot = !isOccupied && alistamentoAberto;
    const role = getRoleByPosicao(posicao);
    const opensToLeft = posicao === '2' || posicao === '6' || posicao === '4';

    return (
      <div
        className={`tatic-slot noselect ${isOccupied ? 'occupied' : 'vacant'} ${activeSlotPos === posicao ? 'force-open' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          if (pilotosSlot.length >= 1) {
            setActiveSlotPos(prev => (prev === posicao ? null : posicao));
          } else if (canEnlistSlot) {
            setIsFormModalOpen(true);
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          width: '215px',
          justifyContent: 'center',
          height: '180px',
          cursor: isOccupied || canEnlistSlot ? 'pointer' : 'default'
        }}
      >
        <div className="plane-hover-box" style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img
            src={a29TopDown}
            alt=""
            className="tatic-plane"
            decoding="async"
            style={{ width: '172px', height: '172px', objectFit: 'contain' }}
          />
          <span
            className="slot-number-badge"
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '-12px',
              fontSize: '2.5rem',
              fontFamily: '"PosicaoFont", sans-serif',
              background: 'linear-gradient(135deg, #fde047 0%, #d97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              color: 'transparent',
              lineHeight: 1,
              zIndex: 3
            }}
          >
            {posicao}
          </span>
        </div>

        <div className={`slot-info ${opensToLeft ? 'slot-left' : 'slot-right'}`}>
          {isOccupied ? (
            pilotosSlot.length === 1 ? (
              (() => {
                const piloto = pilotosSlot[0];
                const patenteAbbr = getPatenteAbbr(piloto.patente);
                const displayName = piloto.nomeVisivel || piloto.nome;
                return (
                  <div className="bio-card" onClick={(e) => e.stopPropagation()}>
                    <div className="bio-text">
                      <span style={{ fontSize: '0.98rem', fontFamily: '"Regular", Arial, sans-serif', fontWeight: 400, color: '#f8fafc', letterSpacing: '0.02em', lineHeight: 1.2 }}>
                        {patenteAbbr ? `${patenteAbbr} ` : ''}{displayName}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 400, marginTop: '4px' }}>
                        #{posicao} • {role}
                      </span>
                      {piloto.cidade && (
                        <span style={{ fontSize: '0.72rem', color: '#cbd5e1', opacity: 0.85, marginTop: '2px' }}>
                          {piloto.cidade} {piloto.uf ? `- ${piloto.uf}` : ''}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="pilot-trigger-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPiloto(piloto);
                        setActiveSlotPos(null);
                      }}
                      aria-label={`Ver perfil de ${displayName}`}
                    >
                      <Plus size={19} strokeWidth={2.1} color="#38bdf8" />
                    </button>
                  </div>
                );
              })()
            ) : (
              <div className="bio-multi-panel" onClick={(e) => e.stopPropagation()}>
                <div className="bio-multi-header">
                  <span>#{posicao} • {role}</span>
                  <span>{pilotosSlot.length} pilotos</span>
                </div>
                {pilotosSlot.map((piloto, idx) => {
                  const patenteAbbr = getPatenteAbbr(piloto.patente);
                  const displayName = piloto.nomeVisivel || piloto.nome;
                  return (
                    <div key={piloto.id || idx} className="bio-multi-item">
                      <div className="bio-text">
                        <span style={{ fontSize: '0.94rem', color: '#f8fafc', lineHeight: 1.2 }}>
                          {patenteAbbr ? `${patenteAbbr} ` : ''}{displayName}
                        </span>
                        {piloto.cidade && (
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                            {piloto.cidade} {piloto.uf ? `- ${piloto.uf}` : ''}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="pilot-trigger-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPiloto(piloto);
                          setActiveSlotPos(null);
                        }}
                        aria-label={`Ver perfil de ${displayName}`}
                      >
                        <Plus size={19} strokeWidth={2.1} color="#38bdf8" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )
          ) : canEnlistSlot ? (
            <div
              className="bio-card recruit-card"
              onClick={(e) => { e.stopPropagation(); setIsFormModalOpen(true); }}
              style={{ cursor: 'pointer' }}
            >
              <div className="bio-text">
                <span style={{ fontSize: '0.96rem', fontFamily: '"Regular", Arial, sans-serif', color: '#fde047', letterSpacing: '0.03em', lineHeight: 1.2 }}>
                  Pode ser você
                </span>
                <span style={{ fontSize: '0.7rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '4px' }}>
                  #{posicao} • Aliste-se
                </span>
              </div>
              <div className="bio-plus-badge" style={{ background: 'rgba(234, 179, 8, 0.16)', color: '#fde047' }}>
                <ClipboardCheck size={16} strokeWidth={2} style={{ flexShrink: 0, display: 'block' }} />
              </div>
            </div>
          ) : (
            <div className="bio-card empty-card">
              <span style={{ fontSize: '0.82rem', fontFamily: '"Regular", sans-serif', fontWeight: 400, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                #{posicao} • Disponível
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="top">
      <style>{`
        * {
          box-sizing: border-box;
          scrollbar-width: thin;
          scrollbar-color: rgba(56, 189, 248, 0.25) #030712;
          font-weight: 400;
        }

        @font-face {
          font-family: 'OrbitronHero';
          src: url('${orbitronHeroUrl}') format('opentype'),
               url('/fonts/orbitron-2.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'OrbitronStatus';
          src: url('/fonts/orbitron.ttf') format('truetype'),
               url('${orbitronHeroUrl}') format('opentype'),
               url('/fonts/orbitron-2.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'stratumbold';
          src: url('${stratumBoldUrl}') format('opentype'),
               url('/fonts/stratumbold.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'Regular';
          src: url('${regularFontUrl}') format('opentype'),
               url('/fonts/regular.otf') format('opentype');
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
          src: local('posicao'), url('/fonts/posicao.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        @font-face {
          font-family: 'NormalFont';
          src: local('NormalFont'), url('/fonts/normal.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        html {
          scroll-behavior: smooth;
          scroll-padding-top: 68px;
          overflow-x: clip;
        }

        body {
          background: #030712 !important;
          font-family: 'Regular', system-ui, -apple-system, sans-serif !important;
          font-weight: 400;
          max-width: 100vw;
          overflow-x: clip;
          color: #e2e8f0;
          margin: 0;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes tabSmoothEnter {
          0% {
            opacity: 0;
            transform: translateY(9px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tab-smooth-view {
          animation: tabSmoothEnter 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
          will-change: opacity, transform;
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }

        button, a, input, textarea, span, div, p {
          font-family: 'Regular', system-ui, -apple-system, sans-serif;
          font-weight: 400;
        }

        button, a {
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        button, button:focus, button:focus-visible, button:active {
          border: none;
          outline: none;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }

        p { font-weight: 400; line-height: 1.75; }

        ::-webkit-scrollbar { width: 7px; }
        ::-webkit-scrollbar-track { background: #030712; }
        ::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.25); border-radius: 4px; }

        h3, h4, h5, h6 {
          font-family: "Regular", sans-serif !important;
          color: #ffffff;
          font-weight: 400 !important;
        }

        h2.section-title-comum, .news-modal-title-comum {
          font-family: "Comum", Arial, sans-serif !important;
          color: #ffffff;
          font-weight: 400 !important;
        }

        .section-header-row {
          max-width: 1120px;
          margin: 0 auto 2.15rem auto;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1.25rem;
          flex-wrap: wrap;
          position: relative;
          z-index: 10;
        }

        .section-header-right-menu {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.6rem;
          flex-wrap: wrap;
          margin-left: auto;
        }

        .tb-hero-stage {
          height: calc(78svh - 3pc);
          min-height: 472px;
          max-height: 772px;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          background: #030712;
        }

        .hero-slide-layer {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          filter: brightness(0.99) contrast(1.03);
          transition: opacity 1.4s cubic-bezier(0.22, 1, 0.36, 1), transform 10.5s cubic-bezier(0.16, 1, 0.3, 1);
          transform: scale(1.035) translateZ(0);
          will-change: opacity, transform;
          z-index: 0;
        }
        .hero-slide-layer.active {
          transform: scale(1) translateZ(0);
        }

        .tb-hero-vignette {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 50% 45%, rgba(3, 7, 18, 0.14) 0%, rgba(3, 7, 18, 0.42) 100%),
            linear-gradient(180deg, rgba(3, 7, 18, 0.44) 0%, rgba(3, 7, 18, 0.06) 28%, rgba(3, 7, 18, 0.12) 72%, rgba(3, 7, 18, 0.78) 100%);
          pointer-events: none;
          z-index: 1;
        }

        .tb-hero-topbar {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 1380px;
          margin: 0 auto;
          padding: 1.5rem 2.35rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.25rem;
        }

        .tb-hero-logo {
          height: 68px;
          width: auto;
          display: block;
          filter: drop-shadow(0 6px 24px rgba(0, 0, 0, 0.45));
        }

        .tb-hero-top-actions {
          display: flex;
          align-items: center;
          gap: 1.75rem;
        }

        .tb-top-action-link {
          background: transparent;
          border: none;
          color: #ffffff;
          font-family: 'stratumbold', sans-serif !important;
          font-size: calc(0.88rem - 1px);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          text-decoration: none;
          padding: 0.35rem 0;
          text-shadow:
            0 2px 14px rgba(0, 0, 0, 0.45),
            0 8px 28px rgba(0, 0, 0, 0.32);
          transition: color 0.2s ease, opacity 0.2s ease;
        }
        .tb-top-action-link:hover {
          color: #38bdf8;
        }

        .tb-menu-trigger {
          background: transparent;
          border: none;
          color: #ffffff;
          width: 40px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          filter:
            drop-shadow(0 2px 10px rgba(0, 0, 0, 0.48))
            drop-shadow(0 8px 22px rgba(0, 0, 0, 0.35));
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .tb-menu-trigger:hover {
          color: #38bdf8;
          transform: scale(1.05);
        }

        .tb-hero-center {
          position: relative;
          z-index: 10;
          text-align: center;
          padding: 0 1.5rem 2.4rem;
          margin: auto 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
          pointer-events: none;
        }

        .tb-hero-overline {
          font-family: 'OrbitronHero', sans-serif !important;
          font-size: clamp(0.72rem, 1.1vw, 0.94rem);
          letter-spacing: 0.32em;
          text-transform: uppercase;
          color: #ffffff;
          text-shadow:
            0 2px 18px rgba(0, 0, 0, 0.5),
            0 10px 36px rgba(0, 0, 0, 0.38),
            0 0 60px rgba(3, 7, 18, 0.35);
        }

        h1.tb-hero-title {
          margin: 0;
          font-family: 'stratumbold', sans-serif !important;
          font-weight: normal !important;
          font-size: clamp(2.85rem, 6.6vw, 5.25rem);
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #ffffff !important;
          line-height: 1.02;
          text-shadow:
            0 4px 24px rgba(0, 0, 0, 0.48),
            0 16px 48px rgba(0, 0, 0, 0.4),
            0 28px 84px rgba(3, 7, 18, 0.42);
        }

        .tb-navbar-spacer {
          height: 60px;
          width: 100%;
        }

        .tb-bottom-navbar,
        .tb-bottom-navbar * {
          font-family: 'stratumbold', sans-serif !important;
        }

        .tb-bottom-navbar {
          position: sticky;
          top: 0;
          z-index: 900;
          width: 100%;
          height: 60px;
          background: #060c18;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.25s ease, box-shadow 0.25s ease;
        }

        .tb-bottom-navbar.pinned {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: rgba(6, 12, 24, 0.88);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
        }

        .tb-bottom-nav-inner {
          max-width: 1220px;
          width: 100%;
          height: 100%;
          padding: 0 1.5rem;
          display: flex;
          align-items: stretch;
          justify-content: center;
          gap: 2.55rem;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .tb-bottom-nav-inner::-webkit-scrollbar {
          display: none;
        }

        .tb-bottom-nav-item {
          position: relative;
          background: transparent;
          border: none;
          color: #cbd5e1;
          font-family: 'stratumbold', sans-serif !important;
          font-size: calc(0.92rem - 1px);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          padding: 0 0.35rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          transition: color 0.2s ease;
        }
        .tb-bottom-nav-item:hover {
          color: #ffffff;
        }
        .tb-bottom-nav-item.active {
          color: #38bdf8;
        }
        .tb-bottom-nav-item::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 2.5px;
          background: #38bdf8;
          transform: scaleX(0);
          transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .tb-bottom-nav-item.active::after {
          transform: scaleX(1);
        }

        .side-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(2, 6, 15, 0.62);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 9998;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.28s ease, visibility 0.28s ease;
        }
        .side-drawer-backdrop.open {
          opacity: 1;
          visibility: visible;
        }

        .compact-side-drawer,
        .compact-side-drawer * {
          font-family: 'Regular', sans-serif !important;
          color: #ffffff !important;
        }

        .compact-side-drawer {
          position: fixed;
          top: 0;
          right: 0;
          width: 280px;
          max-width: 84vw;
          height: auto;
          max-height: calc(100svh - 2rem);
          margin: 1rem;
          border-radius: 12px;
          background: rgba(7, 13, 25, 0.96);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: -16px 20px 48px rgba(0, 0, 0, 0.72);
          z-index: 9999;
          padding: 1.25rem 1.25rem 1.35rem;
          display: flex;
          flex-direction: column;
          transform: translateX(calc(100% + 2rem));
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
          overflow-y: auto;
        }
        .compact-side-drawer.open {
          transform: translateX(0);
        }

        .drawer-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 0.95rem;
          margin-bottom: 0.65rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .drawer-nav-list {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .drawer-nav-link {
          width: 100%;
          background: transparent;
          border: none;
          border-radius: 8px;
          padding: 0.68rem 0.75rem;
          color: #ffffff !important;
          font-family: 'Regular', sans-serif !important;
          font-size: 0.86rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none !important;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          transition: background-color 0.18s ease, opacity 0.18s ease;
        }
        .drawer-nav-link:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .drawer-link-left {
          display: inline-flex;
          align-items: center;
          gap: 0.68rem;
          font-family: 'Regular', sans-serif !important;
          color: #ffffff !important;
        }

        .pilot-trigger-btn {
          width: 28px;
          height: 28px;
          background: transparent !important;
          border: none;
          padding: 0;
          border-radius: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0;
          pointer-events: none;
          flex-shrink: 0;
        }

        .bio-card:hover .pilot-trigger-btn,
        .bio-multi-item:hover .pilot-trigger-btn,
        .pilot-group-member:hover .pilot-trigger-btn {
          opacity: 1;
          pointer-events: auto;
        }

        .pilots-independent-columns {
          display: flex;
          align-items: flex-start;
          gap: 1.15rem;
          max-width: 1120px;
          margin: 0 auto;
          width: 100%;
        }

        .pilots-independent-col {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
        }

        .pilot-position-group-card {
          position: relative;
          opacity: 1 !important;
          transform: none !important;
          display: flex;
          flex-direction: column;
          background: linear-gradient(90deg, #09101e 0%, #070d19 68%, rgba(56, 189, 248, 0.06) 86%, rgba(3, 105, 161, 0.22) 100%);
          border: none;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.52);
        }

        .pilot-position-group-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(180deg, #38bdf8 0%, #0369a1 100%);
          z-index: 3;
        }

        .pilot-position-group-header {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 0.95rem;
          padding: 1.1rem 1.25rem 1.1rem 1.35rem;
          background: transparent;
          cursor: pointer;
          user-select: none;
        }

        .pilot-position-drawer {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          background: rgba(3, 7, 16, 0.84);
          border-top: 1px solid rgba(255, 255, 255, 0);
          transition:
            grid-template-rows 0.52s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.42s ease;
        }

        .pilot-position-drawer-inner {
          overflow: hidden;
          min-height: 0;
        }

        .pilot-position-group-card:hover .pilot-position-drawer,
        .pilot-position-group-card.open .pilot-position-drawer {
          grid-template-rows: 1fr;
          opacity: 1;
          border-top-color: rgba(56, 189, 248, 0.12);
        }

        .pilot-group-member {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.85rem;
          padding: 0.88rem 1.25rem 0.88rem 1.35rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.035);
          cursor: default;
        }
        .pilot-group-member:last-child {
          border-bottom: none;
        }

        .agenda-month-group {
          margin-bottom: 0.6rem;
        }

        .agenda-month-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.25rem 0.15rem;
          background: transparent;
          border: none;
          margin-bottom: 0.5rem;
          user-select: none;
        }
        .agenda-month-header.collapsible {
          cursor: pointer;
        }

        .agenda-card-fused {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          min-height: 54px;
          padding: 0.84rem 1.25rem;
          border-radius: 9px;
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.32);
        }

        .agenda-card-fused.is-previsto::before,
        .requested-place-item.is-pending-gold::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          z-index: 2;
        }

        .agenda-card-info {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.7rem;
          position: relative;
          z-index: 1;
        }

        .agenda-status-fused {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          margin-left: auto;
          font-family: 'OrbitronStatus', sans-serif !important;
          font-weight: 400 !important;
          font-size: 0.71rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          line-height: 1;
          white-space: nowrap;
          position: relative;
          z-index: 1;
        }

        .agenda-status-fused.previsto-gold,
        .requested-place-status.status-gold {
          font-family: 'OrbitronStatus', sans-serif !important;
          font-size: 0.7rem;
          letter-spacing: 0.14em;
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
        }

        .operation-horizontal-panel {
          max-width: 1040px;
          width: 100%;
          margin: 0 auto;
          background: #080d19;
          border-radius: 12px;
          padding: 1.85rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.3rem;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
        }

        .op-header-inline {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-bottom: 0.85rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.055);
        }

        .op-fields-horizontal-row {
          display: grid;
          grid-template-columns: minmax(190px, 1.35fr) minmax(175px, 1.05fr) minmax(180px, 1.15fr) 150px;
          gap: 0.9rem;
          align-items: end;
        }

        .op-actions-horizontal-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.1rem;
          padding-top: 0.2rem;
        }

        .op-field-label {
          display: block;
          font-size: 0.71rem;
          color: #cbd5e1;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-bottom: 0.42rem;
        }

        .op-field-input {
          width: 100%;
          height: 46px;
          background: #040811;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 9px;
          padding: 0 0.95rem;
          color: #f8fafc;
          font-size: 0.91rem;
          outline: none;
          transition: border-color 0.2s ease;
        }
        .op-field-input:focus {
          border-color: rgba(56, 189, 248, 0.55);
        }
        .op-field-input::placeholder {
          color: #475569;
        }

        .op-searchable-select-wrap {
          position: relative;
          width: 100%;
        }

        .op-searchable-input {
          padding-right: 2.1rem !important;
        }

        .op-searchable-chevron {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
          display: flex;
          align-items: center;
        }

        .op-searchable-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          max-height: 210px;
          overflow-y: auto;
          background: #060c18;
          border: 1px solid rgba(56, 189, 248, 0.25);
          border-radius: 9px;
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.75);
          z-index: 60;
          padding: 0.3rem;
        }

        .op-searchable-option {
          width: 100%;
          background: transparent;
          border: none;
          border-radius: 6px;
          padding: 0.52rem 0.7rem;
          color: #e2e8f0;
          font-size: 0.85rem;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .op-searchable-option:hover,
        .op-searchable-option.selected {
          background: rgba(56, 189, 248, 0.14);
          color: #ffffff;
        }

        .op-date-box {
          text-align: center;
          letter-spacing: 0.04em;
          font-variant-numeric: tabular-nums;
        }

        .op-antispam-compact {
          width: fit-content;
          height: 46px;
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0 0.65rem 0 0.95rem;
          background: #040811;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 9px;
        }

        .op-math-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.26rem 0.72rem;
          border-radius: 7px;
          background: rgba(14, 165, 233, 0.1);
          border: 1px solid rgba(56, 189, 248, 0.25);
          color: #f8fafc;
          font-size: 0.9rem;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }

        .op-math-input {
          width: 60px;
          height: 32px;
          background: #080f1d;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 7px;
          text-align: center;
          color: #f8fafc;
          font-size: 0.92rem;
          outline: none;
        }
        .op-math-input:focus {
          border-color: rgba(56, 189, 248, 0.55);
        }

        .op-math-refresh {
          width: 32px;
          height: 32px;
          border-radius: 7px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.09) !important;
          color: #94a3b8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .op-math-refresh:hover {
          color: #38bdf8;
          background: rgba(56, 189, 248, 0.1);
        }

        .op-submit-btn {
          height: 46px;
          padding: 0 1.9rem;
          border-radius: 9px;
          background: #0369a1;
          color: #ffffff;
          font-size: 0.82rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          transition: background 0.2s ease;
        }
        .op-submit-btn:hover:not(:disabled) {
          background: #0284c7;
        }
        .op-submit-btn:disabled {
          background: #133654;
          color: rgba(226, 232, 240, 0.45);
          cursor: not-allowed;
        }

        .requested-places-section {
          max-width: 1040px;
          width: 100%;
          margin: 0.65rem auto 0 auto;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }

        .requested-places-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0 0.15rem;
        }

        .requested-places-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.55rem 0.85rem;
        }

        .requested-place-item {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          min-height: 50px;
          padding: 0.78rem 1.15rem;
          border-radius: 9px;
          min-width: 0;
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(0, 0, 0, 0.3);
        }

        .requested-place-city {
          color: #f8fafc;
          font-size: 0.91rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          min-width: 0;
          position: relative;
          z-index: 1;
        }

        .requested-place-status {
          font-family: 'OrbitronStatus', sans-serif !important;
          font-size: 0.68rem;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
          position: relative;
          z-index: 1;
        }

        .about-backdrop-stage {
          position: relative;
          width: 100%;
          overflow: hidden;
          padding: 5.2rem 2rem;
          margin: 1rem 0;
          background: #030712;
        }

        .about-backdrop-image {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center right;
          opacity: 0.62;
          filter: brightness(1.16) contrast(1.06) saturate(1.04);
          mask-image: linear-gradient(
            180deg,
            rgba(0, 0, 0, 0) 0%,
            rgba(0, 0, 0, 0.94) 15%,
            rgba(0, 0, 0, 0.94) 85%,
            rgba(0, 0, 0, 0) 100%
          );
          -webkit-mask-image: linear-gradient(
            180deg,
            rgba(0, 0, 0, 0) 0%,
            rgba(0, 0, 0, 0.94) 15%,
            rgba(0, 0, 0, 0.94) 85%,
            rgba(0, 0, 0, 0) 100%
          );
          pointer-events: none;
          z-index: 0;
        }

        .about-backdrop-vignette {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(3, 7, 18, 0.92) 0%, rgba(3, 7, 18, 0.72) 48%, rgba(3, 7, 18, 0.18) 100%),
            linear-gradient(180deg, #030712 0%, rgba(3, 7, 18, 0.04) 20%, rgba(3, 7, 18, 0.04) 80%, #030712 100%);
          pointer-events: none;
          z-index: 1;
        }

        .about-backdrop-inner {
          position: relative;
          z-index: 2;
          max-width: 1120px;
          margin: 0 auto;
        }

        .about-faq-accordion {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          max-width: 680px;
        }

        .about-faq-item {
          position: relative;
          background: linear-gradient(90deg, rgba(9, 16, 30, 0.88) 0%, rgba(7, 13, 25, 0.78) 70%, rgba(3, 105, 161, 0.18) 100%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 14px 32px rgba(0, 0, 0, 0.44);
          transition: background 0.25s ease;
        }

        .about-faq-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(180deg, #38bdf8 0%, #0369a1 100%);
          opacity: 0.65;
          transition: opacity 0.25s ease;
          z-index: 2;
        }

        .about-faq-item.open::before {
          opacity: 1;
        }

        .about-faq-trigger {
          width: 100%;
          background: transparent;
          border: none;
          padding: 1.08rem 1.35rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          text-align: left;
          color: #f8fafc;
          font-family: "Comum", Arial, sans-serif !important;
          font-size: 1.04rem;
          letter-spacing: 0.01em;
          cursor: pointer;
        }

        .about-faq-chevron {
          color: #38bdf8;
          flex-shrink: 0;
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .about-faq-item.open .about-faq-chevron {
          transform: rotate(180deg);
        }

        .about-faq-panel {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 0.38s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.28s ease;
        }

        .about-faq-item.open .about-faq-panel {
          grid-template-rows: 1fr;
          opacity: 1;
        }

        .about-faq-panel-inner {
          overflow: hidden;
          min-height: 0;
        }

        .about-faq-answer {
          margin: 0;
          padding: 0 1.35rem 1.18rem 1.35rem;
          color: #cbd5e1;
          font-size: 0.93rem;
          line-height: 1.72;
        }

        .youtube-feature-box {
          position: relative;
          max-width: 1120px;
          width: 100%;
          min-height: 310px;
          margin: 0 auto;
          background: #0b1222;
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          align-items: center;
          box-shadow: 0 22px 50px rgba(0, 0, 0, 0.58);
        }

        .youtube-feature-bg {
          position: absolute;
          top: 0;
          right: 0;
          width: 68%;
          height: 100%;
          background-size: cover;
          background-position: center;
          mask-image: linear-gradient(to left, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.55) 55%, rgba(0, 0, 0, 0) 100%);
          -webkit-mask-image: linear-gradient(to left, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.55) 55%, rgba(0, 0, 0, 0) 100%);
          z-index: 0;
          pointer-events: none;
        }

        .youtube-feature-content {
          position: relative;
          z-index: 2;
          padding: 2.75rem 3rem;
          max-width: 590px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1.35rem;
        }

        .youtube-actions-row {
          display: grid;
          grid-template-columns: repeat(2, 190px);
          gap: 0.85rem;
        }

        .youtube-equal-btn {
          height: 48px;
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          border-radius: 9px;
          font-family: "Regular", sans-serif;
          font-size: 0.84rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none !important;
          white-space: nowrap;
        }

        .youtube-equal-btn.sub {
          background: #dc2626;
          color: #ffffff !important;
        }

        .youtube-equal-btn.channel {
          background: #172133;
          color: #cbd5e1 !important;
        }

        .glass-panel {
          background: #0a1220;
          border: none !important;
          outline: none !important;
          border-radius: 10px;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.5);
        }

        .nb-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 0.85rem 1.25rem;
          background: #0369a1;
          color: #ffffff !important;
          text-decoration: none !important;
          border: none;
          border-radius: 8px;
          font-family: "Regular", sans-serif;
          font-size: 0.82rem;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .nb-btn-primary:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .nb-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 0.85rem 1.25rem;
          background: #131c2e;
          color: #cbd5e1 !important;
          text-decoration: none !important;
          border: none;
          border-radius: 8px;
          font-family: "Regular", sans-serif;
          font-size: 0.82rem;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .nb-btn-secondary:disabled {
          opacity: 0.32;
          cursor: not-allowed;
        }

        .nb-tab-group {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          background: #09101e;
          padding: 0.28rem;
          border-radius: 9px;
          flex-wrap: wrap;
        }
        .nb-tab-pill {
          background: transparent;
          color: #94a3b8;
          border: none;
          padding: 0.49rem 0.98rem;
          border-radius: 7px;
          font-family: "Regular", sans-serif;
          font-size: 0.77rem;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          text-decoration: none !important;
          transition: background-color 0.25s cubic-bezier(0.22, 1, 0.36, 1), color 0.25s ease;
        }
        .nb-tab-pill.active {
          background: #132036;
          color: #38bdf8;
        }
        .nb-tab-pill.youtube-tab {
          color: #fca5a5;
        }
        .nb-tab-pill.youtube-tab.active {
          background: #dc2626;
          color: #ffffff;
        }

        .nb-choice-btn {
          flex: 1;
          padding: 0.78rem 0.9rem;
          background: #172133;
          border: none;
          border-radius: 8px;
          color: #94a3b8;
          font-family: "Regular", sans-serif;
          font-size: 0.8rem;
          font-weight: 400;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .nb-choice-btn.active {
          background: #0369a1;
          color: #ffffff;
        }

        .nb-icon-btn {
          background: rgba(255, 255, 255, 0.08);
          border: none;
          color: #ffffff;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .nb-icon-btn:hover {
          background: rgba(255, 255, 255, 0.14);
        }

        .nb-inline-btn {
          background: rgba(14, 165, 233, 0.12);
          border: none;
          padding: 0.48rem 1.05rem;
          border-radius: 7px;
          color: #38bdf8;
          font-family: "Regular", sans-serif;
          font-size: 0.74rem;
          font-weight: 400;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .back-to-top-btn {
          position: fixed;
          bottom: 1.65rem;
          right: 1.65rem;
          z-index: 950;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: linear-gradient(135deg, #082f49 0%, #0369a1 100%);
          color: #f8fafc;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65);
          opacity: 0;
          visibility: hidden;
          transform: translateY(14px);
          transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.38s ease;
        }
        .back-to-top-btn.visible {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .share-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 9px;
          color: #ffffff;
          border: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .share-btn-copy {
          background: #1e293b;
          color: #e2e8f0;
        }
        .share-btn-whatsapp {
          background: #1da851;
          color: #ffffff;
        }
        .share-btn-facebook {
          background: #1666d1;
          color: #ffffff;
        }
        .share-btn-instagram {
          background: linear-gradient(45deg, #d9822b 0%, #c95832 30%, #bd223a 65%, #9e1672 100%);
          color: #ffffff;
        }

        .page-num-btn {
          width: 34px;
          height: 34px;
          border-radius: 7px;
          background: #09101e;
          color: #94a3b8;
          border: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
        }
        .page-num-btn.active {
          background: #0369a1;
          color: #ffffff;
        }

        .tatic-slot {
          z-index: 1;
        }
        .tatic-slot:hover,
        .tatic-slot.force-open {
          z-index: 80;
        }

        .plane-hover-box {
          padding: 0;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }

        .tatic-plane {
          transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), filter 0.48s ease;
        }
        .tatic-slot.occupied .tatic-plane {
          filter: drop-shadow(0 12px 16px rgba(0, 0, 0, 0.65));
        }
        .tatic-slot.vacant .tatic-plane {
          filter: grayscale(100%) opacity(22%);
        }

        .tatic-slot.occupied:hover .tatic-plane {
          transform: translateY(-4px) scale(1.025);
          filter: drop-shadow(0 16px 22px rgba(0, 0, 0, 0.78));
        }
        .tatic-slot.vacant:hover .tatic-plane {
          transform: translateY(-2px) scale(1.015);
          filter: grayscale(80%) opacity(36%);
        }

        .slot-number-badge {
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.65));
        }

        .slot-info {
          opacity: 0;
          visibility: hidden;
          transform: translateY(-50%) scale(0.98);
          transition: opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1), transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.34s ease;
          position: absolute;
          top: 50%;
          z-index: 120;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          min-width: 245px;
          max-width: 310px;
          width: max-content;
        }

        .slot-info::before {
          content: '';
          position: absolute;
          top: -12px;
          bottom: -12px;
          width: 48px;
        }

        .tatic-slot:hover .slot-info,
        .tatic-slot.force-open .slot-info {
          opacity: 1;
          visibility: visible;
          transform: translateY(-50%) scale(1);
          pointer-events: auto;
        }

        .slot-right { left: calc(50% + 102px); }
        .slot-right::before { left: -48px; }

        .slot-left { right: calc(50% + 102px); }
        .slot-left::before { right: -48px; }

        .bio-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          width: 100%;
          min-width: 245px;
          background: linear-gradient(135deg, rgba(8, 15, 29, 0.88) 0%, rgba(5, 10, 20, 0.84) 100%);
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
          border: none !important;
          outline: none !important;
          border-radius: 12px;
          padding: 0.9rem 1.1rem 0.9rem 1.25rem;
          white-space: nowrap;
          pointer-events: auto;
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.78);
          cursor: default;
        }

        .bio-card.recruit-card {
          background: linear-gradient(135deg, rgba(16, 18, 28, 0.9) 0%, rgba(9, 12, 22, 0.86) 100%);
          border: none !important;
        }
        .slot-left .bio-card.recruit-card {
          border: none !important;
        }

        .bio-card.empty-card {
          justify-content: center;
          min-width: 200px;
          border: none !important;
          background: rgba(7, 13, 25, 0.86);
          padding: 0.75rem 1.15rem;
        }

        .slot-right .bio-card { flex-direction: row; }
        .slot-left .bio-card {
          flex-direction: row-reverse;
          padding: 0.9rem 1.25rem 0.9rem 1.1rem;
          border: none !important;
        }

        .bio-multi-panel {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 260px;
          background: linear-gradient(135deg, rgba(8, 15, 29, 0.9) 0%, rgba(5, 10, 20, 0.86) 100%);
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
          border: none !important;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 24px 52px rgba(0, 0, 0, 0.82);
          pointer-events: auto;
        }
        .slot-left .bio-multi-panel {
          border: none !important;
        }
        .bio-multi-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.6rem 1.05rem;
          background: rgba(56, 189, 248, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.045);
          font-size: 0.68rem;
          color: #7dd3fc;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          white-space: nowrap;
        }
        .bio-multi-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.9rem;
          padding: 0.75rem 1.05rem;
          cursor: default;
          border-bottom: 1px solid rgba(255, 255, 255, 0.035);
          white-space: nowrap;
          transition: background 0.2s ease;
        }
        .bio-multi-item:hover {
          background: rgba(255, 255, 255, 0.04);
        }
        .bio-multi-item:last-child {
          border-bottom: none;
        }
        .slot-left .bio-multi-item {
          flex-direction: row-reverse;
        }

        .bio-text {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }
        .slot-right .bio-text { text-align: left; align-items: flex-start; }
        .slot-left .bio-text { text-align: right; align-items: flex-end; }

        .bio-plus-badge {
          width: 32px;
          height: 32px;
          border-radius: 7px;
          background: rgba(56, 189, 248, 0.14);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #7dd3fc;
          flex-shrink: 0;
        }

        .formacao-scroll-container {
          width: 100%;
          padding-bottom: 5rem !important;
          display: flex;
          justify-content: center;
          overflow: visible !important;
        }

        .formacao-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
          width: 900px;
          flex-shrink: 0;
          margin: 0 auto;
        }

        .splash-screen {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background-color: #030712;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          transition: opacity 0.45s ease, visibility 0.45s ease;
        }
        .splash-screen.hidden {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .news-uniform-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          max-width: 1120px;
          margin: 0 auto;
        }
        .news-uniform-card {
          display: flex;
          flex-direction: column;
          background: #09101e;
          border: none !important;
          outline: none !important;
          border-radius: 10px;
          overflow: hidden;
          cursor: default;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.32);
        }
        .news-uniform-thumb {
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          background: #060a13;
          flex-shrink: 0;
        }
        .news-uniform-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }
        .news-uniform-body {
          padding: 1.4rem 1.5rem 1.35rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
          gap: 1.15rem;
        }
        .editorial-meta-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: "Regular", sans-serif;
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .news-reader-modal {
          position: relative;
          width: 96%;
          max-width: 1280px;
          min-height: 680px;
          max-height: 92svh;
          background: #0a101f;
          border: none !important;
          outline: none !important;
          border-radius: 14px;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          box-shadow: 0 32px 75px rgba(0, 0, 0, 0.82);
          animation: scaleIn 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .news-reader-text-col {
          position: relative;
          z-index: 2;
          padding: 2.6rem 2.5rem 5.5rem 3.25rem;
          overflow-y: auto;
          max-height: 92svh;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }
        .news-reader-media-col {
          position: relative;
          min-height: 100%;
          overflow: hidden;
          background: #0a101f;
        }
        .news-reader-media-col img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }
        .news-reader-fade {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right, #0a101f 0%, rgba(10, 16, 31, 0.75) 26%, rgba(10, 16, 31, 0.12) 72%, rgba(10, 16, 31, 0) 100%),
            linear-gradient(to top, #0a101f 0%, rgba(10, 16, 31, 0.55) 22%, rgba(10, 16, 31, 0) 45%);
          pointer-events: none;
        }
        .news-reader-share-dock {
          position: absolute;
          bottom: 22px;
          right: 24px;
          z-index: 20;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: #0a101f;
          padding: 0.5rem 0.7rem 0.5rem 0.95rem;
          border-radius: 11px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
        }

        .videos-showcase-list {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2.25rem;
          width: 100%;
        }
        .video-theater-frame {
          position: relative;
          width: 100%;
          max-width: 960px;
          aspect-ratio: 16 / 9;
          background: #000000;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 24px 55px -12px rgba(0, 0, 0, 0.78);
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.35rem;
        }

        .modern-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: none;
          border-bottom: 2px solid rgba(255,255,255,0.14);
          outline: none;
          padding: 0.85rem 1rem;
          color: #ffffff;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 400;
          box-sizing: border-box;
        }
        .modern-input:focus {
          background: rgba(14, 165, 233, 0.08);
          border-bottom-color: #38bdf8;
        }
        .modern-input::placeholder { color: #64748b !important; opacity: 0.6 !important; }

        .section-container {
          padding: 4rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 10;
        }

        #agenda, #noticias, #midias, #sobre {
          content-visibility: auto;
          contain-intrinsic-size: 1px 650px;
        }

        .footer-wrapper { border-top: 1px solid rgba(255,255,255,0.06); padding: 4rem 2rem 2rem; margin-top: 5rem; background: transparent; }
        .footer-grid { display: grid; grid-template-columns: 2fr 1.5fr 1.5fr; gap: 3rem; max-width: 1200px; margin: 0 auto; }
        .footer-heading { font-size: 1.05rem; color: #fff; margin: 0 0 1.5rem 0; letter-spacing: 0.05em; font-weight: 400; }
        .footer-link { color: #94a3b8; text-decoration: none; font-size: 0.9rem; margin-bottom: 0.8rem; display: block; cursor: pointer; }
        .footer-pills { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.5rem; }
        .footer-pill { background: #131c2e; border: none; padding: 0.65rem 1.25rem; border-radius: 8px; font-weight: 400; font-size: 0.92rem; color: #f8fafc; cursor: pointer; display: flex; align-items: center; gap: 8px; text-decoration: none !important; }
        .footer-bottom { border-top: 1px solid rgba(255,255,255,0.05); margin-top: 4rem; padding-top: 2rem; display: flex; justify-content: space-between; font-size: 0.8rem; color: #94a3b8; max-width: 1200px; margin-left: auto; margin-right: auto; }
        .legal-footer-link { color: #94a3b8; cursor: pointer; display: flex; gap: 6px; align-items: center; user-select: none; }

        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .reveal-on-scroll.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .gallery-card {
          position: relative;
          width: 100%;
          aspect-ratio: 16/9;
          border-radius: 9px;
          overflow: hidden;
          cursor: pointer;
          box-shadow: 0 12px 24px -6px rgba(0,0,0,0.45);
        }

        .pilot-bg-img {
          position: absolute;
          top: 0;
          left: 0;
          width: 50%;
          height: 100%;
          background-size: cover;
          background-position: center left;
          mask-image: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
          -webkit-mask-image: linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%);
          opacity: 0.6;
          z-index: 0;
          pointer-events: none;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(3,7,18,0.92);
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          opacity: 0;
          visibility: hidden;
          transition: all 0.28s ease;
        }
        .modal-overlay.active {
          opacity: 1;
          visibility: visible;
        }

        .nav-lightbox-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 8px;
          background: rgba(23, 33, 51, 0.92);
          border: none;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
        }

        .form-two-cols {
          display: grid;
          grid-template-columns: 1.6fr 0.8fr;
          gap: 1rem;
        }

        @media (hover: none) {
          .pilot-trigger-btn {
            opacity: 1 !important;
            pointer-events: auto !important;
          }
        }

        @media (max-width: 980px) {
          .news-uniform-grid,
          .gallery-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .op-fields-horizontal-row {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 900px) {
          .pilot-trigger-btn {
            opacity: 1 !important;
            pointer-events: auto !important;
          }

          .tb-hero-stage {
            height: calc(62svh - 3pc);
            min-height: 352px;
          }
          .tb-hero-topbar {
            padding: 1.05rem 1.15rem;
          }
          .tb-hero-logo {
            height: 50px;
          }
          .tb-top-action-link {
            display: none;
          }
          .tb-hero-center {
            padding: 0 1.25rem 2.15rem;
          }
          .tb-bottom-navbar {
            height: 54px;
          }
          .tb-navbar-spacer {
            height: 54px;
          }
          .tb-bottom-nav-inner {
            justify-content: flex-start;
            gap: 1.45rem;
            padding: 0 1.15rem;
          }
          .tb-bottom-nav-item {
            font-size: calc(0.84rem - 1px);
          }

          .about-backdrop-stage {
            padding: 3.25rem 1.15rem;
          }
          .about-backdrop-image {
            background-position: center;
            opacity: 0.44;
          }
          .about-backdrop-vignette {
            background:
              linear-gradient(180deg, #030712 0%, rgba(3, 7, 18, 0.72) 35%, rgba(3, 7, 18, 0.72) 70%, #030712 100%);
          }

          .youtube-feature-bg {
            width: 100%;
            opacity: 0.34;
            mask-image: linear-gradient(to top, rgba(0, 0, 0, 0) 8%, rgba(0, 0, 0, 0.88) 100%);
            -webkit-mask-image: linear-gradient(to top, rgba(0, 0, 0, 0) 8%, rgba(0, 0, 0, 0.88) 100%);
          }
          .youtube-feature-content {
            padding: 1.85rem 1.4rem;
          }

          .news-reader-modal {
            grid-template-columns: 1fr;
            display: flex;
            flex-direction: column;
            max-height: 90svh;
            min-height: auto;
            overflow-y: auto;
          }
          .news-reader-media-col {
            position: relative;
            width: 100%;
            height: 220px;
            flex-shrink: 0;
            order: 1;
          }
          .news-reader-fade {
            background: linear-gradient(to top, #0a101f 4%, rgba(10, 16, 31, 0.35) 55%, rgba(10, 16, 31, 0) 100%);
          }
          .news-reader-text-col {
            padding: 1.35rem 1.4rem 1.1rem;
            max-height: none;
            overflow-y: visible;
            order: 2;
          }
          .news-reader-share-dock {
            position: static;
            order: 3;
            align-self: flex-end;
            margin: 0 1.4rem 1.4rem auto;
            flex-wrap: wrap;
          }

          .slot-info {
            left: 50% !important;
            right: auto !important;
            top: 94% !important;
            transform: translateX(-50%) !important;
            width: max-content !important;
            min-width: 245px !important;
          }
          .slot-info::before {
            display: none !important;
          }
          .tatic-slot:hover .slot-info,
          .tatic-slot.force-open .slot-info {
            transform: translate(-50%, 14px) !important;
          }
          .bio-card, .slot-left .bio-card, .slot-right .bio-card {
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 0.82rem 1.1rem !important;
            white-space: nowrap !important;
            border: none !important;
          }
          .slot-left .bio-multi-panel {
            border: none !important;
          }
          .slot-left .bio-multi-item {
            flex-direction: row !important;
          }
          .slot-left .bio-card.recruit-card, .slot-right .bio-card.recruit-card {
            border: none !important;
          }
          .slot-left .bio-text, .slot-right .bio-text {
            text-align: left !important;
            align-items: flex-start !important;
          }

          .section-container { padding: 2.65rem 1.15rem !important; }
          .footer-grid { grid-template-columns: 1fr; gap: 2rem; }
          .footer-bottom { flex-direction: column; gap: 1rem; text-align: center; }

          .formacao-scroll-container {
            padding-bottom: 2.5rem !important;
            overflow-x: hidden !important;
          }
          .formacao-wrapper {
            transform: scale(0.62) !important;
            margin-bottom: -175px !important;
          }

          .pilot-bg-img {
            width: 100% !important;
            height: 100% !important;
            opacity: 0.15 !important;
            mask-image: none !important;
            -webkit-mask-image: none !important;
          }
          .modal-content-pilot { padding: 0 !important; }
          .bio-container-content {
            padding: 2.25rem 1.4rem !important;
            margin-left: 0 !important;
            width: 100% !important;
            align-items: flex-start !important;
            text-align: left !important;
          }
          .bio-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            text-align: left !important;
            gap: 0.5rem !important;
          }
        }

        @media (max-width: 640px) {
          .tb-hero-stage {
            height: calc(56svh - 3pc);
            min-height: 312px;
          }
          .tb-hero-overline {
            letter-spacing: 0.2em;
            font-size: 0.68rem;
          }
          .compact-side-drawer {
            margin: 0.65rem;
            width: calc(100vw - 1.3rem);
            max-width: 310px;
          }
          .section-header-row {
            align-items: flex-start;
            margin-bottom: 1.5rem;
            gap: 1rem;
          }
          .section-header-right-menu {
            width: 100%;
            justify-content: stretch;
            margin-left: 0;
          }
          .pilots-independent-columns {
            flex-direction: column;
            gap: 0.85rem;
          }
          .pilots-independent-col {
            width: 100%;
            gap: 0.85rem;
          }
          .news-uniform-grid,
          .gallery-grid,
          .op-fields-horizontal-row,
          .requested-places-grid {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }
          .operation-horizontal-panel {
            padding: 1.35rem 1.1rem;
            gap: 1.05rem;
          }
          .op-header-inline {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.35rem;
          }
          .op-actions-horizontal-row {
            flex-direction: column;
            align-items: stretch;
            gap: 0.95rem;
          }
          .op-antispam-compact {
            width: 100%;
            justify-content: space-between;
          }
          .op-submit-btn {
            width: 100%;
          }
          .agenda-card-fused {
            padding: 0.78rem 0.95rem;
            gap: 0.65rem;
            align-items: center;
          }
          .agenda-card-info {
            gap: 0.35rem 0.55rem;
            min-width: 0;
            flex: 1;
          }
          .agenda-status-fused {
            font-size: 0.64rem;
            letter-spacing: 0.1em;
          }
          .requested-place-item {
            padding: 0.74rem 0.95rem;
            gap: 0.6rem;
          }
          .requested-place-city {
            font-size: 0.85rem;
          }
          .requested-place-status,
          .requested-place-status.status-gold {
            font-size: 0.63rem;
            letter-spacing: 0.1em;
          }
          .about-faq-trigger {
            padding: 0.98rem 1.15rem;
            font-size: 0.98rem;
          }
          .about-faq-answer {
            padding: 0 1.15rem 1.05rem 1.15rem;
            font-size: 0.89rem;
          }
          .form-two-cols { grid-template-columns: 1fr; }
          .nb-tab-group {
            width: 100%;
            justify-content: center;
          }
          .nb-tab-pill {
            padding: 0.5rem 0.72rem;
            font-size: 0.72rem;
            flex: 1 1 auto;
            justify-content: center;
          }
          .youtube-actions-row {
            grid-template-columns: 1fr;
            width: 100%;
          }
          .back-to-top-btn {
            bottom: 1.1rem;
            right: 1.1rem;
            width: 40px;
            height: 40px;
          }
          .nav-lightbox-btn {
            width: 38px;
            height: 38px;
          }
          .nav-lightbox-btn.prev-lb { left: 8px !important; }
          .nav-lightbox-btn.next-lb { right: 8px !important; }
          .formacao-wrapper {
            transform: scale(0.41) !important;
            margin-bottom: -260px !important;
          }
        }

        @media (max-width: 400px) {
          .formacao-wrapper {
            transform: scale(0.35) !important;
            margin-bottom: -290px !important;
          }
        }
      `}</style>

      {shareToast && (
        <div style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', left: '1.25rem', maxWidth: '380px', marginLeft: 'auto', zIndex: 100005, background: '#0f172a', borderLeft: '3px solid #38bdf8', padding: '0.85rem 1.15rem', borderRadius: '9px', color: '#f8fafc', fontSize: '0.84rem', boxShadow: '0 16px 38px rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', gap: '0.6rem', animation: 'fadeIn 0.25s ease' }}>
          <Share2 size={15} color="#38bdf8" />
          <span>{shareToast}</span>
        </div>
      )}

      <button
        type="button"
        onClick={scrollToTop}
        className={`back-to-top-btn ${showBackToTop ? 'visible' : ''}`}
        aria-label="Voltar ao topo"
      >
        <ChevronUp size={20} strokeWidth={2.2} />
      </button>

      {!cookiesAccepted && (
        <div style={{ position: 'fixed', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', zIndex: 99999, background: '#0f172a', borderLeft: '3px solid #38bdf8', borderRadius: '10px', padding: '1.15rem 1.35rem', display: 'flex', alignItems: 'center', gap: '1.25rem', boxShadow: '0 18px 45px rgba(0,0,0,0.65)', width: '94%', maxWidth: '820px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px' }}>
            <h4 style={{ margin: '0 0 0.35rem 0', color: '#f8fafc', fontSize: '0.9rem', letterSpacing: '0.06em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cookie size={16} color="#38bdf8" /> Preferências de Cookies
            </h4>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.82rem', lineHeight: 1.5 }}>
              Utilizamos apenas cookies essenciais para o funcionamento da página, sem anúncios ou rastreamento externo.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flex: '1 1 auto', justifyContent: 'flex-end' }}>
            <button onClick={recusarCookies} className="nb-btn-secondary" style={{ padding: '0.58rem 1.1rem', fontSize: '0.75rem' }}>Recusar</button>
            <button onClick={aceitarCookies} className="nb-btn-primary" style={{ padding: '0.58rem 1.15rem', fontSize: '0.75rem' }}>Aceitar</button>
          </div>
        </div>
      )}

      <div
        className={`side-drawer-backdrop ${sideDrawerOpen ? 'open' : ''}`}
        onClick={() => setSideDrawerOpen(false)}
      />

      <aside className={`compact-side-drawer noselect ${sideDrawerOpen ? 'open' : ''}`} aria-label="Menu externo">
        <div className="drawer-header-row">
          <img src={logoImage} alt="" style={{ height: '34px', width: 'auto' }} />
          <button
            type="button"
            onClick={() => setSideDrawerOpen(false)}
            className="nb-icon-btn"
            aria-label="Fechar menu"
          >
            <X size={17} color="#ffffff" />
          </button>
        </div>

        <div className="drawer-nav-list">
          <button
            type="button"
            className="drawer-nav-link"
            onClick={() => { setSideDrawerOpen(false); navigate('/a29'); }}
          >
            <span className="drawer-link-left">
              <Plane size={15} color="#ffffff" /> A-29 SUPER TUCANO
            </span>
            <ArrowRight size={14} color="#ffffff" />
          </button>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="drawer-nav-link"
            onClick={() => setSideDrawerOpen(false)}
          >
            <span className="drawer-link-left">
              <YouTubeSvg size={15} /> YouTube
            </span>
            <ExternalLink size={13} color="#ffffff" />
          </a>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="drawer-nav-link"
            onClick={() => setSideDrawerOpen(false)}
          >
            <span className="drawer-link-left">
              <InstagramSvg /> Instagram
            </span>
            <ExternalLink size={13} color="#ffffff" />
          </a>

          <a
            href={CONTACT_EMAIL}
            className="drawer-nav-link"
            onClick={() => setSideDrawerOpen(false)}
          >
            <span className="drawer-link-left">
              <Mail size={15} color="#ffffff" /> E-mail
            </span>
            <ExternalLink size={13} color="#ffffff" />
          </a>
        </div>
      </aside>

      <div className={`splash-screen ${!isAppLoading ? 'hidden' : ''}`}>
        <img
          src={logoImage}
          alt=""
          style={{ width: '168px', height: 'auto' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ width: '210px', height: '4px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${loadingProgress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #0369a1 0%, #0ea5e9 55%, #7dd3fc 100%)',
                transition: 'width 0.05s linear'
              }}
            />
          </div>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8', letterSpacing: '0.16em', fontVariantNumeric: 'tabular-nums' }}>
            {loadingProgress}%
          </span>
        </div>
      </div>

      <section ref={heroStageRef} className="tb-hero-stage">
        {heroSlides.map((slideImg, index) => (
          <div
            key={`${slideImg}-${index}`}
            className={`hero-slide-layer ${heroSlideIndex === index ? 'active' : ''}`}
            style={{
              backgroundImage: `url(${slideImg})`,
              opacity: heroSlideIndex === index ? 1 : 0,
            }}
          />
        ))}

        <div className="tb-hero-vignette" />

        <div className="tb-hero-topbar">
          <div
            onClick={scrollToTop}
            style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          >
            <img src={logoImage} alt="" className="tb-hero-logo" />
          </div>

          <div className="tb-hero-top-actions">
            {alistamentoAberto && (
              <button type="button" className="tb-top-action-link" onClick={() => setIsFormModalOpen(true)}>
                Aliste-se
              </button>
            )}
            <button
              type="button"
              className="tb-menu-trigger"
              onClick={() => setSideDrawerOpen(true)}
              aria-label="Abrir menu lateral"
            >
              <Menu size={25} />
            </button>
          </div>
        </div>

        <div className="tb-hero-center noselect">
          <span className="tb-hero-overline">Esquadrilha da Fumaça Virtual</span>
          <h1 className="tb-hero-title">EDAFS</h1>
        </div>
      </section>

      {isNavPinned && <div className="tb-navbar-spacer" aria-hidden="true" />}
      <nav className={`tb-bottom-navbar noselect ${isNavPinned ? 'pinned' : ''}`} aria-label="Navegação principal">
        <div className="tb-bottom-nav-inner">
          <button
            type="button"
            className={`tb-bottom-nav-item ${activeSection === 'pilotos' ? 'active' : ''}`}
            onClick={() => scrollToSection('pilotos')}
          >
            Fumaceiros
          </button>

          <button
            type="button"
            className={`tb-bottom-nav-item ${activeSection === 'agenda' ? 'active' : ''}`}
            onClick={() => scrollToSection('agenda')}
          >
            Agenda
          </button>

          {hasNoticias && (
            <button
              type="button"
              className={`tb-bottom-nav-item ${activeSection === 'noticias' ? 'active' : ''}`}
              onClick={() => scrollToSection('noticias')}
            >
              Notícias
            </button>
          )}

          <button
            type="button"
            className={`tb-bottom-nav-item ${activeSection === 'sobre' ? 'active' : ''}`}
            onClick={() => scrollToSection('sobre')}
          >
            O Esquadrão
          </button>

          {(hasVideos || hasGaleria) && (
            <button
              type="button"
              className={`tb-bottom-nav-item ${activeSection === 'midias' ? 'active' : ''}`}
              onClick={() => scrollToSection('midias')}
            >
              Mídias
            </button>
          )}

          {solicitacaoAberta && (
            <button
              type="button"
              className="tb-bottom-nav-item"
              onClick={openAgendaSolicitacao}
            >
              Solicitar Demonstração
            </button>
          )}

          {alistamentoAberto && (
            <button
              type="button"
              className="tb-bottom-nav-item"
              onClick={() => setIsFormModalOpen(true)}
            >
              Aliste-se
            </button>
          )}
        </div>
      </nav>

      <div style={{ position: 'relative', background: 'transparent' }}>
        <section id="pilotos" className="section-container">
          <SectionHeaderEditorial
            title="Fumaceiros."
            subtitle="Conheça os pilotos de cada posição da nossa formação."
            rightMenu={
              <div className="nb-tab-group">
                <button
                  type="button"
                  className={`nb-tab-pill ${pilotoViewMode === 'cards' ? 'active' : ''}`}
                  onClick={() => setPilotoViewMode('cards')}
                >
                  <LayoutGrid size={15} /> Cards
                </button>
                <button
                  type="button"
                  className={`nb-tab-pill ${pilotoViewMode === 'formacao' ? 'active' : ''}`}
                  onClick={() => setPilotoViewMode('formacao')}
                >
                  <Plane size={15} /> Formação
                </button>
              </div>
            }
          />

          <div key={`pilotos-${pilotoViewMode}`} className="tab-smooth-view">
            {pilotoViewMode === 'formacao' ? (
              <div className="formacao-scroll-container noselect" style={{ marginTop: '1.5rem' }}>
                <div className="formacao-wrapper">
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {renderFormationSlot('1')}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '7.5rem', marginTop: '-26px' }}>
                    {renderFormationSlot('3')}
                    {renderFormationSlot('2')}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '27.5rem', marginTop: '-26px' }}>
                    {renderFormationSlot('5')}
                    {renderFormationSlot('6')}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '7.5rem', marginTop: '-68px' }}>
                    {renderFormationSlot('7')}
                    {renderFormationSlot('4')}
                  </div>
                </div>
              </div>
            ) : groupedPilotosByPos.length > 0 ? (
              <div className="pilots-independent-columns">
                {distributedPilotColumns.map((colEntries, colIdx) => (
                  <div key={colIdx} className="pilots-independent-col">
                    {colEntries.map(([pos, pilotosInPos]) => {
                      const role = getRoleByPosicao(pos);
                      const isCardOpen = activeCardPos === pos;

                      return (
                        <div
                          key={pos}
                          className={`pilot-position-group-card ${isCardOpen ? 'open' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveCardPos(prev => (prev === pos ? null : pos));
                          }}
                        >
                          <div className="pilot-position-group-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', minWidth: 0 }}>
                              <span style={{
                                fontSize: '2.2rem',
                                fontFamily: '"PosicaoFont", sans-serif',
                                background: 'linear-gradient(135deg, #fde047 0%, #d97706 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                color: 'transparent',
                                lineHeight: 1,
                                flexShrink: 0,
                                minWidth: '30px',
                                textAlign: 'center'
                              }}>
                                {pos}
                              </span>

                              <span style={{ fontSize: '0.98rem', color: '#f8fafc', letterSpacing: '0.03em' }}>
                                {role}
                              </span>
                            </div>
                          </div>

                          <div className="pilot-position-drawer" onClick={(e) => e.stopPropagation()}>
                            <div className="pilot-position-drawer-inner">
                              {pilotosInPos.map((piloto, idx) => {
                                const patenteAbbr = getPatenteAbbr(piloto.patente);
                                const displayName = piloto.nomeVisivel || piloto.nome;

                                return (
                                  <div key={piloto.id || idx} className="pilot-group-member">
                                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                      <span style={{ fontSize: '1rem', color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {patenteAbbr ? `${patenteAbbr} ` : ''}{displayName}
                                      </span>
                                      {piloto.cidade && (
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '3px' }}>
                                          {piloto.cidade} {piloto.uf ? `- ${piloto.uf}` : ''}
                                        </span>
                                      )}
                                    </div>

                                    <button
                                      type="button"
                                      className="pilot-trigger-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedPiloto(piloto);
                                      }}
                                      aria-label={`Ver perfil de ${displayName}`}
                                    >
                                      <Plus size={19} strokeWidth={2.1} color="#38bdf8" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-panel" style={{ maxWidth: '1120px', margin: '0 auto', padding: '2.5rem', textAlign: 'center', color: '#94a3b8' }}>
                Nenhum piloto ativo cadastrado no momento.
              </div>
            )}
          </div>
        </section>
      </div>

      <div style={{ position: 'relative', overflow: 'hidden', background: 'transparent' }}>
        <section id="agenda" className="section-container" style={{ paddingTop: '2.5rem', paddingBottom: '3rem' }}>
          <SectionHeaderEditorial
            title="Agenda de Demonstrações."
            subtitle="Datas e locais das nossas próximas exibições."
            rightMenu={
              <div className="nb-tab-group">
                <button
                  className={`nb-tab-pill ${agendaTab === 'proximas' ? 'active' : ''}`}
                  onClick={() => { setAgendaTab('proximas'); setAgendaPage(1); }}
                >
                  <Calendar size={15} /> Próximas datas
                </button>

                <button
                  className={`nb-tab-pill ${agendaTab === 'historico' ? 'active' : ''}`}
                  onClick={() => { setAgendaTab('historico'); setAgendaPage(1); }}
                >
                  <History size={15} /> Histórico
                </button>

                {solicitacaoAberta && (
                  <button
                    type="button"
                    className={`nb-tab-pill ${agendaTab === 'solicitar' ? 'active' : ''}`}
                    onClick={() => setAgendaTab('solicitar')}
                  >
                    <Plus size={15} /> Solicitar Demonstração
                  </button>
                )}
              </div>
            }
          />

          <div className="reveal-on-scroll" style={{ maxWidth: '1120px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div key={`agenda-${agendaTab}-${safeAgendaPage}`} className="tab-smooth-view" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {agendaTab === 'solicitar' ? (
                <>
                  {demoAlreadyRequested ? (
                    <div className="glass-panel" style={{ padding: '2rem 1.85rem', maxWidth: '1040px', width: '100%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 320px' }}>
                        <CheckCircle2 size={34} color="#10b981" style={{ flexShrink: 0 }} />
                        <div>
                          <h3 className="section-title-comum" style={{ margin: '0 0 0.25rem 0', fontSize: '1.28rem', color: '#f8fafc' }}>
                            Solicitação Já Enviada
                          </h3>
                          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.55 }}>
                            Já existe uma solicitação de demonstração registrada por este dispositivo. Nossa equipe analisará a disponibilidade da data e do aeroporto de apoio informado.
                          </p>
                        </div>
                      </div>
                      {demoCachedInfo && (
                        <div style={{ padding: '0.6rem 1.15rem', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.04)', fontSize: '0.83rem', color: '#ffffff', display: 'inline-flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <Lock size={13} color="#38bdf8" />
                          <span>{demoCachedInfo.cidade}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form noValidate onSubmit={handleSubmitDemoRequest} className="operation-horizontal-panel">
                      <div className="op-header-inline">
                        <h3 className="section-title-comum" style={{ margin: 0, fontSize: '1.38rem', color: '#ffffff' }}>
                          Faça sua Solicitação
                        </h3>
                      </div>

                      <div className="op-fields-horizontal-row">
                        <div>
                          <label className="op-field-label">CIDADE *</label>
                          <input
                            type="text"
                            title=""
                            maxLength={65}
                            className="op-field-input"
                            placeholder="Ex: Ribeirão Preto"
                            value={demoCidade}
                            onChange={(e) => setDemoCidade(e.target.value)}
                          />
                        </div>

                        <div ref={estadoBoxRef}>
                          <label className="op-field-label">ESTADO *</label>
                          <div className="op-searchable-select-wrap">
                            <input
                              type="text"
                              title=""
                              autoComplete="off"
                              className="op-field-input op-searchable-input"
                              placeholder="Digite ou selecione"
                              value={demoEstadoQuery}
                              onFocus={() => setEstadoDropdownOpen(true)}
                              onChange={handleEstadoInputChange}
                              onBlur={handleEstadoInputBlur}
                            />
                            <span className="op-searchable-chevron">
                              <ChevronDown size={15} />
                            </span>

                            {estadoDropdownOpen && (
                              <div className="op-searchable-dropdown">
                                {filteredEstadosOptions.length > 0 ? (
                                  filteredEstadosOptions.map((est) => (
                                    <button
                                      key={est.uf}
                                      type="button"
                                      className={`op-searchable-option ${demoEstadoUf === est.uf ? 'selected' : ''}`}
                                      onMouseDown={(ev) => {
                                        ev.preventDefault();
                                        handleSelectEstadoOption(est.uf, est.nome);
                                      }}
                                    >
                                      <span>{est.nome}</span>
                                      <span style={{ color: '#38bdf8', fontSize: '0.78rem', letterSpacing: '0.08em' }}>{est.uf}</span>
                                    </button>
                                  ))
                                ) : (
                                  <div style={{ padding: '0.55rem 0.7rem', color: '#64748b', fontSize: '0.82rem' }}>
                                    Nenhum estado encontrado
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="op-field-label">AEROPORTO DE APOIO *</label>
                          <input
                            type="text"
                            title=""
                            maxLength={50}
                            className="op-field-input"
                            placeholder="Ex: SBRP / Leite Lopes"
                            value={demoAeroportoApoio}
                            onChange={(e) => setDemoAeroportoApoio(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="op-field-label">DATA DESEJADA *</label>
                          <input
                            type="text"
                            title=""
                            inputMode="numeric"
                            maxLength={10}
                            className="op-field-input op-date-box"
                            placeholder="DD/MM/AAAA"
                            value={demoDataDesejada}
                            onChange={(e) => setDemoDataDesejada(formatDateMaskBR(e.target.value))}
                          />
                        </div>
                      </div>

                      <div className="op-actions-horizontal-row">
                        <div>
                          <label className="op-field-label">
                            VERIFICAÇÃO ANTI-SPAM *
                          </label>
                          <div className="op-antispam-compact">
                            <span style={{ fontSize: '0.84rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>Quanto é</span>
                            <span className="op-math-badge">
                              {mathChallenge.a} + {mathChallenge.b} =
                            </span>
                            <input
                              type="text"
                              title=""
                              inputMode="numeric"
                              maxLength={3}
                              placeholder="?"
                              value={mathAnswer}
                              onChange={(e) => setMathAnswer(e.target.value.replace(/\D/g, ''))}
                              className="op-math-input"
                            />
                            <button
                              type="button"
                              onClick={refreshMathCaptcha}
                              className="op-math-refresh"
                              aria-label="Novo cálculo"
                            >
                              <RefreshCw size={14} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmittingDemo || !isDemoFormReady}
                          className="op-submit-btn"
                        >
                          {isSubmittingDemo ? 'ENVIANDO...' : 'ENVIAR SOLICITAÇÃO'}
                        </button>
                      </div>
                    </form>
                  )}

                  {dbSolicitacoes.length > 0 && (
                    <div className="requested-places-section">
                      <div className="requested-places-header">
                        <span style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.13em' }}>
                          Locais já solicitados ({dbSolicitacoes.length})
                        </span>

                        {totalSolicitacoesPages > 1 && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="nb-btn-secondary"
                              style={{ padding: '0.32rem 0.68rem', fontSize: '0.7rem' }}
                              disabled={safeSolicitacoesPage === 1}
                              onClick={() => setSolicitacoesPage(p => Math.max(1, p - 1))}
                              aria-label="Página anterior de locais solicitados"
                            >
                              <ChevronLeft size={13} />
                            </button>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', letterSpacing: '0.08em' }}>
                              {safeSolicitacoesPage} / {totalSolicitacoesPages}
                            </span>
                            <button
                              type="button"
                              className="nb-btn-secondary"
                              style={{ padding: '0.32rem 0.68rem', fontSize: '0.7rem' }}
                              disabled={safeSolicitacoesPage === totalSolicitacoesPages}
                              onClick={() => setSolicitacoesPage(p => Math.min(totalSolicitacoesPages, p + 1))}
                              aria-label="Próxima página de locais solicitados"
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="requested-places-grid">
                        {currentSolicitacoes.map((req, idx) => {
                          const normReqStatus = (req.status || '').trim().toLowerCase();
                          const isConfirmed = normReqStatus === 'confirmado' || normReqStatus === 'aprovado';
                          const isCanceled = normReqStatus === 'cancelado' || normReqStatus === 'recusado';
                          const isPendingGold = !isConfirmed && !isCanceled;

                          let reqAccent = '#d97706';
                          let reqBg = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(253, 224, 71, 0.06) 85%, rgba(217, 119, 6, 0.22) 100%)';
                          let reqTextColor = '#fde047';

                          if (isConfirmed) {
                            reqAccent = '#10b981';
                            reqBg = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(16, 185, 129, 0.06) 85%, rgba(16, 185, 129, 0.22) 100%)';
                            reqTextColor = '#34d399';
                          } else if (isCanceled) {
                            reqAccent = '#ef4444';
                            reqBg = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(239, 68, 68, 0.06) 85%, rgba(239, 68, 68, 0.22) 100%)';
                            reqTextColor = '#f87171';
                          }

                          return (
                            <div
                              key={req.id || idx}
                              className={`requested-place-item ${isPendingGold ? 'is-pending-gold' : ''}`}
                              style={{
                                background: reqBg,
                                borderLeft: isPendingGold ? 'none' : `3px solid ${reqAccent}`,
                              }}
                            >
                              <span className="requested-place-city">{req.cidade}</span>
                              <span
                                className={`requested-place-status ${isPendingGold ? 'status-gold' : ''}`}
                                style={isPendingGold ? undefined : { color: reqTextColor }}
                              >
                                {formatSolicitacaoStatusLabel(req.status)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : Object.keys(groupedAgenda).length > 0 ? (
                Object.keys(groupedAgenda).map(month => {
                  const itemsInMonth = groupedAgenda[month];
                  const canCollapse = itemsInMonth.length > 4;
                  const isCollapsed = canCollapse
                    ? (collapsedMonths[month] !== undefined ? collapsedMonths[month] : true)
                    : false;

                  const totalMonthPages = Math.ceil(itemsInMonth.length / AGENDA_MONTH_PER_PAGE) || 1;
                  const currentMonthSubPage = Math.min(monthPages[month] || 1, totalMonthPages);
                  const visibleMonthItems = isCollapsed
                    ? []
                    : itemsInMonth.slice(
                        (currentMonthSubPage - 1) * AGENDA_MONTH_PER_PAGE,
                        currentMonthSubPage * AGENDA_MONTH_PER_PAGE
                      );

                  return (
                    <div key={month} className="agenda-month-group">
                      <div
                        className={`agenda-month-header ${canCollapse ? 'collapsible' : ''}`}
                        onClick={() => { if (canCollapse) toggleMonthCollapse(month, true); }}
                      >
                        <h3 style={{ fontSize: '0.77rem', color: '#94a3b8', textTransform: 'uppercase', margin: 0, letterSpacing: '0.14em' }}>
                          {month}
                        </h3>

                        {canCollapse && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                            <span>{isCollapsed ? 'Expandir' : 'Recolher'}</span>
                            <ChevronDown
                              size={15}
                              style={{
                                transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                                transition: 'transform 0.3s ease'
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {!isCollapsed && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          {visibleMonthItems.map((dem: Demonstracao, idx: number) => {
                            const normalizedStatus = (dem.status || '').trim().toLowerCase();
                            const isPrevisto = agendaTab !== 'historico' && (dem.status === 'Planejamento' || !dem.status || normalizedStatus === 'previsto');

                            let accentColor = '#d97706';
                            let barGradient = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(253, 224, 71, 0.06) 85%, rgba(217, 119, 6, 0.22) 100%)';
                            let tagTextColor = '#fde047';
                            let statusLabel = dem.status === 'Planejamento' || !dem.status ? 'PREVISTO' : dem.status;

                            if (normalizedStatus === 'confirmado') {
                              accentColor = '#10b981';
                              barGradient = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(16, 185, 129, 0.06) 85%, rgba(16, 185, 129, 0.22) 100%)';
                              tagTextColor = '#34d399';
                            } else if (normalizedStatus === 'cancelado') {
                              accentColor = '#ef4444';
                              barGradient = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(239, 68, 68, 0.06) 85%, rgba(239, 68, 68, 0.22) 100%)';
                              tagTextColor = '#f87171';
                            }

                            if (agendaTab === 'historico') {
                              accentColor = '#475569';
                              barGradient = 'linear-gradient(90deg, #09101e 0%, #09101e 66%, rgba(71, 85, 105, 0.07) 85%, rgba(71, 85, 105, 0.22) 100%)';
                              tagTextColor = '#94a3b8';
                              statusLabel = 'REALIZADO';
                            }

                            const datePart = dem.dataHora.split(' às ')[0] || dem.dataHora;
                            const timePart = dem.dataHora.includes('às') ? ` às ${dem.dataHora.split(' às ')[1]}` : '';

                            return (
                              <div
                                key={dem.id || idx}
                                className={`agenda-card-fused ${isPrevisto ? 'is-previsto' : ''}`}
                                style={{
                                  background: barGradient,
                                  borderLeft: isPrevisto ? 'none' : `3px solid ${accentColor}`,
                                  opacity: agendaTab === 'historico' ? 0.85 : 1
                                }}
                              >
                                <div className="agenda-card-info">
                                  <span style={{ fontSize: '0.86rem', color: '#cbd5e1', fontVariantNumeric: 'tabular-nums' }}>
                                    {datePart}{timePart}
                                  </span>
                                  <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: '0.8rem' }}>•</span>
                                  <span style={{ color: '#f8fafc', fontSize: '0.96rem' }}>
                                    {formatCidadeEstado(dem.cidade)}
                                  </span>
                                </div>

                                <span
                                  className={`agenda-status-fused ${isPrevisto ? 'previsto-gold' : ''}`}
                                  style={isPrevisto ? undefined : { color: tagTextColor }}
                                >
                                  {statusLabel}
                                </span>
                              </div>
                            );
                          })}

                          {totalMonthPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                              <button
                                type="button"
                                className="nb-btn-secondary"
                                style={{ padding: '0.35rem 0.75rem', fontSize: '0.7rem' }}
                                disabled={currentMonthSubPage === 1}
                                onClick={() => changeMonthSubPage(month, Math.max(1, currentMonthSubPage - 1))}
                              >
                                <ChevronLeft size={13} />
                              </button>
                              <span style={{ fontSize: '0.72rem', color: '#94a3b8', letterSpacing: '0.08em' }}>
                                {currentMonthSubPage} / {totalMonthPages}
                              </span>
                              <button
                                type="button"
                                className="nb-btn-secondary"
                                style={{ padding: '0.35rem 0.75rem', fontSize: '0.7rem' }}
                                disabled={currentMonthSubPage === totalMonthPages}
                                onClick={() => changeMonthSubPage(month, Math.min(totalMonthPages, currentMonthSubPage + 1))}
                              >
                                <ChevronRight size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="glass-panel" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9rem' }}>
                  <Calendar size={30} color={agendaTab === 'historico' ? "#64748b" : "#38bdf8"} style={{ opacity: 0.6 }} />
                  <div>
                    {agendaTab !== 'historico' && (
                      <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '1.08rem', color: '#f8fafc' }}>
                        Sem demonstrações agendadas no momento
                      </h4>
                    )}
                    <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', maxWidth: '500px' }}>
                      {agendaTab === 'historico'
                        ? 'As apresentações já realizadas aparecerão listadas neste histórico.'
                        : 'Nosso calendário está aberto para novos eventos no Flight Simulator. Convide o EDAFS para participar do seu evento.'}
                    </p>
                  </div>
                  {agendaTab !== 'historico' && solicitacaoAberta && (
                    <button type="button" className="nb-btn-primary" style={{ marginTop: '0.4rem' }} onClick={() => setAgendaTab('solicitar')}>
                      <Plus size={16} /> Solicitar Demonstração
                    </button>
                  )}
                </div>
              )}
            </div>

            {agendaTab !== 'solicitar' && totalAgendaPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginTop: '0.45rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <button className="nb-btn-secondary" style={{ padding: '0.52rem 1rem', fontSize: '0.74rem' }} onClick={() => setAgendaPage(p => Math.max(1, p - 1))} disabled={safeAgendaPage === 1}>
                  <ChevronLeft size={14} /> Anterior
                </button>
                <span style={{ color: '#94a3b8', fontSize: '0.72rem', letterSpacing: '0.1em' }}>{safeAgendaPage} / {totalAgendaPages}</span>
                <button className="nb-btn-secondary" style={{ padding: '0.52rem 1rem', fontSize: '0.74rem' }} onClick={() => setAgendaPage(p => Math.min(totalAgendaPages, p + 1))} disabled={safeAgendaPage === totalAgendaPages}>
                  Próxima <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {hasNoticias && (
        <div style={{ position: 'relative', overflow: 'hidden', background: 'transparent' }}>
          <section id="noticias" className="section-container">
            <SectionHeaderEditorial
              title="Aconteceu no EDAFS."
              subtitle="Novidades, comunicados e últimas apresentações."
            />

            <div key={`noticias-${safeNoticiaPage}`} className="news-uniform-grid tab-smooth-view">
              {currentNoticias.map((item, idx) => (
                <article
                  key={item.id || idx}
                  className="news-uniform-card"
                >
                  <div className="news-uniform-thumb">
                    <img
                      src={item.imagem || (idx % 3 === 0 ? img5 : idx % 3 === 1 ? tucano10png : img6)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="news-uniform-body">
                    <div>
                      <div className="editorial-meta-row" style={{ marginBottom: '0.65rem' }}>
                        <span style={{ color: '#38bdf8' }}>{item.categoria}</span>
                        <span style={{ color: '#64748b' }}>• {item.data}</span>
                      </div>
                      <h3 className="news-modal-title-comum" style={{ margin: '0 0 0.65rem 0', fontSize: '1.14rem', lineHeight: 1.3 }}>
                        {item.titulo}
                      </h3>
                      <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {item.resumo}
                      </p>
                    </div>

                    <div style={{ paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="nb-inline-btn"
                        onClick={() => handleOpenNoticia(item)}
                      >
                        LER MATÉRIA
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalNoticiaPages > 1 && (
              <div className="reveal-on-scroll" style={{ maxWidth: '1120px', margin: '2rem auto 0 auto', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="nb-btn-secondary"
                  style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }}
                  onClick={() => setNoticiaPage(p => Math.max(1, p - 1))}
                  disabled={safeNoticiaPage === 1}
                >
                  <ChevronLeft size={14} /> Anterior
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {Array.from({ length: totalNoticiaPages }).map((_, i) => {
                    const pNum = i + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        className={`page-num-btn ${safeNoticiaPage === pNum ? 'active' : ''}`}
                        onClick={() => setNoticiaPage(pNum)}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="nb-btn-secondary"
                  style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }}
                  onClick={() => setNoticiaPage(p => Math.min(totalNoticiaPages, p + 1))}
                  disabled={safeNoticiaPage === totalNoticiaPages}
                >
                  Próxima <ChevronRight size={14} />
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      <section id="sobre" className="about-backdrop-stage">
        <div
          className="about-backdrop-image"
          style={{ backgroundImage: `url(${site3Png})` }}
          aria-hidden="true"
        />
        <div className="about-backdrop-vignette" aria-hidden="true" />

        <div className="about-backdrop-inner">
          <SectionHeaderEditorial
            title="Sobre o Esquadrão."
            subtitle="Doutrina de voo em formação e demonstração aérea virtual no Microsoft Flight Simulator 2024."
          />

          <div className="reveal-on-scroll about-faq-accordion">
            {FAQ_SOBRE_ITEMS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className={`about-faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="about-faq-trigger"
                    onClick={() => setOpenFaqId(prev => (prev === faq.id ? null : faq.id))}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.pergunta}</span>
                    <ChevronDown size={18} className="about-faq-chevron" />
                  </button>

                  <div className="about-faq-panel">
                    <div className="about-faq-panel-inner">
                      <p className="about-faq-answer">{faq.resposta}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {(hasVideos || hasGaleria) && (
        <div style={{ position: 'relative', overflow: 'hidden', background: 'transparent' }}>
          <section id="midias" className="section-container">
            <SectionHeaderEditorial
              title="Galeria e Vídeos."
              subtitle="Registros dos nossos treinos e demonstrações."
              rightMenu={
                <div className="nb-tab-group">
                  {hasGaleria && (
                    <button type="button" className={`nb-tab-pill ${midiaTab === 'galeria' ? 'active' : ''}`} onClick={() => setMidiaTab('galeria')}>
                      <Camera size={15} /> Fotos
                    </button>
                  )}
                  {hasVideos && (
                    <button type="button" className={`nb-tab-pill ${midiaTab === 'videos' ? 'active' : ''}`} onClick={() => setMidiaTab('videos')}>
                      <Play size={15} /> Vídeos
                    </button>
                  )}
                  <button
                    type="button"
                    className={`nb-tab-pill youtube-tab ${midiaTab === 'youtube' ? 'active' : ''}`}
                    onClick={() => setMidiaTab('youtube')}
                  >
                    <YouTubeSvg size={15} /> YouTube
                  </button>
                </div>
              }
            />

            <div key={`midias-${midiaTab}-${midiaTab === 'galeria' ? galeriaPage : safeVideoPage}`} className="tab-smooth-view">
              {midiaTab === 'youtube' && (
                <div className="youtube-feature-box">
                  <div className="youtube-feature-bg" style={{ backgroundImage: `url(${heroTucano16})` }} />

                  <div className="youtube-feature-content">
                    <h3 style={{ margin: 0, fontFamily: '"Regular", sans-serif', fontWeight: 400, fontSize: 'clamp(1.32rem, 2.5vw, 1.82rem)', lineHeight: 1.32, color: '#ffffff' }}>
                      Acompanhe nossas atividades no canal do EDAFS e não perca os trechos de nossas demonstrações e transmissões ao vivo.
                    </h3>
                    <div className="youtube-actions-row">
                      <a
                        href={YOUTUBE_SUBSCRIBE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="youtube-equal-btn sub"
                      >
                        <YouTubeSvg size={17} /> Inscrever-se
                      </a>
                      <a
                        href={YOUTUBE_CHANNEL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="youtube-equal-btn channel"
                      >
                        Ver Canal
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {midiaTab === 'videos' && hasVideos && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1120px', margin: '0 auto' }}>
                  <div className="videos-showcase-list">
                    {currentVideos.length > 0 ? (
                      currentVideos.map((vid, idx) => (
                        <div key={vid.id || idx} className="video-theater-frame">
                          <iframe
                            width="100%"
                            height="100%"
                            src={vid.url}
                            loading="lazy"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            aria-label={`Vídeo EDAFS ${idx + 1}`}
                          />
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', width: '100%' }}>Nenhum vídeo publicado até o momento.</div>
                    )}
                  </div>
                  {totalVideoPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <button className="nb-btn-secondary" style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }} onClick={() => setVideoPage(p => Math.max(1, p - 1))} disabled={safeVideoPage === 1}>
                        <ChevronLeft size={14} /> Anterior
                      </button>
                      <span style={{ color: '#94a3b8', fontSize: '0.74rem', letterSpacing: '0.1em' }}>{safeVideoPage} / {totalVideoPages}</span>
                      <button className="nb-btn-secondary" style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }} onClick={() => setVideoPage(p => Math.min(totalVideoPages, p + 1))} disabled={safeVideoPage === totalVideoPages}>
                        Próxima <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {midiaTab === 'galeria' && hasGaleria && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1120px', margin: '0 auto' }}>
                  <div className="gallery-grid">
                    {currentGaleria.map((img, idx) => (
                      <div
                        key={idx}
                        className="gallery-card"
                        onClick={() => setLightboxIndex(startGaleriaIndex + idx)}
                      >
                        <img src={img} alt="" loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ))}
                  </div>
                  {totalGaleriaPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <button className="nb-btn-secondary" style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }} onClick={() => setGaleriaPage(p => Math.max(1, p - 1))} disabled={galeriaPage === 1}>
                        <ChevronLeft size={14} /> Anterior
                      </button>
                      <span style={{ color: '#94a3b8', fontSize: '0.74rem', letterSpacing: '0.1em' }}>{galeriaPage} / {totalGaleriaPages}</span>
                      <button className="nb-btn-secondary" style={{ padding: '0.55rem 1.05rem', fontSize: '0.74rem' }} onClick={() => setGaleriaPage(p => Math.min(totalGaleriaPages, p + 1))} disabled={galeriaPage === totalGaleriaPages}>
                        Próxima <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      <Footer hasNoticias={hasNoticias} onOpenLegal={openLegalModal} />

      <PilotBioModal piloto={selectedPiloto} onClose={() => setSelectedPiloto(null)} />

      <div className={`modal-overlay ${selectedNoticia !== null ? 'active' : ''}`} style={{ zIndex: 99999 }} onClick={handleCloseNoticia}>
        {selectedNoticia && (
          <div className="news-reader-modal" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleCloseNoticia}
              className="nb-icon-btn"
              style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 25 }}
              aria-label="Fechar"
            >
              <X size={18} />
            </button>

            <div className="news-reader-text-col">
              <div className="editorial-meta-row" style={{ marginBottom: '0.75rem' }}>
                <span style={{ color: '#38bdf8' }}>{selectedNoticia.categoria}</span>
                <span style={{ color: '#64748b' }}>• {selectedNoticia.data}</span>
              </div>

              <h3 className="news-modal-title-comum" style={{ margin: '0 0 1.35rem 0', fontSize: 'clamp(1.55rem, 3vw, 2.4rem)', lineHeight: 1.18 }}>
                {selectedNoticia.titulo}
              </h3>

              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.98rem', lineHeight: 1.8, whiteSpace: 'pre-line', textAlign: 'justify' }}>
                {selectedNoticia.conteudo}
              </p>

              {selectedNoticia.linkExterno && (
                <div style={{ marginTop: '1.75rem' }}>
                  <button
                    type="button"
                    className="nb-btn-primary"
                    style={{ padding: '0.68rem 1.35rem', fontSize: '0.78rem' }}
                    onClick={() => window.open(selectedNoticia.linkExterno, '_blank', 'noopener,noreferrer')}
                  >
                    <ExternalLink size={14} style={{ flexShrink: 0 }} /> Acessar Link
                  </button>
                </div>
              )}
            </div>

            <div className="news-reader-media-col">
              <img src={selectedNoticia.imagem || img5} alt="" decoding="async" />
              <div className="news-reader-fade" />
            </div>

            <div className="news-reader-share-dock">
              <span style={{ fontSize: '0.68rem', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.12em', marginRight: '0.2rem' }}>
                Compartilhar
              </span>
              <button
                type="button"
                className="share-icon-btn share-btn-copy"
                onClick={e => handleShareNoticia(e, selectedNoticia, 'copy')}
                aria-label="Copiar URL"
              >
                {copiedNewsId === (selectedNoticia.id || selectedNoticia.titulo) ? <Check size={16} color="#10b981" /> : <Link2 size={16} />}
              </button>
              <button
                type="button"
                className="share-icon-btn share-btn-whatsapp"
                onClick={e => handleShareNoticia(e, selectedNoticia, 'whatsapp')}
                aria-label="WhatsApp"
              >
                <WhatsAppSvg />
              </button>
              <button
                type="button"
                className="share-icon-btn share-btn-facebook"
                onClick={e => handleShareNoticia(e, selectedNoticia, 'facebook')}
                aria-label="Facebook"
              >
                <FacebookSvg />
              </button>
              <button
                type="button"
                className="share-icon-btn share-btn-instagram"
                onClick={e => handleShareNoticia(e, selectedNoticia, 'instagram')}
                aria-label="Instagram"
              >
                <InstagramSvg />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={`modal-overlay ${isFormModalOpen ? 'active' : ''}`} style={{ zIndex: 9999 }} onClick={() => setIsFormModalOpen(false)}>
        <div className="modal-content glass-panel modal-body-scroll" style={{ padding: '2rem 1.75rem', maxWidth: '580px', width: '94%', maxHeight: '90svh', overflowY: 'auto', position: 'relative' }} onClick={e => e.stopPropagation()}>
          <button onClick={() => setIsFormModalOpen(false)} className="nb-icon-btn" style={{ position: 'absolute', top: '16px', right: '16px' }} aria-label="Fechar">
            <X size={18} />
          </button>

          {alistamentoAberto ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.18em', color: '#38bdf8', textTransform: 'uppercase', display: 'block', marginBottom: '0.35rem' }}>
                  INSCRIÇÃO
                </span>
                <h3 style={{ color: '#f8fafc', fontSize: '1.45rem', margin: '0 0 0.45rem 0' }}>Alistamento EDAFS</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.55', margin: 0 }}>
                  Preencha os campos abaixo para participar do nosso processo seletivo.
                </p>
              </div>

              <form noValidate onSubmit={submitAlistamento} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-two-cols">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Nome e Sobrenome *</label>
                    <input
                      type="text"
                      title=""
                      className="modern-input"
                      placeholder="Ex: João Silva"
                      value={nomeSobrenome}
                      onChange={e => setNomeSobrenome(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Idade *</label>
                    <input
                      type="text"
                      title=""
                      inputMode="numeric"
                      className="modern-input"
                      placeholder="Ex: 22"
                      value={idadeCandidato}
                      onChange={handleIdadeChange}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    Usuário do Discord <span style={{ color: '#64748b', fontSize: '0.72rem' }}>(ex: @seunome)</span> *
                  </label>
                  <input
                    type="text"
                    title=""
                    className="modern-input"
                    placeholder="Ex: @joaosilva"
                    value={discord}
                    onChange={e => setDiscord(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Tem o Flight Simulator 2024? *</label>
                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                    <button type="button" onClick={() => setPossuiFS24('sim')} className={`nb-choice-btn ${possuiFS24 === 'sim' ? 'active' : ''}`}>Sim</button>
                    <button type="button" onClick={() => setPossuiFS24('nao')} className={`nb-choice-btn ${possuiFS24 === 'nao' ? 'active' : ''}`}>Não</button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Possui o A-29 RPSIMULATIONS? *</label>
                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                    <button type="button" onClick={() => setPossuiA29('sim')} className={`nb-choice-btn ${possuiA29 === 'sim' ? 'active' : ''}`}>Sim</button>
                    <button type="button" onClick={() => setPossuiA29('nao')} className={`nb-choice-btn ${possuiA29 === 'nao' ? 'active' : ''}`}>Não</button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    Experiência em voo acrobático <span style={{ color: '#64748b', fontSize: '0.72rem' }}>(será avaliado durante o processo seletivo)</span> *
                  </label>
                  <textarea
                    rows={3}
                    title=""
                    maxLength={600}
                    className="modern-input"
                    placeholder="Conte brevemente sua experiência com acrobacia aérea..."
                    value={experienciaAcrobatica}
                    onChange={e => setExperienciaAcrobatica(e.target.value)}
                    style={{ resize: 'vertical', minHeight: '78px' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Possui disponibilidade às terças, quintas e finais de semana? *</label>
                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                    <button type="button" onClick={() => setDisponibilidadeHorarios('sim')} className={`nb-choice-btn ${disponibilidadeHorarios === 'sim' ? 'active' : ''}`}>Sim</button>
                    <button type="button" onClick={() => setDisponibilidadeHorarios('nao')} className={`nb-choice-btn ${disponibilidadeHorarios === 'nao' ? 'active' : ''}`}>Não</button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Como conheceu o EDAFS? *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', width: '100%' }}>
                    {['Instagram', 'Site', 'Youtube', 'Outro'].map(opcao => (
                      <button
                        key={opcao}
                        type="button"
                        onClick={() => setComoConheceu(opcao)}
                        className={`nb-choice-btn ${comoConheceu === opcao ? 'active' : ''}`}
                      >
                        {opcao}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="nb-btn-primary"
                  disabled={isSubmitting || !isFormReady}
                  style={{ width: '100%', marginTop: '0.75rem', padding: '0.95rem' }}
                >
                  {isSubmitting ? 'ENVIANDO...' : (
                    <><ClipboardCheck size={16} style={{ flexShrink: 0, display: 'block' }} /> Enviar Inscrição</>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2.5rem 0' }}>
              <Shield size={46} color="#64748b" style={{ margin: '0 auto 1.25rem', opacity: 0.6 }} />
              <h3 style={{ color: '#f8fafc', fontSize: '1.2rem' }}>Processo Seletivo Encerrado</h3>
              <p style={{ color: '#94a3b8', marginTop: '0.5rem', fontSize: '0.9rem' }}>Acompanhe nossas redes sociais para saber quando abrirem novas vagas.</p>
            </div>
          )}
        </div>
      </div>

      <div className={`modal-overlay ${modalAlistamento ? 'active' : ''}`} style={{ zIndex: 9999 }}>
        <div className="modal-content glass-panel" style={{ padding: '2.5rem 2rem', maxWidth: '400px', width: '92%', textAlign: 'center' }}>
          <CheckCircle2 size={46} color="#10b981" style={{ margin: '0 auto 1.25rem' }} />
          <h3 style={{ color: '#f8fafc', fontSize: '1.4rem', margin: '0 0 0.85rem' }}>Inscrição Recebida</h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.85rem', lineHeight: '1.6', fontSize: '0.9rem' }}>Recebemos sua inscrição. Entraremos em contato pelo Discord após a avaliação.</p>
          <button type="button" className="nb-btn-primary" style={{ width: '100%' }} onClick={() => setModalAlistamento(false)}>Confirmar</button>
        </div>
      </div>

      <div className={`modal-overlay ${modalIdadeOpen ? 'active' : ''}`} style={{ zIndex: 9999 }}>
        <div className="modal-content glass-panel" style={{ padding: '2.5rem 2rem', maxWidth: '400px', width: '92%', textAlign: 'center' }}>
          <AlertTriangle size={46} color="#ef4444" style={{ margin: '0 auto 1.25rem' }} />
          <h3 style={{ color: '#f8fafc', fontSize: '1.3rem', margin: '0 0 0.85rem', textTransform: 'uppercase' }}>Requisito de Idade</h3>
          <p style={{ color: '#94a3b8', marginBottom: '1.85rem', lineHeight: '1.6', fontSize: '0.9rem' }}>
            Para ingressar no EDAFS é necessário ter no mínimo 17 anos completos. Agradecemos o seu interesse.
          </p>
          <button type="button" className="nb-btn-secondary" style={{ width: '100%' }} onClick={() => setModalIdadeOpen(false)}>Fechar</button>
        </div>
      </div>

      <div className={`modal-overlay ${legalModalOpen ? 'active' : ''}`} onClick={fecharModalClicandoFora} style={{ zIndex: 9999 }}>
        <div ref={modalContentRef} className="modal-content glass-panel" style={{ padding: 0, width: '95%', maxWidth: '700px', overflow: 'hidden', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <div style={{ padding: '1.15rem 1.35rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 className="section-title-comum" style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem' }}>{legalContent[activeLegalTab].title}</h2>
              <p style={{ margin: '0.25rem 0 0 0', color: '#94a3b8', fontSize: '0.82rem' }}>{legalContent[activeLegalTab].subtitle}</p>
            </div>
            <button onClick={() => setLegalModalOpen(false)} className="nb-icon-btn" aria-label="Fechar">
              <X size={18} />
            </button>
          </div>

          <div key={`legal-${activeLegalTab}`} className="modal-body-scroll tab-smooth-view" style={{ padding: '1.35rem', maxHeight: '58svh', overflowY: 'auto', color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {legalContent[activeLegalTab].body}
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'center', background: 'rgba(0,0,0,0.25)' }}>
            <div className="nb-tab-group">
              <button onClick={() => setActiveLegalTab('cookies')} className={`nb-tab-pill ${activeLegalTab === 'cookies' ? 'active' : ''}`}>
                <Cookie size={14} /> Cookies
              </button>
              <button onClick={() => setActiveLegalTab('privacidade')} className={`nb-tab-pill ${activeLegalTab === 'privacidade' ? 'active' : ''}`}>
                <ShieldCheck size={14} /> Privacidade
              </button>
              <button onClick={() => setActiveLegalTab('termos')} className={`nb-tab-pill ${activeLegalTab === 'termos' ? 'active' : ''}`}>
                <FileText size={14} /> Termos
              </button>
              <button onClick={() => setActiveLegalTab('disclaimer')} className={`nb-tab-pill ${activeLegalTab === 'disclaimer' ? 'active' : ''}`}>
                <FileText size={14} /> Aviso Legal
              </button>
            </div>
          </div>

          {!cookiesAccepted && activeLegalTab === 'cookies' && (
            <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.35rem', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={recusarCookies} className="nb-btn-secondary" style={{ flex: 1 }}>Recusar</button>
              <button onClick={aceitarCookies} className="nb-btn-primary" style={{ flex: 1 }}>Aceitar e Fechar</button>
            </div>
          )}
        </div>
      </div>

      <div className={`modal-overlay ${lightboxIndex !== null ? 'active' : ''}`} style={{ zIndex: 100000, padding: 0 }} onClick={() => setLightboxIndex(null)}>
        {lightboxIndex !== null && (
          <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(3,7,18,0.96)' }}>
            <button onClick={() => setLightboxIndex(null)} className="nb-icon-btn" style={{ position: 'absolute', top: '16px', right: '16px', width: '42px', height: '42px', zIndex: 10 }} aria-label="Fechar">
              <X size={22} />
            </button>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', maxWidth: '92%', maxHeight: '88svh' }}>
              <button
                className="nav-lightbox-btn prev-lb"
                style={{ left: '-20px' }}
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(prev => prev === 0 ? galeriaImagens.length - 1 : prev! - 1); }}
                aria-label="Foto anterior"
              >
                <ChevronLeft size={24} strokeWidth={2} />
              </button>

              <img src={galeriaImagens[lightboxIndex]} alt="" decoding="async" style={{ maxWidth: '100%', maxHeight: '88svh', objectFit: 'contain', borderRadius: '9px' }} />

              <button
                className="nav-lightbox-btn next-lb"
                style={{ right: '-20px' }}
                onClick={(e) => { e.stopPropagation(); setLightboxIndex(prev => prev === galeriaImagens.length - 1 ? 0 : prev! + 1); }}
                aria-label="Próxima foto"
              >
                <ChevronRight size={24} strokeWidth={2} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}