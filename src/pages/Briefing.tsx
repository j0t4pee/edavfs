"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  doc, onSnapshot, setDoc, collection, deleteDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';

import {
  ArrowLeft, Search, Hand, Circle, Square, MoveUpRight, Pencil, MapPin,
  Undo2, Trash2, Layers, Radio, Users, Shield, Lock, Crosshair, RotateCcw, RotateCw, AlertTriangle
} from 'lucide-react';

import logoImage from '../images/logo.png';
import faviconImage from '../images/favicon.png';

type DrawTool = 'pan' | 'rotate' | 'laser' | 'circle' | 'rect' | 'arrow' | 'free' | 'pin';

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
  mapStyle: 'sat' | 'dark';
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

const FALLBACK_MAPBOX_TOKEN = "";
const INACTIVITY_LIMIT_MS = 15 * 60 * 1000; // 15 minutos
const INACTIVITY_WARN_MS = 14 * 60 * 1000;  // Aviso com 14 minutos (falta 1 min)

const getMapboxToken = (): string => {
  const token = process.env.REACT_APP_MAPBOX_TOKEN || FALLBACK_MAPBOX_TOKEN;
  return token.trim();
};

const buildMapStyle = (mode: 'sat' | 'dark', token: string) => {
  if (mode === 'sat') {
    return {
      version: 8,
      sources: {
        'mapbox-sat': {
          type: 'raster',
          tiles: [
            `https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=${token}`,
          ],
          tileSize: 512,
          maxzoom: 19,
        },
        'esri-sat-fallback': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 19,
        },
        'esri-labels': {
          type: 'raster',
          tiles: [
            'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 19,
        },
      },
      layers: [
        { id: 'esri-sat-layer', type: 'raster', source: 'esri-sat-fallback', minzoom: 0, maxzoom: 22 },
        { id: 'mapbox-sat-layer', type: 'raster', source: 'mapbox-sat', minzoom: 0, maxzoom: 22 },
        { id: 'labels-layer', type: 'raster', source: 'esri-labels', minzoom: 0, maxzoom: 22 },
      ],
    };
  }

  return `https://api.mapbox.com/styles/v1/mapbox/dark-v11?access_token=${token}`;
};

const DRAW_COLORS = ['#eab308', '#38bdf8', '#ef4444', '#10b981', '#ffffff'];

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
  mapStyle: 'sat',
  shapes: [],
  laser: null,
  updatedAt: 0,
};

