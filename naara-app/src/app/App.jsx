import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Plus,
  Crosshair,
  CornersOut,
  MapPinLine,
  ChatCircleText,
  CheckCircle,
  ShieldCheck,
  PaperPlaneTilt,
  SignOut,
  Trash,
  PauseCircle,
  PlayCircle,
  BookOpen,
  Phone,
  NavigationArrow,
  Copy,
  ArrowsClockwise,
  Bell,
  ClockCounterClockwise,
  MagnifyingGlass,
  Camera,
  X,
  PencilSimple,
} from '@phosphor-icons/react';
import {
  TopBar,
  StatusPill,
  BottomSheet,
  CodeInput,
  Toast,
  EmptyState,
  FloatingNav,
  AppHeader,
} from '../components/ui';
import { MESSAGES } from '../i18n/messages';
import { DEFAULT_CENTER, fitMapToMembers } from '../features/map/mapUtils';
import { isSupabaseConfigured } from '../lib/supabase';
import { getSession, signInWithGoogle, signOut as apiSignOut } from '../lib/api';

const LiveMap = lazy(() => import('../features/map/LiveMap'));

const PLACE_KINDS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'school', label: 'School' },
  { id: 'pin', label: 'Purok / Pin' },
];

// Optional visual QA preview only (OFF by default; never auto-saved)
const TANGUB_PREVIEW_MEMBERS = [
  { id: 't1', name: 'Ana', nickname: 'Ana', lat: 8.0615, lng: 123.7512 },
  { id: 't2', name: 'Ben', nickname: 'Ben', lat: 8.0638, lng: 123.7486 },
  { id: 't3', name: 'Clara', nickname: 'Clara', lat: 8.0592, lng: 123.7539 },
  { id: 't4', name: 'Dino', nickname: 'Dino', lat: 8.0664, lng: 123.7555 },
  { id: 't5', name: 'Ella', nickname: 'Ella', lat: 8.0574, lng: 123.747 },
  { id: 't6', name: 'Faye', nickname: 'Faye', lat: 8.069, lng: 123.7448 },
  { id: 't7', name: 'Gino', nickname: 'Gino', lat: 8.0549, lng: 123.7582 },
  { id: 't8', name: 'Hana', nickname: 'Hana', lat: 8.0712, lng: 123.752 },
  { id: 't9', name: 'Ian', nickname: 'Ian', lat: 8.0525, lng: 123.7425 },
  { id: 't10', name: 'Jules', nickname: 'Jules', lat: 8.0628, lng: 123.7604 },
];

