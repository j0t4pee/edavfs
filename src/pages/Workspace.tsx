"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, setDoc 
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';

import { 
  LayoutDashboard, Users, CalendarCheck2, Settings, LogOut, Plus, Trash2, Edit2, X, AlertTriangle,
  Link2, ChevronDown, CheckCircle2, UserCircle, Menu, Calendar, Globe, Shield, Clock, BellRing, AlertOctagon, Cloud, Search, Wind, Thermometer, Gauge, Briefcase, Map as MapIcon, Inbox, Check, Play, PlaneTakeoff, UserPlus, UserCheck, FileText, Eye, Phone, MessageSquare, Palette, GitCommit, ChevronUp, ExternalLink, Newspaper, Image as ImageIcon, EyeOff, Compass
} from 'lucide-react';

import logoImage from '../images/logo.png';
import faviconImage from '../images/favicon.png';
import a29TopDown from '../images/a-29.png';

interface Piloto { 
  id?: string; 
  userId?: string; 
  posicao: string; 
  nome: string; 
  nomeVisivel?: string; 
  cidade: string; 
  uf: string; 
  oculto?: boolean; 
  justificativa?: string; 
  idade?: number | null; 
  descricao?: string; 
  patente?: string; 
}
interface Demonstracao { id?: string; cidade: string; coordsText: string; lat: number; lng: number; status: string; cssClass: string; dataHora: string; }
interface VideoItem { id?: string; url: string; ativo?: boolean; }
interface Notam { id?: string; data: string; titulo: string; mensagem: string; autor: string; }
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
interface Solicitacao { id?: string; solicitante?: string; cidade: string; icao?: string; dataDesejada?: string; transmissao?: string; canal?: string; dataSolicitacao: string; status: string; }
interface Usuario { 
  id?: string; uid?: string; nome: string; email: string; foto: string; role: string; status?: string;
  permissoes?: { publicarNotam?: boolean; publicarAgenda?: boolean; editarVideo?: boolean; editarUsuarios?: boolean; editarA29?: boolean; publicarNoticias?: boolean; };
}
interface Alistamento { 
  id?: string; 
  nome: string; 
  nickname?: string; 
  idade?: number;
  discord: string; 
  whatsapp?: string; 
  dataNascimento?: string; 
  simulador: string; 
  possuiFS24?: string;
  possuiA29: string; 
  vooAcrobatico: string; 
  disponibilidade: string; 
  motivoIngresso?: string; 
  comoConheceu?: string;
  status: string; 
  dataEnvio: string; 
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
  'Flecha',
  'Delta 6',
  'Delta 7',
  'Cobrinha Show',
  'V-7',
  'Linha de Frente',
  'Linha de Frente 4',
  'Seta',
  'Decolagem em Flecha',
  '4 + 3',
  'Quatrilho',
  'Concorde',
];

const FORMATIONS_MAP: Record<FormationKey, Record<string, PlaneCoord>> = {
  'Flecha': {
    '1': { x: 50, y: 18 },
    '3': { x: 36, y: 37 },
    '2': { x: 64, y: 37 },
    '5': { x: 22, y: 56 },
    '4': { x: 50, y: 55 },
    '6': { x: 78, y: 56 },
    '7': { x: 50, y: 78 },
  },
  'Delta 6': {
    '1': { x: 50, y: 20 },
    '3': { x: 36, y: 44 },
    '2': { x: 64, y: 44 },
    '5': { x: 22, y: 68 },
    '4': { x: 50, y: 68 },
    '6': { x: 78, y: 68 },
    '7': { x: 50, y: 90, hidden: true },
  },
  'Delta 7': {
    '1': { x: 50, y: 17 },
    '3': { x: 37, y: 39 },
    '2': { x: 63, y: 39 },
    '4': { x: 50, y: 53 },
    '5': { x: 23, y: 64 },
    '6': { x: 77, y: 64 },
    '7': { x: 50, y: 76 },
  },
  'Cobrinha Show': {
    '1': { x: 50, y: 11 },
    '2': { x: 50, y: 23.5 },
    '3': { x: 50, y: 36 },
    '4': { x: 50, y: 48.5 },
    '5': { x: 50, y: 61 },
    '6': { x: 50, y: 73.5 },
    '7': { x: 50, y: 86 },
  },
  'V-7': {
    '1': { x: 50, y: 20 },
    '3': { x: 39, y: 36 },
    '2': { x: 61, y: 36 },
    '5': { x: 28, y: 53 },
    '6': { x: 72, y: 53 },
    '4': { x: 17, y: 70 },
    '7': { x: 83, y: 70 },
  },
  'Linha de Frente': {
    '5': { x: 8, y: 50 },
    '3': { x: 22, y: 50 },
    '1': { x: 36, y: 50 },
    '4': { x: 50, y: 50 },
    '2': { x: 64, y: 50 },
    '6': { x: 78, y: 50 },
    '7': { x: 92, y: 50 },
  },
  'Linha de Frente 4': {
    '3': { x: 26, y: 50 },
    '1': { x: 42, y: 50 },
    '2': { x: 58, y: 50 },
    '4': { x: 74, y: 50 },
    '5': { x: 18, y: 85, hidden: true },
    '6': { x: 82, y: 85, hidden: true },
    '7': { x: 50, y: 85, hidden: true },
  },
  'Seta': {
    '1': { x: 50, y: 15 },
    '3': { x: 36, y: 33 },
    '2': { x: 64, y: 33 },
    '5': { x: 22, y: 50 },
    '6': { x: 78, y: 50 },
    '4': { x: 50, y: 52 },
    '7': { x: 50, y: 76 },
  },
  'Decolagem em Flecha': {
    '1': { x: 50, y: 18 },
    '3': { x: 40, y: 34 },
    '2': { x: 60, y: 34 },
    '5': { x: 30, y: 50 },
    '4': { x: 50, y: 50 },
    '6': { x: 70, y: 50 },
    '7': { x: 50, y: 68 },
  },
  '4 + 3': {
    '1': { x: 50, y: 14 },
    '3': { x: 36, y: 29 },
    '2': { x: 64, y: 29 },
    '4': { x: 50, y: 44 },
    '7': { x: 50, y: 66 },
    '5': { x: 36, y: 80 },
    '6': { x: 64, y: 80 },
  },
  'Quatrilho': {
    '1': { x: 50, y: 24 },
    '3': { x: 35, y: 47 },
    '2': { x: 65, y: 47 },
    '4': { x: 50, y: 70 },
    '5': { x: 20, y: 85, hidden: true },
    '6': { x: 80, y: 85, hidden: true },
    '7': { x: 50, y: 90, hidden: true },
  },
  'Concorde': {
    '1': { x: 50, y: 20 },
    '4': { x: 50, y: 42 },
    '3': { x: 37, y: 55 },
    '2': { x: 63, y: 55 },
    '5': { x: 24, y: 71 },
    '7': { x: 50, y: 71 },
    '6': { x: 76, y: 71 },
  },
};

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
    case '1': return 'Líder'; case '2': return 'Ala Direita'; case '3': return 'Ala Esquerda'; 
    case '4': return 'Ferrolho'; case '5': return 'Ala Esq. Externa'; case '6': return 'Ala Dir. Externa'; 
    case '7': return 'Isolado'; default: return 'Não Definido';
  }
};

const getPatenteAbbr = (patente?: string) => {
  if (patente === 'Capitão Aviador') return 'Cap. Av.';
  if (patente === 'Major Aviador') return 'Maj. Av.';
  if (patente === 'Tenente-Coronel Aviador') return 'Ten. Cel. Av.';
  if (patente === 'Oficial de Relações Públicas') return 'Of. RP';
  return '';
};

const ufsBrasileiros = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => ({ value: uf, label: uf }));

const PermissionToggle = ({ label, active, onChange }: { label: string, active: boolean, onChange: () => void }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
    <span style={{ fontSize: '0.75rem', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
    <div className={`toggle-switch ${active ? 'active' : ''}`} onClick={onChange} style={{ transform: 'scale(0.7)', margin: '-5px -5px -5px 0' }} />
  </div>
);

const FilterTabBtn = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button 
    type="button"
    onClick={onClick} 
    style={{
      background: active ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255,255,255,0.03)',
      color: active ? '#ffffff' : '#94a3b8',
      border: active ? '1px solid var(--fs-blue)' : '1px solid rgba(255,255,255,0.05)',
      padding: '0.55rem 1.15rem',
      borderRadius: '10px',
      fontSize: '0.84rem',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    }}
  >
    {label}
  </button>
);

const CustomSelect = ({ value, options, onChange, placeholder, searchable = false, inline = false, disabled = false }: { value: string, options: {value: string, label: string}[], onChange: (val: string) => void, placeholder?: string, searchable?: boolean, inline?: boolean, disabled?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  
  const safeValue = (value || '').toString().toLowerCase();
  const selectedOption = options.find(o => o.value.toLowerCase() === safeValue);
  const filteredOptions = searchable && search ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase())) : options;

  return (
    <div style={{ position: 'relative', opacity: disabled ? 0.6 : 1, zIndex: isOpen ? 10050 : 1 }}>
      {isOpen && !disabled && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={(e) => { e.stopPropagation(); setIsOpen(false); setSearch(''); }} />}
      <div onClick={() => !disabled && setIsOpen(!isOpen)} className="form-input custom-select-box" style={{ padding: inline ? '0.5rem 0.75rem' : '0.82rem 1.1rem', background: inline ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.3)', border: inline ? '1px solid rgba(255,255,255,0.1)' : '1px solid var(--fs-border)', color: selectedOption ? '#f8fafc' : '#64748b', borderRadius: '12px', fontSize: inline ? '0.85rem' : '0.9rem', cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: isOpen ? 10050 : 1 }}>
        {searchable && isOpen ? (
          <input autoFocus type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." style={{ background: 'transparent', border: 'none', color: '#f8fafc', outline: 'none', width: '100%', fontSize: '0.9rem' }} onClick={e => e.stopPropagation()} />
        ) : ( <span>{selectedOption ? selectedOption.label : placeholder}</span> )}
        <ChevronDown size={14} color="#64748b" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease', flexShrink: 0, marginLeft: '0.5rem' }} />
      </div>
      {isOpen && !disabled && (
        <div className="modal-modern fs-card" style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, minWidth: inline ? '220px' : 'auto', background: '#0b0f19', border: '1px solid var(--fs-border)', borderRadius: '12px', zIndex: 10060, maxHeight: '240px', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)', padding: 0 }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map(opt => (
              <div key={opt.value} className="custom-select-option" onClick={(e) => { e.stopPropagation(); onChange(opt.value); setIsOpen(false); setSearch(''); }} style={{ padding: '0.7rem 1rem', color: safeValue === opt.value.toLowerCase() ? 'var(--fs-blue)' : '#cbd5e1', background: safeValue === opt.value.toLowerCase() ? 'rgba(59,130,246,0.1)' : 'transparent', cursor: 'pointer', fontSize: '0.85rem', borderLeft: safeValue === opt.value.toLowerCase() ? '3px solid var(--fs-blue)' : '3px solid transparent' }}>
                {opt.label}
              </div>
            ))
          ) : ( <div style={{ padding: '1rem', color: '#64748b', fontSize: '0.85rem', textAlign: 'center' }}>Não encontrado</div> )}
        </div>
      )}
    </div>
  );
};

