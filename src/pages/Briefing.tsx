"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  doc, onSnapshot, setDoc, collection, deleteDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';

import {
  ArrowLeft, Search, Hand, Circle, Square, MoveUpRight, Pencil, MapPin,
  Undo2, Trash2, Layers, Radio, Users, Shield, Lock, Crosshair, RotateCcw,
  RotateCw, AlertTriangle, Map as MapIcon, Compass, FileText, ExternalLink, X, Navigation, Check
} from 'lucide-react';

import logoImage from '../images/logo.svg';
import faviconImage from '../images/favicon.png';

type DrawTool = 'pan' | 'rotate' | 'laser' | 'route' | 'arrow' | 'circle' | 'rect' | 'free' | 'pin';
type ChartViewMode = 'sat' | 'vfr';

interface TacticalShape {
  id: string;
  type: Exclude<DrawTool, 'pan' | 'rotate' | 'laser'>;
  color: string;
  start?: { lat: number; lng: number };
  end?: { lat: number; lng: number };
  points?: { lat: number; lng: number }[];
  label?: string;
}

interface BriefingRoomState {
  presenterUid: string | null;
  presenterName: string | null;
  center: { lat: number; lng: number };
  zoom: number;
  bearing: number;
  pitch: number;
  viewMode: ChartViewMode;
  deceaAirspaceOverlay: boolean;
  vfrRoutesOverlay: boolean;
  activeIcao: string;
  shapes: TacticalShape[];
  laser?: { lat: number; lng: number; active: boolean } | null;
  updatedAt: number;
}

interface UsuarioBriefing {
  uid: string;
  nome: string;
  email: string;
  foto?: string;
  role: string;
  status?: string;
}

interface PresenceMember {
  uid: string;
  nome: string;
  foto?: string;
  lastSeen: number;
}

const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;
const INACTIVITY_WARN_MS = 14 * 60 * 1000;
const MAG_VAR_BR_DEFAULT = -21; // Declinação magnética média centro-sul Brasil (~21°W)
const A29_CRUISE_KT = 240;

interface AerodromoInfo {
  lat: number;
  lng: number;
  nome: string;
  twr: string;
  elev: string;
  rwyHeading?: number; // Rumo verdadeiro aproximado da pista principal para vetor de eixo
  rwyLabel?: string;
  hasCtr?: boolean;
}

const AERODROMOS_BR: Record<string, AerodromoInfo> = {
  SBYS: { lat: -21.9844, lng: -47.3381, nome: 'Pirassununga - AFA', twr: '118.300 / 122.400', elev: '1965 FT', rwyHeading: 2, rwyLabel: '02/20', hasCtr: true },
  SDSC: { lat: -21.8764, lng: -47.9033, nome: 'São Carlos', twr: '130.550 (AFIS)', elev: '2650 FT', rwyHeading: 2, rwyLabel: '02/20' },
  SBRP: { lat: -21.1364, lng: -47.7767, nome: 'Ribeirão Preto', twr: '118.050', elev: '1807 FT', rwyHeading: 338, rwyLabel: '18/36', hasCtr: true },
  SBAQ: { lat: -21.8120, lng: -48.1330, nome: 'Araraquara', twr: '131.150 (AFIS)', elev: '2334 FT', rwyHeading: 330, rwyLabel: '17/35' },
  SBBU: { lat: -22.1578, lng: -49.0683, nome: 'Bauru - Arealva', twr: '130.700 (AFIS)', elev: '1962 FT', rwyHeading: 332, rwyLabel: '17/35' },
  SBKP: { lat: -23.0069, lng: -47.1344, nome: 'Campinas - Viracopos', twr: '118.250', elev: '2170 FT', rwyHeading: 130, rwyLabel: '15/33', hasCtr: true },
  SBSJ: { lat: -23.2289, lng: -45.8628, nome: 'São José dos Campos', twr: '118.500', elev: '2120 FT', rwyHeading: 132, rwyLabel: '15/33', hasCtr: true },
  SBGW: { lat: -22.7917, lng: -45.2044, nome: 'Guaratinguetá - EEAR', twr: '118.100', elev: '1761 FT', rwyHeading: 2, rwyLabel: '02/20', hasCtr: true },
  SBBR: { lat: -15.8711, lng: -47.9186, nome: 'Brasília', twr: '118.100', elev: '3497 FT', rwyHeading: 88, rwyLabel: '11/29', hasCtr: true },
  SBAN: { lat: -16.2292, lng: -48.9644, nome: 'Anápolis - ALA 2', twr: '118.300', elev: '3730 FT', rwyHeading: 40, rwyLabel: '06/24', hasCtr: true },
  SBGO: { lat: -16.6320, lng: -49.2206, nome: 'Goiânia', twr: '118.700', elev: '2450 FT', rwyHeading: 118, rwyLabel: '14/32', hasCtr: true },
  SBRJ: { lat: -22.9105, lng: -43.1631, nome: 'Santos Dumont - RJ', twr: '118.700', elev: '11 FT', rwyHeading: 358, rwyLabel: '02/20', hasCtr: true },
  SBGL: { lat: -22.8100, lng: -43.2506, nome: 'Galeão - RJ', twr: '118.000', elev: '28 FT', rwyHeading: 78, rwyLabel: '10/28', hasCtr: true },
  SBAF: { lat: -22.8753, lng: -43.3847, nome: 'Campo dos Afonsos - RJ', twr: '118.300', elev: '110 FT', rwyHeading: 65, rwyLabel: '09/27' },
  SBSC: { lat: -22.9322, lng: -43.7192, nome: 'Santa Cruz - ALA 12', twr: '118.800', elev: '10 FT', rwyHeading: 28, rwyLabel: '05/23', hasCtr: true },
  SBSP: { lat: -23.6261, lng: -46.6564, nome: 'Congonhas - SP', twr: '118.050', elev: '2631 FT', rwyHeading: 148, rwyLabel: '17/35', hasCtr: true },
  SBMT: { lat: -23.5092, lng: -46.6378, nome: 'Campo de Marte - SP', twr: '118.700', elev: '2371 FT', rwyHeading: 100, rwyLabel: '12/30' },
  SBGR: { lat: -23.4356, lng: -46.4731, nome: 'Guarulhos - SP', twr: '118.400', elev: '2461 FT', rwyHeading: 73, rwyLabel: '10/28', hasCtr: true },
  SBUL: { lat: -18.8836, lng: -48.2253, nome: 'Uberlândia - MG', twr: '118.550', elev: '3094 FT', rwyHeading: 18, rwyLabel: '04/22', hasCtr: true },
  SBUR: { lat: -19.7647, lng: -47.9661, nome: 'Uberaba - MG', twr: '118.850', elev: '2654 FT', rwyHeading: 148, rwyLabel: '17/35', hasCtr: true },
  SBBH: { lat: -19.8519, lng: -43.9506, nome: 'Pampulha - MG', twr: '118.000', elev: '2589 FT', rwyHeading: 108, rwyLabel: '13/31', hasCtr: true },
  SBCF: { lat: -19.6244, lng: -43.9719, nome: 'Confins - MG', twr: '118.200', elev: '2715 FT', rwyHeading: 138, rwyLabel: '16/34', hasCtr: true },
  SBLS: { lat: -19.6611, lng: -43.8967, nome: 'Lagoa Santa - PAMA-LS', twr: '118.600', elev: '2795 FT', rwyHeading: 95, rwyLabel: '12/30' },
  SBBI: { lat: -25.4050, lng: -49.2336, nome: 'Bacacheri - PR', twr: '118.700', elev: '3057 FT', rwyHeading: 160, rwyLabel: '18/36' },
  SBCT: { lat: -25.5285, lng: -49.1758, nome: 'Afonso Pena - PR', twr: '118.550', elev: '2988 FT', rwyHeading: 132, rwyLabel: '15/33', hasCtr: true },
  SBFL: { lat: -27.6703, lng: -48.5525, nome: 'Florianópolis - SC', twr: '118.700', elev: '19 FT', rwyHeading: 122, rwyLabel: '14/32', hasCtr: true },
  SBPA: { lat: -29.9944, lng: -51.1714, nome: 'Salgado Filho - RS', twr: '118.100', elev: '11 FT', rwyHeading: 95, rwyLabel: '11/29', hasCtr: true },
  SBCO: { lat: -29.9458, lng: -51.1444, nome: 'Canoas - ALA 3', twr: '118.500', elev: '26 FT', rwyHeading: 102, rwyLabel: '12/30', hasCtr: true },
  SBSM: { lat: -29.7114, lng: -53.6881, nome: 'Santa Maria - ALA 4', twr: '118.300', elev: '287 FT', rwyHeading: 95, rwyLabel: '11/29', hasCtr: true },
  SBCG: { lat: -20.4686, lng: -54.6725, nome: 'Campo Grande - ALA 5', twr: '118.100', elev: '1833 FT', rwyHeading: 42, rwyLabel: '06/24', hasCtr: true },
  SBFZ: { lat: -3.7763, lng: -38.5326, nome: 'Fortaleza - CE', twr: '118.100', elev: '82 FT', rwyHeading: 108, rwyLabel: '13/31', hasCtr: true },
  SBNT: { lat: -5.9114, lng: -35.2478, nome: 'Parnamirim / Natal - ALA 10', twr: '118.200', elev: '169 FT', rwyHeading: 138, rwyLabel: '16/34', hasCtr: true },
  SBRF: { lat: -8.1264, lng: -34.9236, nome: 'Recife - PE', twr: '118.350', elev: '33 FT', rwyHeading: 158, rwyLabel: '18/36', hasCtr: true },
  SBSV: { lat: -12.9086, lng: -38.3225, nome: 'Salvador - BA', twr: '118.500', elev: '64 FT', rwyHeading: 78, rwyLabel: '10/28', hasCtr: true },
  SBMN: { lat: -3.1461, lng: -59.9864, nome: 'Ponta Pelada - ALA 8', twr: '118.300', elev: '267 FT', rwyHeading: 75, rwyLabel: '09/27', hasCtr: true },
  SBBE: { lat: -1.3792, lng: -48.4764, nome: 'Belém - ALA 9', twr: '118.100', elev: '54 FT', rwyHeading: 42, rwyLabel: '06/24', hasCtr: true },
};

