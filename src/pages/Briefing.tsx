"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  doc, onSnapshot, setDoc, collection, deleteDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';

import {
  ArrowLeft, Search, Hand, Circle, Square, MoveUpRight, Pencil, MapPin,
  Undo2, Trash2, Radio, Users, Shield, Lock, Crosshair, RotateCcw,
  RotateCw, AlertTriangle, Map as MapIcon, Compass
} from 'lucide-react';

import logoImage from '../images/logo.svg';
import faviconImage from '../images/favicon.png';

type DrawTool = 'pan' | 'rotate' | 'laser' | 'arrow' | 'circle' | 'rect' | 'free' | 'pin';
type MapBaseMode = 'sat' | 'topo';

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
  viewMode: MapBaseMode;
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
const MAG_VAR_BR_DEFAULT = -21;

const AERODROMOS_COORDS: Record<string, { lat: number; lng: number; nome: string }> = {
  SBYS: { lat: -21.9844, lng: -47.3381, nome: 'Pirassununga - AFA' },
  SDSC: { lat: -21.8764, lng: -47.9033, nome: 'São Carlos' },
  SBRP: { lat: -21.1364, lng: -47.7767, nome: 'Ribeirão Preto' },
  SBAQ: { lat: -21.8120, lng: -48.1330, nome: 'Araraquara' },
  SBBU: { lat: -22.1578, lng: -49.0683, nome: 'Bauru - Arealva' },
  SBKP: { lat: -23.0069, lng: -47.1344, nome: 'Campinas - Viracopos' },
  SBSJ: { lat: -23.2289, lng: -45.8628, nome: 'São José dos Campos' },
  SBGW: { lat: -22.7917, lng: -45.2044, nome: 'Guaratinguetá - EEAR' },
  SBBR: { lat: -15.8711, lng: -47.9186, nome: 'Brasília' },
  SBAN: { lat: -16.2292, lng: -48.9644, nome: 'Anápolis' },
  SBGO: { lat: -16.6320, lng: -49.2206, nome: 'Goiânia' },
  SBRJ: { lat: -22.9105, lng: -43.1631, nome: 'Santos Dumont - RJ' },
  SBGL: { lat: -22.8100, lng: -43.2506, nome: 'Galeão - RJ' },
  SBAF: { lat: -22.8753, lng: -43.3847, nome: 'Campo dos Afonsos - RJ' },
  SBSC: { lat: -22.9322, lng: -43.7192, nome: 'Santa Cruz - RJ' },
  SBSP: { lat: -23.6261, lng: -46.6564, nome: 'Congonhas - SP' },
  SBMT: { lat: -23.5092, lng: -46.6378, nome: 'Campo de Marte - SP' },
  SBGR: { lat: -23.4356, lng: -46.4731, nome: 'Guarulhos - SP' },
  SBUL: { lat: -18.8836, lng: -48.2253, nome: 'Uberlândia - MG' },
  SBUR: { lat: -19.7647, lng: -47.9661, nome: 'Uberaba - MG' },
  SBBH: { lat: -19.8519, lng: -43.9506, nome: 'Pampulha - MG' },
  SBCF: { lat: -19.6244, lng: -43.9719, nome: 'Confins - MG' },
  SBLS: { lat: -19.6611, lng: -43.8967, nome: 'Lagoa Santa - MG' },
  SBBI: { lat: -25.4050, lng: -49.2336, nome: 'Bacacheri - PR' },
  SBCT: { lat: -25.5285, lng: -49.1758, nome: 'Afonso Pena - PR' },
  SBFL: { lat: -27.6703, lng: -48.5525, nome: 'Florianópolis - SC' },
  SBPA: { lat: -29.9944, lng: -51.1714, nome: 'Salgado Filho - RS' },
  SBCO: { lat: -29.9458, lng: -51.1444, nome: 'Canoas - RS' },
  SBSM: { lat: -29.7114, lng: -53.6881, nome: 'Santa Maria - RS' },
  SBCG: { lat: -20.4686, lng: -54.6725, nome: 'Campo Grande - MS' },
  SBFZ: { lat: -3.7763, lng: -38.5326, nome: 'Fortaleza - CE' },
  SBNT: { lat: -5.9114, lng: -35.2478, nome: 'Natal - RN' },
  SBRF: { lat: -8.1264, lng: -34.9236, nome: 'Recife - PE' },
  SBSV: { lat: -12.9086, lng: -38.3225, nome: 'Salvador - BA' },
  SBMN: { lat: -3.1461, lng: -59.9864, nome: 'Manaus - AM' },
  SBBE: { lat: -1.3792, lng: -48.4764, nome: 'Belém - PA' },
};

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

const getMapboxToken = (): string => (process.env.REACT_APP_MAPBOX_TOKEN || '').trim();

