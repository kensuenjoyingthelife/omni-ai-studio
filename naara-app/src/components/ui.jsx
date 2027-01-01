import React, { useRef } from 'react';
import {
  MapPin,
  UsersThree,
  ChatCircleText,
  UserCircle,
  X,
  CaretLeft,
  Siren,
} from '@phosphor-icons/react';

export function TopBar({ title, onBack, right }) {
  return (
    <div className="row-between">
      <div className="row-center">
        {onBack && (
          <button
            type="button"
            className="round-btn"
            onClick={onBack}
            aria-label="Back"
          >
            <CaretLeft size={20} weight="bold" />
          </button>
        )}
        <h1 className="t-title">{title}</h1>
      </div>
      {right}
    </div>
  );
}

export function StatusPill({ label, tone = 'neutral' }) {
  const pillClass =
    tone === 'orange'
      ? 'pill pill-orange'
      : tone === 'sos'
      ? 'pill pill-sos'
      : 'pill';
  const dotClass =
    tone === 'orange'
      ? 'dot'
      : tone === 'sos'
      ? 'dot dot-red'
      : 'dot dot-gray';

  return (
    <span className={pillClass}>
      <span className={dotClass} aria-hidden="true" />
      {label}
    </span>
  );
}

export function BottomSheet({ open, title, onClose, children }) {
  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const onPopState = () => {
      onClose();
    };

    window.history.pushState({ naaraSheet: true }, '');
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grabber" />
        <div className="row-between">
          <h2 className="t-section">{title}</h2>
          <button
            type="button"
            className="round-btn"
            style={{ width: 38, height: 38 }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CodeInput({ value, onChange }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleDigit = (idx, raw) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      onChange(next.join(''));
      return;
    }
    if (clean.length > 1) {
      onChange(clean.slice(0, 6));
      const focusIdx = Math.min(clean.length, 5);
      refs.current[focusIdx]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = clean;
    onChange(next.join(''));
    if (idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="otp-grid" role="group" aria-label="6-digit invite code">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          className={`otp-cell ${digit ? 'filled' : ''}`}
          value={digit}
          onChange={(e) => handleDigit(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`Digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}

export function Toast({ message, actionLabel, onAction, onDismiss }) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      <span className="toast-text">{message}</span>
      {actionLabel && onAction && (
        <button type="button" className="toast-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Close notification"
      >
        <X size={16} weight="bold" />
      </button>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="card" style={{ textAlign: 'center', alignItems: 'center' }}>
      {icon}
      <div className="t-section">{title}</div>
      <p className="t-sec">{description}</p>
      {action}
    </div>
  );
}

export function AppHeader({ right }) {
  return (
    <header className="app-header">
      <div className="app-header-brand">
        <img
          src="/assets/icon-192.png"
          alt="Naa Ra logo"
          className="app-header-logo"
        />
        <span className="app-header-title">Naa Ra</span>
      </div>
      {right}
    </header>
  );
}

export function FloatingNav({ active, onChange }) {
  const items = [
    { id: 'map', label: 'MAP', Icon: MapPin },
    { id: 'family', label: 'CIRCLE', Icon: UsersThree },
    { id: 'sos', label: 'SOS', Icon: Siren, isSos: true },
    { id: 'chat', label: 'CHAT', Icon: ChatCircleText },
    { id: 'profile', label: 'PROFILE', Icon: UserCircle },
  ];

  return (
    <nav className="floating-nav" aria-label="Primary navigation">
      {items.map(({ id, label, Icon, isSos }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            className={`nav-tab ${isSos ? 'nav-tab-sos' : ''} ${
              isActive ? 'active' : ''
            }`}
            onClick={() => onChange(id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon
              size={22}
              weight={isActive || isSos ? 'fill' : 'regular'}
              color={isSos ? 'var(--sos)' : undefined}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
