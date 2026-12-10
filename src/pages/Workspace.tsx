"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, setDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';

import {
  LayoutDashboard, Users, CalendarCheck2, Settings, LogOut, Plus, Trash2, Edit2, X, AlertTriangle,
  Link2, Unlink, ChevronDown, CheckCircle2, UserCircle, Menu, Calendar, Globe, Shield, Clock,
  Search, Inbox, Check, Play, PlaneTakeoff, Plane,
  FileText, Eye, Phone, MessageSquare, Palette, GitCommit, ChevronUp,
  ExternalLink, Newspaper, Image as ImageIcon, EyeOff, BookOpen, Presentation, MapIcon,
  PanelLeftClose, PanelLeftOpen, ArrowRight
} from 'lucide-react';

import logoImage from '../images/logo.svg';
import faviconImage from '../images/favicon.png';
import a29TopDown from '../images/a-29.png';

interface Piloto {
  id?: string;
  userId?: string;
  emailVinculado?: string;
  posicao: string;
  nome: string;
  nomeVisivel?: string;
  cidade: string;
  uf: string;
  oculto?: boolean;
  justificativa?: string;
  idade?: number | null;
  descricao?: string;
  ocultarBio?: boolean;
  patente?: string;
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
}

interface VideoItem {
  id?: string;
  url: string;
  ativo?: boolean;
}

interface NoticiaWorkspace {
  id?: string;
  categoria: string;
  data: string;
  titulo: string;
  resumo: string;
  conteudo: string;
  imagem: string;
  linkExterno?: string;
  autor?: string;
  ativo?: boolean;
  createdAt?: number;
}

interface Solicitacao {
  id?: string;
  solicitante?: string;
  cidade: string;
  icao?: string;
  dataDesejada?: string;
  transmissao?: string;
  canal?: string;
  dataSolicitacao: string;
  status: string;
}

interface Usuario {
  id?: string;
  uid?: string;
  nome: string;
  email: string;
  foto: string;
  role: string;
  status?: string;
}

interface Alistamento {
  id?: string;
  nome: string;
  idade?: number;
  discord: string;
  whatsapp?: string;
  dataNascimento?: string;
  possuiA29: string;
  vooAcrobatico: string;
  disponibilidade: string;
  motivoIngresso?: string;
  comoConheceu?: string;
  status: string;
  dataEnvio: string;
}

interface RegistroVoo {
  id?: string;
  pilotoUid: string;
  pilotoNome: string;
  pilotoPosicao?: string;
  dataVoo: string;
  partida: string;
  temDestino: boolean;
  destino?: string;
  tipoMissaoPrecursora?: string;
  horaInicial: string;
  horaFinal: string;
  duracaoTexto?: string;
  duracaoMinutos?: number;
  createdAt: number;
}

type FormationKey =
  | 'Flecha'
  | 'Delta 6'
  | 'Delta 7'
  | 'Cobrinha Show'
  | 'V-7'
  | 'Linha de Frente'
  | 'Linha de Frente 4'
  | 'Seta'
  | 'Decolagem em Flecha'
  | '4 + 3'
  | 'Quatrilho'
  | 'Concorde';

interface PlaneCoord {
  x: number;
  y: number;
  hidden?: boolean;
}

const FORMATION_LIST: FormationKey[] = [
  'Flecha', 'Delta 6', 'Delta 7', 'Cobrinha Show', 'V-7',
  'Linha de Frente', 'Linha de Frente 4', 'Seta', 'Decolagem em Flecha',
  '4 + 3', 'Quatrilho', 'Concorde',
];

const FORMATIONS_MAP: Record<FormationKey, Record<string, PlaneCoord>> = {
  'Flecha': {
    '1': { x: 50, y: 18 }, '3': { x: 36, y: 37 }, '2': { x: 64, y: 37 },
    '5': { x: 22, y: 56 }, '4': { x: 50, y: 55 }, '6': { x: 78, y: 56 }, '7': { x: 50, y: 78 },
  },
  'Delta 6': {
    '1': { x: 50, y: 20 }, '3': { x: 36, y: 44 }, '2': { x: 64, y: 44 },
    '5': { x: 22, y: 68 }, '4': { x: 50, y: 68 }, '6': { x: 78, y: 68 }, '7': { x: 50, y: 90, hidden: true },
  },
  'Delta 7': {
    '1': { x: 50, y: 18 }, '3': { x: 35, y: 36 }, '2': { x: 65, y: 36 },
    '5': { x: 20, y: 54 }, '6': { x: 80, y: 54 }, '7': { x: 35, y: 72 }, '4': { x: 65, y: 72 },
  },
  'Cobrinha Show': {
    '1': { x: 50, y: 7 }, '2': { x: 50, y: 21 }, '3': { x: 50, y: 35 },
    '4': { x: 50, y: 49 }, '5': { x: 50, y: 63 }, '6': { x: 50, y: 77 }, '7': { x: 50, y: 91 },
  },
  'V-7': {
    '1': { x: 50, y: 20 }, '3': { x: 39, y: 36 }, '2': { x: 61, y: 36 },
    '5': { x: 28, y: 53 }, '6': { x: 72, y: 53 }, '7': { x: 17, y: 70 }, '4': { x: 83, y: 70 },
  },
  'Linha de Frente': {
    '7': { x: 8, y: 50 }, '5': { x: 22, y: 50 }, '3': { x: 36, y: 50 },
    '1': { x: 50, y: 50 }, '2': { x: 64, y: 50 }, '4': { x: 78, y: 50 }, '6': { x: 92, y: 50 },
  },
  'Linha de Frente 4': {
    '3': { x: 26, y: 50 }, '1': { x: 42, y: 50 }, '2': { x: 58, y: 50 }, '4': { x: 74, y: 50 },
    '5': { x: 18, y: 85, hidden: true }, '6': { x: 82, y: 85, hidden: true }, '7': { x: 50, y: 85, hidden: true },
  },
  'Seta': {
    '1': { x: 50, y: 15 }, '3': { x: 36, y: 33 }, '2': { x: 64, y: 33 },
    '5': { x: 22, y: 50 }, '6': { x: 78, y: 50 }, '4': { x: 50, y: 52 }, '7': { x: 50, y: 76 },
  },
  'Decolagem em Flecha': {
    '1': { x: 50, y: 18 }, '3': { x: 40, y: 34 }, '2': { x: 60, y: 34 },
    '5': { x: 30, y: 50 }, '4': { x: 50, y: 50 }, '6': { x: 70, y: 50 }, '7': { x: 50, y: 68 },
  },
  '4 + 3': {
    '1': { x: 50, y: 14 }, '3': { x: 36, y: 29 }, '2': { x: 64, y: 29 }, '4': { x: 50, y: 44 },
    '7': { x: 50, y: 66 }, '5': { x: 36, y: 80 }, '6': { x: 64, y: 80 },
  },
  'Quatrilho': {
    '1': { x: 50, y: 24 }, '3': { x: 35, y: 47 }, '2': { x: 65, y: 47 }, '4': { x: 50, y: 70 },
    '5': { x: 20, y: 85, hidden: true }, '6': { x: 80, y: 85, hidden: true }, '7': { x: 50, y: 90, hidden: true },
  },
  'Concorde': {
    '1': { x: 50, y: 20 }, '4': { x: 50, y: 42 }, '3': { x: 37, y: 55 }, '2': { x: 63, y: 55 },
    '5': { x: 24, y: 71 }, '7': { x: 50, y: 71 }, '6': { x: 76, y: 71 },
  },
};

const TIPOS_MISSAO_PRECURSORA = [
  { value: 'M-PREC • Reconhecimento de Eixo e Área', label: 'M-PREC • Reconhecimento de Eixo e Área' },
  { value: 'M-PREC • Traslado Operacional', label: 'M-PREC • Traslado Operacional' },
  { value: 'M-PREC • Vistoria de Aeródromo / Apoio', label: 'M-PREC • Vistoria de Aeródromo / Apoio' },
  { value: 'Deslocamento para Demonstração', label: 'Deslocamento para Demonstração' },
  { value: 'Regresso', label: 'Regresso' },
];

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Administrador', desc: 'Acesso total ao sistema, alistamentos, solicitações e configurações', color: '#10b981' },
  { value: 'editor', label: 'Oficial RP / Gestão', desc: 'Publica Agenda, Notícias, Vídeos, gerencia Pilotos + Operacional', color: '#38bdf8' },
  { value: 'piloto', label: 'Piloto', desc: 'Briefing, Registro de Voos, Formações, Studio e próprio perfil', color: '#cbd5e1' },
  { value: 'rpsim', label: 'RPSIMULATIONS', desc: 'Acesso dedicado ao módulo A-29 Patch Notes', color: '#a78bfa' },
  { value: 'pendente', label: 'Pendente (Bloqueado)', desc: 'Aguardando aprovação da administração', color: '#eab308' },
];

const DEFAULT_A29_RELEASE = {
  version: "v1.2.0",
  releaseDate: "05/11/2026",
  patchNotes: [
    "Compatibilidade aprimorada e ajustes de performance para o Microsoft Flight Simulator 2024.",
    "Refinamento na dinâmica do motor turboélice PT6A-68C em regimes acrobáticos High-G.",
    "Melhorias visuais na dispersão volumétrica do efeito de fumaça de demonstração.",
    "Correções na lógica de transferência dos tanques externos e intertravamento do speed brake.",
    "Ajustes de iluminação interna nos painéis MFD, UFCP e HUD para operações noturnas."
  ]
};

const MIN_FLIGHT_MINUTES = 5;

const compressNewsImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetWidth = 960;
        const targetHeight = 540;
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas indisponível'));

        const imgRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;

        if (imgRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = ev.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getPosicaoNome = (num: string) => {
  switch (num) {
    case '1': return 'Líder';
    case '2': return 'Ala Direita';
    case '3': return 'Ala Esquerda';
    case '4': return 'Ferrolho';
    case '5': return 'Externa Esquerda';
    case '6': return 'Externa Direita';
    case '7': return 'Isolado';
    default: return 'Não Definido';
  }
};

const getPatenteAbbr = (patente?: string) => {
  if (patente === 'Capitão Aviador') return 'Cap. Av.';
  if (patente === 'Major Aviador') return 'Maj. Av.';
  if (patente === 'Tenente-Coronel Aviador') return 'Ten. Cel. Av.';
  if (patente === 'Oficial de Relações Públicas') return 'Of. RP';
  return '';
};

const calcularMinutosVoo = (inicio: string, fim: string): number | null => {
  if (!inicio || !fim || !inicio.includes(':') || !fim.includes(':')) return null;
  const [rawH1, m1] = inicio.split(':').map(Number);
  const [rawH2, m2] = fim.split(':').map(Number);
  if ([rawH1, m1, rawH2, m2].some(isNaN)) return null;
  const h1 = rawH1 === 24 ? 0 : rawH1;
  const h2 = rawH2 === 24 ? 0 : rawH2;
  let totalMin = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (totalMin < 0) totalMin += 24 * 60;
  return totalMin;
};

const formatarMinutos = (totalMin: number): string => {
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  return `${String(hh).padStart(2, '0')}h${String(mm).padStart(2, '0')}m`;
};

const calcularDuracaoVoo = (inicio: string, fim: string): string => {
  const mins = calcularMinutosVoo(inicio, fim);
  return mins === null ? '--' : formatarMinutos(mins);
};

const isPilotProfileIncomplete = (p?: Piloto | null): boolean => {
  if (!p) return false;
  const missingBasic =
    !p.nome?.trim() ||
    !p.idade ||
    Number(p.idade) <= 0 ||
    !p.cidade?.trim() ||
    !p.uf?.trim();
  const missingBioDecision = !p.ocultarBio && !p.descricao?.trim();
  return missingBasic || missingBioDecision;
};

const ufsBrasileiros = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'
].map(uf => ({ value: uf, label: uf }));

const FilterTabBtn = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      background: active ? 'rgba(14, 165, 233, 0.16)' : 'rgba(255,255,255,0.03)',
      color: active ? '#38bdf8' : '#94a3b8',
      border: active ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255,255,255,0.06)',
      padding: '0.46rem 0.95rem',
      borderRadius: '8px',
      fontSize: '0.8rem',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.45rem'
    }}
  >
    {label}
  </button>
);

const CustomSelect = ({
  value, options, onChange, placeholder, searchable = false, inline = false, disabled = false
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
  placeholder?: string;
  searchable?: boolean;
  inline?: boolean;
  disabled?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const safeValue = (value || '').toString().toLowerCase();
  const selectedOption = options.find(o => o.value.toLowerCase() === safeValue);
  const filteredOptions = searchable && search
    ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div style={{ position: 'relative', opacity: disabled ? 0.55 : 1, zIndex: isOpen ? 10050 : 1 }}>
      {isOpen && !disabled && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={(e) => { e.stopPropagation(); setIsOpen(false); setSearch(''); }} />
      )}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className="form-input"
        style={{
          padding: inline ? '0.46rem 0.75rem' : '0.72rem 0.95rem',
          background: inline ? 'rgba(3, 7, 18, 0.45)' : 'rgba(3, 7, 18, 0.55)',
          border: '1px solid var(--fs-border)',
          color: selectedOption ? '#f8fafc' : '#64748b',
          borderRadius: inline ? '8px' : '10px',
          fontSize: inline ? '0.82rem' : '0.88rem',
          cursor: disabled ? 'not-allowed' : 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
          zIndex: isOpen ? 10050 : 1
        }}
      >
        {searchable && isOpen ? (
          <input
            autoFocus
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar..."
            style={{ background: 'transparent', border: 'none', color: '#f8fafc', outline: 'none', width: '100%', fontSize: '0.86rem' }}
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        )}
        <ChevronDown size={14} color="#64748b" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', flexShrink: 0, marginLeft: '0.5rem' }} />
      </div>
      {isOpen && !disabled && (
        <div
          className="modal-modern"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            minWidth: inline ? '200px' : 'auto',
            background: '#0a101f',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '10px',
            zIndex: 10060,
            maxHeight: '230px',
            overflowY: 'auto',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.65)',
            padding: 0
          }}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map(opt => (
              <div
                key={opt.value}
                onClick={(e) => { e.stopPropagation(); onChange(opt.value); setIsOpen(false); setSearch(''); }}
                style={{
                  padding: '0.62rem 0.9rem',
                  color: safeValue === opt.value.toLowerCase() ? '#38bdf8' : '#cbd5e1',
                  background: safeValue === opt.value.toLowerCase() ? 'rgba(14,165,233,0.12)' : 'transparent',
                  cursor: 'pointer',
                  fontSize: '0.83rem',
                  borderLeft: safeValue === opt.value.toLowerCase() ? '3px solid #0284c7' : '3px solid transparent'
                }}
              >
                {opt.label}
              </div>
            ))
          ) : (
            <div style={{ padding: '0.85rem', color: '#64748b', fontSize: '0.82rem', textAlign: 'center' }}>Não encontrado</div>
          )}
        </div>
      )}
    </div>
  );
};