// Rotas / Corredores Visuais (REA) e Troncos VFR pré-mapeados entre as principais bases
const VFR_CORRIDOR_PAIRS: [string, string, string][] = [
  ['SBUR', 'SBUL', 'ROTA VFR TRIÂNGULO'],
  ['SBUL', 'SBGO', 'ROTA VFR NORTE'],
  ['SBGO', 'SBAN', 'REA ANÁPOLIS'],
  ['SBAN', 'SBBR', 'REA BRASÍLIA'],
  ['SBUR', 'SBRP', 'ROTA VFR ANHANGUERA'],
  ['SBRP', 'SBYS', 'CORREDOR AFA NORTE'],
  ['SBYS', 'SDSC', 'REA SÃO CARLOS'],
  ['SDSC', 'SBAQ', 'REA ARARAQUARA'],
  ['SBAQ', 'SBBU', 'ROTA VFR CENTRO-OESTE'],
  ['SBYS', 'SBKP', 'CORREDOR CAMPINAS'],
  ['SBKP', 'SBMT', 'REA ANHANGUERA SP'],
  ['SBMT', 'SBSJ', 'REA VALE DO PARAÍBA'],
  ['SBSJ', 'SBGW', 'CORREDOR EEAR'],
  ['SBGW', 'SBSC', 'ROTA VFR LITORAL'],
  ['SBSC', 'SBAF', 'REA AFONSOS'],
  ['SBAF', 'SBRJ', 'REA GUANABARA'],
  ['SBBI', 'SBFL', 'ROTA VFR SUL LITORAL'],
  ['SBFL', 'SBCO', 'ROTA VFR GAÚCHA'],
  ['SBBH', 'SBLS', 'REA LAGOA SANTA'],
];

const getDistanceMeters = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const getTrueBearing = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLon = toRad(b.lng - a.lng);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
};

const getMagneticHeading = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const trueBrg = getTrueBearing(a, b);
  const mag = Math.round((trueBrg - MAG_VAR_BR_DEFAULT + 360) % 360);
  return String(mag === 0 ? 360 : mag).padStart(3, '0');
};

const projectPointNm = (lat: number, lng: number, bearingDeg: number, distNm: number): [number, number] => {
  const distKm = distNm * 1.852;
  const rad = (bearingDeg * Math.PI) / 180;
  const dLat = (distKm * Math.cos(rad)) / 110.574;
  const dLng = (distKm * Math.sin(rad)) / (111.320 * Math.cos((lat * Math.PI) / 180));
  return [Number((lng + dLng).toFixed(5)), Number((lat + dLat).toFixed(5))];
};

const makeCircleCoords = (lat: number, lng: number, radiusNm: number, steps = 56): [number, number][] => {
  const coords: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    coords.push(projectPointNm(lat, lng, (i / steps) * 360, radiusNm));
  }
  return coords;
};

const buildBuiltinBrazilianAirspaceGeoJSON = () => {
  const features: any[] = [];

  Object.entries(AERODROMOS_BR).forEach(([icao, info]) => {
    features.push({
      type: 'Feature',
      properties: {
        kind: 'aerodrome',
        icao,
        label: `${icao} • TWR ${info.twr}`,
        subtitle: `${info.nome} (${info.elev})`,
      },
      geometry: { type: 'Point', coordinates: [info.lng, info.lat] },
    });

    // ATZ (5 NM)
    features.push({
      type: 'Feature',
      properties: { kind: 'atz', label: `ATZ ${icao}` },
      geometry: { type: 'Polygon', coordinates: [makeCircleCoords(info.lat, info.lng, 5)] },
    });

    // CTR (12.5 NM)
    if (info.hasCtr) {
      features.push({
        type: 'Feature',
        properties: { kind: 'ctr', label: `CTR ${icao}` },
        geometry: { type: 'Polygon', coordinates: [makeCircleCoords(info.lat, info.lng, 12.5)] },
      });
    }

    // Vetor Estendido de Eixo de Pista / Final (7.5 NM para cada cabeceira)
    if (info.rwyHeading !== undefined) {
      const pA = projectPointNm(info.lat, info.lng, info.rwyHeading, 7.5);
      const pB = projectPointNm(info.lat, info.lng, (info.rwyHeading + 180) % 360, 7.5);
      features.push({
        type: 'Feature',
        properties: {
          kind: 'rwy_vector',
          icao,
          label: `EIXO RWY ${info.rwyLabel || ''}`,
        },
        geometry: { type: 'LineString', coordinates: [pB, [info.lng, info.lat], pA] },
      });

      // Portões Visuais de Entrada / Saída VFR na borda da ATZ (N, S, E, W a 5 NM)
      [
        { dir: 'GATE N', brg: 0 },
        { dir: 'GATE E', brg: 90 },
        { dir: 'GATE S', brg: 180 },
        { dir: 'GATE W', brg: 270 },
      ].forEach((g) => {
        const gp = projectPointNm(info.lat, info.lng, g.brg, 5);
        features.push({
          type: 'Feature',
          properties: { kind: 'vfr_gate', icao, label: `${g.dir}` },
          geometry: { type: 'Point', coordinates: gp },
        });
      });
    }
  });

  // Rotas e Corredores Visuais (REA / Troncos VFR) com Proa Magnética e Distância NM
  VFR_CORRIDOR_PAIRS.forEach(([fromCode, toCode, corridorName]) => {
    const a = AERODROMOS_BR[fromCode];
    const b = AERODROMOS_BR[toCode];
    if (!a || !b) return;
    const distNm = (getDistanceMeters(a, b) / 1852).toFixed(0);
    const mag = getMagneticHeading(a, b);
    const midLat = (a.lat + b.lat) / 2;
    const midLng = (a.lng + b.lng) / 2;

    features.push({
      type: 'Feature',
      properties: {
        kind: 'vfr_route',
        name: corridorName,
        legInfo: `${mag}°M • ${distNm} NM`,
        midLat,
        midLng,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [a.lng, a.lat],
          [b.lng, b.lat],
        ],
      },
    });
  });

  // Setores Restritos Militares / Acrobacia (SBR / SBP)
  const restrictedZones = [
    { code: 'SBR-404 (AFA SETOR W • ACROBACIA)', lat: -21.96, lng: -47.56, nm: 10 },
    { code: 'SBR-405 (AFA SETOR E • INSTRUÇÃO)', lat: -21.99, lng: -47.12, nm: 10 },
    { code: 'SBR-406 (AFA SETOR N • MANOBRAS)', lat: -21.72, lng: -47.34, nm: 9.5 },
    { code: 'SBP-401 (ÁREA PROIBIDA)', lat: -23.38, lng: -47.62, nm: 5 },
    { code: 'SBR-308 (TREINAMENTO MILITAR RJ)', lat: -22.98, lng: -43.82, nm: 8.5 },
    { code: 'SBR-612 (SETOR MILITAR ALA 2)', lat: -16.12, lng: -49.18, nm: 11 },
  ];

  restrictedZones.forEach((rz) => {
    features.push({
      type: 'Feature',
      properties: { kind: 'restricted', label: rz.code },
      geometry: { type: 'Polygon', coordinates: [makeCircleCoords(rz.lat, rz.lng, rz.nm)] },
    });
  });

  return { type: 'FeatureCollection', features };
};

const BUILTIN_AIRSPACE_GEOJSON = buildBuiltinBrazilianAirspaceGeoJSON();
const PUBLIC_TRACON_GEOJSON_URL = 'https://raw.githubusercontent.com/vatsimnetwork/simaware-tracon-project/main/Boundaries.geojson';

const getMapboxToken = (): string => (process.env.REACT_APP_MAPBOX_TOKEN || '').trim();
const getOpenAipKey = (): string => (process.env.REACT_APP_OPENAIP_KEY || '').trim();