function generateSixDigitCode() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export default function App() {
  const [view, setView] = useState(() => loadJson('naara_view', 'login'));
  const [tab, setTab] = useState('map');
  const [lang, setLang] = useState(() => loadJson('naara_lang', 'en'));
  const [inviteCode, setInviteCode] = useState('');
  const [myInviteCode, setMyInviteCode] = useState(() =>
    loadJson('naara_my_code', generateSixDigitCode())
  );
  const [consent, setConsent] = useState(false);
  const [circleName, setCircleName] = useState(() =>
    loadJson('naara_circle_name', '')
  );
  const [profileName, setProfileName] = useState(() =>
    loadJson('naara_profile_name', '')
  );
  const [profilePhone, setProfilePhone] = useState(() =>
    loadJson('naara_profile_phone', '')
  );
  const [avatarUrl, setAvatarUrl] = useState(() => loadJson('naara_avatar', ''));
  const [sharingPaused, setSharingPaused] = useState(false);
  const [sosHolding, setSosHolding] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(6);
  const [sosSent, setSosSent] = useState(false);
  const [markedSafe, setMarkedSafe] = useState(false);

  const [placeSheetOpen, setPlaceSheetOpen] = useState(false);
  const [labelSheetOpen, setLabelSheetOpen] = useState(false);
  const [guideSheetOpen, setGuideSheetOpen] = useState(false);
  const [alertsSheetOpen, setAlertsSheetOpen] = useState(false);
  const [historySheetOpen, setHistorySheetOpen] = useState(false);
  const [permissionSheetOpen, setPermissionSheetOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [selectedLabel, setSelectedLabel] = useState(() =>
    loadJson('naara_label', '')
  );
  const [places, setPlaces] = useState(() => loadJson('naara_places', []));
  const [messages, setMessages] = useState(() => loadJson('naara_messages', []));
  const [events, setEvents] = useState(() => loadJson('naara_events', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [placeName, setPlaceName] = useState('');
  const [placeKind, setPlaceKind] = useState('pin');
  const [placeRadius, setPlaceRadius] = useState(150);
  const [chatInput, setChatInput] = useState('');
  const [toast, setToast] = useState('');
  const [undoPlace, setUndoPlace] = useState(null);
  const [undoMessages, setUndoMessages] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [map3d, setMap3d] = useState(false);
  const [mapStyle, setMapStyle] = useState('satellite');
  const [showTestPins, setShowTestPins] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [pinMode, setPinMode] = useState(false);
  const [pendingPinCoords, setPendingPinCoords] = useState(null);
  const [editingPlaceId, setEditingPlaceId] = useState(null);
  const [routeGeoJson, setRouteGeoJson] = useState(null);
  const [routeMode, setRouteMode] = useState('driving'); // driving | walking
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const mapInstanceRef = useRef(null);
  const holdTimerRef = useRef(null);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const routeCacheRef = useRef({});
  const t = MESSAGES[lang] || MESSAGES.en;

  const logEvent = (type, label) => {
    const now = new Date();
    const entry = {
      id: Date.now().toString(),
      type,
      label,
      time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      date: now.toLocaleDateString([], { month: 'short', day: 'numeric' }),
    };
    setEvents((prev) => [entry, ...prev].slice(0, 50));
  };

  useEffect(() => { saveJson('naara_view', view); }, [view]);
  useEffect(() => { saveJson('naara_lang', lang); }, [lang]);
  useEffect(() => { saveJson('naara_my_code', myInviteCode); }, [myInviteCode]);
  useEffect(() => { saveJson('naara_circle_name', circleName); }, [circleName]);
  useEffect(() => { saveJson('naara_profile_name', profileName); }, [profileName]);
  useEffect(() => { saveJson('naara_profile_phone', profilePhone); }, [profilePhone]);
  useEffect(() => { saveJson('naara_label', selectedLabel); }, [selectedLabel]);
  useEffect(() => { saveJson('naara_places', places); }, [places]);
  useEffect(() => { saveJson('naara_messages', messages); }, [messages]);
  useEffect(() => { saveJson('naara_events', events); }, [events]);
  useEffect(() => { saveJson('naara_avatar', avatarUrl); }, [avatarUrl]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setMessages((prev) =>
        prev.map((m) =>
          m.status === 'Offline queue' ? { ...m, status: 'Sent' } : m
        )
      );
    };
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    getSession().then((session) => {
      if (session?.user) {
        setView((prev) => (prev === 'login' ? 'app' : prev));
      }
    });
  }, []);

  useEffect(() => {
    if (view !== 'app' || sharingPaused || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [view, sharingPaused]);

  useEffect(() => {
    if (!toast) return;
    const ms = undoPlace || undoMessages ? 6000 : 3400;
    const id = setTimeout(() => {
      setToast('');
      setUndoPlace(null);
      setUndoMessages(null);
    }, ms);
    return () => clearTimeout(id);
  }, [toast, undoPlace, undoMessages]);

  useEffect(() => {
    if (tab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, tab]);

  const handleRecenter = () => {
    if (!navigator.geolocation) {
      setToast('Geolocation is not supported on this device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        };
        setUserCoords(coords);
        mapInstanceRef.current?.flyTo({
          center: [coords.lng, coords.lat],
          zoom: 17,
        });
        setToast(`Centered on your GPS (±${coords.accuracy} m).`);
      },
      () => {
        setPermissionSheetOpen(true);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const computeRoute = async (member, mode = routeMode) => {
    if (!member) return;
    const hasGps = Boolean(userCoords);
    const startLng = userCoords?.lng ?? DEFAULT_CENTER[0];
    const startLat = userCoords?.lat ?? DEFAULT_CENTER[1];
    const endLng = member.lng;
    const endLat = member.lat;
    const cacheKey = `${mode}:${startLat.toFixed(4)},${startLng.toFixed(4)}->${endLat.toFixed(4)},${endLng.toFixed(4)}`;

    const cached = routeCacheRef.current[cacheKey];
    if (cached) {
      setRouteGeoJson(cached.geometry);
      setSelectedRoute({
        name: member.nickname || member.name,
        distance: cached.distance,
        duration: cached.duration,
        originLabel: hasGps ? 'From your GPS' : 'From Tangub center',
        lat: endLat,
        lng: endLng,
      });
      fitMapToMembers(mapInstanceRef.current, { lat: startLat, lng: startLng }, [
        member,
      ]);
      return;
    }

    const fallbackGeoJson = {
      type: 'LineString',
      coordinates: [
        [startLng, startLat],
        [endLng, endLat],
      ],
    };

    try {
      const profile = mode === 'walking' ? 'foot' : 'driving';
      const url = `https://router.project-osrm.org/route/v1/${profile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const route = data?.routes?.[0];
      if (route?.geometry) {
        const distM = Math.round(route.distance);
        const distLabel =
          distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${distM} m`;
        const minLabel = Math.max(1, Math.round(route.duration / 60));
        routeCacheRef.current[cacheKey] = {
          geometry: route.geometry,
          distance: distLabel,
          duration: `${minLabel} min`,
        };
        setRouteGeoJson(route.geometry);
        setSelectedRoute({
          name: member.nickname || member.name,
          distance: distLabel,
          duration: `${minLabel} min`,
          originLabel: hasGps ? 'From your GPS' : 'From Tangub center',
          lat: endLat,
          lng: endLng,
        });
        fitMapToMembers(mapInstanceRef.current, { lat: startLat, lng: startLng }, [
          member,
        ]);
        return;
      }
    } catch {
      // Offline or rate-limited: fall back to direct line
    }

    setRouteGeoJson(fallbackGeoJson);
    setSelectedRoute({
      name: member.nickname || member.name,
      distance: 'Direct line',
      duration: 'No road data',
      originLabel: hasGps ? 'From your GPS' : 'From Tangub center',
      lat: endLat,
      lng: endLng,
    });
    fitMapToMembers(mapInstanceRef.current, { lat: startLat, lng: startLng }, [
      member,
    ]);
  };

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    computeRoute(member, routeMode);
  };

  const handleSwitchRouteMode = (nextMode) => {
    setRouteMode(nextMode);
    if (selectedMember) {
      computeRoute(selectedMember, nextMode);
    }
  };

  const handleFitEveryone = () => {
    const activeMembers = showTestPins ? TANGUB_PREVIEW_MEMBERS : [];
    const fitted = fitMapToMembers(
      mapInstanceRef.current,
      userCoords,
      activeMembers
    );
    setToast(
      fitted
        ? `Showing ${activeMembers.length + (userCoords ? 1 : 0)} pins on the map.`
        : 'Centered on Tangub City, Misamis Occidental.'
    );
  };

  const handleSavePlace = () => {
    const clean = placeName.trim();
    if (!clean) {
      setToast('Enter a place or purok name first.');
      return;
    }
    if (editingPlaceId) {
      setPlaces((prev) =>
        prev.map((p) =>
          p.id === editingPlaceId
            ? { ...p, name: clean, kind: placeKind, radius_m: placeRadius }
            : p
        )
      );
      setEditingPlaceId(null);
      setPlaceName('');
      setPlaceRadius(150);
      setPlaceSheetOpen(false);
      setToast(`Updated "${clean}" (${placeRadius} m radius).`);
      return;
    }
    const center = mapInstanceRef.current?.getCenter();
    const targetLat =
      pendingPinCoords?.lat ?? (center ? center.lat : DEFAULT_CENTER[1]);
    const targetLng =
      pendingPinCoords?.lng ?? (center ? center.lng : DEFAULT_CENTER[0]);
    const newPlace = {
      id: Date.now().toString(),
      name: clean,
      kind: placeKind,
      lat: targetLat,
      lng: targetLng,
      radius_m: placeRadius,
    };
    setPlaces((prev) => [newPlace, ...prev]);
    setPlaceName('');
    setPlaceRadius(150);
    setPendingPinCoords(null);
    setPinMode(false);
    setPlaceSheetOpen(false);
    logEvent('pin', `Pinned "${clean}" (${placeRadius} m)`);
    setToast(`Pinned "${clean}" (${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}).`);
  };

  const handleDeletePlace = (id) => {
    const removed = places.find((p) => p.id === id);
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    if (removed) setUndoPlace(removed);
    setToast(removed ? `Removed "${removed.name}".` : 'Place removed.');
  };

  const handleUndoDeletePlace = () => {
    if (!undoPlace) return;
    setPlaces((prev) => [undoPlace, ...prev]);
    setToast(`Restored "${undoPlace.name}".`);
    setUndoPlace(null);
  };

  const handleSendMessage = () => {
    const body = chatInput.trim();
    if (!body) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: profileName.trim() || 'You',
        body,
        time,
        status: isOnline ? 'Sent' : 'Offline queue',
      },
    ]);
    setChatInput('');
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 160;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setAvatarUrl(canvas.toDataURL('image/jpeg', 0.78));
        setToast('Profile photo updated.');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const startHoldSos = () => {
    setMarkedSafe(false);
    setSosHolding(true);
    setSosCountdown(6);
    if (navigator.vibrate) navigator.vibrate(40);
    let remaining = 6;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    holdTimerRef.current = setInterval(() => {
      remaining -= 1;
      setSosCountdown(remaining);
      if (navigator.vibrate) navigator.vibrate(25);
      if (remaining <= 0) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setSosHolding(false);
        setSosCountdown(6);
        setSosSent(true);
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        logEvent('sos', 'SOS alert prepared');
        setToast('SOS prepared. Connect Supabase and SMS fallback to alert circle.');
      }
    }, 1000);
  };

  const cancelHoldSos = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setSosHolding(false);
    setSosCountdown(6);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(myInviteCode);
      setToast('Invite code copied.');
    } catch {
      setToast(`Invite code: ${myInviteCode}`);
    }
  };

  const handleClearAndLogout = async () => {
    await apiSignOut();
    localStorage.clear();
    setPlaces([]);
    setMessages([]);
    setEvents([]);
    setCircleName('');
    setProfileName('');
    setProfilePhone('');
    setAvatarUrl('');
    setUserCoords(null);
    setRouteGeoJson(null);
    setSelectedRoute(null);
    setLogoutConfirmOpen(false);
    setView('login');
    setTab('map');
    setToast('Signed out and local cache cleared.');
  };

  const activeMembers = showTestPins ? TANGUB_PREVIEW_MEMBERS : [];
  const q = searchQuery.trim().toLowerCase();
  const matchingPlaces = q
    ? places.filter((p) => p.name.toLowerCase().includes(q))
    : [];
  const matchingMembers = q
    ? activeMembers.filter((m) =>
        (m.nickname || m.name).toLowerCase().includes(q)
      )
    : [];

  if (view === 'login') {
    return (
      <div className="app-shell">
        <div className="safe-top" />
        <Toast message={toast} onDismiss={() => setToast('')} />
        <main className="screen" style={{ justifyContent: 'space-between' }}>
          <div style={{ textAlign: 'center', marginTop: 28 }} className="stack-12">
            <img
              src="/mascot/welcome.webp"
              alt="NAA RA welcome mascot"
              className="mascot-img"
            />
            <h1 className="t-title">NAA RA</h1>
            <p className="t-section" style={{ color: 'var(--brand-dark)' }}>
              Stay Close to the Ones You Love.
            </p>
            <p className="t-sec">{t.loginDesc}</p>
          </div>

          <div className="card">
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                if (isSupabaseConfigured) {
                  const { error } = await signInWithGoogle();
                  if (error) setToast(error.message);
                } else {
                  setView('app');
                  setTab('map');
                }
              }}
            >
              Continue with Google
            </button>
            <p className="t-small" style={{ textAlign: 'center' }}>
              {t.consentHint}
            </p>
          </div>
        </main>
        <div className="safe-bottom" />
      </div>
    );
  }

  if (view === 'circle') {
    return (
      <div className="app-shell">
        <div className="safe-top" />
        <AppHeader
          right={
            <StatusPill
              label={!isOnline ? 'Offline' : sharingPaused ? 'Paused' : 'Live'}
              tone={!isOnline ? 'sos' : sharingPaused ? 'neutral' : 'orange'}
            />
          }
        />
        <Toast message={toast} onDismiss={() => setToast('')} />
        <main className="screen with-nav">
          <TopBar
            title="My Circle"
            onBack={() => {
              setView('app');
              setTab('family');
            }}
            right={<StatusPill label="24h Code" tone="orange" />}
          />
          <p className="t-sec">
            Connect with family, partner, siblings, or friends anytime. You can explore the app first.
          </p>

          <div className="card">
            <div className="row-between">
              <h2 className="t-section">Your Invite Code</h2>
              <span className="t-small">Valid 24h</span>
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: '0.16em',
                textAlign: 'center',
                color: 'var(--brand-dark)',
              }}
            >
              {myInviteCode.slice(0, 3)} {myInviteCode.slice(3)}
            </div>
            <div className="grid-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopyCode}
              >
                <Copy size={16} />
                Copy
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={async () => {
                  const text = `Join my Naa Ra circle using invite code: ${myInviteCode}`;
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: 'Naa Ra Invite', text });
                    } catch {
                      // User canceled share sheet
                    }
                  } else {
                    await handleCopyCode();
                  }
                }}
              >
                <NavigationArrow size={16} />
                Share
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setMyInviteCode(generateSixDigitCode());
                  setToast('Generated new 6-digit invite code.');
                }}
              >
                <ArrowsClockwise size={16} />
                New
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="t-section">Join with Code</h2>
            <CodeInput value={inviteCode} onChange={setInviteCode} />
            <label className="consent-row">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span className="t-small" style={{ color: 'var(--text)' }}>
                I agree to share my live location with approved circle members.
              </span>
            </label>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (inviteCode.length < 6) {
                  setToast('Enter the 6-digit invite code first.');
                  return;
                }
                if (!consent) {
                  setToast('Please check the consent box before joining.');
                  return;
                }
                setView('app');
                setTab('map');
                setToast('Joined locally. Connect Supabase for live approval.');
              }}
            >
              Request to Join
            </button>
          </div>

          <div className="card">
            <h2 className="t-section">Create a Circle</h2>
            <input
              type="text"
              className="field"
              placeholder="e.g. Our Circle"
              value={circleName}
              maxLength={40}
              onChange={(e) => setCircleName(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (!circleName.trim()) {
                  setToast('Enter a name for your circle.');
                  return;
                }
                setView('app');
                setTab('map');
                setToast(`Opened ${circleName.trim()}.`);
              }}
            >
              Open Map
            </button>
          </div>
        </main>
        <div className="bottom-chrome">
          <FloatingNav
            active="family"
            onChange={(nextTab) => {
              setView('app');
              setTab(nextTab);
            }}
          />
        </div>
        <div className="safe-bottom" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="safe-top" />
      <AppHeader
        right={
          <StatusPill
            label={!isOnline ? 'Offline' : sharingPaused ? 'Paused' : 'Live'}
            tone={!isOnline ? 'sos' : sharingPaused ? 'neutral' : 'orange'}
          />
        }
      />
      <Toast
        message={toast}
        actionLabel={undoPlace || undoMessages ? 'Undo' : undefined}
        onAction={
          undoPlace
            ? handleUndoDeletePlace
            : undoMessages
            ? () => {
                setMessages(undoMessages);
                setUndoMessages(null);
                setToast('Chat restored.');
              }
            : undefined
        }
        onDismiss={() => {
          setToast('');
          setUndoPlace(null);
          setUndoMessages(null);
        }}
      />

      {!isOnline && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            background: 'var(--sos-tint)',
            borderBottom: '1px solid #F5C2C9',
          }}
        >
          <img
            src="/mascot/offline.webp"
            alt="Offline"
            style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'contain' }}
          />
          <span className="t-small" style={{ color: 'var(--sos)', fontWeight: 600 }}>
            Offline · showing saved places, chat, and map cache
          </span>
        </div>
      )}

      {sharingPaused && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            background: 'var(--brand-tint)',
            borderBottom: '1px solid var(--brand-border)',
          }}
        >
          <img
            src="/mascot/location-off.webp"
            alt="Location sharing paused"
            style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'contain' }}
          />
          <span className="t-small" style={{ color: 'var(--brand-dark)', fontWeight: 600 }}>
            Location sharing is paused. Your circle is notified.
          </span>
        </div>
      )}

      {tab === 'map' && (
        <main className="screen with-nav">
          <TopBar
            title="MAP"
            right={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="round-btn"
                  style={{ width: 40, height: 40 }}
                  aria-label="History"
                  onClick={() => setHistorySheetOpen(true)}
                >
                  <ClockCounterClockwise size={18} />
                </button>
                <button
                  type="button"
                  className="round-btn"
                  style={{ width: 40, height: 40, position: 'relative' }}
                  aria-label="Alerts"
                  onClick={() => setAlertsSheetOpen(true)}
                >
                  <Bell size={18} />
                  {events.length > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 9,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--brand)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            }
          />

          <div style={{ position: 'relative' }}>
            <MagnifyingGlass
              size={18}
              color="var(--text-sec)"
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="search"
              className="field"
              style={{
                paddingLeft: 40,
                paddingRight: searchQuery ? 40 : 14,
                minHeight: 42,
                borderRadius: 999,
              }}
              placeholder="Search saved places or circle members"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'var(--surface-soft)',
                  color: 'var(--text-sec)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>

          {q && matchingPlaces.length === 0 && matchingMembers.length === 0 && (
            <div className="card" style={{ padding: '10px 14px' }}>
              <span className="t-small">
                No matching place or member for &quot;{searchQuery.trim()}&quot;.
              </span>
            </div>
          )}

          {(matchingPlaces.length > 0 || matchingMembers.length > 0) && (
            <div className="card" style={{ padding: 10, gap: 6 }}>
              {matchingMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="list-row"
                  style={{
                    background: 'none',
                    border: 'none',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    minHeight: 42,
                  }}
                  onClick={() => {
                    handleSelectMember(m);
                    setSearchQuery('');
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{m.nickname || m.name}</span>
                  <span className="t-small">Route</span>
                </button>
              ))}
              {matchingPlaces.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="list-row"
                  style={{
                    background: 'none',
                    border: 'none',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    minHeight: 42,
                  }}
                  onClick={() => {
                    mapInstanceRef.current?.flyTo({
                      center: [p.lng, p.lat],
                      zoom: 17,
                    });
                    setSearchQuery('');
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{p.name}</span>
                  <span className="t-small">{p.kind.toUpperCase()}</span>
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
            <button
              type="button"
              aria-pressed={map3d}
              className={`pill ${map3d ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setMap3d((v) => !v)}
            >
              {map3d ? '3D View' : '2D View'}
            </button>
            <button
              type="button"
              aria-pressed={showTestPins}
              className={`pill ${showTestPins ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                const next = !showTestPins;
                setShowTestPins(next);
                if (next) {
                  fitMapToMembers(
                    mapInstanceRef.current,
                    userCoords,
                    TANGUB_PREVIEW_MEMBERS
                  );
                  setToast('Previewing 10 test pins across Tangub City.');
                }
              }}
            >
              {showTestPins ? 'Hide 10 Pins' : 'Preview 10 Pins'}
            </button>
            <button
              type="button"
              aria-pressed={pinMode}
              className={`pill ${pinMode ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                const next = !pinMode;
                setPinMode(next);
                setToast(
                  next
                    ? 'Tap anywhere on the map to drop your pin.'
                    : 'Pin mode canceled.'
                );
              }}
            >
              {pinMode ? 'Cancel Pin' : 'Pin Purok / Place'}
            </button>
          </div>

          {pinMode && (
            <div className="row-between" style={{ gap: 8 }}>
              <span className="pill pill-orange" style={{ flex: 1, justifyContent: 'center' }}>
                Tap map or move reticle to spot
              </span>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: 'auto', minHeight: 36, padding: '6px 14px', fontSize: 13 }}
                onClick={() => {
                  const center = mapInstanceRef.current?.getCenter();
                  if (center) {
                    setPendingPinCoords({ lat: center.lat, lng: center.lng });
                  }
                  setPlaceSheetOpen(true);
                }}
              >
                Pin Center Spot
              </button>
            </div>
          )}

          {selectedRoute && (
            <div className="card" style={{ padding: '12px 14px', gap: 10 }}>
              <div className="row-between">
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    Way to {selectedRoute.name}
                  </div>
                  <div className="t-small">
                    {selectedRoute.distance} · {selectedRoute.duration} ·{' '}
                    {selectedRoute.originLabel}
                  </div>
                </div>
                <button
                  type="button"
                  className="pill"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setRouteGeoJson(null);
                    setSelectedRoute(null);
                    setSelectedMember(null);
                  }}
                >
                  Clear
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`pill ${routeMode === 'driving' ? 'pill-orange' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSwitchRouteMode('driving')}
                >
                  Drive
                </button>
                <button
                  type="button"
                  className={`pill ${routeMode === 'walking' ? 'pill-orange' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSwitchRouteMode('walking')}
                >
                  Walk
                </button>
                <button
                  type="button"
                  className="pill"
                  style={{ cursor: 'pointer', marginLeft: 'auto' }}
                  onClick={() =>
                    window.open(
                      `https://www.openstreetmap.org/directions?to=${selectedRoute.lat},${selectedRoute.lng}`,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                >
                  Open Maps
                </button>
              </div>
            </div>
          )}

          <div style={{ position: 'relative', minHeight: 380 }}>
            <Suspense
              fallback={
                <div
                  className="card"
                  style={{
                    minHeight: 380,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src="/mascot/loading.webp"
                    alt="Loading map"
                    style={{ width: 84, height: 84, objectFit: 'contain' }}
                  />
                  <span className="t-sec">Loading live map...</span>
                </div>
              }
            >
              <LiveMap
                is3d={map3d}
                mapStyle={mapStyle}
                places={places}
                members={activeMembers}
                userCoords={userCoords}
                routeGeoJson={routeGeoJson}
                routeMode={routeMode}
                pinMode={pinMode}
                onMapClick={(coords) => {
                  if (!pinMode) return;
                  setPendingPinCoords(coords);
                  setPlaceSheetOpen(true);
                }}
                onSelectMember={handleSelectMember}
                onReady={(map) => {
                  mapInstanceRef.current = map;
                }}
              />
            </Suspense>
            {pinMode && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: '2.5px solid #FF6B00',
                  boxShadow: '0 0 12px rgba(255, 107, 0, 0.7)',
                  pointerEvents: 'none',
                  zIndex: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#FF6B00',
                  }}
                />
              </div>
            )}
            <div className="map-layer-dock" aria-label="Map layers">
              {[
                { id: 'satellite', label: 'Satellite' },
                { id: 'street', label: 'Street' },
                { id: 'terrain', label: 'Terrain' },
              ].map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={mapStyle === layer.id}
                  className={`map-layer-btn ${mapStyle === layer.id ? 'active' : ''}`}
                  onClick={() => setMapStyle(layer.id)}
                >
                  {layer.label}
                </button>
              ))}
            </div>
            <div
              className="stack-12"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                gap: 8,
                zIndex: 5,
              }}
            >
              <button
                type="button"
                className="round-btn"
                style={{ width: 40, height: 40 }}
                aria-label="Recenter on GPS"
                onClick={handleRecenter}
              >
                <Crosshair size={18} />
              </button>
              <button
                type="button"
                className="round-btn"
                style={{ width: 40, height: 40 }}
                aria-label="Fit everyone"
                onClick={handleFitEveryone}
              >
                <CornersOut size={18} />
              </button>
            </div>
          </div>

          <div className="card">
            <div className="row-between">
              <div>
                <div className="t-section">Saved Places &amp; Puroks</div>
                <p className="t-small">{t.historyNote}</p>
              </div>
              <button
                type="button"
                className="round-btn"
                aria-label="Add place"
                onClick={() => {
                  setPinMode(true);
                  setToast('Tap anywhere on the map to drop your pin.');
                }}
              >
                <Plus size={20} weight="bold" />
              </button>
            </div>
            {places.length === 0 ? (
              <div className="stack-12" style={{ gap: 10 }}>
                <p className="t-sec">{t.emptyPlaces}</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setPinMode(true);
                    setToast('Tap map or move reticle to spot.');
                  }}
                >
                  <MapPinLine size={18} />
                  Pin a Place
                </button>
              </div>
            ) : (
              places.map((p) => (
                <div key={p.id} className="list-row">
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      flex: 1,
                    }}
                    onClick={() =>
                      mapInstanceRef.current?.flyTo({
                        center: [p.lng, p.lat],
                        zoom: 17,
                      })
                    }
                  >
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                      {p.name}
                    </div>
                    <div className="t-small">
                      {p.kind.toUpperCase()} · {p.radius_m || 150} m · {p.lat.toFixed(5)},{' '}
                      {p.lng.toFixed(5)}
                    </div>
                  </button>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="round-btn"
                      style={{ width: 36, height: 36 }}
                      aria-label={`Route to ${p.name}`}
                      onClick={() => handleSelectMember({ name: p.name, lat: p.lat, lng: p.lng })}
                    >
                      <NavigationArrow size={15} color="var(--brand-dark)" />
                    </button>
                    <button
                      type="button"
                      className="round-btn"
                      style={{ width: 36, height: 36 }}
                      aria-label={`Edit ${p.name}`}
                      onClick={() => {
                        setEditingPlaceId(p.id);
                        setPlaceName(p.name);
                        setPlaceKind(p.kind || 'pin');
                        setPlaceRadius(p.radius_m || 150);
                        setPlaceSheetOpen(true);
                      }}
                    >
                      <PencilSimple size={15} color="var(--text)" />
                    </button>
                    <button
                      type="button"
                      className="round-btn"
                      style={{ width: 36, height: 36 }}
                      aria-label={`Delete ${p.name}`}
                      onClick={() => handleDeletePlace(p.id)}
                    >
                      <Trash size={15} color="var(--sos)" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      )}

      {tab === 'family' && (
        <main className="screen with-nav">
          <TopBar
            title="MY CIRCLE"
            right={
              <button
                type="button"
                className="round-btn"
                aria-label="Invite member"
                onClick={() => setView('circle')}
              >
                <Plus size={20} weight="bold" />
              </button>
            }
          />
          <p className="t-sec">
            Your trusted group for live location and safety. Add anyone you trust.
          </p>

          <EmptyState
            icon={
              <img
                src="/mascot/empty.webp"
                alt="No circle members yet"
                style={{ width: 92, height: 92, objectFit: 'contain' }}
              />
            }
            title={circleName.trim() || 'No Members Yet'}
            description={t.emptyMembers}
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setView('circle')}
              >
                Open Invite Code
              </button>
            }
          />

          <div className="card">
            <div className="row-between">
              <div className="t-section">Nickname (Optional)</div>
              <button
                type="button"
                className="pill pill-orange"
                style={{ cursor: 'pointer' }}
                onClick={() => setLabelSheetOpen(true)}
              >
                {selectedLabel.trim() ? selectedLabel : 'Real name'}
              </button>
            </div>
            <p className="t-small">
              Give a member any nickname so you can spot them fast. If empty, their real name is shown.
            </p>
          </div>
        </main>
      )}

      {tab === 'sos' && (
        <main className="screen with-nav">
          <TopBar
            title="SOS"
            right={
              <StatusPill label={sosSent ? 'SOS Prepared' : 'Ready'} tone="sos" />
            }
          />
          <div className="card card-sos" style={{ textAlign: 'center' }}>
            <img
              src={markedSafe ? '/mascot/safe.webp' : '/mascot/sos.webp'}
              alt={markedSafe ? 'Marked as safe mascot' : 'Emergency SOS mascot'}
              style={{ width: 92, height: 92, objectFit: 'contain', margin: '0 auto' }}
            />
            <p className="t-sec">{t.sosHint}</p>

            <button
              type="button"
              className="sos-hero-btn"
              style={{
                borderColor: sosHolding ? '#C8102E' : 'var(--sos-ring)',
                transform: sosHolding ? 'scale(0.96)' : 'scale(1)',
                transition: 'transform 0.15s ease, border-color 0.2s ease',
              }}
              onMouseDown={startHoldSos}
              onMouseUp={cancelHoldSos}
              onMouseLeave={cancelHoldSos}
              onTouchStart={startHoldSos}
              onTouchEnd={cancelHoldSos}
            >
              <strong>
                {sosHolding ? sosCountdown : sosSent ? 'SENT' : 'SOS'}
              </strong>
              <span>{sosHolding ? 'CANCEL? RELEASE' : 'HOLD 6 SECONDS'}</span>
            </button>

            <span className="t-small" aria-live="polite" role="status">
              {sosHolding
                ? `Sending SOS in ${sosCountdown} seconds. Release to cancel.`
                : sosSent
                ? 'SOS is prepared.'
                : ''}
            </span>

            {sosSent && (
              <button
                type="button"
                className="btn btn-destructive"
                onClick={() => {
                  setSosSent(false);
                  cancelHoldSos();
                  logEvent('cancel', 'SOS canceled');
                  setToast('SOS canceled.');
                }}
              >
                Cancel SOS
              </button>
            )}

            <p className="t-small">{t.sosOfflineNote}</p>

            <div className="grid-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (profilePhone.trim()) {
                    window.location.href = `tel:${profilePhone.trim()}`;
                  } else {
                    setToast('Add a phone number in PROFILE first.');
                  }
                }}
              >
                <Phone size={16} />
                Call
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const lat = userCoords?.lat ?? DEFAULT_CENTER[1];
                  const lng = userCoords?.lng ?? DEFAULT_CENTER[0];
                  window.open(
                    `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
              >
                <NavigationArrow size={16} />
                Map
              </button>
              <button
                type="button"
                className="btn btn-sos-solid"
                onClick={() => {
                  setSosSent(false);
                  logEvent('seen', 'SOS acknowledged');
                  setToast('Marked as seen.');
                }}
              >
                <CheckCircle size={16} />
                Seen
              </button>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSosSent(false);
                setMarkedSafe(true);
                logEvent('safe', 'Marked as safe');
                setToast('Marked as safe.');
              }}
            >
              <ShieldCheck size={18} />
              I&apos;m Safe
            </button>
          </div>
        </main>
      )}

      {tab === 'chat' && (
        <main className="screen with-nav" style={{ justifyContent: 'space-between' }}>
          <div className="stack-12">
            <TopBar
              title="CHAT"
              right={
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {messages.length > 0 && (
                    <button
                      type="button"
                      className="pill"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setUndoMessages(messages);
                        setUndoPlace(null);
                        setMessages([]);
                        setToast('Chat cleared.');
                      }}
                    >
                      Clear
                    </button>
                  )}
                  <StatusPill
                    label={isOnline ? 'Online' : 'Offline Queue'}
                    tone={isOnline ? 'orange' : 'sos'}
                  />
                </div>
              }
            />
            {messages.length === 0 ? (
              <EmptyState
                icon={<ChatCircleText size={40} color="var(--brand)" />}
                title="No Messages Yet"
                description={t.emptyChat}
              />
            ) : (
              <div className="stack-12">
                <div className="t-small" style={{ textAlign: 'center' }}>
                  Today
                </div>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        aria-label="Delete message"
                        onClick={() =>
                          setMessages((prev) => prev.filter((item) => item.id !== m.id))
                        }
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          border: '1px solid var(--border)',
                          background: '#FFFFFF',
                          color: 'var(--text-sec)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={12} weight="bold" />
                      </button>
                      <div className="chat-bubble chat-me">{m.body}</div>
                    </div>
                    <span className="t-small" style={{ marginTop: 2 }}>
                      {m.time} · {m.status}
                    </span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          <div className="row-center">
            <input
              type="text"
              className="field"
              placeholder="Write a message..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
            />
            <button
              type="button"
              className="round-btn"
              style={{
                background: 'var(--brand-dark)',
                color: '#FFFFFF',
                border: 'none',
              }}
              aria-label="Send message"
              onClick={handleSendMessage}
            >
              <PaperPlaneTilt size={20} weight="fill" />
            </button>
          </div>
        </main>
      )}

      {tab === 'profile' && (
        <main className="screen with-nav">
          <TopBar
            title="PROFILE"
            right={
              profileName.trim() || profilePhone.trim() ? (
                <StatusPill label="Saved" tone="orange" />
              ) : null
            }
          />

          <div className="card">
            <div className="row-center">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile photo"
                style={{
                  position: 'relative',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile avatar"
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--brand)',
                    }}
                  />
                ) : (
                  <div className="avatar" style={{ width: 56, height: 56 }}>
                    {(profileName.trim() || 'NA').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span
                  style={{
                    position: 'absolute',
                    right: -2,
                    bottom: -2,
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: 'var(--brand-dark)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Camera size={12} weight="fill" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleAvatarUpload}
              />
              <div style={{ flex: 1 }}>
                <input
                  type="text"
                  className="field"
                  placeholder="Your display name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                />
              </div>
            </div>
            <input
              type="tel"
              className="field"
              placeholder="Optional phone number (e.g. +639171234567)"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
            />
            {profilePhone.trim() && !/^\+?[0-9]{7,15}$/.test(profilePhone.trim()) && (
              <p className="t-small" style={{ color: 'var(--sos)' }}>
                Use 7 to 15 digits (optional + prefix) for SMS SOS.
              </p>
            )}
          </div>

          <div className="card">
            <div className="list-row">
              <div className="row-center">
                {sharingPaused ? (
                  <PauseCircle size={22} color="var(--text-sec)" />
                ) : (
                  <PlayCircle size={22} color="var(--brand)" />
                )}
                <div>
                  <div style={{ fontWeight: 600 }}>Location Sharing</div>
                  <div className="t-small">
                    {sharingPaused
                      ? 'Paused · circle notified'
                      : 'Live when connected'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className={`pill ${sharingPaused ? '' : 'pill-orange'}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setSharingPaused((p) => !p)}
              >
                {sharingPaused ? 'Resume' : 'Pause'}
              </button>
            </div>

            <div className="list-row">
              <div style={{ fontWeight: 600 }}>Language</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { id: 'en', label: 'EN' },
                  { id: 'tl', label: 'TL' },
                  { id: 'ceb', label: 'CEB' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`pill ${lang === item.id ? 'pill-orange' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setLang(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="list-row"
              style={{
                background: 'none',
                border: 'none',
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer',
              }}
              onClick={() => setGuideSheetOpen(true)}
            >
              <div className="row-center">
                <BookOpen size={20} color="var(--text-sec)" />
                <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                  Install &amp; Battery Guide
                </div>
              </div>
              <span className="t-small">Open</span>
            </button>
          </div>

          <div className="card">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setLogoutConfirmOpen(true)}
            >
              <SignOut size={18} />
              Log out
            </button>
            <button
              type="button"
              className="btn btn-destructive"
              onClick={() => setDeleteConfirmOpen(true)}
            >
              <Trash size={18} />
              Delete Account
            </button>
          </div>
        </main>
      )}

      {/* Floating Pill Nav (with centered SOS tab) */}
      <div className="bottom-chrome">
        <FloatingNav active={tab} onChange={setTab} />
      </div>

      {/* Add Place / Purok Top Card */}
      <BottomSheet
        open={placeSheetOpen}
        title={editingPlaceId ? 'Edit Place' : 'Pin Place or Purok'}
        onClose={() => {
          setPlaceSheetOpen(false);
          setPinMode(false);
          setEditingPlaceId(null);
          setPlaceName('');
          setPlaceRadius(150);
        }}
      >
        <input
          type="text"
          className="field"
          autoFocus
          placeholder="e.g. Purok 2, Barangay Hall, Home"
          value={placeName}
          maxLength={40}
          onChange={(e) => setPlaceName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSavePlace();
          }}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {PLACE_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={placeKind === k.id}
              className={`pill ${placeKind === k.id ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setPlaceKind(k.id)}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="stack-12" style={{ gap: 6 }}>
          <div className="row-between">
            <span className="t-small">Alert radius</span>
            <strong className="t-small" style={{ color: 'var(--brand-dark)' }}>
              {placeRadius} m
            </strong>
          </div>
          <input
            type="range"
            min={50}
            max={1000}
            step={50}
            value={placeRadius}
            onChange={(e) => setPlaceRadius(Number(e.target.value))}
            aria-label="Alert radius in meters"
            style={{ width: '100%', accentColor: 'var(--brand-dark)' }}
          />
        </div>
        <p className="t-small">
          {pendingPinCoords
            ? `Exact spot: ${pendingPinCoords.lat.toFixed(5)}, ${pendingPinCoords.lng.toFixed(5)}`
            : 'Pins the label at the current center of the map.'}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSavePlace}
        >
          <MapPinLine size={18} />
          Save Place
        </button>
      </BottomSheet>

      {/* Optional Nickname Top Card */}
      <BottomSheet
        open={labelSheetOpen}
        title="Nickname (Optional)"
        onClose={() => setLabelSheetOpen(false)}
      >
        <p className="t-small">
          Leave empty to show the member&apos;s real name.
        </p>
        <input
          type="text"
          className="field"
          autoFocus
          placeholder="Optional nickname"
          maxLength={20}
          value={selectedLabel}
          onChange={(e) => setSelectedLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setLabelSheetOpen(false);
              setToast(
                selectedLabel.trim()
                  ? `Nickname saved as "${selectedLabel.trim()}".`
                  : 'Real name will be shown.'
              );
            }
          }}
        />
        <div className="grid-2">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSelectedLabel('');
              setLabelSheetOpen(false);
              setToast('Nickname cleared. Real name will be shown.');
            }}
          >
            Use Real Name
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setLabelSheetOpen(false);
              setToast(
                selectedLabel.trim()
                  ? `Nickname saved as "${selectedLabel.trim()}".`
                  : 'Real name will be shown.'
              );
            }}
          >
            Save
          </button>
        </div>
      </BottomSheet>

      {/* Install & Battery Guide Top Card */}
      <BottomSheet
        open={guideSheetOpen}
        title="Install & Battery Guide"
        onClose={() => setGuideSheetOpen(false)}
      >
        <div className="stack-12">
          <img
            src="/mascot/guide.webp"
            alt="NAA RA guide mascot"
            style={{ width: 84, height: 84, objectFit: 'contain', margin: '0 auto' }}
          />
          <div>
            <div style={{ fontWeight: 600 }}>iPhone (PWA)</div>
            <p className="t-small">
              Open in Safari, tap Share, then Add to Home Screen. Note: iPhone PWA does not support background tracking or battery level reading.
            </p>
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>Android (APK)</div>
            <p className="t-small">
              Disable battery optimization for NAA RA in phone settings so location updates stay active.
            </p>
          </div>
          {installPrompt && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
            >
              Install NAA RA App
            </button>
          )}
        </div>
      </BottomSheet>

      {/* Alerts Top Card (Real Logged Events) */}
      <BottomSheet
        open={alertsSheetOpen}
        title="Alerts"
        onClose={() => setAlertsSheetOpen(false)}
      >
        {events.length === 0 ? (
          <div style={{ textAlign: 'center' }} className="stack-12">
            <Bell size={36} color="var(--brand)" style={{ margin: '0 auto' }} />
            <div className="t-section">No Alerts Yet</div>
            <p className="t-sec">
              SOS, I&apos;m Safe, arrive, and leave alerts will appear here.
            </p>
          </div>
        ) : (
          <div className="stack-12">
            <div>
              {events.map((ev) => (
                <div key={ev.id} className="list-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{ev.label}</div>
                    <div className="t-small">
                      {ev.date} · {ev.time}
                    </div>
                  </div>
                  <StatusPill
                    label={ev.type.toUpperCase()}
                    tone={ev.type === 'sos' ? 'sos' : 'orange'}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEvents([]);
                setToast('Alerts cleared.');
              }}
            >
              Clear Alerts
            </button>
          </div>
        )}
      </BottomSheet>

      {/* 7-Day History Top Card (Real Logged Events) */}
      <BottomSheet
        open={historySheetOpen}
        title="7-Day History"
        onClose={() => setHistorySheetOpen(false)}
      >
        {events.length === 0 ? (
          <div style={{ textAlign: 'center' }} className="stack-12">
            <ClockCounterClockwise
              size={36}
              color="var(--brand)"
              style={{ margin: '0 auto' }}
            />
            <div className="t-section">No Recent Activity</div>
            <p className="t-sec">{t.historyNote}</p>
          </div>
        ) : (
          <div className="stack-12">
            <div>
              <p className="t-small" style={{ marginBottom: 8 }}>
                {t.historyNote}
              </p>
              {events.map((ev) => (
                <div key={ev.id} className="list-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{ev.label}</div>
                    <div className="t-small">
                      {ev.date} · {ev.time}
                    </div>
                  </div>
                  <span className="t-small">{ev.type}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEvents([]);
                setToast('History cleared.');
              }}
            >
              Clear History
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Location Permission Explanation Top Card */}
      <BottomSheet
        open={permissionSheetOpen}
        title="Location Permission"
        onClose={() => setPermissionSheetOpen(false)}
      >
        <div className="stack-12" style={{ textAlign: 'center' }}>
          <img
            src="/mascot/permission.webp"
            alt="NAA RA location permission mascot"
            style={{ width: 88, height: 88, objectFit: 'contain', margin: '0 auto' }}
          />
          <p className="t-sec">
            NAA RA only shares your location with approved circle members after your consent. You can pause or stop sharing anytime.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setPermissionSheetOpen(false);
              handleRecenter();
            }}
          >
            Allow &amp; Center Map
          </button>
        </div>
      </BottomSheet>

      {/* Log Out Confirmation Top Card */}
      <BottomSheet
        open={logoutConfirmOpen}
        title="Log out?"
        onClose={() => setLogoutConfirmOpen(false)}
      >
        <div className="stack-12" style={{ textAlign: 'center' }}>
          <img
            src="/mascot/goodbye.webp"
            alt="Log out confirmation"
            style={{ width: 84, height: 84, objectFit: 'contain', margin: '0 auto' }}
          />
          <p className="t-sec">
            Logging out clears your local cache and stops live sharing on this device.
          </p>
          <div className="grid-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setLogoutConfirmOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClearAndLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Delete Account Confirmation Top Card */}
      <BottomSheet
        open={deleteConfirmOpen}
        title="Delete Account?"
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <div className="stack-12" style={{ textAlign: 'center' }}>
          <img
            src="/mascot/confirm.webp"
            alt="Delete account confirmation"
            style={{ width: 84, height: 84, objectFit: 'contain', margin: '0 auto' }}
          />
          <p className="t-sec">
            This permanently deletes your profile and history once the Supabase Edge Function is connected.
          </p>
          <div className="grid-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-sos-solid"
              onClick={() => {
                setDeleteConfirmOpen(false);
                setToast('Account deletion requires the Supabase Edge Function.');
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </BottomSheet>

      <div className="safe-bottom" />
    </div>
  );
}