export default function Briefing() {
  const navigate = useNavigate();
  const mapboxToken = getMapboxToken();
  const hasValidToken = Boolean(mapboxToken && mapboxToken.startsWith('pk.'));

  const [currentUser, setCurrentUser] = useState<UsuarioBriefing | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [roomState, setRoomState] = useState<BriefingRoomState>(DEFAULT_ROOM_STATE);
  const [onlineMembers, setOnlineMembers] = useState<PresenceMember[]>([]);

  const [mapboxReady, setMapboxReady] = useState(false);
  const [activeTool, setActiveTool] = useState<DrawTool>('pan');
  const [strokeColor, setStrokeColor] = useState<string>('#eab308');
  const [pinLabelInput, setPinLabelInput] = useState('PONTO 1');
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
  const currentStyleRef = useRef<'sat' | 'dark'>('sat');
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

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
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

  // Controle de Sessão e Inatividade (15 minutos -> libera liderança e volta ao Workspace)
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
      'pointerdown',
      'pointermove',
      'keydown',
      'wheel',
      'touchstart',
      'click',
    ];

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, registerActivity, { passive: true });
    });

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
              {
                presenterUid: null,
                presenterName: null,
                laser: null,
                updatedAt: Date.now(),
              },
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
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, registerActivity);
      });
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
        if (now - (item.lastSeen || 0) < 70000) {
          list.push(item);
        }
      });
      setOnlineMembers(list);
    });

    const unsubRoom = onSnapshot(doc(db, 'briefing', 'sala_principal'), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<BriefingRoomState>;
        setRoomState({
          presenterUid: data.presenterUid ?? null,
          presenterName: data.presenterName ?? null,
          center: data.center ?? DEFAULT_ROOM_STATE.center,
          zoom: data.zoom ?? DEFAULT_ROOM_STATE.zoom,
          bearing: data.bearing ?? 0,
          pitch: data.pitch ?? 0,
          mapStyle: data.mapStyle ?? 'sat',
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

  // Libera automaticamente liderança órfã caso outro líder tenha caído e ficado >15 min sem presença/atualização
  useEffect(() => {
    if (!roomState.presenterUid || isPresenter) return;
    const presenterStillOnline = onlineMembers.some((m) => m.uid === roomState.presenterUid);
    const staleRoom = roomState.updatedAt > 0 && Date.now() - roomState.updatedAt >= INACTIVITY_LIMIT_MS;

    if (!presenterStillOnline && staleRoom) {
      pushRoomPatch({
        presenterUid: null,
        presenterName: null,
        laser: null,
      });
    }
  }, [roomState.presenterUid, roomState.updatedAt, onlineMembers, isPresenter, pushRoomPatch]);

  useEffect(() => {
    if (!hasValidToken) return;

    if ((window as any).mapboxgl) {
      setMapboxReady(true);
      return;
    }

    if (!document.getElementById('mapbox-gl-css-cdn')) {
      const link = document.createElement('link');
      link.id = 'mapbox-gl-css-cdn';
      link.rel = 'stylesheet';
      link.href = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css';
      document.head.appendChild(link);
    }

    const existing = document.getElementById('mapbox-gl-js-cdn') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => setMapboxReady(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'mapbox-gl-js-cdn';
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js';
    script.async = true;
    script.onload = () => setMapboxReady(true);
    document.body.appendChild(script);
  }, [hasValidToken]);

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
        const distLabel = distMeters >= 1000 ? `R: ${(distMeters / 1000).toFixed(2)} km` : `R: ${Math.round(distMeters)} m`;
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
    if (!mapboxReady || !hasValidToken || !mapDivRef.current || mapInstanceRef.current) return;
    const mapboxgl = (window as any).mapboxgl;
    mapboxgl.accessToken = mapboxToken;

    const initialStyle = roomState.mapStyle || 'sat';
    currentStyleRef.current = initialStyle;

    const map = new mapboxgl.Map({
      container: mapDivRef.current,
      style: buildMapStyle(initialStyle, mapboxToken),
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

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      navControlRef.current = null;
    };
  }, [mapboxReady, hasValidToken, mapboxToken]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const mapboxgl = (window as any).mapboxgl;
    if (!map || !mapboxgl) return;

    if (isPresenter && !navControlRef.current) {
      const nav = new mapboxgl.NavigationControl({ visualizePitch: true, showCompass: true, showZoom: true });
      map.addControl(nav, 'top-right');
      navControlRef.current = nav;
    } else if (!isPresenter && navControlRef.current) {
      map.removeControl(navControlRef.current);
      navControlRef.current = null;
    }
  }, [isPresenter, mapboxReady]);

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
      map.keyboard.enable();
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
  }, [isPresenter, activeTool, redrawCanvas, pushRoomPatch]);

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
    if (!map || currentStyleRef.current === roomState.mapStyle) return;

    currentStyleRef.current = roomState.mapStyle;
    map.setStyle(buildMapStyle(roomState.mapStyle, mapboxToken));
  }, [roomState.mapStyle, mapboxToken]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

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
      await pushRoomPatch({
        presenterUid: null,
        presenterName: null,
        laser: null,
      });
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

  const getPointerLatLng = (e: React.PointerEvent<HTMLCanvasElement>) => {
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
        label: pinLabelInput.trim().toUpperCase() || 'PONTO',
      };
      pushRoomPatch({ shapes: [...roomState.shapes, newPin] });
      return;
    }

    if (activeTool === 'free') {
      setDraftShape({
        id: `${Date.now()}`,
        type: 'free',
        color: strokeColor,
        points: [pt],
      });
      return;
    }

    setDraftShape({
      id: `${Date.now()}`,
      type: activeTool,
      color: strokeColor,
      start: pt,
      end: pt,
    });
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
    if (!isPresenter || roomState.shapes.length === 0) return;
    pushRoomPatch({ shapes: [], laser: null });
  };

  const handleToggleMapStyle = () => {
    if (!isPresenter) return;
    const next = roomState.mapStyle === 'sat' ? 'dark' : 'sat';
    pushRoomPatch({ mapStyle: next });
  };

  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!isPresenter || !q || !mapInstanceRef.current) return;

    setSearchingLoc(true);
    try {
      let foundLat: number | null = null;
      let foundLng: number | null = null;
      let foundLabel = q;

      try {
        const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json?access_token=${mapboxToken}&limit=1&language=pt`;
        const res = await fetch(mbUrl);
        if (res.ok) {
          const data = await res.json();
          if (data?.features && data.features.length > 0) {
            foundLng = data.features[0].center[0];
            foundLat = data.features[0].center[1];
            foundLabel = data.features[0].text || q;
          }
        }
      } catch {}

      if (foundLat === null || foundLng === null) {
        const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`);
        const nomData = await nomRes.json();
        if (Array.isArray(nomData) && nomData.length > 0) {
          foundLat = parseFloat(nomData[0].lat);
          foundLng = parseFloat(nomData[0].lon);
          foundLabel = nomData[0].display_name.split(',')[0];
        }
      }

      if (foundLat !== null && foundLng !== null) {
        mapInstanceRef.current.flyTo({ center: [foundLng, foundLat], zoom: 14, bearing: 0, pitch: 0, duration: 900 });
        await pushRoomPatch({ center: { lat: foundLat, lng: foundLng }, zoom: 14, bearing: 0, pitch: 0 });
        notify(`Mapa centralizado em ${foundLabel}`);
      } else {
        notify('Local ou aeródromo não encontrado.');
      }
    } catch {
      notify('Erro ao buscar localização.');
    } finally {
      setSearchingLoc(false);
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
        .mapboxgl-ctrl-logo, .mapboxgl-ctrl-attrib {
          opacity: 0.45;
        }
        .mapboxgl-ctrl-top-right {
          z-index: 460 !important;
        }
        .brief-top-btn {
          background: #1e293b;
          color: #e2e8f0;
          border: none;
          border-radius: 8px;
          padding: 0.5rem 0.85rem;
          font-family: 'Regular', sans-serif;
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          cursor: pointer;
          white-space: nowrap;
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
          padding: 0.48rem 0.72rem;
          font-family: 'Regular', sans-serif;
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          cursor: pointer;
          white-space: nowrap;
        }
        .brief-tool-btn.active {
          background: #eab308;
          color: #070b14;
        }
      `}</style>

      <header style={{ height: '64px', background: '#0b1120', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', zIndex: 500, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button type="button" className="brief-top-btn" onClick={handleBackToWorkspace}>
            <ArrowLeft size={15} /> Workspace
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img src={logoImage} alt="EDAFS" style={{ height: '28px' }} />
            <div>
              <div style={{ fontFamily: '"Comum", sans-serif', fontSize: '0.98rem', letterSpacing: '0.05em', color: '#ffffff', lineHeight: 1.1 }}>
                SALA DE BRIEFING
              </div>
              <div style={{ fontSize: '0.7rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                HDG {normalizeHeading(liveBearing)}°
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#111a2e', padding: '0.45rem 0.85rem', borderRadius: '8px', fontSize: '0.78rem', color: '#cbd5e1' }}>
            <Users size={15} color="#38bdf8" />
            <span>{onlineMembers.length} na sala</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', background: roomState.presenterUid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(148, 163, 184, 0.1)', padding: '0.45rem 0.9rem', borderRadius: '8px', fontSize: '0.8rem' }}>
            <Radio size={15} color={roomState.presenterUid ? '#10b981' : '#64748b'} />
            <span style={{ color: roomState.presenterUid ? '#10b981' : '#94a3b8' }}>
              {roomState.presenterUid
                ? `Apresentando: ${roomState.presenterName}`
                : 'Sem apresentador ativo'}
            </span>
          </div>

          {isPresenter ? (
            <button
              type="button"
              className="brief-top-btn"
              style={{ background: '#ef4444', color: '#ffffff' }}
              onClick={handleReleaseControl}
            >
              Encerrar Apresentação
            </button>
          ) : (
            <button
              type="button"
              className="brief-top-btn"
              disabled={!canTakeOver}
              style={{ background: canTakeOver ? '#0ea5e9' : '#1e293b', color: '#ffffff' }}
              onClick={handleTakeControl}
              title={!canTakeOver ? 'Outro piloto está apresentando no momento' : 'Assumir controle do mapa'}
            >
              {roomState.presenterUid && isAdmin ? 'Assumir (Admin)' : 'Assumir Comando'}
            </button>
          )}
        </div>
      </header>

      {isPresenter ? (
        <div style={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0.6rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap', zIndex: 500, flexShrink: 0 }}>
          <form onSubmit={handleSearchLocation} style={{ display: 'flex', gap: '0.45rem', flex: '1 1 220px', maxWidth: '300px' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cidade ou ICAO..."
              style={{ flex: 1, background: '#070b14', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', padding: '0.48rem 0.8rem', color: '#f8fafc', fontSize: '0.8rem', outline: 'none', fontFamily: '"Regular", sans-serif' }}
            />
            <button type="submit" disabled={searchingLoc || !hasValidToken} className="brief-top-btn" style={{ background: '#0ea5e9', color: '#fff' }}>
              <Search size={14} /> {searchingLoc ? '...' : 'Ir'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#070b14', padding: '0.3rem', borderRadius: '9px', flexWrap: 'wrap' }}>
            {([
              { id: 'pan', label: 'Mover', icon: <Hand size={14} /> },
              { id: 'rotate', label: 'Girar', icon: <RotateCw size={14} /> },
              { id: 'laser', label: 'Laser', icon: <Crosshair size={14} /> },
              { id: 'circle', label: 'Círculo', icon: <Circle size={14} /> },
              { id: 'rect', label: 'Quadrado', icon: <Square size={14} /> },
              { id: 'arrow', label: 'Seta', icon: <MoveUpRight size={14} /> },
              { id: 'free', label: 'Livre', icon: <Pencil size={14} /> },
              { id: 'pin', label: 'Marcador', icon: <MapPin size={14} /> },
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginRight: '0.2rem' }}>
              {DRAW_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStrokeColor(c)}
                  style={{
                    width: '19px',
                    height: '19px',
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
                style={{ width: '130px', background: '#070b14', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '7px', padding: '0.42rem 0.65rem', color: '#fff', fontSize: '0.78rem', outline: 'none' }}
              />
            )}

            <button type="button" className="brief-top-btn" onClick={() => handleStepRotate(-15)} title="Girar 15° para a esquerda">
              <RotateCcw size={14} /> -15°
            </button>

            <button type="button" className="brief-top-btn" onClick={handleResetNorth} title="Alinhar Norte (360°)">
              Norte
            </button>

            <button type="button" className="brief-top-btn" onClick={() => handleStepRotate(15)} title="Girar 15° para a direita">
              <RotateCw size={14} /> +15°
            </button>

            <button type="button" className="brief-top-btn" onClick={handleToggleMapStyle}>
              <Layers size={14} color="#38bdf8" /> {roomState.mapStyle === 'sat' ? 'Satélite' : 'Escuro'}
            </button>

            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0} onClick={handleUndo}>
              <Undo2 size={14} />
            </button>

            <button type="button" className="brief-top-btn" disabled={roomState.shapes.length === 0} style={{ color: '#ef4444' }} onClick={handleClearAll}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background: '#0d1526', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0.5rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#94a3b8', zIndex: 500, flexShrink: 0 }}>
          <Lock size={14} color="#38bdf8" />
          {roomState.presenterUid
            ? `Modo Espectador: você está acompanhando a tela de ${roomState.presenterName} em tempo real.`
            : 'Nenhum apresentador no comando. Clique em "Assumir Comando" no canto superior direito para conduzir o briefing.'}
        </div>
      )}

      <div style={{ position: 'relative', flex: 1, width: '100%', overflow: 'hidden' }}>
        {!hasValidToken ? (
          <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ background: '#0f172a', border: '1px solid rgba(234, 179, 8, 0.35)', borderRadius: '14px', padding: '2.25rem', maxWidth: '520px', textAlign: 'center' }}>
              <AlertTriangle size={42} color="#eab308" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.25rem', color: '#f8fafc', fontWeight: 400 }}>
                Token do Mapbox Pendente
              </h3>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.65 }}>
                Adicione sua chave pública do Mapbox na variável <code style={{ color: '#eab308' }}>REACT_APP_MAPBOX_TOKEN</code> do arquivo <code style={{ color: '#cbd5e1' }}>.env</code> e reinicie o servidor.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div ref={mapDivRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />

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
          </>
        )}

        {onlineMembers.length > 0 && (
          <div style={{ position: 'absolute', bottom: '16px', left: '16px', zIndex: 450, background: 'rgba(11, 17, 32, 0.88)', padding: '0.65rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: '250px' }}>
            <span style={{ fontSize: '0.68rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Pilotos Conectados ({onlineMembers.length})
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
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
          <div style={{ position: 'absolute', bottom: toastMsg ? '74px' : '20px', right: '20px', zIndex: 560, background: '#1e1b0b', border: '1px solid rgba(234, 179, 8, 0.45)', borderLeft: '4px solid #eab308', padding: '0.8rem 1.15rem', borderRadius: '8px', color: '#fef08a', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.6rem', boxShadow: '0 12px 30px rgba(0,0,0,0.65)' }}>
            <AlertTriangle size={16} color="#eab308" />
            <span>Sessão inativa: você retornará ao Workspace em menos de 1 minuto. Mova o mouse para continuar.</span>
          </div>
        )}

        {toastMsg && (
          <div style={{ position: 'absolute', bottom: '20px', right: '20px', zIndex: 550, background: '#0f172a', borderLeft: '3px solid #38bdf8', padding: '0.8rem 1.2rem', borderRadius: '8px', color: '#f8fafc', fontSize: '0.84rem', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}