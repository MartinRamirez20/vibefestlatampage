import { useCallback, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../ui/Icons';
import LoginModal, { type AuthMode } from '../../features/auth/components/LoginModal.tsx';
import './AppShell.css';

const tabs: { icon: IconName; label: string; active?: boolean }[] = [
  { icon: 'home', label: 'Inicio', active: true },
  { icon: 'ticket', label: 'Itinerario' },
  { icon: 'tag', label: 'Planes' },
  { icon: 'user', label: 'Servicios' }
];

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const closeAuth = useCallback(() => setAuthMode(null), []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__top">
          <div className="topbar__inner">
            <span className="brand">VIBE FEST LATAM</span>

            <div className="topbar__auth">
              <button type="button" onClick={() => setAuthMode('login')}>
                Iniciar sesión
              </button>
              <button type="button" onClick={() => setAuthMode('register')}>
                Registrarse
              </button>
            </div>
          </div>
        </div>

        {/* Nivel 2 (Escritorio): Navegación a la izquierda + Configuración a la derecha */}
        <div className="topbar__bottom">
          <div className="topbar__inner">
            <nav className="topbar__links" aria-label="Secciones">
              {tabs.map((t) => (
                <button key={t.label} type="button" className={t.active ? 'is-active' : ''}>
                  {t.label}
                </button>
              ))}
            </nav>

            <button type="button" className="icon-btn" aria-label="Configuración de la página">
              <Icon name="settings" />
            </button>
          </div>
        </div>
      </header>

      {/* ---------- CONTENIDO DINÁMICO ---------- */}
      <main className="main-content">
        {children}
      </main>

      {/* ---------- BARRA INFERIOR (Móvil) ---------- */}
      <nav className="tabbar" aria-label="Navegación principal">
        {tabs.map((t) => (
          <button key={t.label} type="button" className={t.active ? 'is-active' : ''}>
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <LoginModal mode={authMode} onClose={closeAuth} onModeChange={setAuthMode} />
    </div>
  );
}