const CustomDatePicker = ({ value, onChange }: { value: string; onChange: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const parseDate = (val: string) => {
    if (!val) return new Date();
    const parts = val.split('/');
    if (parts.length === 3 && !isNaN(Number(parts[2]))) return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
    return new Date();
  };
  const [viewDate, setViewDate] = useState(parseDate(value));
  const [selDate, setSelDate] = useState<Date | null>(value ? parseDate(value) : new Date());

  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const diasSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const handleConfirm = (d: Date) => {
    setSelDate(d);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onChange(`${day}/${m}/${y}`);
    setIsOpen(false);
  };

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  const days = [];

  for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
  for (let i = 1; i <= daysInMonth; i++) {
    const isSelected = selDate && selDate.getDate() === i && selDate.getMonth() === viewDate.getMonth() && selDate.getFullYear() === viewDate.getFullYear();
    days.push(
      <div
        key={i}
        onClick={() => handleConfirm(new Date(viewDate.getFullYear(), viewDate.getMonth(), i))}
        style={{
          padding: '6px 0',
          textAlign: 'center',
          cursor: 'pointer',
          borderRadius: '5px',
          background: isSelected ? '#0284c7' : 'transparent',
          color: isSelected ? '#fff' : '#cbd5e1',
          fontSize: '0.8rem'
        }}
      >
        {i}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {isOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={() => setIsOpen(false)} />}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="form-input"
        style={{
          padding: '0.72rem 0.95rem',
          background: 'rgba(3, 7, 18, 0.55)',
          border: '1px solid var(--fs-border)',
          color: value ? '#f8fafc' : '#64748b',
          borderRadius: '10px',
          fontSize: '0.88rem',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: isOpen ? 10050 : 1,
          position: 'relative',
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        <span>{value || "Data"}</span>
        <Calendar size={15} color="#64748b" />
      </div>
      {isOpen && (
        <div
          className="modal-modern"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            background: '#0a101f',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            zIndex: 10060,
            padding: '1rem',
            boxShadow: '0 14px 32px rgba(0,0,0,0.65)',
            width: '260px',
            maxWidth: '90vw'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', cursor: 'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&lt;</button>
            <span style={{ color: '#f8fafc', fontSize: '0.84rem', textTransform: 'uppercase' }}>{meses[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', cursor: 'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&gt;</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '0.4rem' }}>
            {diasSemana.map((d, i) => <div key={i} style={{ textAlign: 'center', color: '#64748b', fontSize: '0.7rem' }}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>{days}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.85rem', paddingTop: '0.7rem', borderTop: '1px solid var(--fs-border)' }}>
            <button type="button" onClick={() => { setSelDate(null); onChange(''); setIsOpen(false); }} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.78rem', cursor: 'pointer' }}>Limpar</button>
            <button type="button" onClick={() => { const n = new Date(); setViewDate(n); handleConfirm(n); }} style={{ background: 'rgba(14,165,233,0.14)', border: 'none', color: '#38bdf8', fontSize: '0.78rem', cursor: 'pointer', padding: '0.3rem 0.75rem', borderRadius: '6px' }}>Hoje</button>
          </div>
        </div>
      )}
    </div>
  );
};

const HOURS_1_TO_24 = Array.from({ length: 24 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES_0_TO_59 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const CustomTimePicker = ({
  value,
  onChange,
  placeholder = '--:--'
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const parsedHour = value && value.includes(':') ? value.split(':')[0] : '14';
  const parsedMin = value && value.includes(':') ? value.split(':')[1] : '00';

  const [selHour, setSelHour] = useState(HOURS_1_TO_24.includes(parsedHour) ? parsedHour : '14');
  const [selMin, setSelMin] = useState(MINUTES_0_TO_59.includes(parsedMin) ? parsedMin : '00');

  useEffect(() => {
    if (value && value.includes(':')) {
      const [h, m] = value.split(':');
      if (HOURS_1_TO_24.includes(h)) setSelHour(h);
      if (MINUTES_0_TO_59.includes(m)) setSelMin(m);
    }
  }, [value]);

  const applyTime = (h: string, m: string) => {
    setSelHour(h);
    setSelMin(m);
    onChange(`${h}:${m}`);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {isOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={() => setIsOpen(false)} />}

      <div
        onClick={() => setIsOpen(!isOpen)}
        className="form-input"
        style={{
          padding: '0.72rem 0.95rem',
          background: 'rgba(3, 7, 18, 0.55)',
          border: isOpen ? '1px solid #0284c7' : '1px solid var(--fs-border)',
          color: value ? '#f8fafc' : '#64748b',
          borderRadius: '10px',
          fontSize: '0.88rem',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontVariantNumeric: 'tabular-nums',
          zIndex: isOpen ? 10050 : 1,
          position: 'relative'
        }}
      >
        <span>{value || placeholder}</span>
        <Clock size={14} color={value ? '#38bdf8' : '#64748b'} />
      </div>

      {isOpen && (
        <div
          className="modal-modern"
          style={{
            position: 'absolute',
            top: 'calc(100% + 5px)',
            left: 0,
            minWidth: '215px',
            background: '#0a101f',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            borderRadius: '12px',
            zIndex: 10060,
            padding: '0.85rem',
            boxShadow: '0 16px 36px rgba(0,0,0,0.75)'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.4rem', textAlign: 'center', fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            <span>Hora (01–24)</span>
            <span>Min (00–59)</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div style={{ height: '175px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(3,7,18,0.45)', borderRadius: '8px', padding: '4px' }}>
              {HOURS_1_TO_24.map((h) => {
                const active = selHour === h && Boolean(value);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => applyTime(h, selMin)}
                    style={{
                      padding: '6px 0',
                      textAlign: 'center',
                      cursor: 'pointer',
                      borderRadius: '6px',
                      border: 'none',
                      background: active ? '#0284c7' : 'transparent',
                      color: active ? '#ffffff' : '#cbd5e1',
                      fontSize: '0.85rem',
                      fontVariantNumeric: 'tabular-nums'
                    }}
                  >
                    {h}
                  </button>
                );
              })}
            </div>

            <div style={{ height: '175px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px', background: 'rgba(3,7,18,0.45)', borderRadius: '8px', padding: '4px' }}>
              {MINUTES_0_TO_59.map((m) => {
                const active = selMin === m && Boolean(value);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => applyTime(selHour, m)}
                    style={{
                      padding: '6px 0',
                      textAlign: 'center',
                      cursor: 'pointer',
                      borderRadius: '6px',
                      border: 'none',
                      background: active ? '#0284c7' : 'transparent',
                      color: active ? '#ffffff' : '#cbd5e1',
                      fontSize: '0.85rem',
                      fontVariantNumeric: 'tabular-nums'
                    }}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.45rem', marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px solid var(--fs-border)' }}>
            <button
              type="button"
              onClick={() => { onChange(''); setIsOpen(false); }}
              style={{ background: 'transparent', border: 'none', color: '#ef4444', padding: '0.42rem 0.5rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
            >
              Limpar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!value) applyTime(selHour, selMin);
                setIsOpen(false);
              }}
              style={{ background: '#0369a1', border: 'none', color: '#ffffff', padding: '0.42rem 0.9rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const CustomDateTimePicker = ({ value, onChange }: { value: string; onChange: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(value ? new Date(value.split('T')[0] + 'T12:00:00') : new Date());
  const [selDate, setSelDate] = useState<Date | null>(value ? new Date(value.split('T')[0] + 'T12:00:00') : new Date());
  const [hour, setHour] = useState(value ? value.split('T')[1].split(':')[0] : '16');
  const [minute, setMinute] = useState(value ? value.split('T')[1].split(':')[1] : '00');

  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const diasSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const handleConfirm = () => {
    if (!selDate) return;
    const y = selDate.getFullYear();
    const m = String(selDate.getMonth() + 1).padStart(2, '0');
    const d = String(selDate.getDate()).padStart(2, '0');
    onChange(`${y}-${m}-${d}T${hour}:${minute}`);
    setIsOpen(false);
  };

  let display = "dd/mm/aaaa --:--";
  if (value && value.includes('T')) {
    const [dPart, tPart] = value.split('T');
    const [y, m, d] = dPart.split('-');
    display = `${d}/${m}/${y} às ${tPart}`;
  }

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  const days = [];

  for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
  for (let i = 1; i <= daysInMonth; i++) {
    const isSelected = selDate && selDate.getDate() === i && selDate.getMonth() === viewDate.getMonth() && selDate.getFullYear() === viewDate.getFullYear();
    days.push(
      <div
        key={i}
        onClick={() => setSelDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), i))}
        style={{
          padding: '6px 0',
          textAlign: 'center',
          cursor: 'pointer',
          borderRadius: '4px',
          background: isSelected ? '#0284c7' : 'transparent',
          color: isSelected ? '#fff' : '#cbd5e1',
          fontSize: '0.8rem'
        }}
      >
        {i}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {isOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={() => setIsOpen(false)} />}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="form-input"
        style={{
          padding: '0.72rem 0.95rem',
          background: 'rgba(3, 7, 18, 0.55)',
          border: '1px solid var(--fs-border)',
          color: value ? '#f8fafc' : '#64748b',
          borderRadius: '10px',
          fontSize: '0.88rem',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: isOpen ? 10050 : 1,
          position: 'relative'
        }}
      >
        {display} <Calendar size={15} color="#64748b" />
      </div>
      {isOpen && (
        <div
          className="modal-modern"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            background: '#0a101f',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            zIndex: 10060,
            padding: '1.2rem',
            boxShadow: '0 15px 35px rgba(0,0,0,0.65)',
            display: 'flex',
            gap: '1.25rem',
            width: '375px',
            maxWidth: '90vw'
          }}
        >
          <div style={{ flex: 2 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', cursor: 'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&lt;</button>
              <span style={{ color: '#f8fafc', fontSize: '0.84rem', textTransform: 'uppercase' }}>{meses[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
              <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', cursor: 'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&gt;</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '0.4rem' }}>
              {diasSemana.map((d, i) => <div key={i} style={{ textAlign: 'center', color: '#64748b', fontSize: '0.7rem' }}>{d}</div>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>{days}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.85rem', paddingTop: '0.7rem', borderTop: '1px solid var(--fs-border)' }}>
              <button type="button" onClick={() => { setSelDate(null); onChange(''); setIsOpen(false); }} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.78rem', cursor: 'pointer' }}>Limpar</button>
              <button type="button" onClick={() => { const n = new Date(); setViewDate(n); setSelDate(n); }} style={{ background: 'rgba(14,165,233,0.14)', border: 'none', color: '#38bdf8', fontSize: '0.78rem', cursor: 'pointer', padding: '0.3rem 0.75rem', borderRadius: '6px' }}>Hoje</button>
            </div>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid var(--fs-border)', paddingLeft: '1rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flex: 1, marginBottom: '0.75rem' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '190px', overflowY: 'auto', gap: '2px' }} className="time-scroll">
                {HOURS_1_TO_24.map((h) => (
                  <div key={h} onClick={() => setHour(h)} style={{ padding: '5px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: hour === h ? 'rgba(14,165,233,0.16)' : 'transparent', color: hour === h ? '#38bdf8' : '#64748b', fontSize: '0.84rem' }}>{h}</div>
                ))}
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '190px', overflowY: 'auto', gap: '2px' }} className="time-scroll">
                {MINUTES_0_TO_59.map((m) => (
                  <div key={m} onClick={() => setMinute(m)} style={{ padding: '5px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: minute === m ? 'rgba(14,165,233,0.16)' : 'transparent', color: minute === m ? '#38bdf8' : '#64748b', fontSize: '0.84rem' }}>{m}</div>
                ))}
              </div>
            </div>
            <button type="button" onClick={handleConfirm} style={{ background: '#0369a1', border: 'none', color: '#fff', padding: '0.55rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', width: '100%' }}>Confirmar</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Workspace() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedFormation, setSelectedFormation] = useState<FormationKey>('Concorde');
  const [realisticMotion, setRealisticMotion] = useState(false);
  const [smokeOn, setSmokeOn] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('edafs_sidebar_collapsed') === 'true';
    return false;
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [briefingMenuAberto, setBriefingMenuAberto] = useState(true);
  const [gerenciaisAberto, setGerenciaisAberto] = useState(true);
  const navigate = useNavigate();

  const [pilotos, setPilotos] = useState<Piloto[]>([]);
  const [agendas, setAgendas] = useState<Demonstracao[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [noticias, setNoticias] = useState<NoticiaWorkspace[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [alistamentos, setAlistamentos] = useState<Alistamento[]>([]);
  const [voos, setVoos] = useState<RegistroVoo[]>([]);

  const [selectedAlistamento, setSelectedAlistamento] = useState<Alistamento | null>(null);
  const [filtroAlistamento, setFiltroAlistamento] = useState<'Todos' | 'Pendente' | 'Aprovado' | 'Recusado'>('Todos');
  const [buscaUsuario, setBuscaUsuario] = useState('');

  const [alistamentoAberto, setAlistamentoAberto] = useState(false);
  const [solicitacaoAberta, setSolicitacaoAberta] = useState(true);
  const [mostrarNoticias, setMostrarNoticias] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadingGeocode, setLoadingGeocode] = useState(false);
  const [currentUserInfo, setCurrentUserInfo] = useState<Usuario | null>(null);

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkTargetPilot, setLinkTargetPilot] = useState<Piloto | null>(null);
  const [linkSelectedUserId, setLinkSelectedUserId] = useState('');
  const [pullFullNameFromEmail, setPullFullNameFromEmail] = useState(true);
  const [pullDisplayNameFromEmail, setPullDisplayNameFromEmail] = useState(false);

  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [onboardingDismissedThisView, setOnboardingDismissedThisView] = useState(false);
  const [onbNome, setOnbNome] = useState('');
  const [onbNomeVisivel, setOnbNomeVisivel] = useState('');
  const [onbIdade, setOnbIdade] = useState('');
  const [onbCidade, setOnbCidade] = useState('');
  const [onbUf, setOnbUf] = useState('');
  const [onbBio, setOnbBio] = useState('');
  const [onbOcultarBio, setOnbOcultarBio] = useState(false);
  const [savingOnboarding, setSavingOnboarding] = useState(false);

  // Sala de Registro de Voos
  const [vooData, setVooData] = useState(() => new Date().toLocaleDateString('pt-BR'));
  const [vooPartida, setVooPartida] = useState('');
  const [vooTemDestino, setVooTemDestino] = useState(false);
  const [vooDestino, setVooDestino] = useState('');
  const [vooTipoPrecursora, setVooTipoPrecursora] = useState('M-PREC • Reconhecimento de Eixo e Área');
  const [vooHoraInicial, setVooHoraInicial] = useState('');
  const [vooHoraFinal, setVooHoraFinal] = useState('');
  const [savingVoo, setSavingVoo] = useState(false);
  const [filtroVoosEscopo, setFiltroVoosEscopo] = useState<'todos' | 'meus'>('todos');
  const [buscaVooTexto, setBuscaVooTexto] = useState('');

  // A-29 Patch Notes
  const [a29Version, setA29Version] = useState(DEFAULT_A29_RELEASE.version);
  const [a29Date, setA29Date] = useState(DEFAULT_A29_RELEASE.releaseDate);
  const [a29Notes, setA29Notes] = useState<string[]>(DEFAULT_A29_RELEASE.patchNotes);
  const [newPatchNote, setNewPatchNote] = useState('');
  const [savingA29, setSavingA29] = useState(false);

  // Formulário Pilotos
  const [novoPosicao, setNovoPosicao] = useState('1');
  const [novoNome, setNovoNome] = useState('');
  const [novoNomeVisivel, setNovoNomeVisivel] = useState('');
  const [novaCidade, setNovaCidade] = useState('');
  const [novaUf, setNovaUf] = useState('');
  const [novoOculto, setNovoOculto] = useState(false);
  const [novoJustificativa, setNovoJustificativa] = useState('');
  const [piIdade, setPiIdade] = useState('');
  const [piDescricao, setPiDescricao] = useState('');
  const [piOcultarBio, setPiOcultarBio] = useState(false);
  const [piPatente, setPiPatente] = useState('');

  // Formulário Agenda
  const [agCidade, setAgCidade] = useState('');
  const [agDataHoraIso, setAgDataHoraIso] = useState('');
  const [agStatus, setAgStatus] = useState('Planejamento');

  // Formulário Vídeo
  const [vidUrl, setVidUrl] = useState('');

  // Formulário Notícias
  const [newsCategoria, setNewsCategoria] = useState('OPERAÇÕES');
  const [newsData, setNewsData] = useState('');
  const [newsTitulo, setNewsTitulo] = useState('');
  const [newsResumo, setNewsResumo] = useState('');
  const [newsConteudo, setNewsConteudo] = useState('');
  const [newsImagem, setNewsImagem] = useState('');
  const [newsLinkExterno, setNewsLinkExterno] = useState('');
  const [newsAtivo, setNewsAtivo] = useState(true);
  const [uploadingNewsImg, setUploadingNewsImg] = useState(false);

  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {} });
  const [toast, setToast] = useState({ show: false, msg: '', type: 'success' });

  const showConfirmModal = (title: string, message: string, onConfirm: () => void) => setModal({ isOpen: true, title, message, onConfirm });
  const closeConfirmModal = () => setModal(prev => ({ ...prev, isOpen: false }));

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3600);
  };

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('edafs_sidebar_collapsed', String(next));
      return next;
    });
  };

  useEffect(() => {
    document.title = "Workspace | EDAFS";
    document.documentElement.setAttribute('data-theme', 'dark');

    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = faviconImage;

    let unsubUserDoc = () => {};

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      unsubUserDoc();
      if (!user) {
        navigate('/login');
      } else {
        unsubUserDoc = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
          if (docSnap.exists()) {
            setCurrentUserInfo({ id: docSnap.id, uid: docSnap.id, ...docSnap.data() } as Usuario);
          } else {
            navigate('/login');
          }
        });
      }
    });

    return () => {
      unsubUserDoc();
      unsubscribeAuth();
    };
  }, [navigate]);

  useEffect(() => {
    if (!currentUserInfo || currentUserInfo.role === 'pendente' || currentUserInfo.role === 'recusado' || currentUserInfo.status !== 'ativo') {
      return;
    }

    const role = currentUserInfo.role?.toLowerCase();

    if (role === 'rpsim') {
      setActiveTab('a29');
      const unsubOnlyA29 = onSnapshot(doc(db, 'config', 'a29'), (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          if (d.version !== undefined) setA29Version(d.version);
          if (d.releaseDate !== undefined) setA29Date(d.releaseDate);
          if (Array.isArray(d.patchNotes)) setA29Notes(d.patchNotes);
        }
      });
      return () => unsubOnlyA29();
    }

    const unsubs = [
      onSnapshot(collection(db, 'pilotos'), snap => {
        const arr: Piloto[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Piloto));
        arr.sort((a, b) => parseInt(a.posicao) - parseInt(b.posicao));
        setPilotos(arr);
      }),
      onSnapshot(collection(db, 'agenda'), snap => {
        const arr: Demonstracao[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Demonstracao));
        setAgendas(arr);
      }),
      onSnapshot(collection(db, 'videos'), snap => {
        const arr: VideoItem[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as VideoItem));
        setVideos(arr);
      }),
      onSnapshot(collection(db, 'noticias'), snap => {
        const arr: NoticiaWorkspace[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as NoticiaWorkspace));
        arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setNoticias(arr);
      }),
      onSnapshot(collection(db, 'voos'), snap => {
        const arr: RegistroVoo[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as RegistroVoo));
        arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setVoos(arr);
      }),
      onSnapshot(doc(db, 'config', 'geral'), docSnap => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          setAlistamentoAberto(d.alistamentoAberto || false);
          setSolicitacaoAberta(d.solicitacaoAberta !== undefined ? d.solicitacaoAberta : true);
          setMostrarNoticias(d.mostrarNoticias !== undefined ? d.mostrarNoticias : true);
        }
      }),
      onSnapshot(doc(db, 'config', 'a29'), docSnap => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          if (d.version !== undefined) setA29Version(d.version);
          if (d.releaseDate !== undefined) setA29Date(d.releaseDate);
          if (Array.isArray(d.patchNotes)) setA29Notes(d.patchNotes);
        }
      })
    ];

    if (role === 'admin' || role === 'editor') {
      unsubs.push(
        onSnapshot(collection(db, 'users'), snap => {
          const arr: Usuario[] = [];
          snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Usuario));
          setUsuarios(arr);
        })
      );
    }

    if (role === 'admin') {
      unsubs.push(
        onSnapshot(collection(db, 'solicitacoes'), snap => {
          const arr: Solicitacao[] = [];
          snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Solicitacao));
          arr.sort((a, b) => new Date(b.dataSolicitacao).getTime() - new Date(a.dataSolicitacao).getTime());
          setSolicitacoes(arr);
        }),
        onSnapshot(collection(db, 'alistamentos'), snap => {
          const arr: Alistamento[] = [];
          snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Alistamento));
          arr.sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime());
          setAlistamentos(arr);
        })
      );
    }

    return () => unsubs.forEach(u => u());
  }, [currentUserInfo]);

  // Perfis de acesso simplificados
  const userRole = currentUserInfo?.role?.toLowerCase() || 'pendente';
  const isAdmin = userRole === 'admin';
  const isStaff = isAdmin || userRole === 'editor';
  const isRpSim = userRole === 'rpsim';

  const canEditAgenda = isStaff;
  const canEditVideo = isStaff;
  const canEditNoticias = isStaff;
  const canEditPilots = isStaff;
  const canEditA29 = isAdmin || isRpSim;

  const effectiveTab = isRpSim ? 'a29' : activeTab;

  const roleDisplayLabel = isAdmin
    ? 'Administrador'
    : userRole === 'editor'
      ? 'Oficial RP / Gestão'
      : isRpSim
        ? 'RPSIMULATIONS'
        : 'Piloto';

  const myLinkedPilot = useMemo(() => {
    if (!currentUserInfo?.uid) return null;
    return pilotos.find(p => p.userId === currentUserInfo.uid) || null;
  }, [pilotos, currentUserInfo]);

  const myProfileIncomplete = useMemo(() => isPilotProfileIncomplete(myLinkedPilot), [myLinkedPilot]);

  // Validação em tempo real da duração do voo (mínimo 5 min)
  const minutosVooAtual = useMemo(
    () => calcularMinutosVoo(vooHoraInicial, vooHoraFinal),
    [vooHoraInicial, vooHoraFinal]
  );
  const vooTempoInvalido = minutosVooAtual !== null && minutosVooAtual < MIN_FLIGHT_MINUTES;

  const populateOnboardingFields = (p: Piloto) => {
    setOnbNome(p.nome || currentUserInfo?.nome || '');
    setOnbNomeVisivel(p.nomeVisivel || p.nome || '');
    setOnbIdade(p.idade ? String(p.idade) : '');
    setOnbCidade(p.cidade || '');
    setOnbUf(p.uf || '');
    setOnbBio(p.descricao || '');
    setOnbOcultarBio(Boolean(p.ocultarBio));
  };

  useEffect(() => {
    if (!isRpSim && myLinkedPilot && myProfileIncomplete && !onboardingDismissedThisView) {
      populateOnboardingFields(myLinkedPilot);
      setShowOnboardingModal(true);
    } else if (myLinkedPilot && !myProfileIncomplete) {
      setShowOnboardingModal(false);
    }
  }, [myLinkedPilot, myProfileIncomplete, onboardingDismissedThisView, isRpSim]);

  const handleOpenOnboardingModal = () => {
    if (!myLinkedPilot) return;
    populateOnboardingFields(myLinkedPilot);
    setShowOnboardingModal(true);
  };

  const handleSaveOnboardingProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myLinkedPilot?.id) return;

    if (!onbNome.trim() || !onbIdade.trim() || !onbCidade.trim() || !onbUf.trim()) {
      return showToast("Preencha Nome, Idade, Cidade e UF para continuar.", "error");
    }
    if (!onbOcultarBio && !onbBio.trim()) {
      return showToast("Escreva uma breve biografia ou marque a opção para ocultar a descrição da bio no site.", "error");
    }

    setSavingOnboarding(true);
    try {
      await updateDoc(doc(db, 'pilotos', myLinkedPilot.id), {
        nome: onbNome.trim(),
        nomeVisivel: onbNomeVisivel.trim() || onbNome.trim(),
        idade: parseInt(onbIdade, 10),
        cidade: onbCidade.trim(),
        uf: onbUf,
        descricao: onbOcultarBio ? '' : onbBio.trim(),
        ocultarBio: onbOcultarBio,
        plataforma: '2024',
        simulador: 'MSFS 2024',
        ocultarSimulador: true
      });
      setShowOnboardingModal(false);
      showToast("Perfil público atualizado com sucesso!", "success");
    } catch {
      showToast("Não foi possível salvar os dados do perfil.", "error");
    } finally {
      setSavingOnboarding(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      sessionStorage.clear();
      localStorage.removeItem('edav_auth_token');
      window.location.href = '/login';
    } catch {
      showToast("Erro ao sair da conta", "error");
    }
  };

  const fecharFormulario = () => {
    setShowForm(false);
    setEditingId(null);
    setNovoPosicao('1');
    setNovoNome('');
    setNovoNomeVisivel('');
    setNovaCidade('');
    setNovaUf('');
    setNovoOculto(false);
    setNovoJustificativa('');
    setPiIdade('');
    setPiDescricao('');
    setPiOcultarBio(false);
    setPiPatente('');
    setAgCidade('');
    setAgDataHoraIso('');
    setAgStatus('Planejamento');
    setVidUrl('');
    setNewsCategoria('OPERAÇÕES');
    setNewsData(new Date().toLocaleDateString('pt-BR'));
    setNewsTitulo('');
    setNewsResumo('');
    setNewsConteudo('');
    setNewsImagem('');
    setNewsLinkExterno('');
    setNewsAtivo(true);
  };

  const abrirNovoPiloto = () => {
    fecharFormulario();
    setShowForm(true);
  };

  const abrirNovaNoticia = () => {
    fecharFormulario();
    setNewsData(new Date().toLocaleDateString('pt-BR'));
    setShowForm(true);
  };

  const handleEditarNoticia = (n: NoticiaWorkspace) => {
    setEditingId(n.id || null);
    setNewsCategoria(n.categoria || 'OPERAÇÕES');
    setNewsData(n.data || new Date().toLocaleDateString('pt-BR'));
    setNewsTitulo(n.titulo || '');
    setNewsResumo(n.resumo || '');
    setNewsConteudo(n.conteudo || '');
    setNewsImagem(n.imagem || '');
    setNewsLinkExterno(n.linkExterno || '');
    setNewsAtivo(n.ativo !== false);
    setShowForm(true);
  };

  const handleUploadNewsImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingNewsImg(true);
    try {
      const base64 = await compressNewsImage(file);
      setNewsImagem(base64);
      showToast("Imagem 16:9 carregada com sucesso!", "success");
    } catch {
      showToast("Erro ao processar imagem.", "error");
    } finally {
      setUploadingNewsImg(false);
    }
  };

  const handleSalvarNoticia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditNoticias) return showToast("Acesso Negado.", "error");
    if (!newsTitulo.trim()) return showToast("Informe o título da matéria.", "error");
    if (!newsResumo.trim() && !newsConteudo.trim()) return showToast("Informe o resumo ou o conteúdo da matéria.", "error");

    const dataFinal = newsData.trim() || new Date().toLocaleDateString('pt-BR');
    let parsedTimestamp = Date.now();
    const parts = dataFinal.split('/');
    if (parts.length === 3 && !isNaN(Number(parts[2]))) {
      const dt = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]), 12, 0, 0).getTime();
      if (!isNaN(dt)) parsedTimestamp = dt;
    }

    const payload: any = {
      categoria: newsCategoria.trim().toUpperCase() || 'COMUNICADO',
      data: dataFinal,
      titulo: newsTitulo.trim(),
      resumo: newsResumo.trim() || newsConteudo.trim().slice(0, 175),
      conteudo: newsConteudo.trim() || newsResumo.trim(),
      imagem: newsImagem.trim(),
      linkExterno: newsLinkExterno.trim(),
      autor: currentUserInfo?.nome || 'EDAFS',
      ativo: newsAtivo,
      updatedAt: Date.now()
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'noticias', editingId), payload);
        showToast("Matéria atualizada na Home!", "success");
      } else {
        payload.createdAt = parsedTimestamp;
        await addDoc(collection(db, 'noticias'), payload);
        showToast("Matéria publicada!", "success");
      }
      fecharFormulario();
    } catch {
      showToast("Falha ao salvar notícia.", "error");
    }
  };

  const handleToggleNoticiaVisibilidade = async (n: NoticiaWorkspace) => {
    if (!canEditNoticias || !n.id) return;
    try {
      await updateDoc(doc(db, 'noticias', n.id), { ativo: n.ativo === false ? true : false });
      showToast(n.ativo === false ? "Notícia ativada na Home!" : "Notícia ocultada da Home!", "success");
    } catch {
      showToast("Erro ao alterar visibilidade.", "error");
    }
  };

  const handleRegistrarVoo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserInfo) return;
    if (!vooPartida.trim()) return showToast("Informe o aeródromo ou local de partida.", "error");
    if (vooTemDestino && !vooDestino.trim()) return showToast("Informe o destino da missão.", "error");
    if (vooTemDestino && !vooTipoPrecursora) return showToast("Selecione o tipo de missão precursora.", "error");
    if (!vooHoraInicial || !vooHoraFinal) return showToast("Selecione a hora inicial e a hora final.", "error");

    const mins = calcularMinutosVoo(vooHoraInicial, vooHoraFinal);
    if (mins === null || mins < MIN_FLIGHT_MINUTES) {
      return showToast(`O tempo mínimo para registrar um voo é de ${MIN_FLIGHT_MINUTES} minutos.`, "error");
    }

    setSavingVoo(true);
    try {
      const duracaoTexto = formatarMinutos(mins);
      const nomePilotoSeguro = myLinkedPilot
        ? `${getPatenteAbbr(myLinkedPilot.patente)} ${myLinkedPilot.nomeVisivel || myLinkedPilot.nome || ''}`.trim()
        : (currentUserInfo.nome || currentUserInfo.email || 'Piloto');

      const payload: RegistroVoo = {
        pilotoUid: currentUserInfo.uid || currentUserInfo.id || '',
        pilotoNome: nomePilotoSeguro || 'Piloto',
        pilotoPosicao: myLinkedPilot?.posicao || '',
        dataVoo: vooData || new Date().toLocaleDateString('pt-BR'),
        partida: vooPartida.trim().toUpperCase(),
        temDestino: Boolean(vooTemDestino),
        destino: vooTemDestino ? vooDestino.trim().toUpperCase() : '',
        tipoMissaoPrecursora: vooTemDestino ? (vooTipoPrecursora || 'M-PREC') : 'Voo Local / Treinamento em Sede',
        horaInicial: vooHoraInicial,
        horaFinal: vooHoraFinal,
        duracaoTexto,
        duracaoMinutos: mins,
        createdAt: Date.now()
      };

      await addDoc(collection(db, 'voos'), payload);
      setVooPartida('');
      setVooTemDestino(false);
      setVooDestino('');
      setVooHoraInicial('');
      setVooHoraFinal('');
      showToast("Voo registrado com sucesso no diário operacional!", "success");
    } catch (err: any) {
      const msg = err?.code === 'permission-denied'
        ? "Permissão negada no Firestore: atualize as regras da coleção 'voos'."
        : "Falha ao registrar voo.";
      showToast(msg, "error");
    } finally {
      setSavingVoo(false);
    }
  };

  const handleAddPatchNote = () => {
    const trimmed = newPatchNote.trim();
    if (!trimmed) return;
    setA29Notes(prev => [...prev, trimmed]);
    setNewPatchNote('');
  };

  const handleUpdatePatchNoteItem = (idx: number, val: string) => {
    setA29Notes(prev => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleRemovePatchNoteItem = (idx: number) => {
    setA29Notes(prev => prev.filter((_, i) => i !== idx));
  };

  const handleMovePatchNoteItem = (idx: number, dir: 'up' | 'down') => {
    setA29Notes(prev => {
      const target = dir === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleSalvarA29Config = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditA29) return showToast("Acesso Negado.", "error");
    const cleanNotes = a29Notes.map(n => n.trim()).filter(Boolean);
    if (!a29Version.trim()) return showToast("Informe o código da versão.", "error");
    if (!a29Date.trim()) return showToast("Informe a data da versão.", "error");
    if (cleanNotes.length === 0) return showToast("Adicione pelo menos 1 item no Patch Notes.", "error");

    setSavingA29(true);
    try {
      await setDoc(doc(db, 'config', 'a29'), {
        version: a29Version.trim(),
        releaseDate: a29Date.trim(),
        patchNotes: cleanNotes,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUserInfo?.nome || 'RPSIMULATIONS'
      }, { merge: true });
      setA29Notes(cleanNotes);
      showToast("Página do A-29 e Patch Notes atualizados!", "success");
    } catch {
      showToast("Erro ao salvar.", "error");
    } finally {
      setSavingA29(false);
    }
  };

  const handleDeletarItem = (id: string | undefined, colecao: string, nomeItem: string) => {
    if (!id) return;
    const isOwnFlight = colecao === 'voos' && voos.find(v => v.id === id)?.pilotoUid === currentUserInfo?.uid;
    if (!isAdmin && !isOwnFlight) return showToast("Apenas Administradores podem excluir este registro.", "error");

    showConfirmModal("Remover Registro", `Tem certeza que deseja remover ${nomeItem}?`, async () => {
      try {
        await deleteDoc(doc(db, colecao, id));
        closeConfirmModal();
        showToast("Removido com sucesso!", "success");
      } catch {
        showToast("Erro ao excluir no servidor.", "error");
      }
    });
  };

  const handleToggleConfigFlag = async (field: 'alistamentoAberto' | 'solicitacaoAberta' | 'mostrarNoticias', nextValue: boolean) => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    try {
      await setDoc(doc(db, 'config', 'geral'), { [field]: nextValue }, { merge: true });
      showToast("Configuração atualizada!", "success");
    } catch {
      showToast("Erro ao atualizar.", "error");
    }
  };

  const handleMudarCargo = async (userId: string, newRole: string) => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    if (userId === currentUserInfo?.id && newRole !== 'admin') {
      return showToast("Você não pode remover seu próprio perfil de Administrador.", "error");
    }
    const newStatus = (newRole === 'pendente' || newRole === 'recusado') ? newRole : 'ativo';
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole, status: newStatus });
      showToast("Perfil de acesso atualizado!", "success");
    } catch {
      showToast("Falha ao atualizar perfil.", "error");
    }
  };

  const handleMudarStatusDocumento = async (colecao: string, id: string, novoStatus: string) => {
    if (!isAdmin) return showToast("Apenas administradores.", "error");
    try {
      await updateDoc(doc(db, colecao, id), { status: novoStatus });
      if (selectedAlistamento && selectedAlistamento.id === id) {
        setSelectedAlistamento({ ...selectedAlistamento, status: novoStatus });
      }
      showToast("Status atualizado com sucesso!", "success");
    } catch {
      showToast("Erro ao atualizar status.", "error");
    }
  };

  const handleEditarPiloto = (p: Piloto) => {
    setEditingId(p.id || null);
    setNovoPosicao(p.posicao);
    setNovoNome(p.nome);
    setNovoNomeVisivel(p.nomeVisivel || '');
    setNovaCidade(p.cidade || '');
    setNovaUf(p.uf || '');
    setNovoOculto(p.oculto || false);
    setNovoJustificativa(p.justificativa || '');
    setPiIdade(p.idade ? String(p.idade) : '');
    setPiDescricao(p.descricao || '');
    setPiOcultarBio(Boolean(p.ocultarBio));
    setPiPatente(p.patente || '');
    setShowForm(true);
  };

  const handleEditarAgenda = (a: Demonstracao) => {
    setEditingId(a.id || null);
    setAgCidade(a.cidade);
    setAgStatus(a.status);
    if (a.dataHora && a.dataHora.includes(' às ')) {
      const [dPart, hPart] = a.dataHora.split(' às ');
      setAgDataHoraIso(`${dPart.split('/').reverse().join('-')}T${hPart}`);
    } else {
      setAgDataHoraIso('');
    }
    setShowForm(true);
  };

  const handleSalvarPiloto = async (e: React.FormEvent) => {
    e.preventDefault();
    const isMyPilot = Boolean(editingId && currentUserInfo && pilotos.find(p => p.id === editingId)?.userId === currentUserInfo.uid);
    if (!canEditPilots && !isMyPilot) return showToast("Acesso Negado.", "error");

    try {
      const nomeExibicao = novoNomeVisivel.trim() || novoNome.trim();
      const data: any = {
        nomeVisivel: nomeExibicao,
        cidade: novaCidade.trim(),
        uf: novaUf,
        idade: piIdade ? parseInt(piIdade, 10) : null,
        plataforma: '2024',
        simulador: 'MSFS 2024',
        ocultarSimulador: true,
        descricao: piOcultarBio ? '' : piDescricao.trim(),
        ocultarBio: piOcultarBio
      };
      if (canEditPilots || isMyPilot) {
        data.nome = novoNome.trim();
      }
      if (canEditPilots) {
        data.posicao = novoPosicao;
        data.oculto = novoOculto;
        data.justificativa = novoOculto ? novoJustificativa.trim() : '';
        data.patente = piPatente;
      }
      if (editingId) {
        await updateDoc(doc(db, 'pilotos', editingId), data);
      } else {
        if (!canEditPilots) return showToast("Apenas a gestão pode criar novos slots de piloto.", "error");
        await addDoc(collection(db, 'pilotos'), data);
      }
      fecharFormulario();
      showToast("Cadastro do piloto salvo com sucesso!");
    } catch {
      showToast("Falha ao salvar perfil.", "error");
    }
  };

  const abrirModalVinculoEmail = (p: Piloto) => {
    setLinkTargetPilot(p);
    setLinkSelectedUserId(p.userId || '');
    setPullFullNameFromEmail(true);
    setPullDisplayNameFromEmail(false);
    setShowLinkModal(true);
  };

  const handleVincularCadastroComEmail = async () => {
    if (!linkTargetPilot?.id || !linkSelectedUserId || !canEditPilots) return;
    const userToLink = usuarios.find(u => u.id === linkSelectedUserId);
    if (!userToLink) return showToast("Conta de e-mail não encontrada.", "error");

    const updatePayload: any = {
      userId: userToLink.id,
      emailVinculado: userToLink.email
    };

    if (pullFullNameFromEmail && userToLink.nome?.trim()) {
      updatePayload.nome = userToLink.nome.trim();
    }
    if (pullDisplayNameFromEmail && userToLink.nome?.trim()) {
      updatePayload.nomeVisivel = userToLink.nome.trim();
    } else if (!linkTargetPilot.nomeVisivel && pullFullNameFromEmail && userToLink.nome?.trim()) {
      updatePayload.nomeVisivel = linkTargetPilot.nome || userToLink.nome.trim();
    }

    try {
      await updateDoc(doc(db, 'pilotos', linkTargetPilot.id), updatePayload);
      setShowLinkModal(false);
      setLinkTargetPilot(null);
      setLinkSelectedUserId('');
      showToast("Vínculo de e-mail salvo com sucesso!", "success");
    } catch {
      showToast("Falha ao vincular cadastro ao e-mail.", "error");
    }
  };

  const handleDesvincularEmailAtual = async () => {
    if (!linkTargetPilot?.id || !canEditPilots) return;
    try {
      await updateDoc(doc(db, 'pilotos', linkTargetPilot.id), {
        userId: '',
        emailVinculado: ''
      });
      setShowLinkModal(false);
      setLinkTargetPilot(null);
      setLinkSelectedUserId('');
      showToast("E-mail desvinculado. O cadastro manual foi mantido.", "success");
    } catch {
      showToast("Erro ao desvincular conta.", "error");
    }
  };

  const handleSalvarAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditAgenda) return showToast("Acesso Negado.", "error");
    if (!agDataHoraIso) return showToast("Selecione data e hora.", "error");
    setLoadingGeocode(true);
    try {
      let lat = 0; let lng = 0;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(agCidade)}`);
        const geodata = await res.json();
        if (geodata && geodata.length > 0) {
          lat = parseFloat(geodata[0].lat);
          lng = parseFloat(geodata[0].lon);
        }
      } catch {}
      const [dPart, tPart] = agDataHoraIso.split('T');
      const data = {
        cidade: agCidade.trim(),
        dataHora: `${dPart.split('-').reverse().join('/')} às ${tPart}`,
        lat,
        lng,
        status: agStatus,
        cssClass: agStatus === 'Confirmado' ? 'status-ok' : 'status-warn',
        coordsText: lat !== 0 ? `${lat.toFixed(3)}, ${lng.toFixed(3)}` : 'S/ Coordenadas',
        tipo: 'M-PREC',
        plataforma: '2024',
        ocultarSimulador: true
      };
      if (editingId) await updateDoc(doc(db, 'agenda', editingId), data);
      else await addDoc(collection(db, 'agenda'), data);
      fecharFormulario();
      showToast("Evento salvo na Agenda!");
    } catch {
      showToast("Falha ao salvar evento.", "error");
    } finally {
      setLoadingGeocode(false);
    }
  };

  const handleSalvarVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditVideo) return showToast("Acesso Negado.", "error");
    try {
      let finalUrl = vidUrl;
      const match = vidUrl.match(/(?:youtu\.be\/|v=)([^&]+)/);
      if (match && match[1]) {
        finalUrl = `https://www.youtube.com/embed/${match[1]}`;
      }
      const data = { url: finalUrl, ativo: true };
      if (editingId) await updateDoc(doc(db, 'videos', editingId), data);
      else await addDoc(collection(db, 'videos'), data);
      fecharFormulario();
      showToast("Vídeo salvo com sucesso!");
    } catch {
      showToast("Falha ao salvar vídeo.", "error");
    }
  };

  const handleMenuClick = (tabName: string) => {
    if (isRpSim && tabName !== 'a29') return;
    setActiveTab(tabName);
    fecharFormulario();
    setMobileSidebarOpen(false);
  };

  const renderFormationPlane = (posicao: string) => {
    const coord = FORMATIONS_MAP[selectedFormation][posicao];
    if (!coord) return null;

    const pilotosSlot = pilotos.filter(p => p.posicao === posicao && !p.oculto);
    const isOccupied = pilotosSlot.length > 0;

    return (
      <div
        key={posicao}
        className={`brief-plane-node ${isOccupied ? 'occupied' : 'vacant'} ${coord.hidden ? 'plane-hidden' : ''}`}
        style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
      >
        <div
          className={`brief-plane-motion ${realisticMotion ? `brief-drift-${posicao}` : ''}`}
          style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div className={`brief-smoke-plume ${smokeOn && !coord.hidden ? 'active' : ''}`} />
          <img src={a29TopDown} alt={`Posição ${posicao}`} className="brief-plane-img" />
          <span className="brief-num-label">{posicao}</span>
        </div>
      </div>
    );
  };

  const selectedLinkUserObj = useMemo(
    () => usuarios.find(u => u.id === linkSelectedUserId) || null,
    [usuarios, linkSelectedUserId]
  );

  const filteredUsuarios = useMemo(() => {
    const q = buscaUsuario.trim().toLowerCase();
    if (!q) return usuarios;
    return usuarios.filter(u =>
      u.nome?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  }, [usuarios, buscaUsuario]);

  const filteredVoos = useMemo(() => {
    const q = buscaVooTexto.trim().toLowerCase();
    return voos.filter(v => {
      if (filtroVoosEscopo === 'meus' && v.pilotoUid !== currentUserInfo?.uid) return false;
      if (!q) return true;
      return (
        v.partida?.toLowerCase().includes(q) ||
        v.destino?.toLowerCase().includes(q) ||
        v.pilotoNome?.toLowerCase().includes(q) ||
        v.tipoMissaoPrecursora?.toLowerCase().includes(q) ||
        v.dataVoo?.toLowerCase().includes(q)
      );
    });
  }, [voos, filtroVoosEscopo, buscaVooTexto, currentUserInfo]);

  const totalMinutosRegistrados = useMemo(() => {
    return filteredVoos.reduce((acc, v) => {
      const m = v.duracaoMinutos ?? calcularMinutosVoo(v.horaInicial, v.horaFinal);
      return acc + (m || 0);
    }, 0);
  }, [filteredVoos]);

  const DashboardCard = ({ title, value, subtitle, icon, color, onClick }: { title: string; value: string | number; subtitle?: string; icon: React.ReactNode; color: string; onClick?: () => void }) => (
    <div
      className="fs-card dash-clickable-card"
      onClick={onClick}
      style={{
        padding: '1.35rem 1.4rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.1rem',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <div style={{
        background: `${color}16`,
        border: `1px solid ${color}32`,
        width: '44px',
        height: '44px',
        borderRadius: '10px',
        color: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <span style={{ display: 'block', margin: '0 0 0.2rem 0', color: '#94a3b8', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</span>
        <span style={{ display: 'block', fontSize: '1.42rem', color: '#f8fafc', fontFamily: '"Comum", sans-serif', lineHeight: 1.15 }}>{value}</span>
        {subtitle && <span style={{ display: 'block', marginTop: '3px', fontSize: '0.74rem', color: '#64748b' }}>{subtitle}</span>}
      </div>
    </div>
  );

  if (currentUserInfo && (currentUserInfo.status !== 'ativo' || currentUserInfo.role === 'pendente' || currentUserInfo.role === 'recusado')) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div className="fs-card" style={{ padding: '3rem 2rem', maxWidth: '450px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(245, 158, 11, 0.3)', background: '#09101e' }}>
          <Shield size={54} color="#f59e0b" style={{ marginBottom: '1.25rem' }} />
          <h2 style={{ margin: '0 0 0.75rem 0', color: '#f8fafc', fontSize: '1.4rem' }}>Acesso Pendente</h2>
          <p style={{ color: '#94a3b8', lineHeight: 1.6, margin: '0 0 2rem 0', fontSize: '0.92rem' }}>Sua conta ainda aguarda liberação pela administração do EDAFS.</p>
          <button onClick={handleLogout} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '0.75rem 2rem', borderRadius: '8px', cursor: 'pointer' }}>Sair da Conta</button>
        </div>
      </div>
    );
  }

  const pageTitleMap: Record<string, { title: string; subtitle: string }> = {
    dashboard: { title: 'Visão Geral', subtitle: 'Resumo operacional, escala de pilotos e atividades recentes do esquadrão.' },
    'briefing-apresentacao': { title: 'Briefing • Sala de Apresentação', subtitle: 'Ambiente tático para coordenação de voo, mapa interativo e alinhamento da esquadrilha.' },
    'briefing-registro': { title: 'Diário Operacional de Voos', subtitle: 'Registro de partidas, deslocamentos e missões precursoras do efetivo (mínimo de 5 minutos).' },
    formacoes: { title: 'Quadro de Formações', subtitle: 'Visualização espacial das 12 formações táticas de demonstração.' },
    pilotos: { title: 'Efetivo de Pilotos', subtitle: 'Posições da esquadrilha, dados públicos e vínculo de contas.' },
    agenda: { title: 'Agenda Oficial', subtitle: 'Programação pública de demonstrações aéreas.' },
    noticias: { title: 'Aconteceu no EDAFS', subtitle: 'Publicação editorial da seção de notícias na página inicial.' },
    videos: { title: 'Galeria de Vídeos', subtitle: 'Gerenciamento de transmissões e vídeos destacados na Home.' },
    a29: { title: 'A-29 • Versão & Patch Notes', subtitle: 'Controle oficial de atualizações exibidas na página /a29.' },
    solicitacoes: { title: 'Solicitações de Demonstração', subtitle: 'Pedidos externos enviados por organizadores de eventos.' },
    alistamentos: { title: 'Fichas de Alistamento', subtitle: 'Avaliação de candidatos inscritos no processo seletivo.' },
    config: { title: 'Configurações e Perfis de Acesso', subtitle: 'Visibilidade da Home e definição simplificada de perfis dos membros.' }
  };

  const currentHeader = pageTitleMap[effectiveTab] || { title: 'Workspace EDAFS', subtitle: '' };

  const SidebarItem = ({
    tab,
    label,
    icon,
    badge,
    badgeColor = '#38bdf8',
    badgeBg = 'rgba(14,165,233,0.16)',
    onClickCustom
  }: {
    tab?: string;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
    badgeBg?: string;
    onClickCustom?: () => void;
  }) => {
    const isActive = tab ? effectiveTab === tab : false;
    return (
      <button
        type="button"
        title={sidebarCollapsed ? label : undefined}
        className={`nav-item ${isActive ? 'active' : ''} ${sidebarCollapsed ? 'rail' : ''}`}
        onClick={() => (onClickCustom ? onClickCustom() : tab && handleMenuClick(tab))}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
          <span style={{ display: 'inline-flex', flexShrink: 0 }}>{icon}</span>
          {!sidebarCollapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>}
        </div>
        {!sidebarCollapsed && badge !== undefined && Number(badge) !== 0 && (
          <span style={{ background: badgeBg, color: badgeColor, fontSize: '0.64rem', padding: '1px 6px', borderRadius: '6px', flexShrink: 0 }}>
            {badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--fs-bg)', color: 'var(--text-main)', position: 'relative' }}>
      <style>{`
        :root {
          --fs-bg: #030712;
          --fs-surface: #09101e;
          --fs-surface-elevated: #0d1628;
          --fs-border: rgba(255, 255, 255, 0.07);
          --fs-blue: #0284c7;
          --fs-blue-light: #38bdf8;
          --text-main: #f8fafc;
          --fs-muted: #94a3b8;
        }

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

        *, *::before, *::after, input, button, select, textarea {
          box-sizing: border-box;
          font-family: 'Regular', system-ui, -apple-system, sans-serif;
          font-weight: 400;
        }

        h1, h2, h3 {
          font-family: 'Comum', sans-serif;
          font-weight: 400;
        }

        body, html {
          margin: 0;
          padding: 0;
          background-color: var(--fs-bg);
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
        }

        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] { -moz-appearance: textfield; }
        input::placeholder, textarea::placeholder { color: #64748b !important; }

        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(56, 189, 248, 0.2); border-radius: 6px; }

        .fs-card {
          background: var(--fs-surface);
          border: 1px solid var(--fs-border);
          border-radius: 12px;
        }

        .dash-clickable-card {
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .dash-clickable-card:hover {
          background: var(--fs-surface-elevated);
          border-color: rgba(56, 189, 248, 0.28);
        }

        .workspace-sidebar {
          width: 258px;
          background-color: #060b16;
          border-right: 1px solid var(--fs-border);
          display: flex;
          flex-direction: column;
          padding: 1.15rem 0.8rem;
          transition: width 0.24s cubic-bezier(0.22, 1, 0.36, 1), transform 0.3s ease, padding 0.24s ease;
          z-index: 40;
          flex-shrink: 0;
        }
        .workspace-sidebar.collapsed {
          width: 74px;
          padding: 1.15rem 0.55rem;
        }

        .sidebar-section-label {
          font-size: 0.66rem;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          padding: 0.7rem 0.75rem 0.3rem;
          user-select: none;
          white-space: nowrap;
        }

        .nav-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.65rem;
          padding: 0.62rem 0.85rem;
          color: var(--fs-muted);
          border: none;
          background: transparent;
          border-radius: 8px;
          cursor: pointer;
          text-align: left;
          font-size: 0.85rem;
          border-left: 3px solid transparent;
          width: 100%;
          transition: background 0.16s ease, color 0.16s ease;
        }
        .nav-item.rail {
          justify-content: center;
          padding: 0.68rem 0;
          border-left: none;
        }
        .nav-item:hover {
          color: #e2e8f0;
          background: rgba(255, 255, 255, 0.035);
        }
        .nav-item.active {
          color: #ffffff;
          background: rgba(2, 132, 199, 0.16);
          border-left: 3px solid #38bdf8;
        }
        .nav-item.rail.active {
          border-left: none;
          box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.4);
          color: #38bdf8;
        }

        .list-row {
          display: grid;
          align-items: center;
          padding: 0.95rem 1.25rem;
          background: var(--fs-surface);
          border: 1px solid var(--fs-border);
          border-radius: 10px;
          margin-bottom: 0.5rem;
          transition: border-color 0.18s ease;
        }
        .list-row:hover {
          border-color: rgba(255, 255, 255, 0.12);
        }

        .pilot-clean-row {
          display: grid;
          grid-template-columns: 165px 1.6fr 1.1fr auto;
          align-items: center;
          gap: 1rem;
          padding: 0.85rem 1.2rem;
          background: var(--fs-surface);
          border: 1px solid var(--fs-border);
          border-radius: 10px;
          transition: border-color 0.18s ease, background 0.18s ease;
        }
        .pilot-clean-row:hover {
          border-color: rgba(56, 189, 248, 0.22);
          background: #0b1324;
        }

        .access-user-row {
          display: grid;
          grid-template-columns: 1.5fr 220px 1.5fr 40px;
          align-items: center;
          gap: 1.15rem;
          padding: 0.95rem 1.25rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.045);
        }
        .access-user-row:last-child {
          border-bottom: none;
        }

        .icon-action-btn {
          width: 32px;
          height: 32px;
          border-radius: 7px;
          border: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(255, 255, 255, 0.025);
          color: #94a3b8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.16s ease;
        }
        .icon-action-btn:hover {
          background: rgba(255, 255, 255, 0.07);
          color: #f8fafc;
        }
        .icon-action-btn.linked {
          color: #34d399;
          border-color: rgba(16, 185, 129, 0.25);
          background: rgba(16, 185, 129, 0.08);
        }
        .icon-action-btn.danger:hover {
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.3);
          background: rgba(239, 68, 68, 0.1);
        }

        .mobile-header { display: none; }
        .desktop-header { display: flex; }

        .form-input {
          padding: 0.72rem 0.95rem;
          background: rgba(3, 7, 18, 0.55);
          border: 1px solid var(--fs-border);
          color: var(--text-main);
          border-radius: 10px;
          outline: none;
          font-size: 0.88rem;
          width: 100%;
        }

        .form-input:focus { border-color: #0284c7; }

        .form-label {
          font-size: 0.7rem;
          color: var(--fs-muted);
          margin-bottom: 0.36rem;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          display: block;
        }

        .ws-btn-primary {
          background: #0369a1;
          color: #ffffff;
          border: none;
          padding: 0.64rem 1.15rem;
          border-radius: 8px;
          font-size: 0.8rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          white-space: nowrap;
        }
        .ws-btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

        .ws-btn-secondary {
          background: #111a2b;
          color: #cbd5e1;
          border: 1px solid rgba(255,255,255,0.07);
          padding: 0.64rem 1.1rem;
          border-radius: 8px;
          font-size: 0.8rem;
          letter-spacing: 0.04em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          white-space: nowrap;
        }

        .modal-close-btn {
          background: rgba(255,255,255,0.05);
          border: none;
          color: #cbd5e1;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .toggle-switch {
          width: 40px;
          height: 22px;
          background: rgba(255,255,255,0.12);
          border-radius: 11px;
          position: relative;
          cursor: pointer;
          transition: background 0.25s;
          flex-shrink: 0;
        }
        .toggle-switch.active { background: #0284c7; }
        .toggle-switch::after {
          content: '';
          position: absolute;
          top: 2px;
          left: 2px;
          width: 18px;
          height: 18px;
          background: #fff;
          border-radius: 50%;
          transition: transform 0.25s;
        }
        .toggle-switch.active::after { transform: translateX(18px); }

        /* Novo Layout da Sala de Registro de Voo */
        .flight-entry-card {
          background: linear-gradient(180deg, #0b1426 0%, #09101e 100%);
          border: 1px solid rgba(56, 189, 248, 0.16);
          border-radius: 14px;
          padding: 1.35rem 1.5rem;
        }
        .flight-entry-grid {
          display: grid;
          grid-template-columns: 145px 1.2fr 135px 135px auto;
          gap: 0.85rem;
          align-items: end;
        }
        .flight-dest-grid {
          display: grid;
          grid-template-columns: 1fr 1.6fr;
          gap: 0.85rem;
          margin-top: 0.85rem;
          padding-top: 0.85rem;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        .flight-table-row {
          display: grid;
          grid-template-columns: 105px 1.5fr 1.2fr 125px 86px 36px;
          align-items: center;
          gap: 1rem;
          padding: 0.88rem 1.2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.045);
          transition: background 0.16s ease;
        }
        .flight-table-row:last-child { border-bottom: none; }
        .flight-table-row:hover { background: rgba(255, 255, 255, 0.02); }

        @keyframes briefFloatA {
          0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
          33% { transform: translate(3px, -4px) rotate(0.6deg); }
          66% { transform: translate(-3px, 3px) rotate(-0.5deg); }
        }
        @keyframes briefFloatB {
          0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
          40% { transform: translate(-4px, -3px) rotate(-0.7deg); }
          75% { transform: translate(3px, 4px) rotate(0.5deg); }
        }
        @keyframes briefSmoke {
          0%, 100% { opacity: 0.74; transform: translateX(-50%) scaleY(1); }
          50% { opacity: 0.94; transform: translateX(-50%) scaleY(1.06); }
        }

        .brief-formations-grid {
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 1.35rem;
          align-items: stretch;
        }
        .brief-sidebar { display: flex; flex-direction: column; gap: 0.4rem; }
        .brief-form-btn {
          width: 100%;
          text-align: left;
          padding: 0.64rem 0.95rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: #09101e;
          color: #cbd5e1;
          font-size: 0.84rem;
          cursor: pointer;
        }
        .brief-form-btn.active {
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          border-color: transparent;
          color: #080e1c;
        }
        .brief-toggle-btn {
          width: 100%;
          text-align: left;
          padding: 0.64rem 0.95rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.08);
          background: #09101e;
          color: #cbd5e1;
          font-size: 0.83rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .brief-toggle-btn.active {
          background: rgba(14, 165, 233, 0.16);
          border-color: rgba(56, 189, 248, 0.4);
          color: #38bdf8;
        }

        .brief-stage {
          position: relative;
          min-height: 760px;
          border-radius: 12px;
          background: linear-gradient(180deg, #071120 0%, #0a192f 100%);
          border: 1px solid var(--fs-border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .brief-stage-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.9rem 1.35rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          font-size: 0.85rem;
          background: #060d1a;
        }
        .brief-canvas {
          position: relative;
          flex: 1;
          width: 100%;
          min-height: 700px;
          overflow: hidden;
        }
        .brief-plane-node {
          position: absolute;
          transform: translate(-50%, -50%);
          transition: left 0.75s cubic-bezier(0.22, 1, 0.36, 1), top 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
          z-index: 5;
          pointer-events: none;
        }
        .brief-plane-node.plane-hidden { opacity: 0; transform: translate(-50%, -50%) scale(0.75); }
        .brief-plane-img { width: 96px; height: 96px; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55)); }
        .brief-plane-node.vacant .brief-plane-img { filter: grayscale(80%) opacity(42%); }
        .brief-num-label {
          position: absolute;
          bottom: 4px;
          right: -10px;
          font-family: "PosicaoFont", "Comum", sans-serif !important;
          font-size: 1.5rem;
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          line-height: 1;
        }
        .brief-smoke-plume {
          position: absolute;
          top: 78%;
          left: 50%;
          transform: translateX(-50%);
          width: 18px;
          height: 0px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(226, 232, 240, 0.42) 58%, rgba(255, 255, 255, 0) 100%);
          filter: blur(5px);
          border-radius: 999px;
          opacity: 0;
          pointer-events: none;
          transition: height 0.45s ease, opacity 0.45s ease;
        }
        .brief-smoke-plume.active {
          height: 165px;
          opacity: 0.9;
          animation: briefSmoke 2.2s ease-in-out infinite;
        }

        .brief-drift-1 { animation: briefFloatA 3.8s ease-in-out infinite; }
        .brief-drift-2 { animation: briefFloatB 4.2s ease-in-out infinite 0.3s; }
        .brief-drift-3 { animation: briefFloatA 4.5s ease-in-out infinite 0.7s; }
        .brief-drift-4 { animation: briefFloatB 3.9s ease-in-out infinite 0.5s; }
        .brief-drift-5 { animation: briefFloatA 4.6s ease-in-out infinite 1.1s; }
        .brief-drift-6 { animation: briefFloatB 4.3s ease-in-out infinite 0.9s; }
        .brief-drift-7 { animation: briefFloatA 4.1s ease-in-out infinite 0.2s; }

        @keyframes modalEnter {
          0% { opacity: 0; transform: scale(0.98) translateY(6px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .modal-modern { animation: modalEnter 0.2s ease-out forwards; }

        @media (max-width: 1040px) {
          .flight-entry-grid { grid-template-columns: 1fr 1fr; }
          .flight-dest-grid { grid-template-columns: 1fr; }
          .flight-table-row {
            grid-template-columns: 1fr auto;
            gap: 0.55rem;
          }
          .access-user-row {
            grid-template-columns: 1fr;
            gap: 0.75rem;
            padding: 1.1rem;
          }
        }

        @media (max-width: 900px) {
          .pilot-clean-row { grid-template-columns: 1fr; gap: 0.65rem; }
          .brief-formations-grid { grid-template-columns: 1fr; }
          .brief-sidebar { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
          .brief-plane-img { width: 76px; height: 76px; }
          .workspace-sidebar, .workspace-sidebar.collapsed {
            width: 264px;
            padding: 1.25rem 0.9rem;
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            transform: translateX(-100%);
          }
          .workspace-sidebar.open { transform: translateX(0); }
          .mobile-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0.9rem 1.25rem;
            background: #060b16;
            border-bottom: 1px solid var(--fs-border);
            position: sticky;
            top: 0;
            z-index: 30;
          }
          .desktop-header { display: none !important; }
          .main-content { padding: 1.15rem !important; }
          .list-row { grid-template-columns: 1fr !important; gap: 0.75rem; padding: 1rem; }
          .flight-entry-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {toast.show && (
        <div style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 100005, background: '#0a1222', border: '1px solid rgba(255,255,255,0.1)', borderLeft: `4px solid ${toast.type === 'success' ? '#10b981' : '#ef4444'}`, padding: '0.95rem 1.25rem', borderRadius: '10px', boxShadow: '0 14px 32px rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          {toast.type === 'success' ? <CheckCircle2 color="#10b981" size={19} /> : <AlertTriangle color="#ef4444" size={19} />}
          <span style={{ color: '#f8fafc', fontSize: '0.88rem' }}>{toast.msg}</span>
        </div>
      )}

      {/* Modal de Confirmação */}
      {modal.isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100000, backgroundColor: 'rgba(2, 6, 18, 0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={closeConfirmModal}>
          <div className="modal-modern fs-card" style={{ padding: '2rem', width: '100%', maxWidth: '430px', background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.9rem' }}>
              <div style={{ background: 'rgba(239, 68, 68, 0.12)', padding: '0.65rem', borderRadius: '10px', color: '#ef4444' }}><AlertTriangle size={22} /></div>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.2rem' }}>{modal.title}</h3>
            </div>
            <p style={{ color: '#94a3b8', marginBottom: '1.75rem', lineHeight: 1.6, fontSize: '0.92rem' }}>{modal.message}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" onClick={closeConfirmModal} className="ws-btn-secondary" style={{ flex: 1 }}>Cancelar</button>
              <button type="button" onClick={() => { modal.onConfirm(); closeConfirmModal(); }} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '0.65rem 1.2rem', borderRadius: '8px', cursor: 'pointer', flex: 1 }}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Preenchimento de Perfil no Login */}
      {showOnboardingModal && myLinkedPilot && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99995, backgroundColor: 'rgba(2, 6, 18, 0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflowY: 'auto' }}>
          <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(234, 179, 8, 0.35)', borderRadius: '14px', width: '100%', maxWidth: '560px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.8)' }}>
            <div style={{ padding: '1.2rem 1.5rem', background: 'rgba(234, 179, 8, 0.08)', borderBottom: '1px solid rgba(234, 179, 8, 0.18)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <AlertTriangle size={20} color="#eab308" style={{ flexShrink: 0 }} />
                <div>
                  <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.08rem' }}>Complete seu Perfil Público</h3>
                  <span style={{ fontSize: '0.74rem', color: '#fde047' }}>Fumaça #{myLinkedPilot.posicao} • {getPosicaoNome(myLinkedPilot.posicao)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowOnboardingModal(false); setOnboardingDismissedThisView(true); }}
                className="modal-close-btn"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSaveOnboardingProfile} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem', lineHeight: 1.55 }}>
                Preencha seus dados básicos e complete (ou oculte) sua biografia pública.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '1fr 1fr' : '1fr', gap: '0.85rem' }}>
                <div>
                  <label className="form-label">Nome Completo *</label>
                  <input required type="text" value={onbNome} onChange={e => setOnbNome(e.target.value)} className="form-input" placeholder="Seu nome completo" />
                </div>
                <div>
                  <label className="form-label">Nome de Exibição (Site)</label>
                  <input type="text" value={onbNomeVisivel} onChange={e => setOnbNomeVisivel(e.target.value)} className="form-input" placeholder="Ex: Rodrigo Almeida" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '105px 1fr 100px' : '1fr', gap: '0.85rem' }}>
                <div>
                  <label className="form-label">Idade *</label>
                  <input required type="number" min="14" max="99" value={onbIdade} onChange={e => setOnbIdade(e.target.value)} className="form-input" placeholder="26" />
                </div>
                <div>
                  <label className="form-label">Cidade *</label>
                  <input required type="text" value={onbCidade} onChange={e => setOnbCidade(e.target.value)} className="form-input" placeholder="Ex: Araguari" />
                </div>
                <div>
                  <label className="form-label">UF *</label>
                  <CustomSelect searchable value={onbUf} onChange={setOnbUf} options={ufsBrasileiros} placeholder="UF" />
                </div>
              </div>

              <div style={{ background: 'rgba(3, 7, 18, 0.5)', border: '1px solid var(--fs-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div>
                    <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.85rem' }}>Ocultar descrição da bio no site</span>
                    <span style={{ fontSize: '0.73rem', color: '#64748b' }}>Não exibir texto biográfico no card público</span>
                  </div>
                  <div className={`toggle-switch ${onbOcultarBio ? 'active' : ''}`} onClick={() => setOnbOcultarBio(!onbOcultarBio)} />
                </div>

                {!onbOcultarBio && (
                  <div>
                    <label className="form-label">Biografia</label>
                    <textarea
                      rows={3}
                      value={onbBio}
                      onChange={e => setOnbBio(e.target.value)}
                      className="form-input"
                      placeholder="Conte brevemente sua experiência na aviação/simulação..."
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.4rem' }}>
                <button type="button" onClick={() => { setShowOnboardingModal(false); setOnboardingDismissedThisView(true); }} className="ws-btn-secondary">
                  Depois
                </button>
                <button type="submit" disabled={savingOnboarding} className="ws-btn-primary">
                  <CheckCircle2 size={15} /> {savingOnboarding ? 'Salvando...' : 'Concluir Perfil'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Vínculo de E-mail */}
      {showLinkModal && linkTargetPilot && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99990, backgroundColor: 'rgba(2, 6, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setShowLinkModal(false)}>
          <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '520px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Link2 size={17} color="#38bdf8" /> Vínculo de Conta por E-mail
              </h3>
              <button type="button" onClick={() => setShowLinkModal(false)} className="modal-close-btn"><X size={18} /></button>
            </div>

            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ background: 'rgba(3, 7, 18, 0.5)', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <div>
                  <span style={{ color: '#64748b', display: 'block', fontSize: '0.68rem', textTransform: 'uppercase' }}>Piloto Selecionado</span>
                  <span style={{ color: '#f8fafc', fontSize: '0.94rem' }}>
                    #{linkTargetPilot.posicao} • {getPatenteAbbr(linkTargetPilot.patente)} {linkTargetPilot.nome}
                  </span>
                </div>
                {linkTargetPilot.userId && (
                  <button
                    type="button"
                    onClick={handleDesvincularEmailAtual}
                    style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', padding: '0.4rem 0.75rem', borderRadius: '7px', fontSize: '0.75rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}
                  >
                    <Unlink size={13} /> Desvincular
                  </button>
                )}
              </div>

              <div>
                <label className="form-label">Selecionar Conta Registrada *</label>
                <CustomSelect
                  value={linkSelectedUserId}
                  onChange={setLinkSelectedUserId}
                  searchable
                  placeholder="Escolha o e-mail do usuário..."
                  options={usuarios
                    .filter(u => !pilotos.some(p => p.userId === u.id && p.id !== linkTargetPilot.id))
                    .map(u => ({ value: u.id!, label: `${u.email} — (${u.nome})` }))}
                />
              </div>

              {selectedLinkUserObj && (
                <div style={{ background: 'rgba(14, 165, 233, 0.06)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '10px', padding: '0.95rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.7rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Importar dados de {selectedLinkUserObj.email}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.84rem' }}>Puxar Nome Completo da conta</span>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Usar "{selectedLinkUserObj.nome}"</span>
                    </div>
                    <div className={`toggle-switch ${pullFullNameFromEmail ? 'active' : ''}`} onClick={() => setPullFullNameFromEmail(!pullFullNameFromEmail)} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.84rem' }}>Usar também como Nome de Exibição</span>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Atualiza o nome visível nos cards da Home</span>
                    </div>
                    <div className={`toggle-switch ${pullDisplayNameFromEmail ? 'active' : ''}`} onClick={() => setPullDisplayNameFromEmail(!pullDisplayNameFromEmail)} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.4rem', borderTop: '1px solid var(--fs-border)' }}>
                <button type="button" onClick={() => setShowLinkModal(false)} className="ws-btn-secondary">Cancelar</button>
                <button type="button" onClick={handleVincularCadastroComEmail} disabled={!linkSelectedUserId} className="ws-btn-primary">
                  Salvar Vínculo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Ficha de Alistamento */}
      {selectedAlistamento && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 18, 0.88)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedAlistamento(null)}>
          <div className="fs-card modal-modern" style={{ background: '#0a1120', padding: '2rem', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto', position: 'relative', border: '1px solid rgba(56,189,248,0.25)' }} onClick={e => e.stopPropagation()}>
            <button type="button" onClick={() => setSelectedAlistamento(null)} className="modal-close-btn" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem' }}><X size={18} /></button>

            <span style={{ color: '#38bdf8', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Ficha de Inscrição</span>
            <h3 style={{ fontSize: '1.4rem', color: '#fff', margin: '0.3rem 0 1.4rem' }}>{selectedAlistamento.nome}</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(3,7,18,0.55)', padding: '1.15rem', borderRadius: '10px', marginBottom: '1.35rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>IDADE</span>
                <span style={{ color: '#f8fafc' }}>{selectedAlistamento.idade ? `${selectedAlistamento.idade} anos` : (selectedAlistamento.dataNascimento || '--')}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>DISCORD</span>
                <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}><MessageSquare size={13} /> {selectedAlistamento.discord}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>POSSUI A-29 RPSIMULATIONS</span>
                <span style={{ color: selectedAlistamento.possuiA29 === 'Sim' ? '#10b981' : '#ef4444' }}>{selectedAlistamento.possuiA29}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>ORIGEM</span>
                <span style={{ color: '#f8fafc' }}>{selectedAlistamento.comoConheceu || '--'}</span>
              </div>
              {selectedAlistamento.whatsapp && (
                <div>
                  <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>WHATSAPP</span>
                  <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={13} /> {selectedAlistamento.whatsapp}</span>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1.15rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.72rem', textTransform: 'uppercase' }}>Disponibilidade</span>
              <p style={{ margin: '0.35rem 0 0', background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '8px', color: '#e2e8f0', fontSize: '0.88rem' }}>{selectedAlistamento.disponibilidade}</p>
            </div>

            <div style={{ marginBottom: '1.75rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.72rem', textTransform: 'uppercase' }}>Experiência em Voo Acrobático</span>
              <p style={{ margin: '0.35rem 0 0', background: 'rgba(255,255,255,0.03)', padding: '0.95rem', borderRadius: '8px', color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {selectedAlistamento.vooAcrobatico || selectedAlistamento.motivoIngresso || '--'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', selectedAlistamento.id!, 'Aprovado')} style={{ flex: 1, padding: '0.8rem', borderRadius: '8px', background: '#10b981', color: '#030712', border: 'none', cursor: 'pointer' }}>Aprovar Candidato</button>
              <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', selectedAlistamento.id!, 'Recusado')} style={{ flex: 1, padding: '0.8rem', borderRadius: '8px', background: 'rgba(239,68,68,0.14)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer' }}>Recusar</button>
            </div>
          </div>
        </div>
      )}

      {mobileSidebarOpen && <div onClick={() => setMobileSidebarOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 35 }} />}

      {/* Barra Lateral Recolhível */}
      <aside className={`workspace-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileSidebarOpen ? 'open' : ''}`}>
        <div style={{
          padding: sidebarCollapsed ? '0 0 1rem' : '0 0.35rem 1rem',
          borderBottom: '1px solid var(--fs-border)',
          marginBottom: '0.7rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'space-between',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '32px', width: 'auto', flexShrink: 0 }} />
            {!sidebarCollapsed && (
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: '0.92rem', color: '#f8fafc', margin: 0, letterSpacing: '0.06em' }}>
                  {isRpSim ? 'RPSIM • A-29' : 'EDAFS'}
                </h2>
                <span style={{ fontSize: '0.64rem', color: '#38bdf8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Workspace
                </span>
              </div>
            )}
          </div>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              className="icon-action-btn"
              title="Recolher menu lateral"
              style={{ display: window.innerWidth <= 900 ? 'none' : 'inline-flex', width: 28, height: 28 }}
            >
              <PanelLeftClose size={15} />
            </button>
          )}

          <button type="button" onClick={() => setMobileSidebarOpen(false)} style={{ display: window.innerWidth <= 900 ? 'block' : 'none', background: 'transparent', border: 'none', color: 'var(--fs-muted)', cursor: 'pointer' }}><X size={20} /></button>
        </div>

        {sidebarCollapsed && window.innerWidth > 900 && (
          <button
            type="button"
            onClick={toggleSidebarCollapse}
            className="nav-item rail"
            title="Expandir menu lateral"
            style={{ marginBottom: '0.4rem', color: '#38bdf8' }}
          >
            <PanelLeftOpen size={17} />
          </button>
        )}

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.18rem', flexGrow: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {isRpSim ? (
            <>
              {!sidebarCollapsed && <span className="sidebar-section-label">Desenvolvimento</span>}
              <SidebarItem tab="a29" label="A-29 Patch Notes" icon={<GitCommit size={17} color="#38bdf8" />} badge={a29Version} />
              <div style={{ flexGrow: 1 }} />
              <SidebarItem label="Ver Página /a29" icon={<Globe size={17} />} onClickCustom={() => window.open('/a29', '_blank')} />
            </>
          ) : (
            <>
              {!sidebarCollapsed && <span className="sidebar-section-label">Operacional</span>}
              <SidebarItem tab="dashboard" label="Visão Geral" icon={<LayoutDashboard size={17} />} />

              {sidebarCollapsed ? (
                <>
                  <SidebarItem tab="briefing-apresentacao" label="Sala de Apresentação" icon={<Presentation size={17} color="#10b981" />} />
                  <SidebarItem tab="briefing-registro" label="Registro de Voos" icon={<BookOpen size={17} color="#34d399" />} />
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="nav-item"
                    onClick={() => setBriefingMenuAberto(!briefingMenuAberto)}
                    style={{ color: effectiveTab.startsWith('briefing-') ? '#ffffff' : undefined }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                      <MapIcon size={17} color="#10b981" /> <span>Briefing</span>
                    </div>
                    <ChevronDown size={14} style={{ transform: briefingMenuAberto ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                  </button>

                  {briefingMenuAberto && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.16rem', paddingLeft: '0.7rem', borderLeft: '1px solid rgba(16, 185, 129, 0.25)', marginLeft: '1.05rem', marginBottom: '0.2rem' }}>
                      <SidebarItem tab="briefing-apresentacao" label="Sala de Apresentação" icon={<Presentation size={14} />} />
                      <SidebarItem tab="briefing-registro" label="Registro de Voos" icon={<BookOpen size={14} />} badge={voos.length} badgeColor="#34d399" badgeBg="rgba(16,185,129,0.14)" />
                    </div>
                  )}
                </>
              )}

              <SidebarItem tab="formacoes" label="Formações" icon={<Plane size={17} color="#eab308" />} />

              {!sidebarCollapsed && <span className="sidebar-section-label">Institucional</span>}

              {sidebarCollapsed ? (
                <>
                  <SidebarItem tab="pilotos" label="Pilotos" icon={<Users size={17} />} />
                  <SidebarItem tab="agenda" label="Agenda Oficial" icon={<CalendarCheck2 size={17} />} />
                  <SidebarItem tab="noticias" label="Notícias" icon={<Newspaper size={17} />} />
                  <SidebarItem tab="videos" label="Vídeos" icon={<Play size={17} />} />
                  <SidebarItem label="Social Studio" icon={<Palette size={17} color="#38bdf8" />} onClickCustom={() => navigate('/studio')} />
                  {canEditA29 && <SidebarItem tab="a29" label="A-29 Patch Notes" icon={<GitCommit size={17} />} />}
                  {isAdmin && <SidebarItem tab="alistamentos" label="Alistamentos" icon={<FileText size={17} />} />}
                  {isAdmin && <SidebarItem tab="solicitacoes" label="Solicitações Demo" icon={<PlaneTakeoff size={17} />} />}
                </>
              ) : (
                <>
                  <button type="button" className="nav-item" onClick={() => setGerenciaisAberto(!gerenciaisAberto)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                      <Users size={17} color="#38bdf8" /> <span>Gestão do Site</span>
                    </div>
                    <ChevronDown size={14} style={{ transform: gerenciaisAberto ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                  </button>

                  {gerenciaisAberto && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.16rem', paddingLeft: '0.7rem', borderLeft: '1px solid rgba(56, 189, 248, 0.2)', marginLeft: '1.05rem' }}>
                      <SidebarItem tab="pilotos" label="Pilotos" icon={<Users size={14} />} />
                      <SidebarItem tab="agenda" label="Agenda" icon={<CalendarCheck2 size={14} />} />
                      <SidebarItem tab="noticias" label="Notícias" icon={<Newspaper size={14} />} badge={noticias.filter(n => n.ativo !== false).length} />
                      <SidebarItem tab="videos" label="Vídeos" icon={<Play size={14} />} />
                      <SidebarItem label="Social Studio" icon={<Palette size={14} />} onClickCustom={() => navigate('/studio')} />
                      {canEditA29 && <SidebarItem tab="a29" label="A-29 Patch Notes" icon={<GitCommit size={14} />} badge={a29Version} />}
                      {isAdmin && (
                        <>
                          <SidebarItem tab="alistamentos" label="Alistamentos" icon={<FileText size={14} />} badge={alistamentos.filter(a => a.status === 'Pendente').length} badgeBg="#0284c7" badgeColor="#fff" />
                          <SidebarItem tab="solicitacoes" label="Solicitações Demo" icon={<PlaneTakeoff size={14} />} badge={solicitacoes.filter(s => s.status === 'Pendente').length} badgeBg="#eab308" badgeColor="#080e1c" />
                        </>
                      )}
                    </div>
                  )}
                </>
              )}

              {isAdmin && (
                <>
                  {!sidebarCollapsed && <span className="sidebar-section-label">Sistema</span>}
                  <SidebarItem tab="config" label="Config. e Perfis" icon={<Settings size={17} />} />
                </>
              )}

              <div style={{ flexGrow: 1 }} />
              <div style={{ height: '1px', background: 'var(--fs-border)', margin: '0.6rem 0.2rem' }} />
              <SidebarItem label="Abrir Site Público" icon={<Globe size={17} />} onClickCustom={() => window.open('/', '_blank')} />
            </>
          )}
        </nav>
      </aside>

      {/* Área Principal */}
      <main style={{ flex: 1, overflowY: 'auto', position: 'relative', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
        <div className="mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '26px' }} />
            <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontFamily: '"Comum", sans-serif' }}>WORKSPACE EDAFS</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button type="button" onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }} title="Sair"><LogOut size={19} /></button>
            <button type="button" onClick={() => setMobileSidebarOpen(true)} style={{ background: 'transparent', border: 'none', color: '#f8fafc', padding: 0, cursor: 'pointer' }}><Menu size={23} /></button>
          </div>
        </div>

        <header className="desktop-header" style={{ padding: '0.85rem 2.25rem', borderBottom: '1px solid var(--fs-border)', background: '#050914', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 30 }}>
          <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
            {!isRpSim && (
              <>
                <button type="button" onClick={() => navigate('/briefing')} className="ws-btn-secondary" style={{ padding: '0.44rem 0.9rem', fontSize: '0.76rem', color: '#34d399', borderColor: 'rgba(16,185,129,0.22)' }}>
                  <Presentation size={14} /> Sala de Apresentação
                </button>
                <button type="button" onClick={() => handleMenuClick('briefing-registro')} className="ws-btn-secondary" style={{ padding: '0.44rem 0.9rem', fontSize: '0.76rem' }}>
                  <BookOpen size={14} color="#38bdf8" /> Registrar Voo
                </button>
                <button type="button" onClick={() => navigate('/studio')} className="ws-btn-secondary" style={{ padding: '0.44rem 0.9rem', fontSize: '0.76rem' }}>
                  <Palette size={14} color="#38bdf8" /> Social Studio
                </button>
              </>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <div onClick={() => setUserMenuOpen(!userMenuOpen)} style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer', background: '#09101e', padding: '0.32rem 0.85rem 0.32rem 0.38rem', borderRadius: '999px', border: '1px solid var(--fs-border)' }}>
              {currentUserInfo?.foto ? (
                <img src={currentUserInfo.foto} alt="Perfil" style={{ width: 28, height: 28, borderRadius: '50%' }} />
              ) : (
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(14,165,233,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8' }}><UserCircle size={17} /></div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.8rem', color: '#f8fafc', lineHeight: 1.15 }}>{currentUserInfo ? currentUserInfo.nome.split(' ')[0] : 'Piloto'}</span>
                <span style={{ fontSize: '0.66rem', color: isRpSim ? '#a78bfa' : '#10b981' }}>
                  {myLinkedPilot ? `Fumaça #${myLinkedPilot.posicao} • ${roleDisplayLabel}` : roleDisplayLabel}
                </span>
              </div>
              <ChevronDown size={13} color="#64748b" />
            </div>
            {userMenuOpen && (
              <div className="modal-modern" style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', width: '185px', zIndex: 50, overflow: 'hidden', boxShadow: '0 14px 30px rgba(0, 0, 0, 0.65)' }}>
                {myLinkedPilot && (
                  <button
                    type="button"
                    onClick={() => { setUserMenuOpen(false); handleOpenOnboardingModal(); }}
                    style={{ width: '100%', padding: '0.75rem 1rem', background: 'transparent', border: 'none', borderBottom: '1px solid var(--fs-border)', color: '#cbd5e1', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}
                  >
                    <UserCircle size={15} color="#38bdf8" /> Meu Perfil Público
                  </button>
                )}
                <button type="button" onClick={handleLogout} style={{ width: '100%', padding: '0.75rem 1rem', background: 'transparent', border: 'none', color: '#ef4444', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}>
                  <LogOut size={15} /> Encerrar Sessão
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="main-content" style={{ padding: '1.8rem 2.25rem 2.5rem', flexGrow: 1, maxWidth: '1220px', margin: '0 auto', width: '100%' }}>
          {!isRpSim && myLinkedPilot && myProfileIncomplete && (
            <div style={{ marginBottom: '1.4rem', padding: '0.85rem 1.15rem', borderRadius: '10px', background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                <AlertTriangle size={17} color="#eab308" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.84rem', color: '#e2e8f0' }}>
                  Seu perfil público (Fumaça #{myLinkedPilot.posicao}) aguarda preenchimento ou ocultação da biografia.
                </span>
              </div>
              <button type="button" onClick={handleOpenOnboardingModal} style={{ background: '#eab308', color: '#080e1c', border: 'none', padding: '0.42rem 0.9rem', borderRadius: '6px', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer' }}>
                Completar
              </button>
            </div>
          )}

          {/* Cabeçalho da Seção */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.45rem', color: '#f8fafc' }}>{currentHeader.title}</h2>
              {currentHeader.subtitle && <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem' }}>{currentHeader.subtitle}</p>}
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              {!isRpSim && effectiveTab === 'pilotos' && myLinkedPilot && (
                <button type="button" onClick={handleOpenOnboardingModal} className="ws-btn-secondary">
                  <UserCircle size={15} color="#38bdf8" /> Meu Perfil
                </button>
              )}
              {!isRpSim && effectiveTab === 'pilotos' && canEditPilots && (
                <button type="button" onClick={abrirNovoPiloto} className="ws-btn-primary">
                  <Plus size={15} /> Novo Piloto
                </button>
              )}
              {!isRpSim && ((effectiveTab === 'agenda' && canEditAgenda) || (effectiveTab === 'videos' && canEditVideo)) && (
                <button type="button" onClick={() => { fecharFormulario(); setShowForm(true); }} className="ws-btn-primary">
                  <Plus size={15} /> Adicionar
                </button>
              )}
              {!isRpSim && effectiveTab === 'noticias' && canEditNoticias && (
                <button type="button" onClick={abrirNovaNoticia} className="ws-btn-primary">
                  <Plus size={15} /> Nova Matéria
                </button>
              )}
              {effectiveTab === 'a29' && (
                <button type="button" onClick={() => window.open('/a29', '_blank')} className="ws-btn-secondary">
                  <ExternalLink size={14} color="#38bdf8" /> Abrir /a29
                </button>
              )}
            </div>
          </div>

          {/* ABA: VISÃO GERAL */}
          {!isRpSim && effectiveTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.95rem' }}>
                <DashboardCard
                  title="Efetivo Ativo"
                  value={pilotos.filter(p => !p.oculto).length}
                  subtitle={`${pilotos.filter(p => p.userId).length} vinculados`}
                  icon={<Users size={20} />}
                  color="#38bdf8"
                  onClick={() => handleMenuClick('pilotos')}
                />
                <DashboardCard
                  title="Agenda Oficial"
                  value={agendas.length}
                  subtitle={`${agendas.filter(a => a.status === 'Confirmado').length} confirmadas`}
                  icon={<CalendarCheck2 size={20} />}
                  color="#10b981"
                  onClick={() => handleMenuClick('agenda')}
                />
                <DashboardCard
                  title="Sala de Apresentação"
                  value="Briefing"
                  subtitle="Mapa tático ao vivo"
                  icon={<Presentation size={20} />}
                  color="#10b981"
                  onClick={() => handleMenuClick('briefing-apresentacao')}
                />
                <DashboardCard
                  title="Registro de Voos"
                  value={voos.length}
                  subtitle="Missões registradas"
                  icon={<BookOpen size={20} />}
                  color="#0ea5e9"
                  onClick={() => handleMenuClick('briefing-registro')}
                />
                <DashboardCard
                  title="Notícias na Home"
                  value={noticias.filter(n => n.ativo !== false).length}
                  subtitle="Publicações ativas"
                  icon={<Newspaper size={20} />}
                  color="#3b82f6"
                  onClick={() => handleMenuClick('noticias')}
                />
                <DashboardCard
                  title="Formações"
                  value="12"
                  subtitle="Quadro interativo"
                  icon={<Plane size={20} />}
                  color="#eab308"
                  onClick={() => handleMenuClick('formacoes')}
                />
                {isAdmin && (
                  <DashboardCard
                    title="Alistamentos"
                    value={alistamentos.filter(a => a.status === 'Pendente').length}
                    subtitle="Pendentes"
                    icon={<FileText size={20} />}
                    color="#eab308"
                    onClick={() => handleMenuClick('alistamentos')}
                  />
                )}
                {isAdmin && (
                  <DashboardCard
                    title="Solicitações Demo"
                    value={solicitacoes.filter(s => s.status === 'Pendente').length}
                    subtitle="Pendentes"
                    icon={<PlaneTakeoff size={20} />}
                    color="#38bdf8"
                    onClick={() => handleMenuClick('solicitacoes')}
                  />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 900 ? '1.3fr 1fr' : '1fr', gap: '1.2rem' }}>
                <div className="fs-card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                    <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={16} color="#38bdf8" /> Próximas Demonstrações
                    </h3>
                    <button type="button" onClick={() => handleMenuClick('agenda')} style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: '0.76rem', cursor: 'pointer' }}>
                      Ver todas &rarr;
                    </button>
                  </div>
                  {agendas.slice(0, 4).length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '0.86rem', margin: 0 }}>Nenhuma demonstração cadastrada.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      {agendas.slice(0, 4).map(a => (
                        <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 0.95rem', background: 'rgba(3,7,18,0.45)', border: '1px solid var(--fs-border)', borderRadius: '8px' }}>
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '0.76rem' }}>{a.dataHora}</div>
                            <div style={{ color: '#f8fafc', fontSize: '0.92rem' }}>{a.cidade}</div>
                          </div>
                          <span style={{ fontSize: '0.68rem', padding: '3px 9px', borderRadius: '5px', textTransform: 'uppercase', background: a.status === 'Confirmado' ? 'rgba(16,185,129,0.14)' : 'rgba(234,179,8,0.14)', color: a.status === 'Confirmado' ? '#10b981' : '#eab308' }}>
                            {a.status === 'Planejamento' ? 'Previsto' : a.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="fs-card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                    <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <BookOpen size={16} color="#10b981" /> Últimos Voos
                    </h3>
                    <button type="button" onClick={() => handleMenuClick('briefing-registro')} style={{ background: 'transparent', border: 'none', color: '#34d399', fontSize: '0.76rem', cursor: 'pointer' }}>
                      Registrar &rarr;
                    </button>
                  </div>
                  {voos.slice(0, 4).length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '0.86rem', margin: 0 }}>Nenhum voo registrado ainda.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      {voos.slice(0, 4).map(v => (
                        <div key={v.id} style={{ padding: '0.78rem 0.95rem', background: 'rgba(3,7,18,0.45)', border: '1px solid var(--fs-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ color: '#f8fafc', fontSize: '0.86rem' }}>
                              {v.partida} {v.temDestino && v.destino ? `→ ${v.destino}` : '(Local)'}
                            </div>
                            <div style={{ color: '#64748b', fontSize: '0.73rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {v.pilotoNome} • {v.dataVoo}
                            </div>
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#38bdf8', background: 'rgba(14,165,233,0.12)', padding: '3px 8px', borderRadius: '5px', flexShrink: 0 }}>
                            {v.duracaoTexto || `${v.horaInicial}-${v.horaFinal}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ABA: BRIEFING -> SALA DE APRESENTAÇÃO */}
          {!isRpSim && effectiveTab === 'briefing-apresentacao' && (
            <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 860 ? '1.3fr 1fr' : '1fr', gap: '1.2rem' }}>
              <div className="fs-card" style={{ padding: '1.9rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.4rem', background: 'linear-gradient(135deg, #07192e 0%, #09101e 100%)', borderColor: 'rgba(56, 189, 248, 0.2)' }}>
                <div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', color: '#34d399', background: 'rgba(16,185,129,0.12)', padding: '4px 10px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.9rem' }}>
                    <Presentation size={13} /> Ambiente Tático
                  </span>
                  <h3 style={{ margin: '0 0 0.6rem 0', fontSize: '1.35rem', color: '#f8fafc' }}>Sala de Apresentação & Briefing</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.65 }}>
                    Conduza briefings pré-voo, visualize eixos de exibição no mapa interativo e alinhe as posições da formação com o efetivo antes de cada demonstração.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => navigate('/briefing')} className="ws-btn-primary" style={{ padding: '0.75rem 1.4rem' }}>
                    <Presentation size={15} /> Abrir Sala de Apresentação
                  </button>
                  <button type="button" onClick={() => handleMenuClick('formacoes')} className="ws-btn-secondary">
                    <Plane size={15} color="#eab308" /> Ver Formações
                  </button>
                </div>
              </div>

              <div className="fs-card" style={{ padding: '1.6rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <h4 style={{ margin: '0 0 0.35rem 0', color: '#f8fafc', fontSize: '1rem' }}>Acesso Rápido</h4>
                <button type="button" onClick={() => handleMenuClick('briefing-registro')} className="ws-btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.78rem 1rem' }}>
                  <BookOpen size={15} color="#38bdf8" /> Sala de Registro de Voos
                </button>
                <button type="button" onClick={() => handleMenuClick('agenda')} className="ws-btn-secondary" style={{ justifyContent: 'flex-start', padding: '0.78rem 1rem' }}>
                  <CalendarCheck2 size={15} color="#10b981" /> Conferir Agenda Oficial
                </button>
              </div>
            </div>
          )}

          {/* ABA: SALA DE REGISTRO DE VOOS (NOVO LAYOUT HORIZONTAL + VALIDAÇÃO MÍNIMA DE 5 MIN) */}
          {!isRpSim && effectiveTab === 'briefing-registro' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Cards de Métricas */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
                <div className="fs-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Voos Listados</span>
                    <span style={{ fontSize: '1.4rem', color: '#f8fafc', fontFamily: '"Comum", sans-serif' }}>{filteredVoos.length}</span>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(56,189,248,0.12)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={17} />
                  </div>
                </div>

                <div className="fs-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Horas Acumuladas</span>
                    <span style={{ fontSize: '1.4rem', color: '#34d399', fontFamily: '"Comum", sans-serif' }}>{formatarMinutos(totalMinutosRegistrados)}</span>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(16,185,129,0.12)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={17} />
                  </div>
                </div>

                <div className="fs-card" style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Deslocamentos / M-PREC</span>
                    <span style={{ fontSize: '1.4rem', color: '#fde047', fontFamily: '"Comum", sans-serif' }}>{filteredVoos.filter(v => v.temDestino).length}</span>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(234,179,8,0.12)', color: '#fde047', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PlaneTakeoff size={17} />
                  </div>
                </div>
              </div>

              {/* Barra Horizontal de Lançamento de Voo */}
              <form onSubmit={handleRegistrarVoo} className="flight-entry-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.1rem', paddingBottom: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    {myLinkedPilot && (
                      <span style={{
                        fontSize: '1.35rem',
                        fontFamily: '"PosicaoFont", sans-serif',
                        background: 'linear-gradient(135deg, #fde047 0%, #d97706 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        lineHeight: 1
                      }}>
                        #{myLinkedPilot.posicao}
                      </span>
                    )}
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.94rem' }}>
                        Lançar Novo Voo — {myLinkedPilot ? `${getPatenteAbbr(myLinkedPilot.patente)} ${myLinkedPilot.nomeVisivel || myLinkedPilot.nome}`.trim() : currentUserInfo?.nome}
                      </span>
                      <span style={{ fontSize: '0.73rem', color: '#64748b' }}>Preencha os horários de acionamento e corte (duração mínima de 5 minutos)</span>
                    </div>
                  </div>

                  {/* Seletor rápido: Operação Local vs Com Destino */}
                  <div style={{ display: 'inline-flex', background: 'rgba(3,7,18,0.65)', padding: '3px', borderRadius: '9px', border: '1px solid var(--fs-border)' }}>
                    <button
                      type="button"
                      onClick={() => setVooTemDestino(false)}
                      style={{
                        padding: '0.38rem 0.85rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.76rem',
                        background: !vooTemDestino ? '#0284c7' : 'transparent',
                        color: !vooTemDestino ? '#ffffff' : '#94a3b8'
                      }}
                    >
                      Voo Local / Sede
                    </button>
                    <button
                      type="button"
                      onClick={() => setVooTemDestino(true)}
                      style={{
                        padding: '0.38rem 0.85rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.76rem',
                        background: vooTemDestino ? '#eab308' : 'transparent',
                        color: vooTemDestino ? '#080e1c' : '#94a3b8'
                      }}
                    >
                      Missão c/ Destino
                    </button>
                  </div>
                </div>

                <div className="flight-entry-grid">
                  <div>
                    <label className="form-label">Data *</label>
                    <CustomDatePicker value={vooData} onChange={setVooData} />
                  </div>

                  <div>
                    <label className="form-label">Partida (ICAO ou Cidade) *</label>
                    <input
                      required
                      type="text"
                      value={vooPartida}
                      onChange={e => setVooPartida(e.target.value)}
                      placeholder="Ex: SBYS"
                      className="form-input"
                      style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}
                    />
                  </div>

                  <div>
                    <label className="form-label">Hora Inicial *</label>
                    <CustomTimePicker value={vooHoraInicial} onChange={setVooHoraInicial} placeholder="14:00" />
                  </div>

                  <div>
                    <label className="form-label">Hora Final *</label>
                    <CustomTimePicker value={vooHoraFinal} onChange={setVooHoraFinal} placeholder="15:00" />
                  </div>

                  <button
                    type="submit"
                    disabled={savingVoo || vooTempoInvalido}
                    className="ws-btn-primary"
                    style={{ height: '41px', padding: '0 1.25rem' }}
                  >
                    <CheckCircle2 size={15} /> {savingVoo ? 'Salvando...' : 'Registrar Voo'}
                  </button>
                </div>

                {vooTemDestino && (
                  <div className="flight-dest-grid">
                    <div>
                      <label className="form-label">Aeródromo / Cidade de Destino *</label>
                      <input
                        required
                        type="text"
                        value={vooDestino}
                        onChange={e => setVooDestino(e.target.value)}
                        placeholder="Ex: SBBR ou Brasília"
                        className="form-input"
                        style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}
                      />
                    </div>
                    <div>
                      <label className="form-label">Natureza da Missão Precursora *</label>
                      <CustomSelect value={vooTipoPrecursora} onChange={setVooTipoPrecursora} options={TIPOS_MISSAO_PRECURSORA} />
                    </div>
                  </div>
                )}

                {minutosVooAtual !== null && (
                  <div style={{
                    marginTop: '0.85rem',
                    padding: '0.55rem 0.9rem',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: '0.8rem',
                    background: vooTempoInvalido ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.08)',
                    border: vooTempoInvalido ? '1px solid rgba(239, 68, 68, 0.32)' : '1px solid rgba(16, 185, 129, 0.22)'
                  }}>
                    <span style={{ color: vooTempoInvalido ? '#fca5a5' : '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {vooTempoInvalido ? (
                        <><AlertTriangle size={14} color="#ef4444" /> Tempo insuficiente: o voo precisa ter no mínimo {MIN_FLIGHT_MINUTES} minutos.</>
                      ) : (
                        <>Tempo líquido de voo calculado</>
                      )}
                    </span>
                    <span style={{ color: vooTempoInvalido ? '#ef4444' : '#34d399', fontVariantNumeric: 'tabular-nums' }}>
                      {formatarMinutos(minutosVooAtual)}
                    </span>
                  </div>
                )}
              </form>

              {/* Tabela Limpa do Diário de Voos */}
              <div className="fs-card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '1.1rem 1.35rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <FilterTabBtn label={`Todos (${voos.length})`} active={filtroVoosEscopo === 'todos'} onClick={() => setFiltroVoosEscopo('todos')} />
                    <FilterTabBtn label="Meus Voos" active={filtroVoosEscopo === 'meus'} onClick={() => setFiltroVoosEscopo('meus')} />
                  </div>

                  <div style={{ position: 'relative', width: '260px', maxWidth: '100%' }}>
                    <Search size={14} color="#64748b" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      value={buscaVooTexto}
                      onChange={e => setBuscaVooTexto(e.target.value)}
                      placeholder="Buscar ICAO, piloto ou data..."
                      className="form-input"
                      style={{ padding: '0.48rem 0.85rem 0.48rem 2.2rem', fontSize: '0.8rem', borderRadius: '8px' }}
                    />
                  </div>
                </div>

                {filteredVoos.length === 0 ? (
                  <div style={{ padding: '3.2rem 1rem', textAlign: 'center', color: '#64748b' }}>
                    <PlaneTakeoff size={32} style={{ margin: '0 auto 0.7rem', opacity: 0.35 }} />
                    <p style={{ margin: 0, fontSize: '0.86rem' }}>Nenhum voo encontrado neste filtro.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {filteredVoos.map(v => {
                      const canRemoveFlight = isAdmin || v.pilotoUid === currentUserInfo?.uid;
                      const duracao = v.duracaoTexto || calcularDuracaoVoo(v.horaInicial, v.horaFinal);

                      return (
                        <div key={v.id} className="flight-table-row">
                          {/* Data */}
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontVariantNumeric: 'tabular-nums' }}>
                            {v.dataVoo}
                          </span>

                          {/* Rota & Natureza */}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                              <span style={{ color: '#f8fafc', fontSize: '0.92rem', letterSpacing: '0.03em' }}>{v.partida}</span>
                              {v.temDestino && v.destino ? (
                                <>
                                  <ArrowRight size={13} color="#eab308" />
                                  <span style={{ color: '#f8fafc', fontSize: '0.92rem', letterSpacing: '0.03em' }}>{v.destino}</span>
                                </>
                              ) : (
                                <span style={{ fontSize: '0.72rem', color: '#38bdf8', background: 'rgba(14,165,233,0.1)', padding: '1px 7px', borderRadius: '4px' }}>
                                  LOCAL
                                </span>
                              )}
                            </div>
                            {v.temDestino && (
                              <span style={{ display: 'block', fontSize: '0.72rem', color: '#fde047', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {v.tipoMissaoPrecursora}
                              </span>
                            )}
                          </div>

                          {/* Piloto */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                            {v.pilotoPosicao && (
                              <span style={{ color: '#fde047', background: 'rgba(234,179,8,0.12)', padding: '1px 6px', borderRadius: '4px', fontSize: '0.7rem', flexShrink: 0 }}>
                                #{v.pilotoPosicao}
                              </span>
                            )}
                            <span style={{ fontSize: '0.84rem', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {v.pilotoNome}
                            </span>
                          </div>

                          {/* Horário */}
                          <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontVariantNumeric: 'tabular-nums' }}>
                            {v.horaInicial} – {v.horaFinal}
                          </span>

                          {/* Duração */}
                          <div>
                            <span style={{ display: 'inline-block', padding: '3px 9px', borderRadius: '6px', background: 'rgba(16,185,129,0.12)', color: '#34d399', fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums' }}>
                              {duracao}
                            </span>
                          </div>

                          {/* Excluir */}
                          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            {canRemoveFlight && (
                              <button
                                type="button"
                                onClick={() => handleDeletarItem(v.id, 'voos', `o voo ${v.partida}${v.destino ? ` → ${v.destino}` : ''}`)}
                                className="icon-action-btn danger"
                                title="Excluir registro"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABA: FORMAÇÕES */}
          {!isRpSim && effectiveTab === 'formacoes' && (
            <div className="brief-formations-grid">
              <div className="brief-sidebar">
                {FORMATION_LIST.map((fName) => (
                  <button
                    key={fName}
                    type="button"
                    className={`brief-form-btn ${selectedFormation === fName ? 'active' : ''}`}
                    onClick={() => setSelectedFormation(fName)}
                  >
                    {fName}
                  </button>
                ))}

                <div style={{ height: '1px', background: 'var(--fs-border)', margin: '0.35rem 0', gridColumn: '1 / -1' }} />

                <button type="button" className={`brief-toggle-btn ${realisticMotion ? 'active' : ''}`} onClick={() => setRealisticMotion(prev => !prev)}>
                  <span>Movimento Realista</span>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: realisticMotion ? '#38bdf8' : 'rgba(255,255,255,0.2)' }} />
                </button>

                <button type="button" className={`brief-toggle-btn ${smokeOn ? 'active' : ''}`} onClick={() => setSmokeOn(prev => !prev)}>
                  <span>{smokeOn ? 'Fumaça Ativa' : 'Fumaça Desligada'}</span>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: smokeOn ? '#38bdf8' : 'rgba(255,255,255,0.2)' }} />
                </button>
              </div>

              <div className="brief-stage">
                <div className="brief-stage-header">
                  <span style={{ color: '#fde047' }}>{selectedFormation}</span>
                  <span style={{ color: '#94a3b8' }}>{realisticMotion ? 'Deriva Dinâmica' : 'Posição Estática'}</span>
                  <span style={{ color: smokeOn ? '#38bdf8' : '#64748b' }}>{smokeOn ? 'Smoke ON' : 'Smoke OFF'}</span>
                </div>
                <div className="brief-canvas">
                  {['1', '2', '3', '4', '5', '6', '7'].map(pos => renderFormationPlane(pos))}
                </div>
              </div>
            </div>
          )}

          {/* ABA: PILOTOS */}
          {!isRpSim && effectiveTab === 'pilotos' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 18, 0.86)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '560px', margin: 'auto', maxHeight: '92vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: '#0a1120', zIndex: 30 }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem' }}>
                        {editingId ? 'Editar Piloto' : 'Novo Piloto'}
                      </h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>

                    <form onSubmit={handleSalvarPiloto} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '155px 1fr' : '1fr', gap: '0.85rem' }}>
                        <div>
                          <label className="form-label">Posição *</label>
                          <CustomSelect
                            value={novoPosicao}
                            onChange={setNovoPosicao}
                            disabled={!canEditPilots}
                            options={[
                              { value: '1', label: '#1 • Líder' },
                              { value: '2', label: '#2 • Ala Direita' },
                              { value: '3', label: '#3 • Ala Esquerda' },
                              { value: '4', label: '#4 • Ferrolho' },
                              { value: '5', label: '#5 • Externa Esq.' },
                              { value: '6', label: '#6 • Externa Dir.' },
                              { value: '7', label: '#7 • Isolado' }
                            ]}
                          />
                        </div>
                        <div>
                          <label className="form-label">Nome Completo *</label>
                          <input required type="text" value={novoNome} onChange={e => setNovoNome(e.target.value)} placeholder="Ex: Rodrigo Almeida" className="form-input" />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '1fr 1fr' : '1fr', gap: '0.85rem' }}>
                        <div>
                          <label className="form-label">Nome de Exibição</label>
                          <input type="text" value={novoNomeVisivel} onChange={e => setNovoNomeVisivel(e.target.value)} placeholder="Opcional" className="form-input" />
                        </div>
                        <div>
                          <label className="form-label">Patente / Função</label>
                          <CustomSelect
                            value={piPatente}
                            onChange={setPiPatente}
                            disabled={!canEditPilots}
                            options={[
                              { value: '', label: 'Piloto (Sem Patente)' },
                              { value: 'Capitão Aviador', label: 'Capitão Aviador' },
                              { value: 'Major Aviador', label: 'Major Aviador' },
                              { value: 'Tenente-Coronel Aviador', label: 'Tenente-Coronel Aviador' },
                              { value: 'Oficial de Relações Públicas', label: 'Oficial de Relações Públicas' }
                            ]}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '1fr 95px 100px' : '1fr', gap: '0.85rem' }}>
                        <div>
                          <label className="form-label">Cidade *</label>
                          <input required type="text" value={novaCidade} onChange={e => setNovaCidade(e.target.value)} placeholder="Ex: Pirassununga" className="form-input" />
                        </div>
                        <div>
                          <label className="form-label">UF *</label>
                          <CustomSelect searchable value={novaUf} onChange={setNovaUf} options={ufsBrasileiros} placeholder="UF" />
                        </div>
                        <div>
                          <label className="form-label">Idade</label>
                          <input
                            type="number"
                            min="0"
                            max="99"
                            value={piIdade}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === '' || (Number(val) >= 0 && Number(val) <= 99)) setPiIdade(val);
                            }}
                            className="form-input"
                            placeholder="Anos"
                          />
                        </div>
                      </div>

                      <div style={{ background: 'rgba(3,7,18,0.45)', border: '1px solid var(--fs-border)', borderRadius: '10px', padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                          <span style={{ color: '#cbd5e1', fontSize: '0.84rem' }}>Ocultar descrição da bio no site</span>
                          <div className={`toggle-switch ${piOcultarBio ? 'active' : ''}`} onClick={() => setPiOcultarBio(!piOcultarBio)} />
                        </div>
                        {!piOcultarBio && (
                          <div>
                            <label className="form-label">Biografia</label>
                            <textarea className="form-input" rows={3} value={piDescricao} onChange={e => setPiDescricao(e.target.value)} placeholder="Texto do perfil..." style={{ resize: 'vertical' }} />
                          </div>
                        )}
                      </div>

                      {canEditPilots && (
                        <div style={{ padding: '0.9rem', background: 'rgba(3,7,18,0.45)', border: '1px solid var(--fs-border)', borderRadius: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                            <span style={{ color: novoOculto ? '#ef4444' : '#cbd5e1', fontSize: '0.84rem' }}>Mover para Reserva (ocultar da Home)</span>
                            <div className={`toggle-switch ${novoOculto ? 'active' : ''}`} onClick={() => setNovoOculto(!novoOculto)} style={{ background: novoOculto ? '#dc2626' : undefined }} />
                          </div>
                          {novoOculto && (
                            <div style={{ marginTop: '0.75rem' }}>
                              <label className="form-label" style={{ color: '#ef4444' }}>Motivo *</label>
                              <input required type="text" value={novoJustificativa} onChange={e => setNovoJustificativa(e.target.value)} placeholder="Ex: Licença temporária" className="form-input" />
                            </div>
                          )}
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid var(--fs-border)' }}>
                        <button type="button" onClick={fecharFormulario} className="ws-btn-secondary">Cancelar</button>
                        <button type="submit" className="ws-btn-primary">Salvar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', padding: '0 0.35rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {pilotos.filter(p => !p.oculto).length} ativos • {pilotos.filter(p => p.oculto).length} na reserva
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.74rem', color: '#64748b' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} /> Perfil completo
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#eab308' }} /> Dados/Bio pendentes
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.48rem' }}>
                {pilotos.map((p) => {
                  const isMyPilot = Boolean(p.userId && currentUserInfo && p.userId === currentUserInfo.uid);
                  const canEdit = canEditPilots || isMyPilot;
                  const linkedUser = p.userId ? usuarios.find(u => u.id === p.userId) : null;
                  const displayEmail = p.emailVinculado || linkedUser?.email;
                  const incomplete = isPilotProfileIncomplete(p);

                  return (
                    <div key={p.id} className="pilot-clean-row" style={{ opacity: p.oculto ? 0.52 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{
                          width: '30px',
                          textAlign: 'center',
                          fontSize: '1.45rem',
                          fontFamily: '"PosicaoFont", sans-serif',
                          background: 'linear-gradient(135deg, #fde047 0%, #d97706 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          color: 'transparent',
                          lineHeight: 1,
                          flexShrink: 0
                        }}>
                          {p.posicao}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                          {getPosicaoNome(p.posicao)}
                        </span>
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span
                            title={incomplete ? 'Perfil ou biografia pendente' : 'Perfil público completo'}
                            style={{
                              width: '7px',
                              height: '7px',
                              borderRadius: '50%',
                              background: incomplete ? '#eab308' : '#10b981',
                              flexShrink: 0
                            }}
                          />
                          <span style={{ color: '#f8fafc', fontSize: '0.94rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {getPatenteAbbr(p.patente)} {p.nomeVisivel || p.nome}
                          </span>
                          {p.oculto && (
                            <span style={{ fontSize: '0.64rem', color: '#ef4444', border: '1px solid rgba(239,68,68,0.28)', padding: '1px 6px', borderRadius: '4px' }}>
                              RESERVA
                            </span>
                          )}
                        </div>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: displayEmail ? '#64748b' : '#475569', marginTop: '2px', paddingLeft: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {displayEmail || 'Sem conta vinculada'}
                        </span>
                      </div>

                      <div style={{ color: '#94a3b8', fontSize: '0.83rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.cidade ? `${p.cidade}${p.uf ? ` - ${p.uf}` : ''}` : '--'}
                        {p.idade ? <span style={{ color: '#64748b' }}> • {p.idade} anos</span> : null}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleEditarPiloto(p)}
                            className="icon-action-btn"
                            title="Editar dados do piloto"
                          >
                            <Edit2 size={14} />
                          </button>
                        )}
                        {canEditPilots && (
                          <button
                            type="button"
                            onClick={() => abrirModalVinculoEmail(p)}
                            className={`icon-action-btn ${p.userId ? 'linked' : ''}`}
                            title={p.userId ? `Vinculado a ${displayEmail || 'conta'}` : 'Vincular a uma conta de e-mail'}
                          >
                            <Link2 size={14} />
                          </button>
                        )}
                        {isAdmin && !isMyPilot && (
                          <button
                            type="button"
                            onClick={() => handleDeletarItem(p.id, 'pilotos', p.nome)}
                            className="icon-action-btn danger"
                            title="Excluir piloto"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {pilotos.length === 0 && (
                  <p style={{ color: '#64748b', padding: '2.5rem', textAlign: 'center' }}>Nenhum piloto cadastrado até o momento.</p>
                )}
              </div>
            </div>
          )}

          {/* ABA: NOTÍCIAS */}
          {!isRpSim && effectiveTab === 'noticias' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 18, 0.86)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '650px', margin: 'auto', maxHeight: '92vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Newspaper size={17} color="#38bdf8" /> {editingId ? 'Editar Matéria' : 'Nova Matéria'}
                      </h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>

                    <form onSubmit={handleSalvarNoticia} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 600 ? '1fr 180px' : '1fr', gap: '0.85rem' }}>
                        <div>
                          <label className="form-label">Categoria *</label>
                          <CustomSelect
                            value={newsCategoria}
                            onChange={setNewsCategoria}
                            options={[
                              { value: 'DESTAQUE', label: 'DESTAQUE' },
                              { value: 'DEMONSTRAÇÃO', label: 'DEMONSTRAÇÃO' },
                              { value: 'COMUNICADO', label: 'COMUNICADO' },
                              { value: 'AERONAVE', label: 'AERONAVE' },
                              { value: 'EVENTO', label: 'EVENTO' },
                              { value: 'BASTIDORES', label: 'BASTIDORES' }
                            ]}
                          />
                        </div>
                        <div>
                          <label className="form-label">Data *</label>
                          <CustomDatePicker value={newsData} onChange={setNewsData} />
                        </div>
                      </div>

                      <div>
                        <label className="form-label">Título da Matéria *</label>
                        <input required type="text" value={newsTitulo} onChange={e => setNewsTitulo(e.target.value)} placeholder="Título principal..." className="form-input" />
                      </div>

                      <div>
                        <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Resumo do Card *</span>
                          <span style={{ color: newsResumo.length > 175 ? '#ef4444' : '#64748b' }}>{newsResumo.length}/180</span>
                        </label>
                        <textarea required rows={2} maxLength={180} value={newsResumo} onChange={e => setNewsResumo(e.target.value)} className="form-input" style={{ resize: 'vertical' }} />
                      </div>

                      <div>
                        <label className="form-label">Conteúdo Completo *</label>
                        <textarea required rows={5} value={newsConteudo} onChange={e => setNewsConteudo(e.target.value)} className="form-input" style={{ resize: 'vertical' }} />
                      </div>

                      <div style={{ background: 'rgba(3,7,18,0.45)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--fs-border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <label className="form-label" style={{ margin: 0 }}>Imagem de Capa (16:9)</label>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <label style={{ background: 'rgba(14, 165, 233, 0.14)', border: '1px solid rgba(56, 189, 248, 0.35)', color: '#38bdf8', padding: '0.5rem 0.95rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <ImageIcon size={15} /> {uploadingNewsImg ? 'Processando...' : 'Enviar do Computador'}
                            <input type="file" accept="image/*" onChange={handleUploadNewsImage} style={{ display: 'none' }} />
                          </label>
                          <span style={{ color: '#64748b', fontSize: '0.76rem' }}>ou cole uma URL:</span>
                        </div>
                        <input
                          type="text"
                          value={newsImagem.startsWith('data:image') ? '' : newsImagem}
                          onChange={e => setNewsImagem(e.target.value)}
                          placeholder={newsImagem.startsWith('data:image') ? 'Imagem carregada localmente' : 'https://...'}
                          disabled={newsImagem.startsWith('data:image')}
                          className="form-input"
                        />
                        {newsImagem && (
                          <div style={{ position: 'relative', width: '100%', maxWidth: '300px', aspectRatio: '16/9', borderRadius: '8px', overflow: 'hidden' }}>
                            <img src={newsImagem} alt="Prévia" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button type="button" onClick={() => setNewsImagem('')} style={{ position: 'absolute', top: '6px', right: '6px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '3px 8px', fontSize: '0.7rem', cursor: 'pointer' }}>Remover</button>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 600 ? '1fr 180px' : '1fr', gap: '0.85rem', alignItems: 'end' }}>
                        <div>
                          <label className="form-label">Link Externo Opcional</label>
                          <input type="url" value={newsLinkExterno} onChange={e => setNewsLinkExterno(e.target.value)} placeholder="https://..." className="form-input" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.72rem 1rem', background: 'rgba(3,7,18,0.5)', borderRadius: '10px', border: '1px solid var(--fs-border)' }}>
                          <span style={{ fontSize: '0.82rem', color: newsAtivo ? '#10b981' : '#94a3b8' }}>{newsAtivo ? 'Publicada' : 'Oculta'}</span>
                          <div className={`toggle-switch ${newsAtivo ? 'active' : ''}`} onClick={() => setNewsAtivo(!newsAtivo)} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid var(--fs-border)' }}>
                        <button type="button" onClick={fecharFormulario} className="ws-btn-secondary">Cancelar</button>
                        <button type="submit" disabled={uploadingNewsImg} className="ws-btn-primary">{editingId ? 'Salvar' : 'Publicar'}</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {noticias.length === 0 ? (
                <div className="fs-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
                  <Newspaper size={36} color="#38bdf8" style={{ margin: '0 auto 0.85rem', opacity: 0.45 }} />
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.88rem' }}>Nenhuma matéria cadastrada.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.1rem' }}>
                  {noticias.map((n) => (
                    <div key={n.id} className="fs-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: n.ativo === false ? 0.55 : 1 }}>
                      <div style={{ width: '100%', aspectRatio: '16/9', background: '#060a13', position: 'relative', overflow: 'hidden' }}>
                        {n.imagem ? (
                          <img src={n.imagem} alt={n.titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: '0.78rem' }}>Capa padrão na Home</div>
                        )}
                        <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(3,7,18,0.88)', color: '#38bdf8', padding: '3px 8px', borderRadius: '5px', fontSize: '0.66rem', letterSpacing: '0.08em' }}>{n.categoria}</span>
                      </div>
                      <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.73rem', color: '#64748b', marginBottom: '0.3rem' }}>{n.data}</div>
                          <h4 style={{ margin: '0 0 0.45rem 0', color: '#f8fafc', fontSize: '1rem', lineHeight: 1.3 }}>{n.titulo}</h4>
                          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.resumo}</p>
                        </div>
                        {canEditNoticias && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--fs-border)', paddingTop: '0.75rem' }}>
                            <button type="button" onClick={() => handleToggleNoticiaVisibilidade(n)} style={{ background: 'rgba(255,255,255,0.04)', border: 'none', color: n.ativo === false ? '#94a3b8' : '#10b981', padding: '0.38rem 0.7rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.73rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              {n.ativo === false ? <><EyeOff size={13} /> Oculta</> : <><Eye size={13} /> Visível</>}
                            </button>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button type="button" onClick={() => handleEditarNoticia(n)} className="icon-action-btn" title="Editar"><Edit2 size={13} /></button>
                              {isAdmin && (
                                <button type="button" onClick={() => handleDeletarItem(n.id, 'noticias', `a notícia "${n.titulo}"`)} className="icon-action-btn danger" title="Excluir"><Trash2 size={13} /></button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ABA: AGENDA */}
          {!isRpSim && effectiveTab === 'agenda' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '470px' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem' }}>{editingId ? 'Editar Demonstração' : 'Nova Demonstração'}</h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>
                    <form onSubmit={handleSalvarAgenda} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div>
                        <label className="form-label">Cidade / UF *</label>
                        <input required type="text" value={agCidade} onChange={e => setAgCidade(e.target.value)} placeholder="Ex: Brasília - DF" className="form-input" />
                      </div>
                      <div>
                        <label className="form-label">Data e Horário *</label>
                        <CustomDateTimePicker value={agDataHoraIso} onChange={setAgDataHoraIso} />
                      </div>
                      <div>
                        <label className="form-label">Status</label>
                        <CustomSelect
                          value={agStatus}
                          onChange={setAgStatus}
                          options={[
                            { value: 'Planejamento', label: 'Previsto (Planejamento)' },
                            { value: 'Confirmado', label: 'Confirmado' },
                            { value: 'Cancelado', label: 'Cancelado' }
                          ]}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid var(--fs-border)' }}>
                        <button type="button" onClick={fecharFormulario} disabled={loadingGeocode} className="ws-btn-secondary">Cancelar</button>
                        <button type="submit" disabled={loadingGeocode} className="ws-btn-primary">Salvar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {agendas.map((a) => (
                  <div key={a.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? (canEditAgenda ? '2.5fr 1fr auto' : '2.5fr 1fr') : '1fr' }}>
                    <div>
                      <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.76rem' }}>{a.dataHora}</span>
                      <span style={{ color: '#f8fafc', fontSize: '0.96rem' }}>{a.cidade}</span>
                    </div>
                    <div>
                      <span style={{ background: a.status === 'Confirmado' ? 'rgba(16,185,129,0.14)' : a.status === 'Cancelado' ? 'rgba(239,68,68,0.14)' : 'rgba(234,179,8,0.14)', color: a.status === 'Confirmado' ? '#10b981' : a.status === 'Cancelado' ? '#ef4444' : '#eab308', padding: '0.26rem 0.68rem', borderRadius: '6px', fontSize: '0.7rem', textTransform: 'uppercase' }}>
                        {a.status === 'Planejamento' ? 'Previsto' : a.status}
                      </span>
                    </div>
                    {canEditAgenda && (
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={() => handleEditarAgenda(a)} className="icon-action-btn" title="Editar"><Edit2 size={14} /></button>
                        {isAdmin && <button type="button" onClick={() => handleDeletarItem(a.id, 'agenda', a.cidade)} className="icon-action-btn danger" title="Excluir"><Trash2 size={14} /></button>}
                      </div>
                    )}
                  </div>
                ))}
                {agendas.length === 0 && <p style={{ color: '#64748b', padding: '2.5rem', textAlign: 'center' }}>Nenhuma demonstração cadastrada.</p>}
              </div>
            </div>
          )}

          {/* ABA: VÍDEOS */}
          {!isRpSim && effectiveTab === 'videos' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 18, 0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="modal-modern fs-card" style={{ background: '#0a1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '470px' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.2rem 1.5rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem' }}>{editingId ? 'Editar Vídeo' : 'Adicionar Vídeo'}</h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>
                    <form onSubmit={handleSalvarVideo} style={{ padding: '1.5rem' }}>
                      <label className="form-label">URL do YouTube *</label>
                      <input required type="url" value={vidUrl} onChange={e => setVidUrl(e.target.value)} className="form-input" placeholder="https://www.youtube.com/watch?v=..." />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '0.9rem', borderTop: '1px solid var(--fs-border)' }}>
                        <button type="button" onClick={fecharFormulario} className="ws-btn-secondary">Cancelar</button>
                        <button type="submit" className="ws-btn-primary">Salvar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1rem' }}>
                {videos.map(v => (
                  <div key={v.id} className="fs-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ width: '100%', aspectRatio: '16/9', background: '#000' }}>
                      <iframe width="100%" height="100%" src={v.url} title="Video" frameBorder="0" allowFullScreen />
                    </div>
                    <div style={{ padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ color: '#64748b', fontSize: '0.74rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.url}</span>
                      {canEditVideo && (
                        <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                          <button type="button" onClick={() => { setEditingId(v.id!); setVidUrl(v.url); setShowForm(true); }} className="icon-action-btn"><Edit2 size={13} /></button>
                          {isAdmin && <button type="button" onClick={() => handleDeletarItem(v.id, 'videos', 'Vídeo')} className="icon-action-btn danger"><Trash2 size={13} /></button>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ABA: A-29 PATCH NOTES */}
          {effectiveTab === 'a29' && canEditA29 && (
            <form onSubmit={handleSalvarA29Config} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', maxWidth: '860px' }}>
              <div className="fs-card" style={{ padding: '1.65rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 700 ? '210px 1fr' : '1fr', gap: '1rem' }}>
                  <div>
                    <label className="form-label">Versão Atual *</label>
                    <input required type="text" value={a29Version} onChange={e => setA29Version(e.target.value)} placeholder="Ex: v1.2.0" className="form-input" style={{ color: '#38bdf8' }} />
                  </div>
                  <div>
                    <label className="form-label">Data da Release *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: '0.6rem' }}>
                      <input required type="text" value={a29Date} onChange={e => setA29Date(e.target.value)} placeholder="Ex: 05/11/2026" className="form-input" />
                      <CustomDatePicker value={a29Date.includes('/') ? a29Date : ''} onChange={val => { if (val) setA29Date(val); }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="fs-card" style={{ padding: '1.65rem' }}>
                <h3 style={{ margin: '0 0 0.95rem 0', color: '#f8fafc', fontSize: '1.05rem' }}>Notas de Atualização ({a29Notes.length})</h3>
                <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.15rem' }}>
                  <input
                    type="text"
                    value={newPatchNote}
                    onChange={e => setNewPatchNote(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddPatchNote(); } }}
                    placeholder="Adicionar item ao changelog..."
                    className="form-input"
                  />
                  <button type="button" onClick={handleAddPatchNote} className="ws-btn-secondary" style={{ color: '#38bdf8', borderColor: 'rgba(56,189,248,0.3)' }}>
                    <Plus size={15} /> Adicionar
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {a29Notes.map((note, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', background: 'rgba(3,7,18,0.5)', border: '1px solid var(--fs-border)', padding: '0.45rem 0.65rem', borderRadius: '9px' }}>
                      <span style={{ color: '#38bdf8', fontSize: '0.76rem', minWidth: '22px', textAlign: 'center' }}>{String(idx + 1).padStart(2, '0')}</span>
                      <input type="text" value={note} onChange={e => handleUpdatePatchNoteItem(idx, e.target.value)} className="form-input" style={{ padding: '0.52rem 0.8rem' }} />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <button type="button" onClick={() => handleMovePatchNoteItem(idx, 'up')} disabled={idx === 0} style={{ background: 'transparent', border: 'none', color: idx === 0 ? '#334155' : '#94a3b8', cursor: 'pointer', padding: '4px' }}><ChevronUp size={15} /></button>
                        <button type="button" onClick={() => handleMovePatchNoteItem(idx, 'down')} disabled={idx === a29Notes.length - 1} style={{ background: 'transparent', border: 'none', color: idx === a29Notes.length - 1 ? '#334155' : '#94a3b8', cursor: 'pointer', padding: '4px' }}><ChevronDown size={15} /></button>
                        <button type="button" onClick={() => handleRemovePatchNoteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.4rem', paddingTop: '1rem', borderTop: '1px solid var(--fs-border)' }}>
                  <button type="submit" disabled={savingA29} className="ws-btn-primary">
                    <CheckCircle2 size={15} /> {savingA29 ? 'Publicando...' : 'Publicar Patch Notes'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* ABA: ALISTAMENTOS */}
          {!isRpSim && effectiveTab === 'alistamentos' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {(['Todos', 'Pendente', 'Aprovado', 'Recusado'] as const).map(st => (
                    <FilterTabBtn
                      key={st}
                      label={`${st} (${st === 'Todos' ? alistamentos.length : alistamentos.filter(a => a.status === st).length})`}
                      active={filtroAlistamento === st}
                      onClick={() => setFiltroAlistamento(st)}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  Formulário no site: <span style={{ color: alistamentoAberto ? '#10b981' : '#ef4444' }}>{alistamentoAberto ? 'ABERTO' : 'FECHADO'}</span>
                </span>
              </div>

              {alistamentos.filter(a => filtroAlistamento === 'Todos' ? true : a.status === filtroAlistamento).length === 0 ? (
                <div className="fs-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
                  <FileText size={32} color="#64748b" style={{ margin: '0 auto 0.7rem', opacity: 0.4 }} />
                  <p style={{ color: '#64748b', margin: 0, fontSize: '0.88rem' }}>Nenhuma ficha encontrada neste filtro.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {alistamentos.filter(a => filtroAlistamento === 'Todos' ? true : a.status === filtroAlistamento).map((a) => (
                    <div key={a.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? '105px 2fr 1.4fr 110px auto' : '1fr', gap: '1rem' }}>
                      <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>{a.dataEnvio ? new Date(a.dataEnvio).toLocaleDateString('pt-BR') : '--/--/----'}</div>
                      <div>
                        <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.94rem' }}>{a.nome} {a.idade ? <span style={{ color: '#64748b' }}>({a.idade} anos)</span> : null}</span>
                        <span style={{ color: '#38bdf8', fontSize: '0.73rem' }}>A-29: {a.possuiA29} {a.comoConheceu ? `• ${a.comoConheceu}` : ''}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{a.discord}</div>
                      <div>
                        <span style={{ padding: '3px 9px', borderRadius: '5px', fontSize: '0.68rem', textTransform: 'uppercase', background: a.status === 'Aprovado' ? 'rgba(16,185,129,0.14)' : a.status === 'Recusado' ? 'rgba(239,68,68,0.14)' : 'rgba(245,158,11,0.14)', color: a.status === 'Aprovado' ? '#10b981' : a.status === 'Recusado' ? '#ef4444' : '#f59e0b' }}>
                          {a.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={() => setSelectedAlistamento(a)} className="icon-action-btn" title="Ver ficha completa"><Eye size={14} /></button>
                        {a.status === 'Pendente' && (
                          <>
                            <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', a.id!, 'Aprovado')} className="icon-action-btn linked" title="Aprovar"><Check size={14} /></button>
                            <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', a.id!, 'Recusado')} className="icon-action-btn danger" title="Recusar"><X size={14} /></button>
                          </>
                        )}
                        <button type="button" onClick={() => handleDeletarItem(a.id, 'alistamentos', `ficha de ${a.nome}`)} className="icon-action-btn danger" title="Excluir"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ABA: SOLICITAÇÕES DE DEMONSTRAÇÃO */}
          {!isRpSim && effectiveTab === 'solicitacoes' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {solicitacoes.length === 0 ? (
                <div className="fs-card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
                  <Inbox size={40} color="#64748b" style={{ margin: '0 auto 0.85rem', opacity: 0.35 }} />
                  <p style={{ color: '#64748b', margin: 0, fontSize: '0.88rem' }}>Não há solicitações registradas.</p>
                </div>
              ) : (
                solicitacoes.map((s) => (
                  <div key={s.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? '120px 1.8fr 1fr auto' : '1fr', opacity: s.status !== 'Pendente' ? 0.65 : 1 }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                      {s.dataDesejada || new Date(s.dataSolicitacao).toLocaleDateString('pt-BR')}
                      <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b' }}>Pedido: {new Date(s.dataSolicitacao).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <div>
                      <span style={{ color: '#f8fafc', fontSize: '0.94rem' }}>{s.cidade} {s.icao ? `(${s.icao})` : ''}</span>
                      {s.solicitante && <span style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8' }}>{s.solicitante}</span>}
                    </div>
                    <div>
                      <span style={{ color: s.transmissao === 'sim' ? '#10b981' : '#94a3b8', fontSize: '0.73rem', textTransform: 'uppercase' }}>
                        {s.transmissao === 'sim' ? 'Com Live' : 'Sem Live'}
                      </span>
                      {s.transmissao === 'sim' && s.canal && (
                        <a href={s.canal} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontSize: '0.73rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}><Link2 size={12} /> Canal</a>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', justifyContent: 'flex-end' }}>
                      {s.status === 'Pendente' ? (
                        <>
                          <button type="button" onClick={() => handleMudarStatusDocumento('solicitacoes', s.id!, 'Aprovado')} className="icon-action-btn linked" title="Aprovar"><Check size={14} /></button>
                          <button type="button" onClick={() => handleMudarStatusDocumento('solicitacoes', s.id!, 'Recusado')} className="icon-action-btn danger" title="Recusar"><X size={14} /></button>
                        </>
                      ) : (
                        <span style={{ color: s.status === 'Aprovado' ? '#10b981' : '#ef4444', fontSize: '0.7rem', textTransform: 'uppercase', padding: '3px 8px', background: s.status === 'Aprovado' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', borderRadius: '5px' }}>{s.status}</span>
                      )}
                      <button type="button" onClick={() => handleDeletarItem(s.id, 'solicitacoes', `Solicitação de ${s.cidade}`)} className="icon-action-btn danger" title="Excluir"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ABA: CONFIGURAÇÕES E PERFIS SIMPLIFICADOS */}
          {!isRpSim && effectiveTab === 'config' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem', maxWidth: '1120px' }}>
              <div className="fs-card" style={{ padding: '1.5rem' }}>
                <span style={{ display: 'block', fontSize: '0.72rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.9rem' }}>
                  Visibilidade na Página Inicial
                </span>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', background: 'rgba(3,7,18,0.45)', borderRadius: '9px', border: '1px solid var(--fs-border)' }}>
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.86rem' }}>Alistamento</span>
                      <span style={{ fontSize: '0.73rem', color: alistamentoAberto ? '#10b981' : '#64748b' }}>{alistamentoAberto ? 'Inscrições abertas' : 'Inscrições fechadas'}</span>
                    </div>
                    <div className={`toggle-switch ${alistamentoAberto ? 'active' : ''}`} onClick={() => handleToggleConfigFlag('alistamentoAberto', !alistamentoAberto)} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', background: 'rgba(3,7,18,0.45)', borderRadius: '9px', border: '1px solid var(--fs-border)' }}>
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.86rem' }}>Solicitar Demonstração</span>
                      <span style={{ fontSize: '0.73rem', color: solicitacaoAberta ? '#10b981' : '#64748b' }}>{solicitacaoAberta ? 'Botão visível' : 'Botão oculto'}</span>
                    </div>
                    <div className={`toggle-switch ${solicitacaoAberta ? 'active' : ''}`} onClick={() => handleToggleConfigFlag('solicitacaoAberta', !solicitacaoAberta)} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', background: 'rgba(3,7,18,0.45)', borderRadius: '9px', border: '1px solid var(--fs-border)' }}>
                    <div>
                      <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.86rem' }}>Seção de Notícias</span>
                      <span style={{ fontSize: '0.73rem', color: mostrarNoticias ? '#10b981' : '#64748b' }}>{mostrarNoticias ? 'Exibida na Home' : 'Oculta na Home'}</span>
                    </div>
                    <div className={`toggle-switch ${mostrarNoticias ? 'active' : ''}`} onClick={() => handleToggleConfigFlag('mostrarNoticias', !mostrarNoticias)} />
                  </div>
                </div>
              </div>

              <div className="fs-card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '1.25rem 1.4rem', borderBottom: '1px solid var(--fs-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.05rem' }}>Contas & Perfis de Acesso ({filteredUsuarios.length})</h3>
                    <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Escolha o perfil de cada membro — as permissões são aplicadas automaticamente</span>
                  </div>
                  <div style={{ position: 'relative', width: '240px', maxWidth: '100%' }}>
                    <Search size={14} color="#64748b" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      value={buscaUsuario}
                      onChange={e => setBuscaUsuario(e.target.value)}
                      placeholder="Buscar nome ou e-mail..."
                      className="form-input"
                      style={{ padding: '0.48rem 0.85rem 0.48rem 2.2rem', fontSize: '0.8rem', borderRadius: '8px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {filteredUsuarios.map(u => {
                    const uRole = u.role?.toLowerCase() || 'pendente';
                    const isSelf = u.id === currentUserInfo?.id;
                    const roleMeta = ROLE_OPTIONS.find(r => r.value === uRole) || ROLE_OPTIONS[4];

                    return (
                      <div key={u.id} className="access-user-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', minWidth: 0 }}>
                          {u.foto ? (
                            <img src={u.foto} alt="" style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0 }} />
                          ) : (
                            <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(14,165,233,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8', flexShrink: 0 }}>
                              <UserCircle size={19} />
                            </div>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <span style={{ display: 'block', color: '#f8fafc', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {u.nome} {isSelf && <span style={{ color: '#38bdf8', fontSize: '0.72rem' }}>(você)</span>}
                            </span>
                            <span style={{ display: 'block', color: '#64748b', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {u.email}
                            </span>
                          </div>
                        </div>

                        <div>
                          <CustomSelect
                            inline
                            value={uRole}
                            onChange={(val) => handleMudarCargo(u.id as string, val)}
                            options={ROLE_OPTIONS.map(r => ({ value: r.value, label: r.label }))}
                            disabled={isSelf}
                          />
                        </div>

                        <div style={{ fontSize: '0.78rem', color: roleMeta.color, opacity: 0.9 }}>
                          {roleMeta.desc}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleDeletarItem(u.id, 'users', u.nome)}
                              className="icon-action-btn danger"
                              title="Remover conta"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}