const buildMapStyle = (viewMode: MapBaseMode, mapboxToken: string) => {
  const hasValidMb = Boolean(mapboxToken && mapboxToken.startsWith('pk.'));
  const sources: Record<string, any> = {};
  const layers: any[] = [];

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
    sources['esri-topo'] = {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
    };
    layers.push({
      id: 'esri-topo-layer',
      type: 'raster',
      source: 'esri-topo',
      minzoom: 0,
      maxzoom: 22,
      paint: { 'raster-contrast': 0.06, 'raster-saturation': -0.08 },
    });
  }

  return { version: 8, sources, layers };
};

const DRAW_COLORS = ['#eab308', '#38bdf8', '#ef4444', '#10b981', '#e879f9', '#ffffff'];

const normalizeHeading = (bearing: number) => {
  const mod = Math.round(((bearing % 360) + 360) % 360);
  return String(mod === 0 ? 360 : mod).padStart(3, '0');
};

const DEFAULT_ROOM_STATE: BriefingRoomState = {
  presenterUid: null,
  presenterName: null,
  center: { lat: -21.9844, lng: -47.3381 },
  zoom: 13.5,
  bearing: 0,
  pitch: 0,
  viewMode: 'sat',
  activeIcao: 'SBYS',
  shapes: [],
  laser: null,
  updatedAt: 0,
};

const VIEW_MODES: { id: MapBaseMode; label: string }[] = [
  { id: 'sat', label: 'Satélite' },
  { id: 'topo', label: 'Mapa Topográfico' },
];