const buildMapStyle = (
  viewMode: ChartViewMode,
  mapboxToken: string,
  showAirspaceOverlay: boolean,
  showVfrRoutesOverlay: boolean,
  openAipKey: string,
  externalTraconGeoJson: any | null
) => {
  const hasValidMb = Boolean(mapboxToken && mapboxToken.startsWith('pk.'));
  const sources: Record<string, any> = {};
  const layers: any[] = [];
  const isLightBg = viewMode === 'vfr';

  // 1. MAPA BASE: Mapa Visual (Satélite) vs Carta Visual VFR (Topográfica)
  if (viewMode === 'sat') {
    sources['esri-sat'] = {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
    };
    layers.push({ id: 'esri-sat-layer', type: 'raster', source: 'esri-sat', minzoom: 0, maxzoom: 22 });

    if (hasValidMb) {
      sources['mapbox-sat'] = {
        type: 'raster',
        tiles: [`https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=${mapboxToken}`],
        tileSize: 512,
        maxzoom: 19,
      };
      layers.push({ id: 'mapbox-sat-layer', type: 'raster', source: 'mapbox-sat', minzoom: 0, maxzoom: 22 });
    }

    sources['esri-labels'] = {
      type: 'raster',
      tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
    };
    layers.push({ id: 'labels-layer', type: 'raster', source: 'esri-labels', minzoom: 0, maxzoom: 22 });
  } else {
    sources['esri-vfr-topo'] = {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
    };
    layers.push({
      id: 'esri-vfr-topo-layer',
      type: 'raster',
      source: 'esri-vfr-topo',
      minzoom: 0,
      maxzoom: 22,
      paint: { 'raster-contrast': 0.08, 'raster-saturation': -0.08 },
    });
  }

  sources['br-airspace'] = { type: 'geojson', data: BUILTIN_AIRSPACE_GEOJSON };

  // 2. ESPAÇOS AÉREOS: TMA, CTR, ATZ (Torre) e Áreas Restritas (SBR/SBP)
  if (showAirspaceOverlay || viewMode === 'vfr') {
    if (externalTraconGeoJson) {
      sources['public-tracon'] = { type: 'geojson', data: externalTraconGeoJson };
      layers.push({
        id: 'tracon-fill',
        type: 'fill',
        source: 'public-tracon',
        paint: {
          'fill-color': isLightBg ? '#0284c7' : '#38bdf8',
          'fill-opacity': 0.05,
        },
      });
      layers.push({
        id: 'tracon-line',
        type: 'line',
        source: 'public-tracon',
        paint: {
          'line-color': isLightBg ? '#0369a1' : '#38bdf8',
          'line-width': 1.5,
          'line-opacity': 0.7,
        },
      });
    }

    layers.push({
      id: 'br-ctr-fill',
      type: 'fill',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'ctr'],
      paint: { 'fill-color': '#0ea5e9', 'fill-opacity': isLightBg ? 0.08 : 0.07 },
    });
    layers.push({
      id: 'br-ctr-line',
      type: 'line',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'ctr'],
      paint: {
        'line-color': isLightBg ? '#0369a1' : '#38bdf8',
        'line-width': 1.8,
        'line-dasharray': [5, 3],
      },
    });

    layers.push({
      id: 'br-atz-fill',
      type: 'fill',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'atz'],
      paint: { 'fill-color': '#eab308', 'fill-opacity': isLightBg ? 0.12 : 0.1 },
    });
    layers.push({
      id: 'br-atz-line',
      type: 'line',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'atz'],
      paint: {
        'line-color': isLightBg ? '#b45309' : '#fde047',
        'line-width': 2,
        'line-dasharray': [3, 2],
      },
    });

    layers.push({
      id: 'br-restricted-fill',
      type: 'fill',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'restricted'],
      paint: { 'fill-color': '#ef4444', 'fill-opacity': isLightBg ? 0.16 : 0.14 },
    });
    layers.push({
      id: 'br-restricted-line',
      type: 'line',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'restricted'],
      paint: { 'line-color': '#ef4444', 'line-width': 2.2 },
    });

    if (openAipKey) {
      sources['openaip-airspace'] = {
        type: 'raster',
        tiles: [`https://api.tiles.openaip.net/api/data/openaip/{z}/{x}/{y}.png?apiKey=${openAipKey}`],
        tileSize: 256,
        maxzoom: 16,
      };
      layers.push({
        id: 'openaip-airspace-layer',
        type: 'raster',
        source: 'openaip-airspace',
        minzoom: 3,
        maxzoom: 18,
        paint: { 'raster-opacity': 0.92 },
      });
    }
  }

  // 3. ROTAS VISUAIS VFR (REA), PORTÕES ATZ E VETORES ESTENDIDOS DE PISTA
  if (showVfrRoutesOverlay) {
    // Corredores e Rotas Visuais VFR (Magenta Aeronáutico padrão carta VFR)
    layers.push({
      id: 'br-vfr-routes-line',
      type: 'line',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'vfr_route'],
      paint: {
        'line-color': isLightBg ? '#9333ea' : '#e879f9',
        'line-width': 2.4,
        'line-dasharray': [6, 3],
        'line-opacity': 0.88,
      },
    });

    // Vetores Estendidos de Eixo de Pista / Final (Verde / Ciano Tático)
    layers.push({
      id: 'br-rwy-vector-line',
      type: 'line',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'rwy_vector'],
      minzoom: 8.5,
      paint: {
        'line-color': isLightBg ? '#059669' : '#10b981',
        'line-width': 2.5,
        'line-dasharray': [2, 2],
      },
    });

    // Portões de Entrada/Saída VFR na borda da ATZ (Triângulos/Pontos de Reporte)
    layers.push({
      id: 'br-vfr-gates-circle',
      type: 'circle',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'vfr_gate'],
      minzoom: 9.8,
      paint: {
        'circle-radius': 4,
        'circle-color': isLightBg ? '#9333ea' : '#f0abfc',
        'circle-stroke-width': 1.5,
        'circle-stroke-color': '#0b1120',
      },
    });
  }

  // Pontos de Aeródromo sempre visíveis quando qualquer camada tática estiver ativa
  if (showAirspaceOverlay || showVfrRoutesOverlay || viewMode === 'vfr') {
    layers.push({
      id: 'br-aerodrome-circle',
      type: 'circle',
      source: 'br-airspace',
      filter: ['==', ['get', 'kind'], 'aerodrome'],
      paint: {
        'circle-radius': 5.5,
        'circle-color': isLightBg ? '#0369a1' : '#38bdf8',
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    });
  }

  return { version: 8, sources, layers };
};

const DRAW_COLORS = ['#eab308', '#e879f9', '#38bdf8', '#ef4444', '#10b981', '#ffffff'];

const normalizeHeading = (bearing: number) => {
  const mod = Math.round(((bearing % 360) + 360) % 360);
  return String(mod === 0 ? 360 : mod).padStart(3, '0');
};

const DEFAULT_ROOM_STATE: BriefingRoomState = {
  presenterUid: null,
  presenterName: null,
  center: { lat: -19.7647, lng: -47.9661 },
  zoom: 10.5,
  bearing: 0,
  pitch: 0,
  viewMode: 'vfr',
  deceaAirspaceOverlay: true,
  vfrRoutesOverlay: true,
  activeIcao: 'SBUR',
  shapes: [],
  laser: null,
  updatedAt: 0,
};

