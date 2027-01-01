import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Crosshair,
  CornersOut,
  MapPinLine,
  UsersThree,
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
import LiveMap, { DEFAULT_CENTER, fitMapToMembers } from '../features/map/LiveMap';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  getSession,
  signInWithGoogle,
  signOut as apiSignOut,
  sendEvent,
} from '../lib/api';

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
  { id: 't5', name: 'Ella', nickname: 'Ella', lat: 8.0574, lng: 123.7470 },
  { id: 't6', name: 'Faye', nickname: 'Faye', lat: 8.0690, lng: 123.7448 },
  { id: 't7', name: 'Gino', nickname: 'Gino', lat: 8.0549, lng: 123.7582 },
  { id: 't8', name: 'Hana', nickname: 'Hana', lat: 8.0712, lng: 123.7520 },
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
  const [sharingPaused, setSharingPaused] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosHolding, setSosHolding] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(6);
  const [sosSent, setSosSent] = useState(false);
  const [placeSheetOpen, setPlaceSheetOpen] = useState(false);
  const [labelSheetOpen, setLabelSheetOpen] = useState(false);
  const [guideSheetOpen, setGuideSheetOpen] = useState(false);
  const [alertsSheetOpen, setAlertsSheetOpen] = useState(false);
  const [historySheetOpen, setHistorySheetOpen] = useState(false);
  const [permissionSheetOpen, setPermissionSheetOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState(() =>
    loadJson('naara_label', '')
  );
  const [places, setPlaces] = useState(() => loadJson('naara_places', []));
  const [messages, setMessages] = useState(() => loadJson('naara_messages', []));
  const [events, setEvents] = useState(() => loadJson('naara_events', []));
  const [avatarUrl, setAvatarUrl] = useState(() => loadJson('naara_avatar', ''));
  const [searchQuery, setSearchQuery] = useState('');
  const [destination, setDestination] = useState('');
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [placeName, setPlaceName] = useState('');
  const [placeKind, setPlaceKind] = useState('pin');
  const [chatInput, setChatInput] = useState('');
  const [toast, setToast] = useState('');
  const [map3d, setMap3d] = useState(false);
  const [mapStyle, setMapStyle] = useState('satellite');
  const [showTestPins, setShowTestPins] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [pinMode, setPinMode] = useState(false);
  const [pendingPinCoords, setPendingPinCoords] = useState(null);
  const [routeGeoJson, setRouteGeoJson] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const mapInstanceRef = useRef(null);
  const holdTimerRef = useRef(null);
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

  useEffect(() => {
    localStorage.setItem('naara_view', JSON.stringify(view));
  }, [view]);
  useEffect(() => {
    localStorage.setItem('naara_lang', JSON.stringify(lang));
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('naara_my_code', JSON.stringify(myInviteCode));
  }, [myInviteCode]);
  useEffect(() => {
    localStorage.setItem('naara_circle_name', JSON.stringify(circleName));
  }, [circleName]);
  useEffect(() => {
    localStorage.setItem('naara_profile_name', JSON.stringify(profileName));
  }, [profileName]);
  useEffect(() => {
    localStorage.setItem('naara_profile_phone', JSON.stringify(profilePhone));
  }, [profilePhone]);
  useEffect(() => {
    localStorage.setItem('naara_label', JSON.stringify(selectedLabel));
  }, [selectedLabel]);
  useEffect(() => {
    localStorage.setItem('naara_places', JSON.stringify(places));
  }, [places]);
  useEffect(() => {
    localStorage.setItem('naara_messages', JSON.stringify(messages));
  }, [messages]);
  useEffect(() => {
    localStorage.setItem('naara_events', JSON.stringify(events));
  }, [events]);
  useEffect(() => {
    localStorage.setItem('naara_avatar', JSON.stringify(avatarUrl));
  }, [avatarUrl]);
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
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
      () => {
        // Permission denied or unavailable; user can tap Recenter later
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [view, sharingPaused]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(id);
  }, [toast]);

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
        setToast('Location permission denied or unavailable.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSelectMember = async (member) => {
    const startLng = userCoords?.lng ?? DEFAULT_CENTER[0];
    const startLat = userCoords?.lat ?? DEFAULT_CENTER[1];
    const endLng = member.lng;
    const endLat = member.lat;

    const fallbackGeoJson = {
      type: 'LineString',
      coordinates: [
        [startLng, startLat],
        [endLng, endLat],
      ],
    };

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const route = data?.routes?.[0];
      if (route?.geometry) {
        setRouteGeoJson(route.geometry);
        const distM = Math.round(route.distance);
        const distLabel = distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${distM} m`;
        const minLabel = Math.max(1, Math.round(route.duration / 60));
        setSelectedRoute({
          name: member.nickname || member.name,
          distance: distLabel,
          duration: `${minLabel} min`,
          lat: endLat,
          lng: endLng,
        });
        fitMapToMembers(mapInstanceRef.current, { lat: startLat, lng: startLng }, [member]);
        setToast(`Route to ${member.nickname || member.name}: ${distLabel} · ${minLabel} min`);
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
      lat: endLat,
      lng: endLng,
    });
    fitMapToMembers(mapInstanceRef.current, { lat: startLat, lng: startLng }, [member]);
    setToast(`Showing path to ${member.nickname || member.name}.`);
  };

  const handleFitEveryone = () => {
    const activeMembers = showTestPins ? TANGUB_PREVIEW_MEMBERS : [];
    const fitted = fitMapToMembers(mapInstanceRef.current, userCoords, activeMembers);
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
    const center = mapInstanceRef.current?.getCenter();
    const targetLat = pendingPinCoords?.lat ?? (center ? center.lat : DEFAULT_CENTER[1]);
    const targetLng = pendingPinCoords?.lng ?? (center ? center.lng : DEFAULT_CENTER[0]);
    const newPlace = {
      id: Date.now().toString(),
      name: clean,
      kind: placeKind,
      lat: targetLat,
      lng: targetLng,
      radius_m: 150,
    };
    setPlaces((prev) => [newPlace, ...prev]);
    setPlaceName('');
    setPendingPinCoords(null);
    setPinMode(false);
    setPlaceSheetOpen(false);
    logEvent('pin', `Pinned "${clean}"`);
    setToast(`Pinned "${clean}" (${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}).`);
  };

  const handleDeletePlace = (id) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    setToast('Place removed.');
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
        status: 'Local queue',
      },
    ]);
    setChatInput('');
  };

  const startHoldSos = () => {
    setSosHolding(true);
    setSosCountdown(6);
    let remaining = 6;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    holdTimerRef.current = setInterval(() => {
      remaining -= 1;
      setSosCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setSosHolding(false);
        setSosCountdown(6);
        setSosSent(true);
        logEvent('sos', 'SOS prepared');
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

  const handleClearAndLogout = () => {
    localStorage.clear();
    setPlaces([]);
    setMessages([]);
    setCircleName('');
    setProfileName('');
    setProfilePhone('');
    setUserCoords(null);
    setView('login');
    setTab('map');
    setToast('Signed out and local cache cleared.');
  };

  if (view === 'login') {
    return (
      <div className="app-shell">
        <div className="safe-top" />
        <Toast message={toast} onDismiss={() => setToast('')} />
        <main className="screen" style={{ justifyContent: 'space-between' }}>
          <div style={{ textAlign: 'center', marginTop: 28 }} className="stack-12">
            <img
              src="/mascot/welcome.jpg"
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
            <div className="grid-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopyCode}
              >
                <Copy size={18} />
                Copy
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setMyInviteCode(generateSixDigitCode());
                  setToast('Generated new 6-digit invite code.');
                }}
              >
                <ArrowsClockwise size={18} />
                New code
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
              placeholder="e.g. Tenchavez Family"
              value={circleName}
              maxLength={40}
              onChange={(e) => setCircleName(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (!circleName.trim()) {
                  setToast('Enter a name for your Family Circle.');
                  return;
                }
                setView('app');
                setTab('map');
                setToast(`Opened ${circleName.trim()}.`);
              }}
            >
              Open Family Map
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
      <Toast message={toast} onDismiss={() => setToast('')} />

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
                  style={{ width: 40, height: 40 }}
                  aria-label="Alerts"
                  onClick={() => setAlertsSheetOpen(true)}
                >
                  <Bell size={18} />
                </button>
              </div>
            }
          />

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
            <span className="pill pill-orange">Everyone</span>
            <button
              type="button"
              className={`pill ${map3d ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setMap3d((v) => !v)}
            >
              {map3d ? '3D View' : '2D View'}
            </button>
            <button
              type="button"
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
            <div className="pill pill-orange" style={{ justifyContent: 'center' }}>
              Tap the exact spot on the map to pin a Purok or Place
            </div>
          )}

          {selectedRoute && (
            <div
              className="card"
              style={{ padding: '10px 14px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  Way to {selectedRoute.name}
                </div>
                <div className="t-small">
                  {selectedRoute.distance} · {selectedRoute.duration}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="pill pill-orange"
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    window.open(
                      `https://www.openstreetmap.org/directions?to=${selectedRoute.lat},${selectedRoute.lng}`,
                      '_blank',
                      'noopener,noreferrer'
                    )
                  }
                >
                  Open
                </button>
                <button
                  type="button"
                  className="pill"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setRouteGeoJson(null);
                    setSelectedRoute(null);
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div style={{ position: 'relative', minHeight: 380 }}>
            <LiveMap
              is3d={map3d}
              mapStyle={mapStyle}
              places={places}
              members={showTestPins ? TANGUB_PREVIEW_MEMBERS : []}
              userCoords={userCoords}
              routeGeoJson={routeGeoJson}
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
            <div
              style={{
                display: 'flex',
                gap: 6,
                marginTop: 8,
                justifyContent: 'center',
              }}
              aria-label="Map layers"
            >
              {[
                { id: 'satellite', label: 'Satellite' },
                { id: 'street', label: 'Street' },
                { id: 'terrain', label: 'Terrain' },
              ].map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  className={`pill ${mapStyle === layer.id ? 'pill-orange' : ''}`}
                  style={{ cursor: 'pointer', padding: '5px 12px' }}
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
                aria-label="Fit Misamis Occidental"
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
                onClick={() => setPlaceSheetOpen(true)}
              >
                <Plus size={20} weight="bold" />
              </button>
            </div>
            {places.length === 0 ? (
              <p className="t-sec">{t.emptyPlaces}</p>
            ) : (
              places.map((p) => (
                <div key={p.id} className="list-row">
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div className="t-small">
                      {p.kind.toUpperCase()} · {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="round-btn"
                    style={{ width: 38, height: 38 }}
                    aria-label={`Delete ${p.name}`}
                    onClick={() => handleDeletePlace(p.id)}
                  >
                    <Trash size={16} color="var(--sos)" />
                  </button>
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
                src="/mascot/empty.jpg"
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

      {tab === 'chat' && (
        <main className="screen with-nav" style={{ justifyContent: 'space-between' }}>
          <div className="stack-12">
            <TopBar title="CHAT" right={<StatusPill label="Offline Ready" />} />
            {messages.length === 0 ? (
              <EmptyState
                icon={<ChatCircleText size={40} color="var(--brand)" />}
                title="No Messages Yet"
                description={t.emptyChat}
              />
            ) : (
              <div className="stack-12">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                    }}
                  >
                    <div className="chat-bubble chat-me">{m.body}</div>
                    <span className="t-small" style={{ marginTop: 2 }}>
                      {m.time} · {m.status}
                    </span>
                  </div>
                ))}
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
          <TopBar title="PROFILE" />

          <div className="card">
            <div className="row-center">
              <div className="avatar" style={{ width: 52, height: 52 }}>
                {(profileName.trim() || 'NA').slice(0, 2).toUpperCase()}
              </div>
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
              placeholder="Optional phone number for SMS SOS"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
            />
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
                    {sharingPaused ? 'Paused · circle notified' : 'Live when connected'}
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
              onClick={handleClearAndLogout}
            >
              <SignOut size={18} />
              Log out
            </button>
            <button
              type="button"
              className="btn btn-destructive"
              onClick={() =>
                setToast('Account deletion requires the Supabase Edge Function.')
              }
            >
              <Trash size={18} />
              Delete Account
            </button>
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
              src="/mascot/sos.jpg"
              alt="Emergency SOS mascot"
              style={{ width: 96, height: 96, objectFit: 'contain', margin: '0 auto' }}
            />
            <p className="t-sec">{t.sosHint}</p>

            <button
              type="button"
              className="sos-hero-btn"
              onMouseDown={startHoldSos}
              onMouseUp={cancelHoldSos}
              onMouseLeave={cancelHoldSos}
              onTouchStart={startHoldSos}
              onTouchEnd={cancelHoldSos}
            >
              <strong>
                {sosHolding ? sosCountdown : sosSent ? 'SENT' : 'SOS'}
              </strong>
              <span>
                {sosHolding ? 'CANCEL? RELEASE' : 'HOLD 6 SECONDS'}
              </span>
            </button>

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

      {/* Floating Pill Nav (with centered SOS tab) */}
      <div className="bottom-chrome">
        <FloatingNav active={tab} onChange={setTab} />
      </div>

      {/* SOS Bottom Sheet */}
      <BottomSheet
        open={sosOpen}
        title="Emergency SOS"
        onClose={() => {
          cancelHoldSos();
          setSosOpen(false);
        }}
      >
        <div style={{ textAlign: 'center' }} className="stack-12">
          <img
            src="/mascot/sos.jpg"
            alt="Emergency SOS mascot"
            style={{ width: 88, height: 88, objectFit: 'contain', margin: '0 auto' }}
          />
          <StatusPill label={sosSent ? 'SOS Prepared' : 'Ready'} tone="sos" />
          <p className="t-sec">{t.sosHint}</p>

          <button
            type="button"
            className="sos-hero-btn"
            onMouseDown={startHoldSos}
            onMouseUp={cancelHoldSos}
            onMouseLeave={cancelHoldSos}
            onTouchStart={startHoldSos}
            onTouchEnd={cancelHoldSos}
          >
            <strong>{sosHolding ? 'HOLD...' : sosSent ? 'SENT' : 'SOS'}</strong>
            <span>{sosHolding ? 'KEEP HOLDING (6s)' : 'HOLD 6 SECONDS'}</span>
          </button>

          <p className="t-small">{t.sosOfflineNote}</p>

          <div className="grid-3">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (profilePhone.trim()) {
                  window.location.href = `tel:${profilePhone.trim()}`;
                } else {
                  setToast('Add a family phone number in PROFILE first.');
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
                setSosOpen(false);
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
              setSosOpen(false);
              setToast('Marked as safe.');
            }}
          >
            <ShieldCheck size={18} />
            I&apos;m Safe
          </button>
        </div>
      </BottomSheet>

      {/* Add Place / Purok Sheet */}
      <BottomSheet
        open={placeSheetOpen}
        title="Pin Place or Purok"
        onClose={() => setPlaceSheetOpen(false)}
      >
        <input
          type="text"
          className="field"
          placeholder="e.g. Purok 2, Barangay Hall, Home"
          value={placeName}
          maxLength={40}
          onChange={(e) => setPlaceName(e.target.value)}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {PLACE_KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              className={`pill ${placeKind === k.id ? 'pill-orange' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setPlaceKind(k.id)}
            >
              {k.label}
            </button>
          ))}
        </div>
        <p className="t-small">
          Pins the label at the current center of the map.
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

      {/* Optional Nickname Sheet */}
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
          placeholder="Optional nickname"
          maxLength={20}
          value={selectedLabel}
          onChange={(e) => setSelectedLabel(e.target.value)}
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

      {/* Install & Battery Guide Sheet */}
      <BottomSheet
        open={guideSheetOpen}
        title="Install & Battery Guide"
        onClose={() => setGuideSheetOpen(false)}
      >
        <div className="stack-12">
          <img
            src="/mascot/guide.jpg"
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
        </div>
      </BottomSheet>

      {/* Alerts Sheet */}
      <BottomSheet
        open={alertsSheetOpen}
        title="Alerts"
        onClose={() => setAlertsSheetOpen(false)}
      >
        <div style={{ textAlign: 'center' }} className="stack-12">
          <Bell size={36} color="var(--brand)" style={{ margin: '0 auto' }} />
          <div className="t-section">No Alerts Yet</div>
          <p className="t-sec">
            SOS, I&apos;m Safe, arrive, and leave alerts from your Family Circle will appear here.
          </p>
        </div>
      </BottomSheet>

      {/* 7-Day History Sheet */}
      <BottomSheet
        open={historySheetOpen}
        title="7-Day History"
        onClose={() => setHistorySheetOpen(false)}
      >
        <div style={{ textAlign: 'center' }} className="stack-12">
          <ClockCounterClockwise
            size={36}
            color="var(--brand)"
            style={{ margin: '0 auto' }}
          />
          <div className="t-section">No Recent Activity</div>
          <p className="t-sec">{t.historyNote}</p>
        </div>
      </BottomSheet>

      {/* Location Permission Explanation Sheet */}
      <BottomSheet
        open={permissionSheetOpen}
        title="Location Permission"
        onClose={() => setPermissionSheetOpen(false)}
      >
        <div className="stack-12" style={{ textAlign: 'center' }}>
          <img
            src="/mascot/permission.jpg"
            alt="NAA RA location permission mascot"
            style={{ width: 88, height: 88, objectFit: 'contain', margin: '0 auto' }}
          />
          <p className="t-sec">
            NAA RA only shares your location with approved Family Circle members after your consent. You can pause or stop sharing anytime.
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

      <div className="safe-bottom" />
    </div>
  );
}