const CustomDatePicker = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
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
    const y = d.getFullYear(); const m = String(d.getMonth() + 1).padStart(2, '0'); const day = String(d.getDate()).padStart(2, '0');
    onChange(`${day}/${m}/${y}`); setIsOpen(false);
  };

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  const days = [];
  
  for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
  for (let i = 1; i <= daysInMonth; i++) {
    const isSelected = selDate && selDate.getDate() === i && selDate.getMonth() === viewDate.getMonth() && selDate.getFullYear() === viewDate.getFullYear();
    days.push(
      <div key={i} onClick={() => handleConfirm(new Date(viewDate.getFullYear(), viewDate.getMonth(), i))}
           style={{ padding: '6px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: isSelected ? 'var(--fs-blue)' : 'transparent', color: isSelected ? '#fff' : '#cbd5e1', fontSize: '0.8rem' }}>{i}</div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {isOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={() => setIsOpen(false)} />}
      <div onClick={() => setIsOpen(!isOpen)} className="form-input custom-select-box" style={{ padding: '0.82rem 1.1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--fs-border)', color: value ? '#f8fafc' : '#64748b', borderRadius: '12px', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: isOpen ? 10050 : 1, position: 'relative' }}>
        {value || "Calendário"} <Calendar size={16} color="#64748b" />
      </div>
      {isOpen && (
        <div className="modal-modern fs-card" style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, background: '#0b0f19', border: '1px solid var(--fs-border)', borderRadius: '12px', zIndex: 10060, padding: '1rem', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', width: '260px', maxWidth: '90vw' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} style={{ background:'transparent', border:'1px solid rgba(255,255,255,0.1)', color:'#cbd5e1', cursor:'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&lt;</button>
            <span style={{ color: '#f8fafc', fontSize: '0.85rem', textTransform: 'uppercase' }}>{meses[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
            <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} style={{ background:'transparent', border:'1px solid rgba(255,255,255,0.1)', color:'#cbd5e1', cursor:'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&gt;</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '0.5rem' }}>
            {diasSemana.map((d,i) => <div key={i} style={{ textAlign: 'center', color: '#64748b', fontSize: '0.7rem' }}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>{days}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--fs-border)' }}>
            <button type="button" onClick={() => { setSelDate(null); onChange(''); setIsOpen(false); }} style={{ background:'transparent', border:'none', color:'#ef4444', fontSize:'0.8rem', cursor:'pointer' }}>Limpar</button>
            <button type="button" onClick={() => { const n = new Date(); setViewDate(n); handleConfirm(n); }} style={{ background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.3)', color:'var(--fs-blue)', fontSize:'0.8rem', cursor:'pointer', padding: '0.3rem 0.75rem', borderRadius: '6px' }}>Hoje</button>
          </div>
        </div>
      )}
    </div>
  );
};

const CustomDateTimePicker = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const now = new Date();
  
  const [viewDate, setViewDate] = useState(value ? new Date(value.split('T')[0] + 'T12:00:00') : new Date());
  const [selDate, setSelDate] = useState<Date | null>(value ? new Date(value.split('T')[0] + 'T12:00:00') : new Date());
  const [hour, setHour] = useState(value ? value.split('T')[1].split(':')[0] : String(now.getHours()).padStart(2, '0'));
  const [minute, setMinute] = useState(value ? value.split('T')[1].split(':')[1] : String(now.getMinutes()).padStart(2, '0'));

  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const diasSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const handleConfirm = () => {
    if (!selDate) return;
    const y = selDate.getFullYear(); const m = String(selDate.getMonth() + 1).padStart(2, '0'); const d = String(selDate.getDate()).padStart(2, '0');
    onChange(`${y}-${m}-${d}T${hour}:${minute}`); setIsOpen(false);
  };

  let display = "dd/mm/aaaa --:--";
  if (value && value.includes('T')) {
    const [dPart, tPart] = value.split('T'); const [y, m, d] = dPart.split('-');
    display = `${d}/${m}/${y} ${tPart}Z`;
  }

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
  const days = [];
  
  for (let i = 0; i < firstDay; i++) days.push(<div key={`empty-${i}`} />);
  for (let i = 1; i <= daysInMonth; i++) {
    const isSelected = selDate && selDate.getDate() === i && selDate.getMonth() === viewDate.getMonth() && selDate.getFullYear() === viewDate.getFullYear();
    days.push(
      <div key={i} onClick={() => setSelDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), i))}
           style={{ padding: '6px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: isSelected ? 'var(--fs-blue)' : 'transparent', color: isSelected ? '#fff' : '#cbd5e1', fontSize: '0.8rem' }}>{i}</div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {isOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 10040 }} onClick={() => setIsOpen(false)} />}
      <div onClick={() => setIsOpen(!isOpen)} className="form-input custom-select-box" style={{ padding: '0.82rem 1.1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--fs-border)', color: value ? '#f8fafc' : '#64748b', borderRadius: '12px', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: isOpen ? 10050 : 1, position: 'relative' }}>
        {display} <Calendar size={16} color="#64748b" />
      </div>
      {isOpen && (
        <div className="modal-modern fs-card" style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, background: '#0b0f19', border: '1px solid var(--fs-border)', borderRadius: '12px', zIndex: 10060, padding: '1.25rem', boxShadow: '0 15px 30px rgba(0,0,0,0.5)', display: 'flex', gap: '1.5rem', width: '380px', maxWidth: '90vw' }}>
          <div style={{ flex: 2 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} style={{ background:'transparent', border:'1px solid rgba(255,255,255,0.1)', color:'#cbd5e1', cursor:'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&lt;</button>
              <span style={{ color: '#f8fafc', fontSize: '0.85rem', textTransform: 'uppercase' }}>{meses[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
              <button type="button" onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} style={{ background:'transparent', border:'1px solid rgba(255,255,255,0.1)', color:'#cbd5e1', cursor:'pointer', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>&gt;</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '0.5rem' }}>
              {diasSemana.map((d,i) => <div key={i} style={{ textAlign: 'center', color: '#64748b', fontSize: '0.7rem' }}>{d}</div>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>{days}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--fs-border)' }}>
              <button type="button" onClick={() => { setSelDate(null); onChange(''); setIsOpen(false); }} style={{ background:'transparent', border:'none', color:'#ef4444', fontSize:'0.8rem', cursor:'pointer' }}>Limpar</button>
              <button type="button" onClick={() => { const n = new Date(); setViewDate(n); setSelDate(n); }} style={{ background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.3)', color:'var(--fs-blue)', fontSize:'0.8rem', cursor:'pointer', padding: '0.3rem 0.75rem', borderRadius: '6px' }}>Hoje</button>
            </div>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid var(--fs-border)', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flex: 1, marginBottom: '0.75rem' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '200px', overflowY: 'auto', gap: '2px', paddingRight: '2px' }} className="time-scroll">
                {Array.from({length: 24}).map((_, i) => {
                  const h = String(i).padStart(2, '0');
                  return <div key={h} onClick={() => setHour(h)} style={{ padding: '6px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: hour === h ? 'rgba(59,130,246,0.1)' : 'transparent', color: hour === h ? 'var(--fs-blue)' : '#64748b', fontSize: '0.85rem' }}>{h}</div>
                })}
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '200px', overflowY: 'auto', gap: '2px', paddingRight: '2px' }} className="time-scroll">
                {Array.from({length: 60}).map((_, i) => {
                  const m = String(i).padStart(2, '0');
                  return <div key={m} onClick={() => setMinute(m)} style={{ padding: '6px 0', textAlign: 'center', cursor: 'pointer', borderRadius: '4px', background: minute === m ? 'rgba(59,130,246,0.1)' : 'transparent', color: minute === m ? 'var(--fs-blue)' : '#64748b', fontSize: '0.85rem' }}>{m}</div>
                })}
              </div>
            </div>
            <button type="button" onClick={handleConfirm} style={{ background: 'var(--fs-blue)', border: 'none', color: '#fff', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', width: '100%' }}>OK</button>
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

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [gerenciaisAberto, setGerenciaisAberto] = useState(true);
  const navigate = useNavigate();

  const [agora, setAgora] = useState(new Date());

  const [pilotos, setPilotos] = useState<Piloto[]>([]);
  const [agendas, setAgendas] = useState<Demonstracao[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [noticias, setNoticias] = useState<NoticiaWorkspace[]>([]);
  const [notams, setNotams] = useState<Notam[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]); 
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [alistamentos, setAlistamentos] = useState<Alistamento[]>([]);
  
  const [selectedAlistamento, setSelectedAlistamento] = useState<Alistamento | null>(null);
  const [filtroAlistamento, setFiltroAlistamento] = useState<'Todos' | 'Pendente' | 'Aprovado' | 'Recusado'>('Todos');

  const [alistamentoAberto, setAlistamentoAberto] = useState(false);
  const [solicitacaoAberta, setSolicitacaoAberta] = useState(true);
  const [mostrarNoticias, setMostrarNoticias] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadingGeocode, setLoadingGeocode] = useState(false); 
  const [currentUserInfo, setCurrentUserInfo] = useState<Usuario | null>(null); 

  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [replacePilot, setReplacePilot] = useState<Piloto | null>(null);
  const [replaceUserId, setReplaceUserId] = useState('');

  const [metarIcao, setMetarIcao] = useState('');
  const [metarData, setMetarData] = useState<any>(null);
  const [metarLoading, setMetarLoading] = useState(false);

  const [a29Version, setA29Version] = useState(DEFAULT_A29_RELEASE.version);
  const [a29Date, setA29Date] = useState(DEFAULT_A29_RELEASE.releaseDate);
  const [a29Notes, setA29Notes] = useState<string[]>(DEFAULT_A29_RELEASE.patchNotes);
  const [newPatchNote, setNewPatchNote] = useState('');
  const [savingA29, setSavingA29] = useState(false);

  const [novoPosicao, setNovoPosicao] = useState('1');
  const [novoNome, setNovoNome] = useState('');
  const [novoNomeVisivel, setNovoNomeVisivel] = useState('');
  const [novaCidade, setNovaCidade] = useState('');
  const [novaUf, setNovaUf] = useState('');
  const [novoOculto, setNovoOculto] = useState(false);
  const [novoJustificativa, setNovoJustificativa] = useState('');
  const [piIdade, setPiIdade] = useState('');
  const [piDescricao, setPiDescricao] = useState('');
  const [piPatente, setPiPatente] = useState('');

  const [agCidade, setAgCidade] = useState('');
  const [agDataHoraIso, setAgDataHoraIso] = useState('');
  const [agStatus, setAgStatus] = useState('Planejamento');

  const [notamTitulo, setNotamTitulo] = useState('');
  const [notamMensagem, setNotamMensagem] = useState('');
  const [notamData, setNotamData] = useState('');
  
  const [vidUrl, setVidUrl] = useState('');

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
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3500);
  };

  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.title = "Workspace EDAFS";
    document.documentElement.setAttribute('data-theme', 'dark'); 

    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link);
    }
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
        const arr: Piloto[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Piloto));
        arr.sort((a, b) => parseInt(a.posicao) - parseInt(b.posicao)); setPilotos(arr);
      }),
      onSnapshot(collection(db, 'agenda'), snap => {
        const arr: Demonstracao[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Demonstracao));
        setAgendas(arr);
      }),
      onSnapshot(collection(db, 'videos'), snap => {
        const arr: VideoItem[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as VideoItem)); setVideos(arr);
      }),
      onSnapshot(collection(db, 'noticias'), snap => {
        const arr: NoticiaWorkspace[] = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as NoticiaWorkspace));
        arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setNoticias(arr);
      }),
      onSnapshot(collection(db, 'notams'), snap => {
        const arr: Notam[] = []; 
        snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Notam));
        arr.sort((a, b) => {
          try {
            const timeA = a.data ? new Date(a.data.split('/').reverse().join('-')).getTime() : 0;
            const timeB = b.data ? new Date(b.data.split('/').reverse().join('-')).getTime() : 0;
            return (timeB || 0) - (timeA || 0);
          } catch {
            return 0; 
          }
        });
        setNotams(arr);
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

    if (role === 'admin') {
      unsubs.push(
        onSnapshot(collection(db, 'users'), snap => {
          const arr: Usuario[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Usuario));
          setUsuarios(arr);
        }),
        onSnapshot(collection(db, 'solicitacoes'), snap => {
          const arr: Solicitacao[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Solicitacao));
          arr.sort((a, b) => new Date(b.dataSolicitacao).getTime() - new Date(a.dataSolicitacao).getTime());
          setSolicitacoes(arr);
        }),
        onSnapshot(collection(db, 'alistamentos'), snap => {
          const arr: Alistamento[] = []; snap.forEach(d => arr.push({ id: d.id, ...d.data() } as Alistamento));
          arr.sort((a, b) => new Date(b.dataEnvio).getTime() - new Date(a.dataEnvio).getTime());
          setAlistamentos(arr);
        })
      );
    }

    return () => unsubs.forEach(u => u()); 
  }, [currentUserInfo]);

  const userRole = currentUserInfo?.role?.toLowerCase() || '';
  const isAdmin = userRole === 'admin';
  const isRpSim = userRole === 'rpsim';
  
  const canEditNotam = !isRpSim && (isAdmin || !!currentUserInfo?.permissoes?.publicarNotam);
  const canEditAgenda = !isRpSim && (isAdmin || !!currentUserInfo?.permissoes?.publicarAgenda);
  const canEditVideo = !isRpSim && (isAdmin || !!currentUserInfo?.permissoes?.editarVideo);
  const canEditNoticias = !isRpSim && (isAdmin || !!currentUserInfo?.permissoes?.publicarNoticias);
  const canEditPilots = !isRpSim && (isAdmin || !!currentUserInfo?.permissoes?.editarUsuarios);
  const canEditA29 = isAdmin || isRpSim || !!currentUserInfo?.permissoes?.editarA29;

  const effectiveTab = isRpSim ? 'a29' : activeTab;

  const handleLogout = async () => {
    try { await signOut(auth); sessionStorage.clear(); localStorage.removeItem('edav_auth_token'); window.location.href = '/login'; } 
    catch { showToast("Erro ao sair da conta", "error"); }
  };

  const fecharFormulario = () => {
    setShowForm(false); setEditingId(null); 
    setNovoPosicao('1'); setNovoNome(''); setNovoNomeVisivel(''); setNovaCidade(''); setNovaUf(''); setNovoOculto(false); setNovoJustificativa('');
    setPiIdade(''); setPiDescricao(''); setPiPatente(''); 
    setAgCidade(''); setAgDataHoraIso(''); setAgStatus('Planejamento'); 
    setNotamTitulo(''); setNotamMensagem(''); setNotamData('');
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

  const handleBuscarMetar = async (e?: React.FormEvent) => {
    if(e) e.preventDefault(); if(!metarIcao || metarIcao.length < 4) return showToast("Digite um código ICAO válido.", "error");
    setMetarLoading(true); setMetarData(null);
    try {
      const response = await fetch(`https://metar.vatsim.net/metar.php?id=${metarIcao.toUpperCase()}`);
      if (!response.ok) throw new Error("Erro de rede");
      const rawMetar = await response.text();
      if (!rawMetar || rawMetar.trim() === '') return setMetarData({ error: 'Nenhum METAR atual encontrado para este ICAO.' });

      let temp = "N/A"; let wdir = "N/A"; let wspd = "N/A"; let altim = "N/A";
      const windMatch = rawMetar.match(/(\d{3}|VRB)(\d{2,3})(?:G\d{2,3})?(KT|MPS)/);
      if (windMatch) { wdir = windMatch[1]; wspd = windMatch[2]; }
      const tempMatch = rawMetar.match(/\s(M?\d{2})\/(M?\d{2})?(?:\s|$)/);
      if (tempMatch) temp = tempMatch[1].replace('M', '-'); 
      const qnhMatch = rawMetar.match(/Q(\d{4})/); const altMatch = rawMetar.match(/A(\d{4})/);
      if (qnhMatch) altim = qnhMatch[1] + " hPa"; else if (altMatch) altim = altMatch[1].slice(0,2) + "." + altMatch[1].slice(2) + " inHg";

      setMetarData({
        icaoId: metarIcao.toUpperCase(), rawOb: rawMetar,
        receiptTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        temp: temp !== "N/A" ? parseInt(temp) : null, wdir: wdir !== "N/A" ? wdir : null,
        wspd: wspd !== "N/A" ? parseInt(wspd) : null, altim: altim !== "N/A" ? altim : null,
      });
    } catch { setMetarData({ error: 'Falha ao conectar com o serviço.' }); } 
    finally { setMetarLoading(false); }
  };

  const handleDeletarItem = (id: string | undefined, colecao: string, nomeItem: string) => {
    if (!id) return;
    if (!isAdmin) return showToast("Apenas Administradores podem excluir permanentemente", "error");
    
    showConfirmModal("Remover Item", `Tem certeza que deseja remover ${nomeItem}?`, async () => {
      try { await deleteDoc(doc(db, colecao, id)); closeConfirmModal(); showToast("Removido com sucesso", "success"); } 
      catch { showToast("Erro ao excluir no servidor", "error"); }
    });
  };

  const handleToggleAlistamento = async () => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    try { await setDoc(doc(db, 'config', 'geral'), { alistamentoAberto: !alistamentoAberto }, { merge: true }); showToast("Atualizado", "success"); } 
    catch { showToast("Erro", "error"); }
  };

  const handleToggleSolicitacao = async () => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    try { await setDoc(doc(db, 'config', 'geral'), { solicitacaoAberta: !solicitacaoAberta }, { merge: true }); showToast("Atualizado", "success"); } 
    catch { showToast("Erro", "error"); }
  };

  const handleToggleMostrarNoticias = async () => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    try { await setDoc(doc(db, 'config', 'geral'), { mostrarNoticias: !mostrarNoticias }, { merge: true }); showToast("Atualizado", "success"); } 
    catch { showToast("Erro", "error"); }
  };

  const handlePermissao = async (userId: string, campo: string, valor: boolean) => {
    if (!isAdmin) return showToast("Apenas admins.", "error");
    try { await updateDoc(doc(db, 'users', userId), { [`permissoes.${campo}`]: valor }); showToast("Permissão Atualizada!", "success"); } 
    catch { showToast("Falha ao salvar", "error"); }
  };

  const handleMudarCargo = async (userId: string, newRole: string) => {
    if (!isAdmin) return showToast("Acesso Negado.", "error");
    if (userId === currentUserInfo?.id && newRole !== 'admin') {
      return showToast("Não pode remover o seu próprio cargo de Admin.", "error");
    }

    const newStatus = (newRole === 'pendente' || newRole === 'recusado') ? newRole : 'ativo';

    try { 
      await updateDoc(doc(db, 'users', userId), { role: newRole, status: newStatus }); 
      showToast("Cargo atualizado!", "success"); 
    } catch { 
      showToast("Falha ao atualizar cargo.", "error"); 
    }
  };

  const handleMudarStatusDocumento = async (colecao: string, id: string, novoStatus: string) => {
    if (!isAdmin) return showToast("Apenas admins.", "error");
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
    if (!canEditPilots && !isMyPilot) return showToast("Acesso Negado", "error");
    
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
        descricao: piDescricao.trim()
      }; 
      if (canEditPilots) {
        data.posicao = novoPosicao;
        data.nome = novoNome.trim();
        data.oculto = novoOculto;
        data.justificativa = novoOculto ? novoJustificativa.trim() : '';
        data.patente = piPatente;
      }
      if (editingId) {
        await updateDoc(doc(db, 'pilotos', editingId), data); 
      } else {
        if (!canEditPilots) return showToast("Apenas gestão pode criar pilotos", "error");
        await addDoc(collection(db, 'pilotos'), data); 
      }
      fecharFormulario();
      showToast("Perfil salvo com sucesso!"); 
    } catch {
      showToast("Falha ao salvar perfil.", "error");
    }
  };

  const handleSubstituirPiloto = async () => {
    if (!replacePilot || !replaceUserId || !canEditPilots) return;
    const userToLink = usuarios.find(u => u.id === replaceUserId);
    if (!userToLink) return showToast("Utilizador não encontrado.", "error");

    try {
      await updateDoc(doc(db, 'pilotos', replacePilot.id!), {
        userId: userToLink.id,
        nome: userToLink.nome,
        nomeVisivel: userToLink.nome,
        cidade: '',
        uf: '',
        idade: null,
        descricao: '',
        plataforma: '2024',
        simulador: 'MSFS 2024',
        ocultarSimulador: true
      });
      setShowReplaceModal(false);
      setReplacePilot(null);
      setReplaceUserId('');
      showToast("Piloto substituído com sucesso!", "success");
    } catch {
      showToast("Falha ao substituir piloto.", "error");
    }
  };
  
  const handleSalvarAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditAgenda) return showToast("Acesso Negado", "error");
    if (!agDataHoraIso) return showToast("Selecione data e hora", "error");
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
      showToast("Evento salvo!"); 
    } catch {
      showToast("Falha ao salvar evento", "error");
    } finally {
      setLoadingGeocode(false);
    }
  };
  
  const handleSalvarVideo = async (e: React.FormEvent) => { 
    e.preventDefault(); 
    if (!canEditVideo) return showToast("Acesso Negado", "error"); 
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
      showToast("Vídeo salvo!"); 
    } catch {
      showToast("Falha ao salvar vídeo", "error");
    } 
  };

  const handleSalvarNotam = async (e: React.FormEvent) => { 
    e.preventDefault(); 
    if (!canEditNotam) return showToast("Acesso Negado.", "error"); 
    if (!notamData) return showToast("Selecione a data do NOTAM.", "error");
    
    try { 
      const data = { data: notamData, titulo: notamTitulo.toUpperCase(), mensagem: notamMensagem, autor: currentUserInfo?.nome || 'Admin' }; 
      if (editingId) {
        await updateDoc(doc(db, 'notams', editingId), data); 
        fecharFormulario(); 
        showToast("NOTAM atualizado");
      } else {
        await addDoc(collection(db, 'notams'), data); 
        fecharFormulario(); 
        showToast("NOTAM publicado"); 
      }
    } catch { 
      showToast("Falha ao publicar NOTAM", "error"); 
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
        style={{
          left: `${coord.x}%`,
          top: `${coord.y}%`,
        }}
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

  const horaAtual = agora.getHours();
  let saudacao = 'Boa noite';
  if (horaAtual >= 5 && horaAtual < 12) saudacao = 'Bom dia';
  else if (horaAtual >= 12 && horaAtual < 18) saudacao = 'Boa tarde';

  const dataFormatada = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const horaFormatada = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const DashboardCard = ({ title, value, icon, color, onClick }: { title: string, value: string|number, icon: React.ReactNode, color: string, onClick?: () => void }) => (
    <div
      className="fs-card dash-clickable-card"
      onClick={onClick}
      style={{
        padding: '1.4rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <div style={{ background: `rgba(${color === 'var(--fs-blue)' ? '59,130,246' : color === '#10b981' ? '16,185,129' : color === '#ef4444' ? '239,68,68' : color === '#0ea5e9' ? '14,165,233' : '234,179,8'}, 0.12)`, padding: '0.9rem', borderRadius: '12px', color: color }}>
        {icon}
      </div>
      <div>
        <span style={{ display: 'block', margin: '0 0 0.25rem 0', color: 'var(--fs-muted)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{title}</span>
        <span style={{ fontSize: '1.65rem', color: 'var(--text-main)', fontFamily: '"Comum", sans-serif' }}>{value}</span>
      </div>
    </div>
  );

  if (currentUserInfo && (currentUserInfo.status !== 'ativo' || currentUserInfo.role === 'pendente' || currentUserInfo.role === 'recusado')) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div className="fs-card" style={{ padding: '3rem 2rem', maxWidth: '450px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid rgba(245, 158, 11, 0.3)', background: 'rgba(15, 23, 42, 0.9)' }}>
          <Shield size={64} color="#f59e0b" style={{ marginBottom: '1.5rem' }} />
          <h2 style={{ margin: '0 0 1rem 0', color: '#f8fafc', fontSize: '1.5rem' }}>Acesso Restrito</h2>
          <p style={{ color: '#94a3b8', lineHeight: 1.6, margin: '0 0 2rem 0', fontSize: '0.95rem' }}>A sua conta ainda não foi aprovada. Aguarde a liberação de acesso.</p>
          <button onClick={handleLogout} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.8rem 2rem', borderRadius: '8px', cursor: 'pointer' }}>Sair da Conta</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--fs-bg)', color: 'var(--text-main)', position: 'relative' }}>
      <style>{`
        :root {
          --fs-bg: #0b0f19;
          --fs-bg-alt: #131722;
          --fs-border: rgba(255,255,255,0.08);
          --fs-blue: #3b82f6;
          --fs-blue-hover: #2563eb;
          --text-main: #f3f4f6;
          --fs-muted: #9ca3af;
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
        }

        @font-face {
          font-family: 'PosicaoFont';
          src: local('posicao'), url('/fonts/posicao.otf') format('opentype'), url('../fonts/posicao.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
        }

        * {
          box-sizing: border-box;
          font-family: 'Regular', system-ui, -apple-system, sans-serif;
          font-weight: 400;
        }

        h1, h2, h3 {
          font-family: 'Comum', sans-serif;
          font-weight: 400;
        }

        h4, h5, h6, strong, b, th, label, button, input, textarea, span, p, div {
          font-weight: 400;
        }

        body, html { margin: 0; padding: 0; background-color: var(--fs-bg); overflow-x: hidden; }
        
        input[type=number]::-webkit-inner-spin-button, 
        input[type=number]::-webkit-outer-spin-button { 
          -webkit-appearance: none; margin: 0; 
        }
        input[type=number] { -moz-appearance: textfield; }
        input::placeholder, textarea::placeholder { color: #64748b !important; font-weight: 400; }
        
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 8px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        
        .fs-grid-bg {
          position: fixed; inset: 0; z-index: 0;
          background-size: 50px 50px;
          background-image: linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
        }
        .hero-glow-blue {
          position: fixed; top: 20%; left: 30%; transform: translate(-50%, -50%);
          width: 800px; height: 800px; background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 60%);
          filter: blur(80px); z-index: 0; pointer-events: none;
        }

        .fs-card {
          background: rgba(255,255,255,0.02); border: 1px solid var(--fs-border); border-radius: 18px;
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          transition: all 0.25s ease;
        }

        .dash-clickable-card:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(56, 189, 248, 0.35);
          transform: translateY(-2px);
        }
        
        .time-scroll::-webkit-scrollbar { width: 4px; }
        .time-scroll::-webkit-scrollbar-track { background: transparent; }
        .time-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

        .workspace-sidebar {
          width: 270px; background-color: rgba(11, 15, 25, 0.75); border-right: 1px solid var(--fs-border);
          backdrop-filter: blur(24px);
          display: flex; flex-direction: column; padding: 1.5rem 1rem;
          transition: transform 0.3s ease; z-index: 40;
        }
        
        .nav-item {
          display: flex; align-items: center; gap: 0.75rem; padding: 0.8rem 1rem;
          color: var(--fs-muted); border: none; background: transparent; border-radius: 10px;
          cursor: pointer; text-align: left; font-size: 0.9rem;
          transition: all 0.2s ease; border-left: 3px solid transparent; width: 100%; box-sizing: border-box;
        }
        .nav-item:hover { color: var(--text-main); background: rgba(255,255,255,0.04); }
        .nav-item.active { color: #ffffff; background: rgba(59, 130, 246, 0.14); border-left: 3px solid var(--fs-blue); }

        .list-row {
          display: grid; align-items: center; padding: 1.15rem 1.4rem;
          background: rgba(255,255,255,0.02); border: 1px solid var(--fs-border);
          border-radius: 14px; margin-bottom: 0.65rem; transition: all 0.2s ease;
        }
        .list-row:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.14); }

        .fs-table { width: 100%; border-collapse: collapse; text-align: left; }
        .fs-table th {
          padding: 1.15rem 1rem; color: var(--fs-muted); font-size: 0.75rem; 
          text-transform: uppercase; border-bottom: 1px solid var(--fs-border); letter-spacing: 0.05em;
        }
        .fs-table td {
          padding: 1.35rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); vertical-align: middle;
        }
        .fs-table tr:last-child td { border-bottom: none; }

        .mobile-header { display: none; }
        .desktop-header { display: flex; }

        .form-input {
          padding: 0.82rem 1.1rem; background: rgba(0,0,0,0.3);
          border: 1px solid var(--fs-border); color: var(--text-main);
          border-radius: 12px; outline: none; font-size: 0.92rem;
          width: 100%; box-sizing: border-box;
          transition: border-color 0.2s ease;
        }
        .form-input:focus { border-color: var(--fs-blue); background: rgba(255,255,255,0.03); }
        
        .form-label {
          font-size: 0.74rem; color: var(--fs-muted); margin-bottom: 0.45rem;
          text-transform: uppercase; letter-spacing: 0.06em; display: block;
        }

        .modal-close-btn {
          background: rgba(255,255,255,0.06);
          border: none;
          color: #cbd5e1;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          z-index: 20;
        }
        .modal-close-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #ffffff;
        }

        .toggle-switch {
          width: 40px; height: 22px; background: rgba(255,255,255,0.1); border-radius: 11px;
          position: relative; cursor: pointer; transition: background 0.3s; flex-shrink: 0;
        }
        .toggle-switch.active { background: var(--fs-blue); }
        .toggle-switch::after {
          content: ''; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
          background: #fff; border-radius: 50%; transition: transform 0.3s;
        }
        .toggle-switch.active::after { transform: translateX(18px); }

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
          0%, 100% { opacity: 0.72; transform: translateX(-50%) scaleY(1); }
          50% { opacity: 0.92; transform: translateX(-50%) scaleY(1.06); }
        }

        .brief-formations-grid {
          display: grid;
          grid-template-columns: 230px 1fr;
          gap: 1.5rem;
          align-items: stretch;
        }
        .brief-sidebar {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }
        .brief-form-btn {
          width: 100%;
          text-align: left;
          padding: 0.68rem 1rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(24, 52, 78, 0.45);
          color: #e2e8f0;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .brief-form-btn.active {
          background: #f5b82e;
          border-color: #f5b82e;
          color: #091322;
        }
        .brief-toggle-btn {
          width: 100%;
          text-align: left;
          padding: 0.68rem 1rem;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(24, 52, 78, 0.35);
          color: #cbd5e1;
          font-size: 0.84rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .brief-toggle-btn.active {
          background: rgba(14, 165, 233, 0.25);
          border-color: rgba(56, 189, 248, 0.5);
          color: #7dd3fc;
        }

        .brief-stage {
          position: relative;
          min-height: 620px;
          border-radius: 14px;
          background: linear-gradient(180deg, #0b192c 0%, #0d2138 100%);
          border: 1px solid rgba(255,255,255,0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .brief-stage-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.95rem 1.4rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          font-size: 0.88rem;
          position: relative;
          z-index: 10;
          background: #0b192c;
        }
        .brief-canvas {
          position: relative;
          flex: 1;
          width: 100%;
          min-height: 550px;
          overflow: hidden;
        }
        .brief-plane-node {
          position: absolute;
          transform: translate(-50%, -50%);
          transition: left 0.75s cubic-bezier(0.22, 1, 0.36, 1), top 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
          z-index: 5;
          pointer-events: none;
        }
        .brief-plane-node.plane-hidden {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.75);
        }
        .brief-plane-img {
          width: 100px;
          height: 100px;
          object-fit: contain;
          filter: drop-shadow(0 10px 14px rgba(0, 0, 0, 0.55));
        }
        .brief-plane-node.vacant .brief-plane-img {
          filter: grayscale(80%) opacity(45%);
        }
        .brief-num-label {
          position: absolute;
          bottom: 4px;
          right: -10px;
          font-family: "PosicaoFont", "Comum", sans-serif !important;
          font-size: 1.55rem;
          background: linear-gradient(135deg, #fde047 0%, #d97706 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          line-height: 1;
          z-index: 4;
          filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.75));
        }
        .brief-smoke-plume {
          position: absolute;
          top: 76%;
          left: 50%;
          transform: translateX(-50%);
          width: 14px;
          height: 0px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(226, 232, 240, 0.32) 55%, rgba(255, 255, 255, 0) 100%);
          filter: blur(4px);
          border-radius: 999px;
          opacity: 0;
          pointer-events: none;
          transition: height 0.45s ease, opacity 0.45s ease;
        }
        .brief-smoke-plume.active {
          height: 115px;
          opacity: 0.85;
          animation: briefSmoke 2.2s ease-in-out infinite;
        }

        .brief-drift-1 { animation: briefFloatA 3.8s ease-in-out infinite; }
        .brief-drift-2 { animation: briefFloatB 4.2s ease-in-out infinite 0.3s; }
        .brief-drift-3 { animation: briefFloatA 4.5s ease-in-out infinite 0.7s; }
        .brief-drift-4 { animation: briefFloatB 3.9s ease-in-out infinite 0.5s; }
        .brief-drift-5 { animation: briefFloatA 4.6s ease-in-out infinite 1.1s; }
        .brief-drift-6 { animation: briefFloatB 4.3s ease-in-out infinite 0.9s; }
        .brief-drift-7 { animation: briefFloatA 4.1s ease-in-out infinite 0.2s; }

        @keyframes modalEnter { 0% { opacity: 0; transform: scale(0.97) translateY(8px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        .modal-modern { animation: modalEnter 0.2s ease-out forwards; }
        
        @media (max-width: 900px) {
          .brief-formations-grid { grid-template-columns: 1fr; }
          .brief-sidebar { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
          .brief-plane-img { width: 78px; height: 78px; }
          .workspace-sidebar { position: fixed; top: 0; left: 0; bottom: 0; transform: translateX(-100%); }
          .workspace-sidebar.open { transform: translateX(0); }
          .mobile-header { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; background: rgba(11, 15, 25, 0.9); border-bottom: 1px solid var(--fs-border); position: sticky; top: 0; z-index: 30; backdrop-filter: blur(12px); }
          .desktop-header { display: none !important; }
          .main-content { padding: 1rem !important; }
          .list-row { grid-template-columns: 1fr !important; gap: 0.75rem; padding: 1rem; }
          .fs-table th, .fs-table td { display: block; width: 100%; }
          .fs-table tr { display: block; margin-bottom: 1.5rem; background: rgba(255,255,255,0.02); border-radius: 14px; border: 1px solid var(--fs-border); padding: 1rem; }
          .fs-table thead { display: none; }
        }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>

      <div className="fs-grid-bg"></div>
      <div className="hero-glow-blue"></div>

      {toast.show && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 99999, background: 'rgba(11, 15, 25, 0.95)', backdropFilter: 'blur(8px)', border: '1px solid var(--fs-border)', borderLeft: `4px solid ${toast.type === 'success' ? '#10b981' : '#ef4444'}`, padding: '1.1rem 1.4rem', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: '0.75rem', animation: 'slideIn 0.3s ease-out' }}>
          {toast.type === 'success' ? <CheckCircle2 color="#10b981" size={20}/> : <AlertTriangle color="#ef4444" size={20}/>}
          <span style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{toast.msg}</span>
        </div>
      )}

      {modal.isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={closeConfirmModal}>
          <div className="modal-modern fs-card" style={{ padding: '2.25rem', width: '100%', maxWidth: '440px', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '12px', color: '#ef4444' }}><AlertTriangle size={26} /></div>
              <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.25rem' }}>{modal.title}</h3>
            </div>
            <p style={{ color: 'var(--fs-muted)', marginBottom: '2rem', lineHeight: '1.6', fontSize: '0.94rem' }}>{modal.message}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem' }}>
              <button type="button" onClick={closeConfirmModal} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--fs-border)', color: 'var(--text-main)', padding: '0.75rem 1.4rem', borderRadius: '10px', cursor: 'pointer', flexGrow: 1 }}>Cancelar</button>
              <button type="button" onClick={() => { modal.onConfirm(); closeConfirmModal(); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.75rem 1.4rem', borderRadius: '10px', cursor: 'pointer', flexGrow: 1 }}>Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {selectedAlistamento && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3,7,18,0.9)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedAlistamento(null)}>
          <div className="fs-card modal-modern" style={{ background: '#0f172a', padding: '2.25rem', maxWidth: '620px', width: '100%', maxHeight: '90vh', overflowY: 'auto', position: 'relative', border: '1px solid rgba(14,165,233,0.3)' }} onClick={e => e.stopPropagation()}>
            <button type="button" onClick={() => setSelectedAlistamento(null)} className="modal-close-btn" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem' }}><X size={18}/></button>
            
            <span style={{ color: '#38bdf8', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Ficha de Inscrição</span>
            <h3 style={{ fontSize: '1.45rem', color: '#fff', margin: '0.3rem 0 1.5rem' }}>{selectedAlistamento.nome}</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(0,0,0,0.25)', padding: '1.25rem', borderRadius: '14px', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>IDADE / NASCIMENTO</span>
                <span style={{ color: '#f8fafc' }}>
                  {selectedAlistamento.idade ? `${selectedAlistamento.idade} anos` : (selectedAlistamento.dataNascimento || '--')}
                </span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>DISCORD</span>
                <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '4px' }}><MessageSquare size={13}/> {selectedAlistamento.discord}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>POSSUI A-29 RPSIMULATIONS</span>
                <span style={{ color: selectedAlistamento.possuiA29 === 'Sim' ? '#10b981' : '#ef4444' }}>{selectedAlistamento.possuiA29}</span>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>COMO CONHECEU O EDAFS</span>
                <span style={{ color: '#f8fafc' }}>{selectedAlistamento.comoConheceu || '--'}</span>
              </div>
              {selectedAlistamento.whatsapp && (
                <div>
                  <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem' }}>WHATSAPP</span>
                  <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={13}/> {selectedAlistamento.whatsapp}</span>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.74rem', textTransform: 'uppercase' }}>Disponibilidade</span>
              <p style={{ margin: '0.35rem 0 0', background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '10px', color: '#e2e8f0', fontSize: '0.9rem' }}>{selectedAlistamento.disponibilidade}</p>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.74rem', textTransform: 'uppercase' }}>Experiência em Voo Acrobático</span>
              <p style={{ margin: '0.35rem 0 0', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '10px', color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {selectedAlistamento.vooAcrobatico || selectedAlistamento.motivoIngresso || '--'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', selectedAlistamento.id!, 'Aprovado')} style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', background: '#10b981', color: '#030712', border: 'none', cursor: 'pointer' }}>Aprovar Candidato</button>
              <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', selectedAlistamento.id!, 'Recusado')} style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer' }}>Recusar</button>
            </div>
          </div>
        </div>
      )}

      {showReplaceModal && replacePilot && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.82)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setShowReplaceModal(false)}>
          <div className="form-modal-content modal-modern" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserCheck size={18} color="#10b981"/> Vincular Conta à Posição #{replacePilot.posicao}</h3>
              <button type="button" onClick={() => setShowReplaceModal(false)} className="modal-close-btn"><X size={18} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <p style={{ color: 'var(--fs-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.55 }}>
                Selecione um membro registado para assumir a posição #{replacePilot.posicao}. Os dados manuais anteriores serão substituídos pelos dados do novo piloto.
              </p>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Selecionar Membro</label>
                <CustomSelect 
                  value={replaceUserId}
                  onChange={setReplaceUserId}
                  searchable
                  placeholder="Selecione um membro..."
                  options={usuarios
                    .filter(u => !pilotos.some(p => p.userId === u.id))
                    .map(u => ({ value: u.id!, label: `${u.nome} (${u.email})` }))}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                <button type="button" onClick={() => setShowReplaceModal(false)} style={{ background: 'transparent', border: '1px solid #334155', color: '#cbd5e1', padding: '0.55rem 1.1rem', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
                <button type="button" onClick={handleSubstituirPiloto} disabled={!replaceUserId} style={{ background: '#0ea5e9', color: '#fff', padding: '0.55rem 1.2rem', borderRadius: '8px', border: 'none', opacity: replaceUserId ? 1 : 0.5, cursor: replaceUserId ? 'pointer' : 'not-allowed' }}>Confirmar Vínculo</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mobileSidebarOpen && <div onClick={() => setMobileSidebarOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 35, backdropFilter: 'blur(5px)' }} />}

      <aside className={`workspace-sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
        <div style={{ padding: '0 0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '32px' }} />
            <h2 style={{ fontSize: '1.1rem', color: '#f8fafc', margin: 0, letterSpacing: '0.05em' }}>
              {isRpSim ? 'RPSIM • A-29' : 'CIOEDAFS'}
            </h2>
          </div>
          <button type="button" onClick={() => setMobileSidebarOpen(false)} style={{ display: window.innerWidth <= 900 ? 'block' : 'none', background: 'transparent', border: 'none', color: 'var(--fs-muted)', cursor: 'pointer' }}><X size={22} /></button>
        </div>
        
        <div className="fs-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.75rem', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Clock size={16} color="var(--fs-blue)" /><span style={{ fontSize: '1rem', color: 'var(--text-main)', fontFamily: '"Comum", sans-serif' }}>{horaFormatada}</span></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Calendar size={16} color="#10b981" /><span style={{ fontSize: '0.8rem', color: 'var(--fs-muted)', textTransform: 'capitalize' }}>{dataFormatada}</span></div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flexGrow: 1 }}>
          {isRpSim ? (
            <>
              <button type="button" className="nav-item active" onClick={() => handleMenuClick('a29')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <GitCommit size={16} color="#38bdf8" /> A-29 Patch Notes
                </div>
                <span style={{ background: 'rgba(14,165,233,0.18)', color: '#38bdf8', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '8px' }}>
                  {a29Version}
                </span>
              </button>

              <div style={{ flexGrow: 1 }} />
              <div style={{ height: '1px', background: 'var(--fs-border)', margin: '0.5rem' }} />
              <button type="button" className="nav-item" onClick={() => window.open('/a29', '_blank')}>
                <Globe size={16} /> Ver Página /a29
              </button>
            </>
          ) : (
            <>
              <button type="button" className={`nav-item ${effectiveTab === 'dashboard' ? 'active' : ''}`} onClick={() => handleMenuClick('dashboard')}><LayoutDashboard size={17} /> Visão Geral</button>
              <button type="button" className="nav-item" onClick={() => navigate('/briefing')}><MapIcon size={17} color="#10b981" /> Sala de Briefing</button>
              <button type="button" className={`nav-item ${effectiveTab === 'formacoes' ? 'active' : ''}`} onClick={() => handleMenuClick('formacoes')}><Compass size={17} color="#f5b82e" /> Formações</button>
              
              <div style={{ height: '1px', background: 'var(--fs-border)', margin: '0.5rem' }} />
              
              <button type="button" className={`nav-item ${effectiveTab === 'notam' ? 'active' : ''}`} onClick={() => handleMenuClick('notam')} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><BellRing size={16} /> NOTAM</div>
                {notams.length > 0 && <span style={{ background: '#ef4444', color: '#fff', fontSize: '0.68rem', padding: '2px 7px', borderRadius: '12px' }}>{notams.length}</span>}
              </button>
              <button type="button" className={`nav-item ${effectiveTab === 'meteorologia' ? 'active' : ''}`} onClick={() => handleMenuClick('meteorologia')}><Cloud size={16} /> Meteorologia</button>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
                <button type="button" className="nav-item" onClick={() => setGerenciaisAberto(!gerenciaisAberto)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-main)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Briefcase size={16} color="#0ea5e9" /> Gestão</div>
                  <ChevronDown size={14} style={{ transform: gerenciaisAberto ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                </button>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingLeft: '0.75rem', borderLeft: '2px solid rgba(14, 165, 233, 0.3)', marginLeft: '1rem', marginTop: '0.25rem', overflow: 'hidden', maxHeight: gerenciaisAberto ? '750px' : '0px', opacity: gerenciaisAberto ? 1 : 0, transition: 'all 0.3s' }}>
                  <button type="button" className={`nav-item ${effectiveTab === 'pilotos' ? 'active' : ''}`} onClick={() => handleMenuClick('pilotos')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}><Users size={14} /> Pilotos</button>
                  <button type="button" className={`nav-item ${effectiveTab === 'agenda' ? 'active' : ''}`} onClick={() => handleMenuClick('agenda')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}><CalendarCheck2 size={14} /> Agenda</button>
                  <button type="button" className={`nav-item ${effectiveTab === 'noticias' ? 'active' : ''}`} onClick={() => handleMenuClick('noticias')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Newspaper size={14} /> Notícias (Home)</div>
                    {noticias.filter(n => n.ativo !== false).length > 0 && (
                      <span style={{ background: 'rgba(14,165,233,0.18)', color: '#38bdf8', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '8px' }}>
                        {noticias.filter(n => n.ativo !== false).length}
                      </span>
                    )}
                  </button>
                  <button type="button" className={`nav-item ${effectiveTab === 'videos' ? 'active' : ''}`} onClick={() => handleMenuClick('videos')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}><Play size={14} /> Vídeos</button>
                  
                  <button
                    type="button"
                    className="nav-item"
                    onClick={() => navigate('/studio')}
                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                  >
                    <Palette size={14} /> Social Studio
                  </button>

                  {canEditA29 && (
                    <button
                      type="button"
                      className={`nav-item ${effectiveTab === 'a29' ? 'active' : ''}`}
                      onClick={() => handleMenuClick('a29')}
                      style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <GitCommit size={14} /> A-29 Patch Notes
                      </div>
                      <span style={{ background: 'rgba(14,165,233,0.18)', color: '#38bdf8', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '8px' }}>
                        {a29Version}
                      </span>
                    </button>
                  )}
                  
                  {isAdmin && (
                    <>
                      <button type="button" className={`nav-item ${effectiveTab === 'alistamentos' ? 'active' : ''}`} onClick={() => handleMenuClick('alistamentos')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><FileText size={14} /> Alistamentos</div>
                        {alistamentos.filter(a => a.status === 'Pendente').length > 0 && <span style={{ background: '#0ea5e9', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '12px' }}>{alistamentos.filter(a => a.status === 'Pendente').length}</span>}
                      </button>
                      <button type="button" className={`nav-item ${effectiveTab === 'solicitacoes' ? 'active' : ''}`} onClick={() => handleMenuClick('solicitacoes')} style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><PlaneTakeoff size={14} /> Solicitações Demo</div>
                        {solicitacoes.filter(s => s.status === 'Pendente').length > 0 && <span style={{ background: '#f59e0b', color: '#030712', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '12px' }}>{solicitacoes.filter(s => s.status === 'Pendente').length}</span>}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isAdmin && <button type="button" className={`nav-item ${effectiveTab === 'config' ? 'active' : ''}`} onClick={() => handleMenuClick('config')} style={{ marginTop: '0.5rem' }}><Settings size={16} /> Config. e Acessos</button>}

              <div style={{ flexGrow: 1 }} />
              <div style={{ height: '1px', background: 'var(--fs-border)', margin: '0.5rem' }} />
              <button type="button" className="nav-item" onClick={() => window.open('/', '_blank')}><Globe size={16} /> Ir para o Site</button>
            </>
          )}
        </nav>
      </aside>

      <main style={{ flex: 1, overflowY: 'auto', position: 'relative', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
        <div className="mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '24px' }} />
            <h1 style={{ fontSize: '1rem', margin: 0, color: '#f8fafc', letterSpacing: '0.05em' }}>
              {isRpSim ? 'RPSIM • A-29' : 'CIOEDAFS'}
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <div onClick={() => setUserMenuOpen(!userMenuOpen)} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>{currentUserInfo?.foto ? <img src={currentUserInfo.foto} alt="Perfil" style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)' }} /> : <UserCircle size={28} color="#f8fafc" />}</div>
              {userMenuOpen && <div className="modal-modern" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', width: '150px', zIndex: 50, overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}><button type="button" onClick={handleLogout} style={{ width: '100%', padding: '0.75rem 1rem', background: 'transparent', border: 'none', color: '#ef4444', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}><LogOut size={14}/> Sair</button></div>}
            </div>
            <button type="button" onClick={() => setMobileSidebarOpen(true)} style={{ background: 'transparent', border: 'none', color: '#f8fafc', padding: 0, cursor: 'pointer' }}><Menu size={24} /></button>
          </div>
        </div>

        <header className="desktop-header" style={{ padding: '1rem 2rem', background: 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 30 }}>
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            {!isRpSim && (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/briefing')}
                  style={{
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    color: '#34d399',
                    padding: '0.5rem 1rem',
                    borderRadius: '999px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.82rem',
                    backdropFilter: 'blur(12px)'
                  }}
                >
                  <MapIcon size={15} /> Sala de Briefing
                </button>

                <button
                  type="button"
                  onClick={() => handleMenuClick('formacoes')}
                  style={{
                    background: effectiveTab === 'formacoes' ? 'rgba(245, 184, 46, 0.22)' : 'rgba(245, 184, 46, 0.1)',
                    border: '1px solid rgba(245, 184, 46, 0.35)',
                    color: '#fde047',
                    padding: '0.5rem 1rem',
                    borderRadius: '999px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.82rem',
                    backdropFilter: 'blur(12px)'
                  }}
                >
                  <Compass size={15} /> Formações
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  style={{
                    background: 'rgba(14, 165, 233, 0.12)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    color: '#7dd3fc',
                    padding: '0.5rem 1rem',
                    borderRadius: '999px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.82rem',
                    backdropFilter: 'blur(12px)'
                  }}
                >
                  <Palette size={15} /> Social Studio
                </button>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ position: 'relative' }}>
              <div onClick={() => setUserMenuOpen(!userMenuOpen)} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(12px)', padding: '0.4rem 1rem 0.4rem 0.4rem', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.06)' }}>
                {currentUserInfo?.foto ? <img src={currentUserInfo.foto} alt="Perfil" style={{ width: 32, height: 32, borderRadius: '50%' }} /> : <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0ea5e9' }}><UserCircle size={18}/></div>}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', color: '#f8fafc' }}>{saudacao}, {currentUserInfo ? currentUserInfo.nome.split(' ')[0] : 'Piloto'}</span>
                  <span style={{ fontSize: '0.7rem', color: isRpSim ? '#38bdf8' : '#10b981' }}>
                    {isAdmin ? 'Administrador' : isRpSim ? 'RPSIMULATIONS' : 'Piloto'}
                  </span>
                </div>
                <ChevronDown size={14} color="#94a3b8" style={{ marginLeft: '0.5rem' }} />
              </div>
              {userMenuOpen && (
                <div className="modal-modern" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', width: '165px', zIndex: 50, overflow: 'hidden', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)' }}>
                  <button type="button" onClick={handleLogout} style={{ width: '100%', padding: '0.85rem 1rem', background: 'transparent', border: 'none', color: '#ef4444', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}><LogOut size={14}/> Encerrar Sessão</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="main-content" style={{ padding: '1rem 2rem 2rem', position: 'relative', zIndex: 10, flexGrow: 1, maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#f8fafc', letterSpacing: '0.03em' }}>
              {effectiveTab === 'dashboard'
                ? 'Painel Geral'
                : effectiveTab === 'formacoes'
                ? 'Formações'
                : effectiveTab === 'notam'
                ? 'Avisos (NOTAM)'
                : effectiveTab === 'meteorologia'
                ? 'Meteorologia'
                : effectiveTab === 'pilotos'
                ? 'Pilotos'
                : effectiveTab === 'agenda'
                ? 'Agenda'
                : effectiveTab === 'noticias'
                ? 'Aconteceu no EDAFS'
                : effectiveTab === 'videos'
                ? 'Galeria de Vídeos'
                : effectiveTab === 'a29'
                ? 'A-29 • Versão & Patch Notes'
                : effectiveTab === 'solicitacoes'
                ? 'Solicitações de Eventos'
                : effectiveTab === 'alistamentos'
                ? 'Alistamentos'
                : 'Configurações e Acessos'}
            </h2>
            
            {!isRpSim && effectiveTab === 'pilotos' && canEditPilots && (
              <button type="button" onClick={abrirNovoPiloto} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <Plus size={16} /> Cadastrar Piloto
              </button>
            )}

            {!isRpSim && ((effectiveTab === 'agenda' && canEditAgenda) || (effectiveTab === 'videos' && canEditVideo)) && (
              <button type="button" onClick={() => { fecharFormulario(); setShowForm(true); }} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <Plus size={16} /> Adicionar Novo
              </button>
            )}

            {!isRpSim && effectiveTab === 'noticias' && canEditNoticias && (
              <button type="button" onClick={abrirNovaNoticia} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <Plus size={16} /> Publicar Notícia
              </button>
            )}

            {!isRpSim && effectiveTab === 'notam' && canEditNotam && (
              <button type="button" onClick={() => { fecharFormulario(); setShowForm(true); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <AlertOctagon size={16} /> Publicar NOTAM
              </button>
            )}

            {effectiveTab === 'a29' && (
              <button type="button" onClick={() => window.open('/a29', '_blank')} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '0.6rem 1.15rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                <ExternalLink size={15} color="#38bdf8" /> Ver Página /a29
              </button>
            )}
          </div>

          {!isRpSim && effectiveTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.15rem' }}>
                <DashboardCard
                  title="Pilotos Ativos"
                  value={pilotos.filter(p => !p.oculto).length}
                  icon={<Users size={22} />}
                  color="#0ea5e9"
                  onClick={() => handleMenuClick('pilotos')}
                />
                <DashboardCard
                  title="Próximos Eventos"
                  value={agendas.length}
                  icon={<CalendarCheck2 size={22} />}
                  color="#10b981"
                  onClick={() => handleMenuClick('agenda')}
                />
                <DashboardCard
                  title="Sala de Briefing"
                  value="Mapa Ao Vivo"
                  icon={<MapIcon size={22} />}
                  color="#10b981"
                  onClick={() => navigate('/briefing')}
                />
                <DashboardCard
                  title="Formações"
                  value="12 Formações"
                  icon={<Compass size={22} />}
                  color="#f59e0b"
                  onClick={() => handleMenuClick('formacoes')}
                />
                <DashboardCard
                  title="Notícias na Home"
                  value={noticias.filter(n => n.ativo !== false).length}
                  icon={<Newspaper size={22} />}
                  color="var(--fs-blue)"
                  onClick={() => handleMenuClick('noticias')}
                />
                <DashboardCard
                  title="Avisos NOTAM"
                  value={notams.length}
                  icon={<BellRing size={22} />}
                  color="#ef4444"
                  onClick={() => handleMenuClick('notam')}
                />
                {isAdmin && (
                  <DashboardCard
                    title="Alistamentos"
                    value={alistamentos.filter(a => a.status === 'Pendente').length}
                    icon={<FileText size={22} />}
                    color="#f59e0b"
                    onClick={() => handleMenuClick('alistamentos')}
                  />
                )}
                {isAdmin && (
                  <DashboardCard
                    title="Solicitações Demo"
                    value={solicitacoes.filter(s => s.status === 'Pendente').length}
                    icon={<PlaneTakeoff size={22} />}
                    color="#0ea5e9"
                    onClick={() => handleMenuClick('solicitacoes')}
                  />
                )}
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 900 ? '2fr 1fr' : '1fr', gap: '1.5rem' }}>
                <div
                  onClick={() => handleMenuClick('agenda')}
                  className="dash-clickable-card"
                  style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '1.5rem', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.35rem' }}>
                    <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={18} color="#0ea5e9"/> Próximos Voos
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: '#38bdf8' }}>Abrir Agenda &rarr;</span>
                  </div>
                  {agendas.slice(0, 3).length === 0 ? <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Nenhum evento próximo.</p> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {agendas.slice(0, 3).map(a => (
                        <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.95rem 1.1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '2px' }}>{a.dataHora}</div>
                            <div style={{ color: '#f8fafc' }}>{a.cidade}</div>
                          </div>
                          <span style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '6px', background: a.status === 'Confirmado' ? 'rgba(16,185,129,0.1)' : 'rgba(234,179,8,0.12)', color: a.status === 'Confirmado' ? '#10b981' : '#eab308' }}>{a.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  onClick={() => handleMenuClick('notam')}
                  className="dash-clickable-card"
                  style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '1.5rem', cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.35rem' }}>
                    <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <AlertOctagon size={18} color="#ef4444"/> Último NOTAM
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: '#ef4444' }}>Ver Todos &rarr;</span>
                  </div>
                  {notams.length === 0 ? <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Sem avisos publicados.</p> : (
                    <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)', borderLeft: '4px solid #ef4444', padding: '1.25rem', borderRadius: '10px' }}>
                      <div style={{ color: '#ef4444', fontSize: '0.72rem', marginBottom: '0.25rem' }}>{notams[0].data}</div>
                      <div style={{ color: '#f8fafc', fontSize: '1rem', marginBottom: '0.65rem' }}>{notams[0].titulo}</div>
                      <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5 }}>{notams[0].mensagem.length > 80 ? notams[0].mensagem.substring(0, 80) + '...' : notams[0].mensagem}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!isRpSim && effectiveTab === 'formacoes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.94rem', lineHeight: 1.6, maxWidth: '640px' }}>
                Selecione uma formação na lista lateral para visualizar o posicionamento das aeronaves.
              </p>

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

                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '0.35rem 0', gridColumn: '1 / -1' }} />

                  <button
                    type="button"
                    className={`brief-toggle-btn ${realisticMotion ? 'active' : ''}`}
                    onClick={() => setRealisticMotion(prev => !prev)}
                  >
                    <span>Formação Realista</span>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: realisticMotion ? '#38bdf8' : 'rgba(255,255,255,0.2)' }} />
                  </button>

                  <button
                    type="button"
                    className={`brief-toggle-btn ${smokeOn ? 'active' : ''}`}
                    onClick={() => setSmokeOn(prev => !prev)}
                  >
                    <span>{smokeOn ? 'Smoke On' : 'Smoke Off'}</span>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: smokeOn ? '#38bdf8' : 'rgba(255,255,255,0.2)' }} />
                  </button>
                </div>

                <div className="brief-stage">
                  <div className="brief-stage-header">
                    <span style={{ color: '#f5b82e' }}>{selectedFormation}</span>
                    <span style={{ color: '#cbd5e1' }}>
                      {realisticMotion ? 'Formação Realista' : 'Formação Estática'}
                    </span>
                    <span style={{ color: smokeOn ? '#38bdf8' : '#cbd5e1' }}>
                      {smokeOn ? 'Smoke On' : 'Smoke Off'}
                    </span>
                  </div>

                  <div className="brief-canvas">
                    {['1', '2', '3', '4', '5', '6', '7'].map(pos => renderFormationPlane(pos))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isRpSim && effectiveTab === 'noticias' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(6px)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="form-modal-content modal-modern" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '680px', margin: 'auto', maxHeight: '92vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Newspaper size={18} color="#38bdf8" /> {editingId ? 'Editar Matéria' : 'Publicar no Aconteceu no EDAFS'}
                      </h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>

                    <form onSubmit={handleSalvarNoticia} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 600 ? '1fr 180px' : '1fr', gap: '1rem' }}>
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
                          <label className="form-label">Data de Publicação *</label>
                          <CustomDatePicker value={newsData} onChange={setNewsData} />
                        </div>
                      </div>

                      <div>
                        <label className="form-label">Título da Matéria *</label>
                        <input
                          required
                          type="text"
                          value={newsTitulo}
                          onChange={e => setNewsTitulo(e.target.value)}
                          placeholder="Ex: Apresentação realizada em Brasília com sete aeronaves"
                          className="form-input"
                        />
                      </div>

                      <div>
                        <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Resumo Curto (Card da Home) *</span>
                          <span style={{ color: newsResumo.length > 175 ? '#ef4444' : '#64748b' }}>{newsResumo.length}/180</span>
                        </label>
                        <textarea
                          required
                          rows={2}
                          maxLength={180}
                          value={newsResumo}
                          onChange={e => setNewsResumo(e.target.value)}
                          placeholder="Breve chamada de até 2 ou 3 linhas..."
                          className="form-input"
                          style={{ resize: 'vertical' }}
                        />
                      </div>

                      <div>
                        <label className="form-label">Texto Completo da Matéria *</label>
                        <textarea
                          required
                          rows={5}
                          value={newsConteudo}
                          onChange={e => setNewsConteudo(e.target.value)}
                          placeholder="Escreva o conteúdo completo da notícia..."
                          className="form-input"
                          style={{ resize: 'vertical' }}
                        />
                      </div>

                      <div style={{ background: 'rgba(0,0,0,0.25)', padding: '1.1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        <label className="form-label" style={{ margin: 0 }}>Imagem de Capa Horizontal (16:9)</label>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <label style={{ background: 'rgba(14, 165, 233, 0.14)', border: '1px solid rgba(56, 189, 248, 0.35)', color: '#38bdf8', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <ImageIcon size={16} /> {uploadingNewsImg ? 'Processando...' : 'Enviar Foto do Computador'}
                            <input type="file" accept="image/*" onChange={handleUploadNewsImage} style={{ display: 'none' }} />
                          </label>
                          <span style={{ color: '#64748b', fontSize: '0.78rem' }}>ou cole uma URL abaixo:</span>
                        </div>
                        <input
                          type="text"
                          value={newsImagem.startsWith('data:image') ? '' : newsImagem}
                          onChange={e => setNewsImagem(e.target.value)}
                          placeholder={newsImagem.startsWith('data:image') ? 'Imagem carregada do computador' : 'https://exemplo.com/imagem.jpg'}
                          disabled={newsImagem.startsWith('data:image')}
                          className="form-input"
                        />

                        {newsImagem && (
                          <div style={{ position: 'relative', width: '100%', maxWidth: '340px', aspectRatio: '16/9', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
                            <img src={newsImagem} alt="Prévia" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                              type="button"
                              onClick={() => setNewsImagem('')}
                              style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(239,68,68,0.9)', color: '#fff', border: 'none', borderRadius: '6px', padding: '4px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
                            >
                              Limpar Capa
                            </button>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 600 ? '1fr 180px' : '1fr', gap: '1rem', alignItems: 'end' }}>
                        <div>
                          <label className="form-label">Link Externo Opcional</label>
                          <input
                            type="url"
                            value={newsLinkExterno}
                            onChange={e => setNewsLinkExterno(e.target.value)}
                            placeholder="https://..."
                            className="form-input"
                          />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.82rem 1rem', background: 'rgba(0,0,0,0.25)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <span style={{ fontSize: '0.82rem', color: newsAtivo ? '#10b981' : '#94a3b8' }}>
                            {newsAtivo ? 'Visível na Home' : 'Rascunho'}
                          </span>
                          <div className={`toggle-switch ${newsAtivo ? 'active' : ''}`} onClick={() => setNewsAtivo(!newsAtivo)} />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                        <button type="button" onClick={fecharFormulario} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer' }}>
                          Cancelar
                        </button>
                        <button type="submit" disabled={uploadingNewsImg} style={{ background: '#0ea5e9', color: '#fff', padding: '0.65rem 1.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                          {editingId ? 'Salvar Alterações' : 'Publicar na Home'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                  Exibição na Home: <span style={{ color: mostrarNoticias ? '#10b981' : '#ef4444' }}>{mostrarNoticias ? 'ATIVA' : 'OCULTA NAS CONFIGURAÇÕES'}</span>
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Total: {noticias.length}
                </span>
              </div>

              {noticias.length === 0 ? (
                <div className="fs-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                  <Newspaper size={42} color="#38bdf8" style={{ margin: '0 auto 1rem', opacity: 0.45 }} />
                  <h4 style={{ margin: '0 0 0.5rem 0', color: '#f8fafc', fontSize: '1.1rem' }}>Nenhuma notícia publicada</h4>
                  <p style={{ margin: '0 0 1.5rem 0', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Publique uma matéria para exibir a seção Aconteceu no EDAFS na página inicial.
                  </p>
                  {canEditNoticias && (
                    <button type="button" onClick={abrirNovaNoticia} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.7rem 1.4rem', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Plus size={16} /> Criar Primeira Notícia
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                  {noticias.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        background: 'rgba(15,23,42,0.75)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        opacity: n.ativo === false ? 0.55 : 1
                      }}
                    >
                      <div style={{ width: '100%', aspectRatio: '16/9', background: '#090d16', position: 'relative', overflow: 'hidden' }}>
                        {n.imagem ? (
                          <img src={n.imagem} alt={n.titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: '0.8rem' }}>
                            Capa automática na Home
                          </div>
                        )}
                        <span style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(3,7,18,0.85)', color: '#38bdf8', padding: '3px 8px', borderRadius: '6px', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                          {n.categoria}
                        </span>
                      </div>

                      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.35rem' }}>{n.data}</div>
                          <h4 style={{ margin: '0 0 0.5rem 0', color: '#f8fafc', fontSize: '1.05rem', lineHeight: 1.3 }}>{n.titulo}</h4>
                          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.resumo}</p>
                        </div>

                        {canEditNoticias && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.85rem', gap: '0.5rem' }}>
                            <button
                              type="button"
                              onClick={() => handleToggleNoticiaVisibilidade(n)}
                              style={{ background: 'rgba(255,255,255,0.04)', border: 'none', color: n.ativo === false ? '#94a3b8' : '#10b981', padding: '0.45rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                            >
                              {n.ativo === false ? <><EyeOff size={14} /> Oculta</> : <><Eye size={14} /> Visível</>}
                            </button>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" onClick={() => handleEditarNoticia(n)} style={{ background: 'rgba(14,165,233,0.12)', border: 'none', color: '#38bdf8', padding: '0.45rem 0.75rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                                <Edit2 size={14} /> Editar
                              </button>
                              {isAdmin && (
                                <button type="button" onClick={() => handleDeletarItem(n.id, 'noticias', `a notícia "${n.titulo}"`)} style={{ background: 'rgba(239,68,68,0.12)', border: 'none', color: '#ef4444', padding: '0.45rem 0.65rem', borderRadius: '8px', cursor: 'pointer' }}>
                                  <Trash2 size={14} />
                                </button>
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

          {effectiveTab === 'a29' && canEditA29 && (
            <form onSubmit={handleSalvarA29Config} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '900px' }}>
              <div className="fs-card" style={{ padding: '2rem' }}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: '0 0 0.35rem 0', color: '#f8fafc', fontSize: '1.15rem' }}>Informações da Release</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem' }}>
                    Dados sincronizados em tempo real com a página pública /a29.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 700 ? '220px 1fr' : '1fr', gap: '1.25rem' }}>
                  <div>
                    <label className="form-label">Versão Atual *</label>
                    <input
                      required
                      type="text"
                      value={a29Version}
                      onChange={e => setA29Version(e.target.value)}
                      placeholder="Ex: v1.2.0"
                      className="form-input"
                      style={{ color: '#38bdf8' }}
                    />
                  </div>
                  <div>
                    <label className="form-label">Data da Versão *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 165px', gap: '0.75rem' }}>
                      <input
                        required
                        type="text"
                        value={a29Date}
                        onChange={e => setA29Date(e.target.value)}
                        placeholder="Ex: 05/11/2026"
                        className="form-input"
                      />
                      <CustomDatePicker value={a29Date.includes('/') ? a29Date : ''} onChange={val => { if (val) setA29Date(val); }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="fs-card" style={{ padding: '2rem' }}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ margin: '0 0 0.25rem 0', color: '#f8fafc', fontSize: '1.15rem' }}>Itens do Patch Notes ({a29Notes.length})</h3>
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.85rem' }}>Adicione, edite ou reordene as notas desta atualização.</p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <input
                    type="text"
                    value={newPatchNote}
                    onChange={e => setNewPatchNote(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPatchNote();
                      }
                    }}
                    placeholder="Digite uma nova nota de atualização..."
                    className="form-input"
                  />
                  <button
                    type="button"
                    onClick={handleAddPatchNote}
                    style={{
                      background: 'rgba(14, 165, 233, 0.15)',
                      border: '1px solid rgba(56, 189, 248, 0.4)',
                      color: '#38bdf8',
                      padding: '0 1.25rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Plus size={16} /> Adicionar
                  </button>
                </div>

                {a29Notes.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.08)' }}>
                    Nenhum item adicionado ao Patch Notes.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {a29Notes.map((note, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          background: 'rgba(0,0,0,0.25)',
                          border: '1px solid rgba(255,255,255,0.07)',
                          padding: '0.6rem 0.75rem',
                          borderRadius: '12px'
                        }}
                      >
                        <span style={{ color: '#38bdf8', fontSize: '0.8rem', minWidth: '24px', textAlign: 'center' }}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <input
                          type="text"
                          value={note}
                          onChange={e => handleUpdatePatchNoteItem(idx, e.target.value)}
                          className="form-input"
                          style={{ padding: '0.6rem 0.85rem', background: 'rgba(15,23,42,0.5)' }}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                          <button type="button" onClick={() => handleMovePatchNoteItem(idx, 'up')} disabled={idx === 0} style={{ background: 'transparent', border: 'none', color: idx === 0 ? '#334155' : '#94a3b8', cursor: idx === 0 ? 'default' : 'pointer', padding: '4px' }}>
                            <ChevronUp size={16} />
                          </button>
                          <button type="button" onClick={() => handleMovePatchNoteItem(idx, 'down')} disabled={idx === a29Notes.length - 1} style={{ background: 'transparent', border: 'none', color: idx === a29Notes.length - 1 ? '#334155' : '#94a3b8', cursor: idx === a29Notes.length - 1 ? 'default' : 'pointer', padding: '4px' }}>
                            <ChevronDown size={16} />
                          </button>
                          <button type="button" onClick={() => handleRemovePatchNoteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button
                    type="submit"
                    disabled={savingA29}
                    style={{
                      background: '#0ea5e9',
                      color: '#fff',
                      border: 'none',
                      padding: '0.85rem 2rem',
                      borderRadius: '10px',
                      fontSize: '0.9rem',
                      cursor: savingA29 ? 'wait' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <CheckCircle2 size={18} /> {savingA29 ? 'Publicando...' : 'Publicar Patch Notes'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {!isRpSim && effectiveTab === 'alistamentos' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {(['Todos', 'Pendente', 'Aprovado', 'Recusado'] as const).map(st => (
                    <FilterTabBtn 
                      key={st} 
                      label={`${st} (${st === 'Todos' ? alistamentos.length : alistamentos.filter(a => a.status === st).length})`} 
                      active={filtroAlistamento === st} 
                      onClick={() => setFiltroAlistamento(st)} 
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  Formulário público: <span style={{ color: alistamentoAberto ? '#10b981' : '#ef4444' }}>{alistamentoAberto ? 'ABERTO' : 'FECHADO'}</span>
                </span>
              </div>

              {alistamentos.filter(a => filtroAlistamento === 'Todos' ? true : a.status === filtroAlistamento).length === 0 ? (
                <div className="fs-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                  <FileText size={36} color="#64748b" style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                  <p style={{ color: '#64748b', margin: 0 }}>Nenhuma ficha encontrada neste filtro.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {alistamentos.filter(a => filtroAlistamento === 'Todos' ? true : a.status === filtroAlistamento).map((a) => (
                    <div key={a.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? '110px 2fr 1.5fr 1fr 180px' : '1fr', gap: '1rem' }}>
                      <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                        {a.dataEnvio ? new Date(a.dataEnvio).toLocaleDateString('pt-BR') : '--/--/----'}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
                          {a.nome} {a.idade ? <span style={{ color: '#64748b' }}>({a.idade} anos)</span> : null}
                        </span>
                        <span style={{ color: '#38bdf8', fontSize: '0.75rem' }}>
                          A-29: {a.possuiA29} {a.comoConheceu ? `• Via ${a.comoConheceu}` : ''}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.8rem', color: '#cbd5e1' }}>
                        <span>Discord: {a.discord}</span>
                        {a.whatsapp && <span style={{ color: '#94a3b8' }}>WhatsApp: {a.whatsapp}</span>}
                      </div>
                      <div>
                        <span style={{
                          padding: '4px 10px', borderRadius: '6px', fontSize: '0.72rem', textTransform: 'uppercase',
                          background: a.status === 'Aprovado' ? 'rgba(16,185,129,0.12)' : a.status === 'Recusado' ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)',
                          color: a.status === 'Aprovado' ? '#10b981' : a.status === 'Recusado' ? '#ef4444' : '#f59e0b'
                        }}>
                          {a.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: window.innerWidth > 900 ? 'flex-end' : 'flex-start' }}>
                        <button type="button" onClick={() => setSelectedAlistamento(a)} style={{ background: 'rgba(14,165,233,0.12)', color: '#38bdf8', border: 'none', padding: '0.45rem 0.75rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                          <Eye size={14} /> Ficha
                        </button>
                        {a.status === 'Pendente' && (
                          <>
                            <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', a.id!, 'Aprovado')} style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'none', padding: '0.45rem', borderRadius: '8px', cursor: 'pointer' }}><Check size={15}/></button>
                            <button type="button" onClick={() => handleMudarStatusDocumento('alistamentos', a.id!, 'Recusado')} style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'none', padding: '0.45rem', borderRadius: '8px', cursor: 'pointer' }}><X size={15}/></button>
                          </>
                        )}
                        <button type="button" onClick={() => handleDeletarItem(a.id, 'alistamentos', `ficha de ${a.nome}`)} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.45rem' }}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!isRpSim && effectiveTab === 'solicitacoes' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: window.innerWidth > 900 ? 'grid' : 'none', gridTemplateColumns: '1fr 1.5fr 1fr 1.5fr', padding: '0 1.5rem 0.75rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <span>Data do Pedido</span><span>Cidade / Evento</span><span>Transmissão</span><span style={{ textAlign: 'right' }}>Ações / Status</span>
              </div>
              {solicitacoes.length === 0 ? (
                <div style={{ padding: '4rem 2rem', textAlign: 'center', background: 'rgba(15,23,42,0.6)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}><Inbox size={48} color="#64748b" style={{ margin: '0 auto 1.5rem', opacity: 0.3 }} /><p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>Não existem solicitações pendentes.</p></div>
              ) : (
                solicitacoes.map((s) => (
                  <div key={s.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? '1fr 1.5fr 1fr 1.5fr' : '1fr', opacity: s.status !== 'Pendente' ? 0.6 : 1, padding: '1.25rem' }}>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{s.dataDesejada || new Date(s.dataSolicitacao).toLocaleDateString('pt-BR')} <br/> <span style={{ fontSize: '0.7rem' }}>Pedido em: {new Date(s.dataSolicitacao).toLocaleDateString('pt-BR')}</span></div>
                    <div style={{ color: '#f8fafc', fontSize: '0.95rem' }}>{s.cidade} {s.icao ? `(${s.icao})` : ''} {s.solicitante && <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Org: {s.solicitante}</span>}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ color: s.transmissao === 'sim' ? '#10b981' : '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                        {s.transmissao === 'sim' ? 'Com Transmissão' : s.transmissao === 'nao' ? 'Sem Transmissão' : 'Padrão'}
                      </span>
                      {s.transmissao === 'sim' && s.canal && <a href={s.canal} target="_blank" rel="noreferrer" style={{ color: '#0ea5e9', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}><Link2 size={12}/> Acessar Canal</a>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', justifyContent: window.innerWidth > 900 ? 'flex-end' : 'flex-start' }}>
                      {s.status === 'Pendente' ? (
                        <>
                          <button type="button" onClick={() => handleMudarStatusDocumento('solicitacoes', s.id!, 'Aprovado')} style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}><Check size={14}/> Aprovar</button>
                          <button type="button" onClick={() => handleMudarStatusDocumento('solicitacoes', s.id!, 'Recusado')} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}><X size={14}/> Recusar</button>
                        </>
                      ) : (
                        <span style={{ color: s.status === 'Aprovado' ? '#10b981' : '#ef4444', fontSize: '0.75rem', textTransform: 'uppercase', padding: '0.3rem 0.8rem', background: s.status === 'Aprovado' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: '6px' }}>{s.status}</span>
                      )}
                      <button type="button" onClick={() => handleDeletarItem(s.id, 'solicitacoes', `Solicitação de ${s.cidade}`)} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.4rem' }}><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {!isRpSim && effectiveTab === 'meteorologia' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem', maxWidth: '800px' }}>
              <div style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '1.5rem' }}>
                <p style={{ color: '#94a3b8', margin: '0 0 1rem 0', fontSize: '0.9rem' }}>Código ICAO do aeródromo para consulta METAR via VATSIM.</p>
                <form onSubmit={handleBuscarMetar} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ position: 'relative', flexGrow: 1 }}>
                    <Search size={18} color="#64748b" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type="text" maxLength={4} value={metarIcao} onChange={e => setMetarIcao(e.target.value)} placeholder="ICAO (ex: SBBR)" style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', borderRadius: '8px', fontSize: '1rem', textTransform: 'uppercase', outline: 'none' }} />
                  </div>
                  <button type="submit" disabled={metarLoading} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0 1.5rem', borderRadius: '8px', cursor: metarLoading ? 'wait' : 'pointer', fontSize: '0.9rem' }}>Buscar</button>
                </form>
                {metarData && metarData.error && <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: '8px', fontSize: '0.9rem' }}>{metarData.error}</div>}
                {metarData && !metarData.error && (
                  <div className="modal-modern" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: '8px' }}>
                      <span style={{ display: 'block', margin: '0 0 0.5rem 0', color: '#38bdf8', fontSize: '0.82rem' }}>METAR {metarData.icaoId}</span>
                      <p style={{ margin: 0, color: '#f8fafc', fontFamily: 'monospace', fontSize: '1.02rem', lineHeight: 1.5 }}>{metarData.rawOb}</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                      <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}><Thermometer size={20} color="#ef4444" style={{ marginBottom: '0.5rem' }} /><div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>TEMP</div><div style={{ color: '#f8fafc', fontSize: '1.1rem' }}>{metarData.temp !== null ? `${metarData.temp} °C` : 'N/A'}</div></div>
                      <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}><Wind size={20} color="#0ea5e9" style={{ marginBottom: '0.5rem' }} /><div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>VENTO</div><div style={{ color: '#f8fafc', fontSize: '1.1rem' }}>{metarData.wdir !== null ? (metarData.wdir === 'VRB' ? 'VRB' : `${metarData.wdir}°`) : 'N/A'} / {metarData.wspd !== null ? `${metarData.wspd} KT` : 'N/A'}</div></div>
                      <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}><Gauge size={20} color="#10b981" style={{ marginBottom: '0.5rem' }} /><div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>QNH</div><div style={{ color: '#f8fafc', fontSize: '1.1rem' }}>{metarData.altim !== null ? metarData.altim : 'N/A'}</div></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {!isRpSim && effectiveTab === 'pilotos' && (
            <div>
              {showForm && (
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(5px)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
                  onClick={fecharFormulario}
                >
                  <div
                    className="form-modal-content modal-modern"
                    style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '580px', margin: 'auto', maxHeight: '92vh', overflowY: 'auto' }}
                    onClick={e => e.stopPropagation()}
                  >
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: '#0f172a', zIndex: 30 }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.15rem' }}>
                        {editingId ? 'Editar Perfil do Piloto' : 'Cadastrar Novo Piloto'}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); fecharFormulario(); }}
                        className="modal-close-btn"
                        aria-label="Fechar janela"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <form onSubmit={handleSalvarPiloto} style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '145px 1fr' : '1fr', gap: '1rem' }}>
                          <div>
                            <label className="form-label">Posição *</label>
                            <CustomSelect 
                              value={novoPosicao} 
                              onChange={val => setNovoPosicao(val)} 
                              options={[
                                {value: '1', label: '#1 • Líder'},
                                {value: '2', label: '#2 • Ala Dir.'},
                                {value: '3', label: '#3 • Ala Esq.'},
                                {value: '4', label: '#4 • Ferrolho'},
                                {value: '5', label: '#5 • Ala Esq. Ext'},
                                {value: '6', label: '#6 • Ala Dir. Ext'},
                                {value: '7', label: '#7 • Isolado'}
                              ]} 
                              disabled={!canEditPilots} 
                            />
                          </div>
                          <div>
                            <label className="form-label">Nome Completo *</label>
                            <input
                              required
                              type="text"
                              value={novoNome}
                              onChange={e => setNovoNome(e.target.value)}
                              placeholder="Ex: Rodrigo Almeida"
                              className="form-input"
                              disabled={!canEditPilots}
                              style={{ opacity: canEditPilots ? 1 : 0.65 }}
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                          <div>
                            <label className="form-label">Nome de Guerra / Exibição</label>
                            <input
                              type="text"
                              value={novoNomeVisivel}
                              onChange={e => setNovoNomeVisivel(e.target.value)}
                              placeholder="Opcional (usa o nome completo se vazio)"
                              className="form-input"
                            />
                          </div>
                          <div>
                            <label className="form-label">Patente / Função</label>
                            <CustomSelect 
                              value={piPatente} 
                              onChange={val => setPiPatente(val)} 
                              disabled={!canEditPilots} 
                              options={[
                                {value: '', label: 'Piloto (Sem Patente)'},
                                {value: 'Capitão Aviador', label: 'Capitão Aviador'},
                                {value: 'Major Aviador', label: 'Major Aviador'},
                                {value: 'Tenente-Coronel Aviador', label: 'Tenente-Coronel Aviador'},
                                {value: 'Oficial de Relações Públicas', label: 'Oficial de Relações Públicas'}
                              ]} 
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 560 ? '1fr 95px 105px' : '1fr', gap: '1rem' }}>
                          <div>
                            <label className="form-label">Cidade *</label>
                            <input
                              required
                              type="text"
                              value={novaCidade}
                              onChange={e => setNovaCidade(e.target.value)}
                              placeholder="Ex: Pirassununga"
                              className="form-input"
                            />
                          </div>
                          <div>
                            <label className="form-label">UF</label>
                            <CustomSelect searchable value={novaUf} onChange={val => setNovaUf(val)} options={ufsBrasileiros} placeholder="UF" />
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

                        <div>
                          <label className="form-label">Biografia / Perfil do Piloto</label>
                          <textarea
                            className="form-input"
                            rows={4}
                            value={piDescricao}
                            onChange={e => setPiDescricao(e.target.value)}
                            placeholder="Breve apresentação sobre o piloto..."
                            style={{ resize: 'vertical' }}
                          />
                        </div>

                        {canEditPilots && (
                          <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                              <span style={{ color: novoOculto ? '#ef4444' : '#cbd5e1', fontSize: '0.88rem' }}>
                                Ocultar da formação pública (Quadro de Reserva)
                              </span>
                              <div className={`toggle-switch ${novoOculto ? 'active' : ''}`} onClick={() => setNovoOculto(!novoOculto)} style={{ background: novoOculto ? '#ef4444' : '#334155' }} />
                            </div>
                            {novoOculto && (
                              <div style={{ marginTop: '0.85rem' }}>
                                <label className="form-label" style={{ color: '#ef4444' }}>Observação / Motivo *</label>
                                <input
                                  required
                                  type="text"
                                  value={novoJustificativa}
                                  onChange={e => setNovoJustificativa(e.target.value)}
                                  placeholder="Ex: Licença temporária"
                                  className="form-input"
                                  style={{ borderColor: 'rgba(239, 68, 68, 0.35)' }}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                        <button type="button" onClick={fecharFormulario} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>
                          Cancelar
                        </button>
                        <button type="submit" style={{ background: '#0ea5e9', color: '#fff', padding: '0.6rem 1.4rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>
                          Salvar Piloto
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: window.innerWidth > 900 ? 'grid' : 'none', gridTemplateColumns: '1.1fr 2.4fr 2fr 1.2fr', padding: '0 1.25rem 0.6rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <span>Posição</span>
                  <span>Piloto</span>
                  <span>Localidade</span>
                  <span style={{ textAlign: 'right' }}>Ações</span>
                </div>

                {pilotos.map((p) => {
                  const isMyPilot = Boolean(p.userId && currentUserInfo && p.userId === currentUserInfo.uid);
                  const canEdit = canEditPilots || isMyPilot;
                  
                  return (
                    <div key={p.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? '1.1fr 2.4fr 2fr 1.2fr' : '1fr', opacity: p.oculto ? 0.55 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(0,0,0,0.25)', color: '#38bdf8', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', fontSize: '0.95rem' }}>
                          {p.posicao}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{getPosicaoNome(p.posicao)}</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div style={{ color: '#f8fafc', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span>{getPatenteAbbr(p.patente)} {p.nomeVisivel || p.nome}</span>
                          {p.oculto && <span style={{ fontSize: '0.65rem', background: 'rgba(239,68,68,0.18)', color: '#ef4444', padding: '2px 6px', borderRadius: '4px' }}>RESERVA</span>}
                          {p.userId && <span style={{ fontSize: '0.65rem', background: 'rgba(16,185,129,0.12)', color: '#10b981', padding: '2px 6px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}><UserCheck size={11} /> Vinculado</span>}
                        </div>
                        {p.oculto && p.justificativa ? (
                          <span style={{ fontSize: '0.74rem', color: '#ef4444' }}>{p.justificativa}</span>
                        ) : (
                          p.nomeVisivel && p.nomeVisivel !== p.nome && <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{p.nome}</span>
                        )}
                      </div>

                      <div style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapIcon size={14} color="#64748b" />
                        <span>{p.cidade || '--'} {p.uf ? `- ${p.uf}` : ''}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: window.innerWidth > 900 ? 'flex-end' : 'flex-start' }}>
                        {canEdit && (
                          <button type="button" onClick={() => handleEditarPiloto(p)} style={{ background: 'rgba(14,165,233,0.12)', border: 'none', color: '#38bdf8', padding: '0.45rem 0.75rem', borderRadius: '7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.76rem' }}>
                            <Edit2 size={14} /> {isMyPilot && !canEditPilots ? 'Meu Perfil' : 'Editar'}
                          </button>
                        )}
                        {canEditPilots && !isMyPilot && !p.userId && (
                          <button type="button" onClick={() => { setReplacePilot(p); setShowReplaceModal(true); }} title="Vincular conta de utilizador" style={{ background: 'rgba(16,185,129,0.12)', border: 'none', color: '#10b981', padding: '0.45rem 0.6rem', borderRadius: '7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                            <UserPlus size={15} />
                          </button>
                        )}
                        {isAdmin && !isMyPilot && (
                          <button type="button" onClick={() => handleDeletarItem(p.id, 'pilotos', p.nome)} style={{ background: 'rgba(239,68,68,0.12)', border: 'none', color: '#ef4444', padding: '0.45rem 0.6rem', borderRadius: '7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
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

          {!isRpSim && effectiveTab === 'agenda' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(5px)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="form-modal-content modal-modern" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '500px', margin: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.15rem' }}>{editingId ? 'Editar Demonstração' : 'Agendar Demonstração'}</h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>
                    <form onSubmit={handleSalvarAgenda} style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                          <label className="form-label">Cidade / Localidade *</label>
                          <input required type="text" value={agCidade} onChange={e => setAgCidade(e.target.value)} placeholder="Ex: Brasília - DF" className="form-input" />
                        </div>
                        <div>
                          <label className="form-label">Data e Horário *</label>
                          <CustomDateTimePicker value={agDataHoraIso} onChange={(val) => setAgDataHoraIso(val)} />
                        </div>
                        <div>
                          <label className="form-label">Status do Evento</label>
                          <CustomSelect 
                            value={agStatus} 
                            onChange={(val) => setAgStatus(val)} 
                            options={[
                              { value: 'Planejamento', label: 'Previsto (Planejamento)' }, 
                              { value: 'Confirmado', label: 'Confirmado' }, 
                              { value: 'Cancelado', label: 'Cancelado' }
                            ]} 
                          />
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                        <button type="button" onClick={fecharFormulario} disabled={loadingGeocode} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" disabled={loadingGeocode} style={{ background: '#0ea5e9', color: '#fff', padding: '0.6rem 1.4rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Salvar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: window.innerWidth > 900 ? 'grid' : 'none', gridTemplateColumns: canEditAgenda ? '2.5fr 1fr 1fr' : '2.5fr 1fr', padding: '0 1.25rem 0.6rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <span>Local e Data</span>
                  <span>Status</span>
                  {canEditAgenda && <span style={{ textAlign: 'right' }}>Ações</span>}
                </div>
                {agendas.map((a) => (
                  <div key={a.id} className="list-row" style={{ gridTemplateColumns: window.innerWidth > 900 ? (canEditAgenda ? '2.5fr 1fr 1fr' : '2.5fr 1fr') : '1fr' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{a.dataHora}</span>
                      <span style={{ color: '#f8fafc', fontSize: '1rem' }}>{a.cidade}</span>
                    </div>
                    <div>
                      <span style={{ background: a.status === 'Confirmado' ? 'rgba(16,185,129,0.12)' : a.status === 'Cancelado' ? 'rgba(239,68,68,0.12)' : 'rgba(234,179,8,0.12)', color: a.status === 'Confirmado' ? '#10b981' : a.status === 'Cancelado' ? '#ef4444' : '#eab308', padding: '0.28rem 0.65rem', borderRadius: '6px', fontSize: '0.74rem' }}>
                        {a.status === 'Planejamento' ? 'Previsto' : a.status}
                      </span>
                    </div>
                    {canEditAgenda && (
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: window.innerWidth > 900 ? 'flex-end' : 'flex-start' }}>
                        <button type="button" onClick={() => handleEditarAgenda(a)} style={{ background: 'rgba(14,165,233,0.12)', border: 'none', color: '#38bdf8', padding: '0.45rem 0.65rem', borderRadius: '7px', cursor: 'pointer' }}><Edit2 size={14} /></button>
                        {isAdmin && <button type="button" onClick={() => handleDeletarItem(a.id, 'agenda', a.cidade)} style={{ background: 'rgba(239,68,68,0.12)', border: 'none', color: '#ef4444', padding: '0.45rem 0.65rem', borderRadius: '7px', cursor: 'pointer' }}><Trash2 size={14} /></button>}
                      </div>
                    )}
                  </div>
                ))}
                {agendas.length === 0 && (
                  <p style={{ color: '#64748b', padding: '2.5rem', textAlign: 'center' }}>Nenhuma demonstração cadastrada.</p>
                )}
              </div>
            </div>
          )}

          {!isRpSim && effectiveTab === 'videos' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(5px)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="form-modal-content modal-modern" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '500px', margin: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.15rem' }}>{editingId ? 'Editar Vídeo' : 'Adicionar Vídeo'}</h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>
                    <form onSubmit={handleSalvarVideo} style={{ padding: '1.5rem' }}>
                      <div>
                        <label className="form-label">Link do YouTube *</label>
                        <input required type="url" value={vidUrl} onChange={e => setVidUrl(e.target.value)} className="form-input" placeholder="https://www.youtube.com/watch?v=..." />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                        <button type="button" onClick={fecharFormulario} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" style={{ background: '#0ea5e9', color: '#fff', padding: '0.6rem 1.4rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Salvar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                {videos.map(v => (
                  <div key={v.id} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: '#000' }}>
                      <iframe width="100%" height="100%" src={v.url} title="Video" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                    </div>
                    <div style={{ padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <span style={{ color: '#94a3b8', fontSize: '0.78rem', wordBreak: 'break-all' }}>{v.url}</span>
                      {canEditVideo && (
                        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                          <button type="button" onClick={() => { setEditingId(v.id!); setVidUrl(v.url); setShowForm(true); }} style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer', flexGrow: 1 }}><Edit2 size={14} /></button>
                          {isAdmin && <button type="button" onClick={() => handleDeletarItem(v.id, 'videos', 'Vídeo')} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', flexGrow: 1 }}><Trash2 size={14} /></button>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isRpSim && effectiveTab === 'notam' && (
            <div>
              {showForm && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9990, backgroundColor: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(5px)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={fecharFormulario}>
                  <div className="form-modal-content modal-modern" style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '14px', width: '100%', maxWidth: '600px', margin: 'auto' }} onClick={e => e.stopPropagation()}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertOctagon size={18} color="#ef4444" /> {editingId ? 'Editar NOTAM' : 'Publicar NOTAM'}</h3>
                      <button type="button" onClick={fecharFormulario} className="modal-close-btn"><X size={18} /></button>
                    </div>
                    <form onSubmit={handleSalvarNotam} style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div><label className="form-label">Data *</label><CustomDatePicker value={notamData} onChange={(val) => setNotamData(val)} /></div>
                        <div><label className="form-label">Assunto *</label><input required type="text" value={notamTitulo} onChange={e => setNotamTitulo(e.target.value)} className="form-input" style={{ textTransform: 'uppercase', color: '#ef4444' }} /></div>
                        <div><label className="form-label">Mensagem *</label><textarea required value={notamMensagem} onChange={e => setNotamMensagem(e.target.value)} rows={4} className="form-input" style={{ resize: 'none' }} /></div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.25rem' }}>
                        <button type="button" onClick={fecharFormulario} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" style={{ background: '#ef4444', color: '#fff', padding: '0.6rem 1.4rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Emitir</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', maxWidth: '800px' }}>
                {notams.map((n) => (
                  <div key={n.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderLeft: '4px solid #ef4444', borderRadius: '10px', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div><span style={{ color: '#ef4444', fontSize: '0.7rem' }}>NOTAM</span><h4 style={{ margin: '0.25rem 0 0 0', color: '#f8fafc', fontSize: '1.08rem' }}>{n.titulo}</h4></div>
                      <span style={{ background: 'rgba(0,0,0,0.2)', padding: '0.25rem 0.6rem', borderRadius: '6px', color: '#94a3b8', fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.05)' }}>{n.data}</span>
                    </div>
                    <p style={{ color: '#cbd5e1', margin: '0 0 1.35rem 0', lineHeight: 1.55, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{n.mensagem}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.9rem' }}>
                      <span style={{ color: '#64748b', fontSize: '0.75rem' }}>Emitido por {n.autor}</span>
                      {canEditNotam && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button type="button" onClick={() => { setEditingId(n.id!); setNotamTitulo(n.titulo); setNotamMensagem(n.mensagem); setNotamData(n.data); setShowForm(true); }} style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer' }}><Edit2 size={14} /></button>
                          {isAdmin && <button type="button" onClick={() => handleDeletarItem(n.id, 'notams', 'NOTAM')} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={14} /></button>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {!isRpSim && effectiveTab === 'config' && isAdmin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1100px' }}>
              <div className="fs-card" style={{ padding: '2rem' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)', fontSize: '1.2rem' }}>Recursos Públicos</h3>
                <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.86rem', color: '#94a3b8' }}>Controle a visibilidade de formulários e seções na página inicial.</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxWidth: '420px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.22)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: '#f8fafc', fontSize: '0.86rem' }}>Alistamento: <span style={{ color: alistamentoAberto ? '#10b981' : '#94a3b8' }}>{alistamentoAberto ? 'Aberto' : 'Fechado'}</span></span>
                    <div className={`toggle-switch ${alistamentoAberto ? 'active' : ''}`} onClick={handleToggleAlistamento} style={{ transform: 'scale(0.9)' }} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.22)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: '#f8fafc', fontSize: '0.86rem' }}>Solicitar Demonstração: <span style={{ color: solicitacaoAberta ? '#10b981' : '#94a3b8' }}>{solicitacaoAberta ? 'Visível' : 'Oculto'}</span></span>
                    <div className={`toggle-switch ${solicitacaoAberta ? 'active' : ''}`} onClick={handleToggleSolicitacao} style={{ transform: 'scale(0.9)' }} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.22)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ color: '#f8fafc', fontSize: '0.86rem' }}>Seção Notícias (Home): <span style={{ color: mostrarNoticias ? '#10b981' : '#94a3b8' }}>{mostrarNoticias ? 'Visível' : 'Oculta'}</span></span>
                    <div className={`toggle-switch ${mostrarNoticias ? 'active' : ''}`} onClick={handleToggleMostrarNoticias} style={{ transform: 'scale(0.9)' }} />
                  </div>
                </div>
              </div>

              <div className="fs-card" style={{ padding: '2rem' }}>
                <h3 style={{ margin: '0 0 1.25rem 0', color: 'var(--text-main)', fontSize: '1.2rem' }}>Gestão de Acessos</h3>
                <div style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', borderRadius: '12px', border: '1px solid var(--fs-border)' }}>
                  <table className="fs-table" style={{ minWidth: '840px' }}>
                    <thead>
                      <tr>
                        <th>Membro</th>
                        <th>Cargo</th>
                        <th>Permissões</th>
                        <th style={{ textAlign: 'center' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuarios.map(u => {
                        const uRole = u.role?.toLowerCase();
                        return (
                          <tr key={u.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                {u.foto ? <img src={u.foto} alt="Perfil" style={{ width: 38, height: 38, borderRadius: '50%', border: '1px solid var(--fs-border)' }} /> : <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--fs-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fs-blue)' }}><UserCircle size={22}/></div>}
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                  <span style={{ color: 'var(--text-main)', fontSize: '0.94rem', marginBottom: '2px' }}>{u.nome}</span>
                                  <span style={{ color: 'var(--fs-muted)', fontSize: '0.78rem' }}>{u.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <CustomSelect 
                                inline 
                                value={uRole} 
                                onChange={(val) => handleMudarCargo(u.id as string, val)} 
                                options={[
                                  { value: 'admin', label: 'Admin (Total)' }, 
                                  { value: 'piloto', label: 'Piloto' }, 
                                  { value: 'rpsim', label: 'RPSIM (Só A-29 Patch Notes)' },
                                  { value: 'pendente', label: 'Pendente' }
                                ]} 
                                disabled={u.id === currentUserInfo?.id}
                              />
                            </td>
                            <td>
                              {uRole === 'rpsim' ? (
                                <div style={{ padding: '0.8rem 1rem', borderRadius: '10px', background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', color: '#7dd3fc', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <GitCommit size={15} /> Acesso exclusivo a A-29 Patch Notes
                                </div>
                              ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--fs-border)', minWidth: '340px' }}>
                                  <PermissionToggle label="Pub. NOTAM" active={!!u.permissoes?.publicarNotam} onChange={() => handlePermissao(u.id!, 'publicarNotam', !u.permissoes?.publicarNotam)} />
                                  <PermissionToggle label="Pub. Agenda" active={!!u.permissoes?.publicarAgenda} onChange={() => handlePermissao(u.id!, 'publicarAgenda', !u.permissoes?.publicarAgenda)} />
                                  <PermissionToggle label="Pub. Notícias" active={!!u.permissoes?.publicarNoticias} onChange={() => handlePermissao(u.id!, 'publicarNoticias', !u.permissoes?.publicarNoticias)} />
                                  <PermissionToggle label="Ed. Vídeos" active={!!u.permissoes?.editarVideo} onChange={() => handlePermissao(u.id!, 'editarVideo', !u.permissoes?.editarVideo)} />
                                  <PermissionToggle label="Ed. Pilotos" active={!!u.permissoes?.editarUsuarios} onChange={() => handlePermissao(u.id!, 'editarUsuarios', !u.permissoes?.editarUsuarios)} />
                                  <PermissionToggle label="Ed. A-29" active={!!u.permissoes?.editarA29} onChange={() => handlePermissao(u.id!, 'editarA29', !u.permissoes?.editarA29)} />
                                </div>
                              )}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              {u.id !== currentUserInfo?.id && (
                                <button type="button" onClick={() => handleDeletarItem(u.id, 'users', u.nome)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', display: 'inline-flex' }}>
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}