export default function Briefing() {
  const navigate = useNavigate();
  const mapboxToken = getMapboxToken();
  const openAipKey = getOpenAipKey();

  const [currentUser, setCurrentUser] = useState<UsuarioBriefing | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [roomState, setRoomState] = useState<BriefingRoomState>(DEFAULT_ROOM_STATE);
  const [onlineMembers, setOnlineMembers] = useState<PresenceMember[]>([]);

  const [mapEngineReady, setMapEngineReady] = useState(false);
  const [traconGeoJson, setTraconGeoJson] = useState<any | null>(null);

  const [activeTool, setActiveTool] = useState<DrawTool>('pan');
  const [strokeColor, setStrokeColor] = useState<string>('#eab308');
  const [pinLabelInput, setPinLabelInput] = useState('WPT 1');
  const [draftShape, setDraftShape] = useState<TacticalShape | null>(null);
  const [routeHoverPt, setRouteHoverPt] = useState<{ lat: number; lng: number } | null>(null);
  const [liveBearing, setLiveBearing] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchingLoc, setSearchingLoc] = useState(false);
  const [chartsDrawerOpen, setChartsDrawerOpen] = useState(false);
  const [icaoInput, setIcaoInput] = useState('SBUR');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [idleWarning, setIdleWarning] = useState(false);

  const mapDivRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const navControlRef = useRef<any>(null);
  const currentStyleSigRef = useRef<string>('');
  const applyingRemoteMapMove = useRef(false);
  const lastLaserSyncRef = useRef(0);
  const lastMoveSyncRef = useRef(0);
  const rotateDragRef = useRef<{ active: boolean; startX: number; startY: number; startBearing: number; startPitch: number } | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const isPresenterRef = useRef<boolean>(false);
  const sessionExpiredRef = useRef<boolean>(false);

  const isPresenter = Boolean(currentUser && roomState.presenterUid === currentUser.uid);
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';

  useEffect(() => {
    isPresenterRef.current = isPresenter;
  }, [isPresenter]);

  useEffect(() => {
    if (roomState.activeIcao) setIcaoInput(roomState.activeIcao);
  }, [roomState.activeIcao]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const pushRoomPatch = useCallback(async (patch: Partial<BriefingRoomState>) => {
    try {
      await setDoc(
        doc(db, 'briefing', 'sala_principal'),
        { ...patch, updatedAt: Date.now() },
        { merge: true }
      );
    } catch (err) {
      console.error('Erro ao sincronizar briefing:', err);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(PUBLIC_TRACON_GEOJSON_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (!cancelled && data) setTraconGeoJson(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if ((window as any).maplibregl) {
      setMapEngineReady(true);
      return;
    }

    if (!document.getElementById('maplibre-gl-css-cdn')) {
      const link = document.createElement('link');
      link.id = 'maplibre-gl-css-cdn';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css';
      document.head.appendChild(link);
    }

    const existing = document.getElementById('maplibre-gl-js-cdn') as HTMLScriptElement | null;
    if (existing) {
      if ((window as any).maplibregl) setMapEngineReady(true);
      else existing.addEventListener('load', () => setMapEngineReady(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'maplibre-gl-js-cdn';
    script.src = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js';
    script.async = true;
    script.onload = () => setMapEngineReady(true);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    document.title = "Sala de Briefing | Workspace EDAFS";
    let fav = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!fav) {
      fav = document.createElement('link');
      fav.rel = 'icon';
      document.head.appendChild(fav);
    }
    fav.href = faviconImage;

    let unsubUser = () => {};
    const unsubAuth = auth.onAuthStateChanged((user) => {
      unsubUser();
      if (!user) {
        navigate('/login');
      } else {
        unsubUser = onSnapshot(doc(db, 'users', user.uid), (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            setCurrentUser({
              uid: user.uid,
              nome: data.nome || 'Piloto',
              email: data.email || '',
              foto: data.foto || '',
              role: data.role || 'pendente',
              status: data.status || 'pendente',
            });
            setAuthChecked(true);
          } else {
            navigate('/login');
          }
        });
      }
    });

    return () => {
      unsubUser();
      unsubAuth();
    };
  }, [navigate]);

  useEffect(() => {
    if (!currentUser || currentUser.status !== 'ativo' || currentUser.role?.toLowerCase() === 'rpsim') {
      return;
    }

    lastActivityRef.current = Date.now();
    sessionExpiredRef.current = false;

    const registerActivity = () => {
      lastActivityRef.current = Date.now();
      setIdleWarning((prev) => (prev ? false : prev));
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'click',
    ];

    activityEvents.forEach((evt) => window.addEventListener(evt, registerActivity, { passive: true }));

    const idleCheckInterval = setInterval(async () => {
      if (sessionExpiredRef.current) return;
      const elapsed = Date.now() - lastActivityRef.current;

      if (elapsed >= INACTIVITY_LIMIT_MS) {
        sessionExpiredRef.current = true;
        clearInterval(idleCheckInterval);

        try {
          if (isPresenterRef.current) {
            await setDoc(
              doc(db, 'briefing', 'sala_principal'),
              { presenterUid: null, presenterName: null, laser: null, updatedAt: Date.now() },
              { merge: true }
            );
          }
          await deleteDoc(doc(db, 'briefing_presenca', currentUser.uid)).catch(() => {});
        } catch (err) {
          console.error('Erro ao encerrar sessão por inatividade:', err);
        }

        navigate('/intranet', { replace: true });
      } else if (elapsed >= INACTIVITY_WARN_MS) {
        setIdleWarning(true);
      }
    }, 5000);

    return () => {
      clearInterval(idleCheckInterval);
      activityEvents.forEach((evt) => window.removeEventListener(evt, registerActivity));
    };
  }, [currentUser, navigate]);

  useEffect(() => {
    if (!currentUser || currentUser.status !== 'ativo' || currentUser.role?.toLowerCase() === 'rpsim') {
      return;
    }

    const presenceRef = doc(db, 'briefing_presenca', currentUser.uid);
    const updatePresence = () => {
      if (sessionExpiredRef.current) return;
      setDoc(presenceRef, {
        uid: currentUser.uid,
        nome: currentUser.nome,
        foto: currentUser.foto || '',
        lastSeen: Date.now(),
      }, { merge: true }).catch(() => {});
    };

    updatePresence();
    const heartbeat = setInterval(updatePresence, 25000);

    const releaseIfPresenter = () => {
      if (isPresenterRef.current) {
        setDoc(
          doc(db, 'briefing', 'sala_principal'),
          { presenterUid: null, presenterName: null, laser: null, updatedAt: Date.now() },
          { merge: true }
        ).catch(() => {});
      }
      deleteDoc(presenceRef).catch(() => {});
    };

    window.addEventListener('beforeunload', releaseIfPresenter);

    const unsubPresence = onSnapshot(collection(db, 'briefing_presenca'), (snap) => {
      const now = Date.now();
      const list: PresenceMember[] = [];
      snap.forEach((d) => {
        const item = d.data() as PresenceMember;
        if (now - (item.lastSeen || 0) < 70000) list.push(item);
      });
      setOnlineMembers(list);
    });

    const unsubRoom = onSnapshot(doc(db, 'briefing', 'sala_principal'), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as any;
        const safeMode: ChartViewMode = data.viewMode === 'vfr' ? 'vfr' : 'sat';

        setRoomState({
          presenterUid: data.presenterUid ?? null,
          presenterName: data.presenterName ?? null,
          center: data.center ?? DEFAULT_ROOM_STATE.center,
          zoom: data.zoom ?? DEFAULT_ROOM_STATE.zoom,
          bearing: data.bearing ?? 0,
          pitch: data.pitch ?? 0,
          viewMode: safeMode,
          deceaAirspaceOverlay: data.deceaAirspaceOverlay !== undefined ? data.deceaAirspaceOverlay : true,
          vfrRoutesOverlay: data.vfrRoutesOverlay !== undefined ? data.vfrRoutesOverlay : true,
          activeIcao: data.activeIcao ?? 'SBUR',
          shapes: Array.isArray(data.shapes) ? data.shapes : [],
          laser: data.laser ?? null,
          updatedAt: data.updatedAt ?? 0,
        });
      } else {
        setDoc(doc(db, 'briefing', 'sala_principal'), DEFAULT_ROOM_STATE, { merge: true }).catch(() => {});
      }
    });

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('beforeunload', releaseIfPresenter);
      releaseIfPresenter();
      unsubPresence();
      unsubRoom();
    };
  }, [currentUser]);

  useEffect(() => {
    if (!roomState.presenterUid || isPresenter) return;
    const presenterStillOnline = onlineMembers.some((m) => m.uid === roomState.presenterUid);
    const staleRoom = roomState.updatedAt > 0 && Date.now() - roomState.updatedAt >= INACTIVITY_LIMIT_MS;

    if (!presenterStillOnline && staleRoom) {
      pushRoomPatch({ presenterUid: null, presenterName: null, laser: null });
    }
  }, [roomState.presenterUid, roomState.updatedAt, onlineMembers, isPresenter, pushRoomPatch]);

  // Finaliza rota multi-waypoint caso o usuário aperte Enter/Escape ou troque de ferramenta
  const commitActiveRouteDraft = useCallback(() => {
    if (draftShape && draftShape.type === 'route' && draftShape.points && draftShape.points.length >= 2) {
      pushRoomPatch({ shapes: [...roomState.shapes, draftShape] });
    }
    setDraftShape(null);
    setRouteHoverPt(null);
  }, [draftShape, roomState.shapes, pushRoomPatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isPresenter) return;
      if (draftShape?.type === 'route' && (e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        commitActiveRouteDraft();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPresenter, draftShape, commitActiveRouteDraft]);

  const redrawCanvas = useCallback(() => {
    const map = mapInstanceRef.current;
    const canvas = canvasRef.current;
    if (!map || !canvas) return;

    const parentRect = canvas.parentElement?.getBoundingClientRect();
    if (parentRect && (canvas.width !== Math.floor(parentRect.width) || canvas.height !== Math.floor(parentRect.height))) {
      canvas.width = Math.floor(parentRect.width);
      canvas.height = Math.floor(parentRect.height);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const z = map.getZoom();
    const showAirspaceLabels = roomState.deceaAirspaceOverlay || roomState.viewMode === 'vfr';

    // 1. Etiquetas das Rotas VFR pré-mapeadas (Proa Magnética + Distância NM)
    if (roomState.vfrRoutesOverlay && z >= 7.2) {
      BUILTIN_AIRSPACE_GEOJSON.features.forEach((feat: any) => {
        if (feat.properties.kind === 'vfr_route') {
          const pt = map.project([feat.properties.midLng, feat.properties.midLat]);
          if (pt.x < -80 || pt.x > canvas.width + 80 || pt.y < -40 || pt.y > canvas.height + 40) return;

          const label = z >= 8.8 ? `${feat.properties.name} (${feat.properties.legInfo})` : feat.properties.legInfo;
          ctx.save();
          ctx.font = '10px Regular, sans-serif';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(24, 10, 36, 0.88)';
          ctx.fillRect(pt.x - tw / 2 - 6, pt.y - 9, tw + 12, 18);
          ctx.strokeStyle = 'rgba(232, 121, 249, 0.6)';
          ctx.lineWidth = 1;
          ctx.strokeRect(pt.x - tw / 2 - 6, pt.y - 9, tw + 12, 18);
          ctx.fillStyle = '#f0abfc';
          ctx.fillText(label, pt.x - tw / 2, pt.y + 3.5);
          ctx.restore();
        } else if (feat.properties.kind === 'vfr_gate' && z >= 10.3) {
          const [lng, lat] = feat.geometry.coordinates;
          const pt = map.project([lng, lat]);
          if (pt.x < -40 || pt.x > canvas.width + 40 || pt.y < -40 || pt.y > canvas.height + 40) return;
          ctx.save();
          ctx.font = '9px Regular, sans-serif';
          ctx.fillStyle = roomState.viewMode === 'vfr' ? '#6b21a8' : '#f0abfc';
          ctx.fillText(feat.properties.label, pt.x + 6, pt.y + 3);
          ctx.restore();
        }
      });
    }

    // 2. Etiquetas de Aeródromos (ICAO + TWR) e Áreas Restritas (SBR/SBP)
    if (showAirspaceLabels && z >= 6.2) {
      BUILTIN_AIRSPACE_GEOJSON.features.forEach((feat: any) => {
        if (feat.properties.kind === 'aerodrome') {
          const [lng, lat] = feat.geometry.coordinates;
          const pt = map.project([lng, lat]);
          if (pt.x < -80 || pt.x > canvas.width + 80 || pt.y < -40 || pt.y > canvas.height + 40) return;

          const text = z >= 9 ? feat.properties.label : feat.properties.icao;
          ctx.save();
          ctx.font = '11px Regular, sans-serif';
          const tw = ctx.measureText(text).width;
          ctx.fillStyle = 'rgba(7, 11, 20, 0.88)';
          ctx.fillRect(pt.x + 9, pt.y - 9, tw + 10, 18);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(pt.x + 9, pt.y - 9, tw + 10, 18);
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(text, pt.x + 14, pt.y + 4);
          ctx.restore();
        } else if (feat.properties.kind === 'restricted' && z >= 7.8) {
          const ring = feat.geometry.coordinates[0];
          const mid = ring[Math.floor(ring.length / 4)];
          const pt = map.project(mid);
          if (pt.x < -80 || pt.x > canvas.width + 80 || pt.y < -40 || pt.y > canvas.height + 40) return;

          const text = feat.properties.label;
          ctx.save();
          ctx.font = '10px Regular, sans-serif';
          const tw = ctx.measureText(text).width;
          ctx.fillStyle = 'rgba(28, 8, 12, 0.88)';
          ctx.fillRect(pt.x - tw / 2 - 5, pt.y - 9, tw + 10, 17);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
          ctx.lineWidth = 1;
          ctx.strokeRect(pt.x - tw / 2 - 5, pt.y - 9, tw + 10, 17);
          ctx.fillStyle = '#fca5a5';
          ctx.fillText(text, pt.x - tw / 2, pt.y + 3);
          ctx.restore();
        }
      });
    }

    // Helper para desenhar etiqueta de proa + distância + tempo estimado em qualquer vetor/perna
    const drawVectorBadge = (a: { lat: number; lng: number }, b: { lat: number; lng: number }, color: string) => {
      const distMeters = getDistanceMeters(a, b);
      if (distMeters < 150) return;
      const distNm = distMeters / 1852;
      const mag = getMagneticHeading(a, b);
      const eteMin = Math.max(1, Math.round((distNm / A29_CRUISE_KT) * 60));
      const badgeText = distNm >= 1
        ? `${mag}°M • ${distNm.toFixed(1)} NM • ${eteMin} min`
        : `${mag}°M • ${Math.round(distMeters)} m`;

      const p1 = map.project([a.lng, a.lat]);
      const p2 = map.project([b.lng, b.lat]);
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;

      ctx.save();
      ctx.font = '11px Regular, sans-serif';
      const tw = ctx.measureText(badgeText).width;
      ctx.fillStyle = 'rgba(9, 14, 26, 0.92)';
      ctx.fillRect(mx - tw / 2 - 7, my - 10, tw + 14, 20);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(mx - tw / 2 - 7, my - 10, tw + 14, 20);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(badgeText, mx - tw / 2, my + 4);
      ctx.restore();
    };

    // 3. Desenhos Táticos, Vetores e Rotas VFR criadas pelo apresentador
    const allShapes = draftShape ? [...roomState.shapes, draftShape] : roomState.shapes;

    allShapes.forEach((shape) => {
      ctx.save();
      ctx.strokeStyle = shape.color;
      ctx.fillStyle = `${shape.color}26`;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (shape.type === 'route' && shape.points && shape.points.length >= 1) {
        const ptsToDraw = (shape === draftShape && routeHoverPt)
          ? [...shape.points, routeHoverPt]
          : shape.points;

        if (ptsToDraw.length >= 2) {
          ctx.beginPath();
          ptsToDraw.forEach((pt, idx) => {
            const p = map.project([pt.lng, pt.lat]);
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.setLineDash([8, 5]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Seta direcional e etiqueta aeronáutica em cada perna da rota
          for (let i = 0; i < ptsToDraw.length - 1; i++) {
            const p1 = map.project([ptsToDraw[i].lng, ptsToDraw[i].lat]);
            const p2 = map.project([ptsToDraw[i + 1].lng, ptsToDraw[i + 1].lat]);
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            const headLen = 12;
            ctx.beginPath();
            ctx.moveTo(p2.x, p2.y);
            ctx.lineTo(p2.x - headLen * Math.cos(angle - Math.PI / 6), p2.y - headLen * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(p2.x - headLen * Math.cos(angle + Math.PI / 6), p2.y - headLen * Math.sin(angle + Math.PI / 6));
            ctx.closePath();
            ctx.fillStyle = shape.color;
            ctx.fill();

            drawVectorBadge(ptsToDraw[i], ptsToDraw[i + 1], shape.color);
          }
        }

        // Waypoints numerados (WPT 1, WPT 2...)
        shape.points.forEach((pt, idx) => {
          const p = map.project([pt.lng, pt.lat]);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#0b1120';
          ctx.fill();
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = shape.color;
          ctx.stroke();

          const wptLabel = `WPT ${idx + 1}`;
          ctx.font = '10px Regular, sans-serif';
          ctx.fillStyle = shape.color;
          ctx.fillText(wptLabel, p.x + 9, p.y - 7);
        });
      } else if (shape.type === 'circle' && shape.start && shape.end) {
        const p1 = map.project([shape.start.lng, shape.start.lat]);
        const p2 = map.project([shape.end.lng, shape.end.lat]);
        const radius = Math.hypot(p2.x - p1.x, p2.y - p1.y);

        ctx.beginPath();
        ctx.arc(p1.x, p1.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = shape.color;
        ctx.fill();

        const distMeters = getDistanceMeters(shape.start, shape.end);
        const distLabel = distMeters >= 1000 ? `R: ${(distMeters / 1000).toFixed(2)} km (${(distMeters / 1852).toFixed(1)} NM)` : `R: ${Math.round(distMeters)} m`;
        ctx.font = '12px Regular, sans-serif';
        const tw = ctx.measureText(distLabel).width;
        ctx.fillStyle = 'rgba(11, 15, 25, 0.88)';
        ctx.fillRect(p1.x + 8, p1.y - 20, tw + 12, 20);
        ctx.fillStyle = shape.color;
        ctx.fillText(distLabel, p1.x + 14, p1.y - 6);
      } else if (shape.type === 'rect' && shape.start && shape.end) {
        const nw = map.project([shape.start.lng, shape.start.lat]);
        const ne = map.project([shape.end.lng, shape.start.lat]);
        const se = map.project([shape.end.lng, shape.end.lat]);
        const sw = map.project([shape.start.lng, shape.end.lat]);

        ctx.beginPath();
        ctx.moveTo(nw.x, nw.y);
        ctx.lineTo(ne.x, ne.y);
        ctx.lineTo(se.x, se.y);
        ctx.lineTo(sw.x, sw.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (shape.type === 'arrow' && shape.start && shape.end) {
        const p1 = map.project([shape.start.lng, shape.start.lat]);
        const p2 = map.project([shape.end.lng, shape.end.lat]);
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const headLen = 15;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p2.x - headLen * Math.cos(angle - Math.PI / 6), p2.y - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(p2.x - headLen * Math.cos(angle + Math.PI / 6), p2.y - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fillStyle = shape.color;
        ctx.fill();

        drawVectorBadge(shape.start, shape.end, shape.color);
      } else if (shape.type === 'free' && shape.points && shape.points.length > 1) {
        ctx.beginPath();
        shape.points.forEach((pt, idx) => {
          const p = map.project([pt.lng, pt.lat]);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      } else if (shape.type === 'pin' && shape.start) {
        const p = map.project([shape.start.lng, shape.start.lat]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = shape.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0b0f19';
        ctx.stroke();

        if (shape.label) {
          ctx.font = '12px Regular, sans-serif';
          const tw = ctx.measureText(shape.label).width;
          ctx.fillStyle = 'rgba(11, 15, 25, 0.9)';
          ctx.fillRect(p.x + 11, p.y - 11, tw + 12, 22);
          ctx.strokeStyle = shape.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x + 11, p.y - 11, tw + 12, 22);
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(shape.label, p.x + 17, p.y + 4);
        }
      }

      ctx.restore();
    });

    if (roomState.laser?.active) {
      const lp = map.project([roomState.laser.lng, roomState.laser.lat]);
      ctx.save();
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }
  }, [roomState.shapes, roomState.laser, roomState.deceaAirspaceOverlay, roomState.vfrRoutesOverlay, roomState.viewMode, draftShape, routeHoverPt]);

  useEffect(() => {
    if (!authChecked || !currentUser || !mapEngineReady || !mapDivRef.current || mapInstanceRef.current) return;
    const maplibregl = (window as any).maplibregl;
    if (!maplibregl) return;

    currentStyleSigRef.current = `${roomState.viewMode}-${roomState.deceaAirspaceOverlay}-${roomState.vfrRoutesOverlay}-${Boolean(traconGeoJson)}`;

    const map = new maplibregl.Map({
      container: mapDivRef.current,
      style: buildMapStyle(roomState.viewMode, mapboxToken, roomState.deceaAirspaceOverlay, roomState.vfrRoutesOverlay, openAipKey, traconGeoJson),
      center: [roomState.center.lng, roomState.center.lat],
      zoom: roomState.zoom,
      bearing: roomState.bearing || 0,
      pitch: roomState.pitch || 0,
      dragRotate: true,
      touchPitch: true,
      pitchWithRotate: true,
      bearingSnap: 0,
      attributionControl: false,
    });

    mapInstanceRef.current = map;
    setLiveBearing(roomState.bearing || 0);

    map.on('load', () => {
      map.resize();
      redrawCanvas();
    });

    const resizeTimer = setTimeout(() => {
      map.resize();
      redrawCanvas();
    }, 250);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      navControlRef.current = null;
    };
  }, [authChecked, currentUser, mapEngineReady, mapboxToken, openAipKey]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const maplibregl = (window as any).maplibregl;
    if (!map || !maplibregl) return;

    if (isPresenter && !navControlRef.current) {
      const nav = new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true, showZoom: true });
      map.addControl(nav, 'top-left');
      navControlRef.current = nav;
    } else if (!isPresenter && navControlRef.current) {
      map.removeControl(navControlRef.current);
      navControlRef.current = null;
    }
  }, [isPresenter, mapEngineReady, authChecked]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const syncCamera = (force = false) => {
      setLiveBearing(map.getBearing());
      redrawCanvas();
      if (!isPresenter || applyingRemoteMapMove.current) return;

      const now = Date.now();
      if (!force && now - lastMoveSyncRef.current < 150) return;
      lastMoveSyncRef.current = now;

      const c = map.getCenter();
      pushRoomPatch({
        center: { lat: c.lat, lng: c.lng },
        zoom: Number(map.getZoom().toFixed(2)),
        bearing: Number(map.getBearing().toFixed(1)),
        pitch: Number(map.getPitch().toFixed(1)),
      });
    };

    const onMove = () => syncCamera(false);
    const onMoveEnd = () => syncCamera(true);

    map.on('move', onMove);
    map.on('zoom', onMove);
    map.on('rotate', onMove);
    map.on('pitch', onMove);
    map.on('resize', redrawCanvas);
    map.on('moveend', onMoveEnd);
    map.on('rotateend', onMoveEnd);
    map.on('pitchend', onMoveEnd);

    if (isPresenter && activeTool === 'pan') {
      map.dragPan.enable();
      map.scrollZoom.enable();
      map.dragRotate.enable();
      map.keyboard.enable();
      map.doubleClickZoom.enable();
      map.touchZoomRotate.enable();
      map.touchZoomRotate.enableRotation();
    } else if (isPresenter && activeTool !== 'pan') {
      map.dragPan.disable();
      map.scrollZoom.enable();
      map.dragRotate.disable();
      map.keyboard.disable();
      map.doubleClickZoom.disable();
      map.touchZoomRotate.disable();
    } else {
      map.dragPan.disable();
      map.scrollZoom.disable();
      map.dragRotate.disable();
      map.keyboard.disable();
      map.doubleClickZoom.disable();
      map.touchZoomRotate.disable();
    }

    return () => {
      map.off('move', onMove);
      map.off('zoom', onMove);
      map.off('rotate', onMove);
      map.off('pitch', onMove);
      map.off('resize', redrawCanvas);
      map.off('moveend', onMoveEnd);
      map.off('rotateend', onMoveEnd);
      map.off('pitchend', onMoveEnd);
    };
  }, [isPresenter, activeTool, redrawCanvas, pushRoomPatch, authChecked, mapEngineReady]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || isPresenter) return;

    const currentCenter = map.getCenter();
    const dist = getDistanceMeters(
      { lat: currentCenter.lat, lng: currentCenter.lng },
      roomState.center
    );
    const zoomDiff = Math.abs(map.getZoom() - roomState.zoom);
    const bearingDiff = Math.abs(map.getBearing() - (roomState.bearing || 0));
    const pitchDiff = Math.abs(map.getPitch() - (roomState.pitch || 0));

    if (dist > 2 || zoomDiff > 0.05 || bearingDiff > 0.4 || pitchDiff > 0.4) {
      applyingRemoteMapMove.current = true;
      map.easeTo({
        center: [roomState.center.lng, roomState.center.lat],
        zoom: roomState.zoom,
        bearing: roomState.bearing || 0,
        pitch: roomState.pitch || 0,
        duration: 280,
      });
      setLiveBearing(roomState.bearing || 0);
      setTimeout(() => {
        applyingRemoteMapMove.current = false;
        redrawCanvas();
      }, 310);
    }
  }, [roomState.center, roomState.zoom, roomState.bearing, roomState.pitch, isPresenter, redrawCanvas]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const nextSig = `${roomState.viewMode}-${roomState.deceaAirspaceOverlay}-${roomState.vfrRoutesOverlay}-${Boolean(traconGeoJson)}`;
    if (currentStyleSigRef.current === nextSig) return;

    currentStyleSigRef.current = nextSig;
    map.setStyle(buildMapStyle(roomState.viewMode, mapboxToken, roomState.deceaAirspaceOverlay, roomState.vfrRoutesOverlay, openAipKey, traconGeoJson));
    setTimeout(() => {
      map.resize();
      redrawCanvas();
    }, 180);
  }, [roomState.viewMode, roomState.deceaAirspaceOverlay, roomState.vfrRoutesOverlay, traconGeoJson, mapboxToken, openAipKey, redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleSelectViewMode = async (mode: ChartViewMode) => {
    if (!isPresenter) return;
    await pushRoomPatch({ viewMode: mode });
  };

  const handleToggleDeceaAirspace = async () => {
    if (!isPresenter) return;
    const next = !roomState.deceaAirspaceOverlay;
    await pushRoomPatch({ deceaAirspaceOverlay: next });
    notify(next ? 'ATZ (Torre), CTR e Áreas Restritas ativados' : 'Zonas de Espaço Aéreo ocultadas no Mapa Visual');
  };

  const handleToggleVfrRoutes = async () => {
    if (!isPresenter) return;
    const next = !roomState.vfrRoutesOverlay;
    await pushRoomPatch({ vfrRoutesOverlay: next });
    notify(next ? 'Rotas Visuais VFR e Vetores de Pista ativados' : 'Rotas e Vetores nativos ocultados');
  };

  const handleSelectTool = (tool: DrawTool) => {
    if (draftShape?.type === 'route') commitActiveRouteDraft();
    setActiveTool(tool);
  };

  const handleTakeControl = async () => {
    if (!currentUser) return;
    lastActivityRef.current = Date.now();
    const map = mapInstanceRef.current;
    const c = map ? map.getCenter() : roomState.center;
    const z = map ? Number(map.getZoom().toFixed(2)) : roomState.zoom;
    const b = map ? Number(map.getBearing().toFixed(1)) : roomState.bearing;
    const p = map ? Number(map.getPitch().toFixed(1)) : roomState.pitch;

    await pushRoomPatch({
      presenterUid: currentUser.uid,
      presenterName: currentUser.nome,
      center: { lat: c.lat, lng: c.lng },
      zoom: z,
      bearing: b,
      pitch: p,
    });
    notify('Você assumiu o comando da apresentação.');
  };

  const handleReleaseControl = async () => {
    lastActivityRef.current = Date.now();
    if (draftShape?.type === 'route') commitActiveRouteDraft();
    await pushRoomPatch({
      presenterUid: null,
      presenterName: null,
      laser: null,
    });
    setActiveTool('pan');
    notify('Comando da sala liberado.');
  };

  const handleBackToWorkspace = async () => {
    if (isPresenter) {
      await pushRoomPatch({ presenterUid: null, presenterName: null, laser: null });
    }
    if (currentUser) {
      await deleteDoc(doc(db, 'briefing_presenca', currentUser.uid)).catch(() => {});
    }
    navigate('/intranet');
  };

  const handleStepRotate = async (deltaDeg: number) => {
    const map = mapInstanceRef.current;
    if (!isPresenter || !map) return;
    const nextBearing = Number((map.getBearing() + deltaDeg).toFixed(1));
    map.easeTo({ bearing: nextBearing, duration: 220 });
    await pushRoomPatch({ bearing: nextBearing });
  };

  const handleResetNorth = async () => {
    const map = mapInstanceRef.current;
    if (!isPresenter || !map) return;
    map.easeTo({ bearing: 0, pitch: 0, duration: 300 });
    await pushRoomPatch({ bearing: 0, pitch: 0 });
  };

  const getPointerLatLng = (e: React.PointerEvent<HTMLCanvasElement> | React.MouseEvent<HTMLCanvasElement>) => {
    const map = mapInstanceRef.current;
    const canvas = canvasRef.current;
    if (!map || !canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const ll = map.unproject([e.clientX - rect.left, e.clientY - rect.top]);
    return { lat: ll.lat, lng: ll.lng };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPresenter || activeTool === 'pan') return;
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeTool === 'route') {
      const pt = getPointerLatLng(e);
      if (!pt) return;
      if (!draftShape || draftShape.type !== 'route') {
        setDraftShape({
          id: `rt-${Date.now()}`,
          type: 'route',
          color: strokeColor,
          points: [pt],
        });
      } else {
        setDraftShape({
          ...draftShape,
          points: [...(draftShape.points || []), pt],
        });
      }
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    if (activeTool === 'rotate') {
      rotateDragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        startBearing: map.getBearing(),
        startPitch: map.getPitch(),
      };
      return;
    }

    const pt = getPointerLatLng(e);
    if (!pt) return;

    if (activeTool === 'laser') {
      pushRoomPatch({ laser: { lat: pt.lat, lng: pt.lng, active: true } });
      return;
    }

    if (activeTool === 'pin') {
      const newPin: TacticalShape = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'pin',
        color: strokeColor,
        start: pt,
        label: pinLabelInput.trim().toUpperCase() || 'WPT',
      };
      pushRoomPatch({ shapes: [...roomState.shapes, newPin] });
      return;
    }

    if (activeTool === 'free') {
      setDraftShape({ id: `${Date.now()}`, type: 'free', color: strokeColor, points: [pt] });
      return;
    }

    setDraftShape({ id: `${Date.now()}`, type: activeTool, color: strokeColor, start: pt, end: pt });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isPresenter) return;
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeTool === 'rotate' && rotateDragRef.current?.active) {
      const dx = e.clientX - rotateDragRef.current.startX;
      const dy = e.clientY - rotateDragRef.current.startY;
      const nextBearing = rotateDragRef.current.startBearing + dx * 0.45;
      const nextPitch = Math.max(0, Math.min(60, rotateDragRef.current.startPitch - dy * 0.25));
      map.jumpTo({ bearing: nextBearing, pitch: nextPitch });
      return;
    }

    const pt = getPointerLatLng(e);
    if (!pt) return;

    if (activeTool === 'route' && draftShape?.type === 'route') {
      setRouteHoverPt(pt);
      return;
    }

    if (activeTool === 'laser' && e.buttons === 1) {
      const now = Date.now();
      if (now - lastLaserSyncRef.current > 80) {
        lastLaserSyncRef.current = now;
        pushRoomPatch({ laser: { lat: pt.lat, lng: pt.lng, active: true } });
      }
      return;
    }

    if (!draftShape) return;

    if (draftShape.type === 'free') {
      setDraftShape((prev) => {
        if (!prev || !prev.points) return null;
        const last = prev.points[prev.points.length - 1];
        if (Math.hypot(pt.lat - last.lat, pt.lng - last.lng) < 0.00008) return prev;
        return { ...prev, points: [...prev.points, pt] };
      });
    } else {
      setDraftShape((prev) => (prev ? { ...prev, end: pt } : null));
    }
  };

  const handlePointerUp = () => {
    if (!isPresenter || activeTool === 'route') return;
    const map = mapInstanceRef.current;

    if (activeTool === 'rotate' && rotateDragRef.current?.active) {
      rotateDragRef.current = null;
      if (map) {
        const c = map.getCenter();
        pushRoomPatch({
          center: { lat: c.lat, lng: c.lng },
          zoom: Number(map.getZoom().toFixed(2)),
          bearing: Number(map.getBearing().toFixed(1)),
          pitch: Number(map.getPitch().toFixed(1)),
        });
      }
      return;
    }

    if (activeTool === 'laser') {
      pushRoomPatch({ laser: null });
      return;
    }

    if (!draftShape) return;
    const updatedShapes = [...roomState.shapes, draftShape];
    setDraftShape(null);
    pushRoomPatch({ shapes: updatedShapes });
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPresenter || activeTool !== 'route') return;
    e.preventDefault();
    commitActiveRouteDraft();
  };

  const handleUndo = () => {
    if (!isPresenter) return;
    if (draftShape?.type === 'route') {
      setDraftShape(null);
      setRouteHoverPt(null);
      return;
    }
    if (roomState.shapes.length === 0) return;
    pushRoomPatch({ shapes: roomState.shapes.slice(0, -1) });
  };

  const handleClearAll = () => {
    if (!isPresenter) return;
    setDraftShape(null);
    setRouteHoverPt(null);
    if (roomState.shapes.length === 0) return;
    pushRoomPatch({ shapes: [], laser: null });
  };

  const centerOnAerodromeOrPlace = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    const upper = q.toUpperCase();
    const targetZoom = roomState.viewMode === 'sat' ? 11.8 : 10.5;

    setSearchingLoc(true);
    try {
      if (AERODROMOS_BR[upper]) {
        const aero = AERODROMOS_BR[upper];
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo({ center: [aero.lng, aero.lat], zoom: targetZoom, bearing: 0, pitch: 0, duration: 850 });
        }
        setIcaoInput(upper);
        if (isPresenter) {
          await pushRoomPatch({ center: { lat: aero.lat, lng: aero.lng }, zoom: targetZoom, bearing: 0, pitch: 0, activeIcao: upper });
        }
        notify(`Centralizado em ${aero.nome} (${upper})`);
        setSearchingLoc(false);
        return;
      }

      let foundLat: number | null = null;
      let foundLng: number | null = null;
      let foundLabel = q;
      const isLikelyIcao = /^[A-Z]{4}$/.test(upper);
      const geocodeTerm = isLikelyIcao ? `${upper} aerodromo Brasil` : q;

      if (mapboxToken && mapboxToken.startsWith('pk.')) {
        try {
          const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(geocodeTerm)}.json?access_token=${mapboxToken}&limit=1&language=pt`;
          const res = await fetch(mbUrl);
          if (res.ok) {
            const data = await res.json();
            if (data?.features && data.features.length > 0) {
              foundLng = data.features[0].center[0];
              foundLat = data.features[0].center[1];
              foundLabel = data.features[0].text || upper;
            }
          }
        } catch {}
      }

      if (foundLat === null || foundLng === null) {
        const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(geocodeTerm)}&limit=1`);
        const nomData = await nomRes.json();
        if (Array.isArray(nomData) && nomData.length > 0) {
          foundLat = parseFloat(nomData[0].lat);
          foundLng = parseFloat(nomData[0].lon);
          foundLabel = nomData[0].display_name.split(',')[0];
        }
      }

      if (foundLat !== null && foundLng !== null) {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo({ center: [foundLng, foundLat], zoom: targetZoom, bearing: 0, pitch: 0, duration: 900 });
        }
        const patch: Partial<BriefingRoomState> = {
          center: { lat: foundLat, lng: foundLng },
          zoom: targetZoom,
          bearing: 0,
          pitch: 0,
        };
        if (isLikelyIcao) {
          setIcaoInput(upper);
          patch.activeIcao = upper;
        }
        if (isPresenter) await pushRoomPatch(patch);
        notify(`Centralizado em ${foundLabel}`);
      } else {
        notify('Local ou aeródromo não encontrado.');
      }
    } catch {
      notify('Erro ao buscar localização.');
    } finally {
      setSearchingLoc(false);
    }
  };

  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPresenter) return;
    await centerOnAerodromeOrPlace(searchQuery);
  };

  const handleApplyIcaoDrawer = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = icaoInput.trim().toUpperCase();
    if (code.length < 4) return notify('Informe um código ICAO de 4 letras (ex: SBUR).');
    if (isPresenter) {
      await centerOnAerodromeOrPlace(code);
    } else {
      setIcaoInput(code);
    }
  };

  if (!authChecked) {
    return (
      <div style={{ minHeight: '100vh', background: '#070b14', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: '"Regular", sans-serif' }}>
        Conectando à Sala de Briefing...
      </div>
    );
  }

  if (!currentUser || currentUser.status !== 'ativo' || currentUser.role?.toLowerCase() === 'rpsim') {
    return (
      <div style={{ minHeight: '100vh', background: '#070b14', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', fontFamily: '"Regular", sans-serif' }}>
        <div style={{ background: '#0f172a', padding: '2.5rem', borderRadius: '14px', maxWidth: '430px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Shield size={48} color="#f59e0b" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ color: '#f8fafc', margin: '0 0 0.75rem 0', fontSize: '1.35rem', fontWeight: 400 }}>Acesso Restrito</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.75rem' }}>
            A Sala de Briefing é exclusiva para integrantes autenticados e ativos no Workspace EDAFS.
          </p>
          <button onClick={() => navigate('/intranet')} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer' }}>
            Voltar ao Workspace
          </button>
        </div>
      </div>
    );
  }

  const canTakeOver = !roomState.presenterUid || isAdmin;
  const cleanIcao = (icaoInput || roomState.activeIcao || 'SBUR').trim().toUpperCase().slice(0, 4);
  const selectedAeroInfo = AERODROMOS_BR[cleanIcao];

  const VIEW_MODES: { id: ChartViewMode; label: string; badge?: string }[] = [
    { id: 'sat', label: 'Mapa Visual', badge: 'SATÉLITE' },
    { id: 'vfr', label: 'Carta Visual VFR', badge: 'ATZ/ROTAS' },
  ];

  return (
    <div
      onContextMenu={(e) => e.stopPropagation()}
      style={{ height: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#070b14', color: '#f8fafc', fontFamily: '"Regular", system-ui, sans-serif' }}
    >
      <style>{`
        @font-face {
          font-family: 'Regular';
          src: url('/fonts/regular.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
        }
        @font-face {
          font-family: 'Comum';
          src: url('/fonts/comum.otf') format('opentype');
          font-weight: normal;
          font-style: normal;
        }
        * { box-sizing: border-box; }
        .maplibregl-ctrl-top-left {
          z-index: 460 !important;
          top: 8px !important;
          left: 8px !important;
        }
        .brief-top-btn {
          background: #1e293b;
          color: #e2e8f0;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          padding: 0.48rem 0.82rem;
          font-family: 'Regular', sans-serif;
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.16s ease, border-color 0.16s ease;
        }
        .brief-top-btn:hover:not(:disabled) {
          background: #27354d;
          border-color: rgba(56, 189, 248, 0.35);
        }
        .brief-top-btn:disabled {
          opacity: 0.38;
          cursor: not-allowed;
        }
        .brief-tool-btn {
          background: transparent;
          color: #cbd5e1;
          border: none;
          border-radius: 7px;
          padding: 0.44rem 0.68rem;
          font-family: 'Regular', sans-serif;
          font-size: 0.76rem;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          cursor: pointer;
          white-space: nowrap;
        }
        .brief-tool-btn.active {
          background: #eab308;
          color: #070b14;
        }
        .chart-mode-pill {
          background: transparent;
          color: #94a3b8;
          border: none;
          border-radius: 7px;
          padding: 0.44rem 0.9rem;
          font-family: 'Regular', sans-serif;
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.16s ease;
        }
        .chart-mode-pill:hover:not(:disabled) {
          color: #f8fafc;
          background: rgba(255,255,255,0.05);
        }
        .chart-mode-pill.active {
          background: #0284c7;
          color: #ffffff;
        }
        .chart-mode-pill:disabled {
          cursor: default;
          opacity: 0.7;
        }
        .ais-ext-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.72rem 0.9rem;
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 9px;
          color: #e2e8f0;
          text-decoration: none;
          font-size: 0.82rem;
          transition: border-color 0.16s ease, background 0.16s ease;
        }
        .ais-ext-link:hover {
          border-color: rgba(56, 189, 248, 0.45);
          background: rgba(14, 165, 233, 0.1);
          color: #ffffff;
        }
      `}</style>

      {/* Topbar Principal */}
      <header style={{ minHeight: '62px', background: '#0b1120', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0.45rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.85rem', flexWrap: 'wrap', zIndex: 500, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <button type="button" className="brief-top-btn" onClick={handleBackToWorkspace}>
            <ArrowLeft size={15} /> Workspace
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '28px' }} />
            <div>
              <div style={{ fontFamily: '"Comum", sans-serif', fontSize: '0.98rem', letterSpacing: '0.05em', color: '#ffffff', lineHeight: 1.1 }}>
                SALA DE BRIEFING
              </div>
              <div style={{ fontSize: '0.68rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                HDG {normalizeHeading(liveBearing)}° • {cleanIcao}
              </div>
            </div>
          </div>
        </div>

        {/* Seletor Central Simplificado: Mapa Visual vs Carta Visual VFR */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#060a13', padding: '0.28rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.07)' }}>
          {VIEW_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={!isPresenter}
              className={`chart-mode-pill ${roomState.viewMode === m.id ? 'active' : ''}`}
              onClick={() => handleSelectViewMode(m.id)}
              title={!isPresenter ? 'Apenas o apresentador pode alternar a visualização da sala' : `Alternar sala para ${m.label}`}
            >
              {m.id === 'sat' ? <MapIcon size={14} /> : <Compass size={14} />}
              <span>{m.label}</span>
              {m.badge && (
                <span style={{ fontSize: '0.58rem', padding: '1px 6px', borderRadius: '4px', background: roomState.viewMode === m.id ? 'rgba(255,255,255,0.22)' : 'rgba(56,189,248,0.14)', color: roomState.viewMode === m.id ? '#fff' : '#38bdf8' }}>
                  {m.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={!isPresenter}
            className="brief-top-btn"
            style={{
              background: roomState.vfrRoutesOverlay ? 'rgba(168, 85, 247, 0.18)' : '#111a2e',
              borderColor: roomState.vfrRoutesOverlay ? 'rgba(232, 121, 249, 0.45)' : 'rgba(255,255,255,0.08)',
              color: roomState.vfrRoutesOverlay ? '#f0abfc' : '#94a3b8',
            }}
            onClick={handleToggleVfrRoutes}
            title="Exibe/Oculta Corredores Visuais (REA), Rotas VFR, Portões ATZ e Vetores de Cabeceira de Pista"
          >
            <Navigation size={13} /> Rotas / Vetores {roomState.vfrRoutesOverlay ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            disabled={!isPresenter}
            className="brief-top-btn"
            style={{
              background: roomState.deceaAirspaceOverlay ? 'rgba(16,185,129,0.16)' : '#111a2e',
              borderColor: roomState.deceaAirspaceOverlay ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.08)',
              color: roomState.deceaAirspaceOverlay ? '#34d399' : '#94a3b8',
            }}
            onClick={handleToggleDeceaAirspace}
            title="Exibe/Oculta Zonas de Torre (ATZ 5NM), CTR, TMA e Áreas Restritas (SBR/SBP)"
          >
            <Layers size={14} /> ATZ / TWR {roomState.deceaAirspaceOverlay ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className="brief-top-btn"
            style={{
              background: chartsDrawerOpen ? 'rgba(14,165,233,0.2)' : '#111a2e',
              borderColor: chartsDrawerOpen ? '#38bdf8' : 'rgba(56,189,248,0.25)',
              color: '#38bdf8',
            }}
            onClick={() => setChartsDrawerOpen(!chartsDrawerOpen)}
          >
            <FileText size={14} /> Cartas ({cleanIcao})
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', background: '#111a2e', padding: '0.45rem 0.72rem', borderRadius: '8px', fontSize: '0.76rem', color: '#cbd5e1' }}>
            <Users size={14} color="#38bdf8" />
            <span>{onlineMembers.length}</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: roomState.presenterUid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(148, 163, 184, 0.1)', padding: '0.45rem 0.8rem', borderRadius: '8px', fontSize: '0.78rem' }}>
            <Radio size={14} color={roomState.presenterUid ? '#10b981' : '#64748b'} />
            <span style={{ color: roomState.presenterUid ? '#10b981' : '#94a3b8' }}>
              {roomState.presenterUid ? roomState.presenterName?.split(' ')[0] : 'Livre'}
            </span>
          </div>

          {isPresenter ? (
            <button
              type="button"
              className="brief-top-btn"
              style={{ background: '#dc2626', color: '#ffffff', borderColor: 'transparent' }}
              onClick={handleReleaseControl}
            >
              Liberar
            </button>
          ) : (
            <button
              type="button"
              className="brief-top-btn"
              disabled={!canTakeOver}
              style={{ background: canTakeOver ? '#0284c7' : '#1e293b', color: '#ffffff', borderColor: 'transparent' }}
              onClick={handleTakeControl}
            >
              {roomState.presenterUid && isAdmin ? 'Assumir (Admin)' : 'Assumir Comando'}
            </button>
          )}
        </div>
      </header>

      {/* Barra de Ferramentas Táticas */}
      {isPresenter ? (
        <div style={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0.55rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', zIndex: 490, flexShrink: 0 }}>
          <form onSubmit={handleSearchLocation} style={{ display: 'flex', gap: '0.45rem', flex: '1 1 210px', maxWidth: '295px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ICAO (ex: SBUR, SBYS) ou Cidade..."
              style={{ flex: 1, background: '#070b14', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', padding: '0.46rem 0.8rem', color: '#f8fafc', fontSize: '0.79rem', outline: 'none' }}
            />
            <button type="submit" disabled={searchingLoc} className="brief-top-btn" style={{ background: '#0284c7', color: '#fff' }}>
              <Search size={14} /> {searchingLoc ? '...' : 'Ir'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.22rem', background: '#070b14', padding: '0.28rem', borderRadius: '9px', flexWrap: 'wrap' }}>
            {([
              { id: 'pan', label: 'Mover', icon: <Hand size={13} /> },
              { id: 'rotate', label: 'Girar', icon: <RotateCw size={13} /> },
              { id: 'laser', label: 'Laser', icon: <Crosshair size={13} /> },
              { id: 'route', label: 'Rota VFR', icon: <Navigation size={13} /> },
              { id: 'arrow', label: 'Vetor', icon: <MoveUpRight size={13} /> },
              { id: 'circle', label: 'Raio', icon: <Circle size={13} /> },
              { id: 'rect', label: 'Box', icon: <Square size={13} /> },
              { id: 'free', label: 'Livre', icon: <Pencil size={13} /> },
              { id: 'pin', label: 'WPT', icon: <MapPin size={13} /> },
            ] as { id: DrawTool; label: string; icon: React.ReactNode }[]).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`brief-tool-btn ${activeTool === t.id ? 'active' : ''}`}
                onClick={() => handleSelectTool(t.id)}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.42rem', flexWrap: 'wrap' }}>
            {draftShape?.type === 'route' && (
              <button
                type="button"
                className="brief-top-btn"
                style={{ background: '#10b981', color: '#04130e', borderColor: 'transparent' }}
                onClick={commitActiveRouteDraft}
                title="Concluir rota atual (ou dê duplo-clique / Enter)"
              >
                <Check size={14} /> Concluir Rota
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.32rem', marginRight: '0.2rem' }}>
              {DRAW_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStrokeColor(c)}
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: c,
                    border: strokeColor === c ? '2.5px solid #ffffff' : '1px solid rgba(255,255,255,0.25)',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>

            {activeTool === 'pin' && (
              <input
                type="text"
                value={pinLabelInput}
                onChange={(e) => setPinLabelInput(e.target.value)}
                placeholder="Nome do WPT..."
                style={{ width: '115px', background: '#070b14', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '7px', padding: '0.4rem 0.65rem', color: '#fff', fontSize: '0.76rem', outline: 'none' }}
              />
            )}

            <button type="button" className="brief-top-btn" onClick={() => handleStepRotate(-15)} title="Girar -15°">
              <RotateCcw size={14} /> -15°
            </button>
            <button type="button" className="brief-top-btn" onClick={handleResetNorth} title="Alinhar Norte">
              Norte
            </button>
            <button type="button" className="brief-top-btn" onClick={() => handleStepRotate(15)} title="Girar +15°">
              <RotateCw size={14} /> +15°
            </button>

            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0 && !draftShape} onClick={handleUndo} title="Desfazer último traço">
              <Undo2 size={14} />
            </button>
            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0 && !draftShape} style={{ color: '#ef4444' }} onClick={handleClearAll} title="Limpar todos os desenhos">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background: '#0d1526', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0.48rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.79rem', color: '#94a3b8', zIndex: 490, flexShrink: 0 }}>
          <Lock size={13} color="#38bdf8" />
          {roomState.presenterUid
            ? `Modo Espectador: acompanhando ${roomState.presenterName} (${roomState.viewMode === 'vfr' ? 'Carta Visual VFR' : 'Mapa Visual'}).`
            : 'Nenhum apresentador no comando. Clique em "Assumir Comando" para conduzir o briefing.'}
        </div>
      )}

      {/* Palco do Mapa & Carta Visual VFR */}
      <div style={{ position: 'relative', flex: 1, width: '100%', overflow: 'hidden', background: '#060a12' }}>
        <div ref={mapDivRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1 }} />

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={handleCanvasDoubleClick}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 400,
            pointerEvents: isPresenter && activeTool !== 'pan' ? 'auto' : isPresenter ? 'none' : 'auto',
            cursor: !isPresenter ? 'default' : activeTool === 'pan' ? 'grab' : activeTool === 'rotate' ? 'ew-resize' : 'crosshair',
            touchAction: isPresenter && activeTool === 'pan' ? 'auto' : 'none',
          }}
        />

        {/* Legenda Aeronáutica no Canto Inferior Esquerdo */}
        {(roomState.deceaAirspaceOverlay || roomState.vfrRoutesOverlay || roomState.viewMode === 'vfr') && (
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            zIndex: 440,
            background: 'rgba(11, 17, 32, 0.92)',
            padding: '0.52rem 0.9rem',
            borderRadius: '9px',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.85rem',
            fontSize: '0.71rem',
            color: '#cbd5e1',
            pointerEvents: 'none',
          }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px dashed #fde047', background: 'rgba(234,179,8,0.2)' }} /> ATZ Torre (5 NM)
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px dashed #38bdf8', background: 'rgba(14,165,233,0.18)' }} /> CTR / TMA
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 14, height: 2.5, background: '#e879f9' }} /> Rota VFR / REA
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 14, height: 2.5, background: '#10b981' }} /> Vetor Pista
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid #ef4444', background: 'rgba(239,68,68,0.22)' }} /> Restrita (SBR)
            </span>
          </div>
        )}

        {/* Gaveta Lateral de Consulta Rápida: Cartas VAC/ADC, ROTAER e NOTAMs */}
        {chartsDrawerOpen && (
          <aside style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            bottom: onlineMembers.length > 0 ? '96px' : '12px',
            width: '345px',
            maxWidth: 'calc(100vw - 24px)',
            background: 'rgba(11, 17, 32, 0.96)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            borderRadius: '14px',
            zIndex: 520,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 22px 50px rgba(0, 0, 0, 0.75)',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '0.95rem 1.15rem', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontFamily: '"Comum", sans-serif', fontSize: '0.95rem', color: '#ffffff', letterSpacing: '0.04em' }}>
                  CARTAS VFR, TORRE & NOTAMS
                </div>
                <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>Consulta Oficial AISWEB / DECEA</span>
              </div>
              <button
                type="button"
                onClick={() => setChartsDrawerOpen(false)}
                style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: '#cbd5e1', width: 30, height: 30, borderRadius: 7, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '1rem 1.15rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <form onSubmit={handleApplyIcaoDrawer} style={{ display: 'flex', gap: '0.45rem' }}>
                <input
                  type="text"
                  maxLength={4}
                  value={icaoInput}
                  onChange={(e) => setIcaoInput(e.target.value.toUpperCase())}
                  placeholder="ICAO (ex: SBUR)"
                  style={{ flex: 1, background: '#060a13', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '8px', padding: '0.52rem 0.8rem', color: '#f8fafc', fontSize: '0.86rem', textTransform: 'uppercase', letterSpacing: '0.08em', outline: 'none' }}
                />
                <button type="submit" className="brief-top-btn" style={{ background: '#0284c7', color: '#fff' }}>
                  {isPresenter ? 'Focar ICAO' : 'Selecionar'}
                </button>
              </form>

              {selectedAeroInfo && (
                <div style={{ padding: '0.75rem 0.9rem', borderRadius: '9px', background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(56, 189, 248, 0.22)', fontSize: '0.78rem' }}>
                  <div style={{ color: '#f8fafc', marginBottom: '3px' }}>{selectedAeroInfo.nome} ({cleanIcao})</div>
                  <div style={{ color: '#fde047' }}>
                    TWR: {selectedAeroInfo.twr} MHz • RWY {selectedAeroInfo.rwyLabel || '--'} • {selectedAeroInfo.elev}
                  </div>
                </div>
              )}

              <div>
                <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
                  Bases & Aeródromos Frequentes
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {['SBUR', 'SBUL', 'SBYS', 'SBBR', 'SBRJ', 'SBSP', 'SBBI', 'SBFL'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setIcaoInput(code);
                        if (isPresenter) centerOnAerodromeOrPlace(code);
                      }}
                      style={{
                        padding: '0.28rem 0.58rem',
                        borderRadius: '6px',
                        fontSize: '0.73rem',
                        cursor: 'pointer',
                        border: cleanIcao === code ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.08)',
                        background: cleanIcao === code ? 'rgba(14,165,233,0.18)' : 'rgba(255,255,255,0.03)',
                        color: cleanIcao === code ? '#38bdf8' : '#cbd5e1',
                      }}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.48rem' }}>
                <span style={{ fontSize: '0.68rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Documentação Oficial DECEA — {cleanIcao}
                </span>

                <a
                  href={`https://aisweb.decea.mil.br/?i=cartas&icaocode=${cleanIcao}&tipo=VAC`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ais-ext-link"
                >
                  <div>
                    <strong style={{ display: 'block', fontWeight: 400, color: '#f8fafc' }}>Carta VAC — Aproximação Visual</strong>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Portões visuais, circuitos de tráfego e altitudes</span>
                  </div>
                  <ExternalLink size={15} color="#eab308" />
                </a>

                <a
                  href={`https://aisweb.decea.mil.br/?i=aerodromos&codigo=${cleanIcao}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ais-ext-link"
                >
                  <div>
                    <strong style={{ display: 'block', fontWeight: 400, color: '#f8fafc' }}>Ficha ROTAER & Torre (TWR)</strong>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Frequências completas, pistas e observações</span>
                  </div>
                  <ExternalLink size={15} color="#38bdf8" />
                </a>

                <a
                  href={`https://aisweb.decea.mil.br/?i=notam&icaocode=${cleanIcao}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ais-ext-link"
                >
                  <div>
                    <strong style={{ display: 'block', fontWeight: 400, color: '#f8fafc' }}>NOTAMs Ativos ({cleanIcao})</strong>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Restrições temporárias, interdições e avisos</span>
                  </div>
                  <ExternalLink size={15} color="#ef4444" />
                </a>
              </div>
            </div>
          </aside>
        )}

        {/* Card Pilotos Conectados no Canto Inferior Direito */}
        {onlineMembers.length > 0 && (
          <div style={{
            position: 'absolute',
            bottom: '16px',
            right: '16px',
            zIndex: 450,
            background: 'rgba(11, 17, 32, 0.92)',
            padding: '0.65rem 0.95rem',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '0.4rem',
            maxWidth: '280px',
            boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
          }}>
            <span style={{ fontSize: '0.68rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Pilotos Conectados ({onlineMembers.length})
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.35rem' }}>
              {onlineMembers.map((m) => (
                <span
                  key={m.uid}
                  style={{
                    fontSize: '0.74rem',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: m.uid === roomState.presenterUid ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)',
                    color: m.uid === roomState.presenterUid ? '#10b981' : '#e2e8f0',
                  }}
                >
                  {m.nome.split(' ')[0]} {m.uid === roomState.presenterUid ? '• Líder' : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        {idleWarning && (
          <div style={{ position: 'absolute', bottom: toastMsg ? '106px' : '56px', left: '16px', zIndex: 560, background: '#1e1b0b', border: '1px solid rgba(234, 179, 8, 0.45)', borderLeft: '4px solid #eab308', padding: '0.8rem 1.15rem', borderRadius: '8px', color: '#fef08a', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.6rem', boxShadow: '0 12px 30px rgba(0,0,0,0.65)' }}>
            <AlertTriangle size={16} color="#eab308" />
            <span>Sessão inativa: você retornará ao Workspace em menos de 1 minuto. Mova o mouse para continuar.</span>
          </div>
        )}

        {toastMsg && (
          <div style={{ position: 'absolute', bottom: '56px', left: '16px', zIndex: 550, background: '#0f172a', borderLeft: '3px solid #38bdf8', padding: '0.8rem 1.2rem', borderRadius: '8px', color: '#f8fafc', fontSize: '0.84rem', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}