export default function Briefing() {
  const navigate = useNavigate();
  const mapboxToken = getMapboxToken();

  const [currentUser, setCurrentUser] = useState<UsuarioBriefing | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [roomState, setRoomState] = useState<BriefingRoomState>(DEFAULT_ROOM_STATE);
  const [onlineMembers, setOnlineMembers] = useState<PresenceMember[]>([]);
  const [mapEngineReady, setMapEngineReady] = useState(false);

  const [activeTool, setActiveTool] = useState<DrawTool>('pan');
  const [strokeColor, setStrokeColor] = useState<string>('#eab308');
  const [pinLabelInput, setPinLabelInput] = useState('REF 1');
  const [draftShape, setDraftShape] = useState<TacticalShape | null>(null);
  const [liveBearing, setLiveBearing] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchingLoc, setSearchingLoc] = useState(false);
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
  const toastTimerRef = useRef<number | null>(null);

  const isPresenter = Boolean(currentUser && roomState.presenterUid === currentUser.uid);
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';

  useEffect(() => {
    isPresenterRef.current = isPresenter;
  }, [isPresenter]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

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
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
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
        const safeMode: MapBaseMode = data.viewMode === 'topo' || data.viewMode === 'vfr' ? 'topo' : 'sat';
        const validShapes = Array.isArray(data.shapes)
          ? data.shapes.filter((s: any) => ['arrow', 'circle', 'rect', 'free', 'pin'].includes(s?.type))
          : [];

        setRoomState({
          presenterUid: data.presenterUid ?? null,
          presenterName: data.presenterName ?? null,
          center: data.center ?? DEFAULT_ROOM_STATE.center,
          zoom: data.zoom ?? DEFAULT_ROOM_STATE.zoom,
          bearing: data.bearing ?? 0,
          pitch: data.pitch ?? 0,
          viewMode: safeMode,
          activeIcao: data.activeIcao ?? 'SBYS',
          shapes: validShapes,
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

  const redrawCanvas = useCallback(() => {
    const map = mapInstanceRef.current;
    const canvas = canvasRef.current;
    if (!map || !canvas) return;

    const parentRect = canvas.parentElement?.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    if (parentRect) {
      const targetW = Math.floor(parentRect.width * dpr);
      const targetH = Math.floor(parentRect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.clearRect(0, 0, cssW, cssH);

    const drawVectorBadge = (a: { lat: number; lng: number }, b: { lat: number; lng: number }, color: string) => {
      const distMeters = getDistanceMeters(a, b);
      if (distMeters < 120) return;
      const distNm = distMeters / 1852;
      const mag = getMagneticHeading(a, b);
      const badgeText = distNm >= 1
        ? `${mag}°M • ${distNm.toFixed(1)} NM (${(distMeters / 1000).toFixed(1)} km)`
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

    const allShapes = draftShape ? [...roomState.shapes, draftShape] : roomState.shapes;

    allShapes.forEach((shape) => {
      ctx.save();
      ctx.strokeStyle = shape.color;
      ctx.fillStyle = `${shape.color}26`;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (shape.type === 'circle' && shape.start && shape.end) {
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
        const distLabel = distMeters >= 1000
          ? `R: ${(distMeters / 1000).toFixed(2)} km (${(distMeters / 1852).toFixed(1)} NM)`
          : `R: ${Math.round(distMeters)} m`;
        ctx.font = '12px Regular, sans-serif';
        const tw = ctx.measureText(distLabel).width;
        ctx.fillStyle = 'rgba(11, 15, 25, 0.9)';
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
  }, [roomState.shapes, roomState.laser, draftShape]);

  useEffect(() => {
    if (!authChecked || !currentUser || !mapEngineReady || !mapDivRef.current || mapInstanceRef.current) return;
    const maplibregl = (window as any).maplibregl;
    if (!maplibregl) return;

    currentStyleSigRef.current = roomState.viewMode;

    const map = new maplibregl.Map({
      container: mapDivRef.current,
      style: buildMapStyle(roomState.viewMode, mapboxToken),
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
  }, [authChecked, currentUser, mapEngineReady, mapboxToken]);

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
    } else if (isPresenter) {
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
    if (currentStyleSigRef.current === roomState.viewMode) return;

    currentStyleSigRef.current = roomState.viewMode;
    map.setStyle(buildMapStyle(roomState.viewMode, mapboxToken));
    setTimeout(() => {
      map.resize();
      redrawCanvas();
    }, 180);
  }, [roomState.viewMode, mapboxToken, redrawCanvas]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleSelectViewMode = async (mode: MapBaseMode) => {
    if (!isPresenter) return;
    await pushRoomPatch({ viewMode: mode });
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
    setDraftShape(null);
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
        label: pinLabelInput.trim().toUpperCase() || 'REF',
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
    if (!isPresenter) return;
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

  const handleUndo = () => {
    if (!isPresenter || roomState.shapes.length === 0) return;
    pushRoomPatch({ shapes: roomState.shapes.slice(0, -1) });
  };

  const handleClearAll = () => {
    if (!isPresenter) return;
    setDraftShape(null);
    if (roomState.shapes.length === 0) return;
    pushRoomPatch({ shapes: [], laser: null });
  };

  const centerOnAerodromeOrPlace = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    const upper = q.toUpperCase();
    const targetZoom = 13.5;

    setSearchingLoc(true);
    try {
      if (AERODROMOS_COORDS[upper]) {
        const aero = AERODROMOS_COORDS[upper];
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo({ center: [aero.lng, aero.lat], zoom: targetZoom, bearing: 0, pitch: 0, duration: 850 });
        }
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
          activeIcao: isLikelyIcao ? upper : foundLabel.slice(0, 18).toUpperCase(),
        };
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
  const activeLocLabel = (roomState.activeIcao || 'SBYS').trim().toUpperCase();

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
      `}</style>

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
                HDG {normalizeHeading(liveBearing)}° • {activeLocLabel}
              </div>
            </div>
          </div>
        </div>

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
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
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

      {isPresenter ? (
        <div style={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0.55rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', zIndex: 490, flexShrink: 0 }}>
          <form onSubmit={handleSearchLocation} style={{ display: 'flex', gap: '0.45rem', flex: '1 1 210px', maxWidth: '295px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ICAO (ex: SBYS, SBBR) ou Cidade..."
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
              { id: 'arrow', label: 'Eixo / Seta', icon: <MoveUpRight size={13} /> },
              { id: 'circle', label: 'Raio', icon: <Circle size={13} /> },
              { id: 'rect', label: 'Box', icon: <Square size={13} /> },
              { id: 'free', label: 'Livre', icon: <Pencil size={13} /> },
              { id: 'pin', label: 'Ponto', icon: <MapPin size={13} /> },
            ] as { id: DrawTool; label: string; icon: React.ReactNode }[]).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`brief-tool-btn ${activeTool === t.id ? 'active' : ''}`}
                onClick={() => setActiveTool(t.id)}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.42rem', flexWrap: 'wrap' }}>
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
                placeholder="Nome do ponto..."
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

            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0} onClick={handleUndo} title="Desfazer último traço">
              <Undo2 size={14} />
            </button>
            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0} style={{ color: '#ef4444' }} onClick={handleClearAll} title="Limpar todos os desenhos">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background: '#0d1526', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0.48rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.79rem', color: '#94a3b8', zIndex: 490, flexShrink: 0 }}>
          <Lock size={13} color="#38bdf8" />
          {roomState.presenterUid
            ? `Modo Espectador: acompanhando ${roomState.presenterName} (${roomState.viewMode === 'topo' ? 'Mapa Topográfico' : 'Satélite'}).`
            : 'Nenhum apresentador no comando. Clique em "Assumir Comando" para conduzir o briefing.'}
        </div>
      )}

      <div style={{ position: 'relative', flex: 1, width: '100%', overflow: 'hidden', background: '#060a12' }}>
        <div ref={mapDivRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1 }} />

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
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
          <div style={{ position: 'absolute', bottom: toastMsg ? '106px' : '16px', left: '16px', zIndex: 560, background: '#1e1b0b', border: '1px solid rgba(234, 179, 8, 0.45)', borderLeft: '4px solid #eab308', padding: '0.8rem 1.15rem', borderRadius: '8px', color: '#fef08a', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.6rem', boxShadow: '0 12px 30px rgba(0,0,0,0.65)' }}>
            <AlertTriangle size={16} color="#eab308" />
            <span>Sessão inativa: você retornará ao Workspace em menos de 1 minuto. Mova o mouse para continuar.</span>
          </div>
        )}

        {toastMsg && (
          <div style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 550, background: '#0f172a', borderLeft: '3px solid #38bdf8', padding: '0.8rem 1.2rem', borderRadius: '8px', color: '#f8fafc', fontSize: '0.84rem', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}