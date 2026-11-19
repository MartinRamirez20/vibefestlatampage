import { useEffect, type FormEvent } from 'react';
import './LoginModal.css';

export type AuthMode = 'login' | 'register';

interface LoginModalProps {
  mode: AuthMode | null; // null = cerrado
  onClose: () => void;
  onModeChange: (mode: AuthMode) => void;
}

export default function LoginModal({ mode, onClose, onModeChange }: LoginModalProps) {
  const isOpen = mode !== null;
  const isRegister = mode === 'register';

  // Cerrar con Escape y bloquear el scroll del fondo mientras está abierto
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // TODO: conectar con tu backend / servicio de autenticación
    console.log(mode, data);
  };

  return (
    <div className="auth-backdrop" onClick={onClose}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="auth-modal__close" aria-label="Cerrar" onClick={onClose}>
          ×
        </button>

        <h2 id="auth-title" className="auth-modal__title">
          {isRegister ? 'Crea tu cuenta' : 'Bienvenido de vuelta'}
        </h2>
        <p className="auth-modal__subtitle">
          {isRegister
            ? 'Regístrate para guardar tu itinerario y tus planes.'
            : 'Inicia sesión para ver tu itinerario y tus planes.'}
        </p>

        {/* key fuerza a remontar el form al cambiar de modo (reinicia campos y autoFocus) */}
        <form key={mode} className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="auth-field">
              <span>Nombre</span>
              <input name="name" type="text" autoComplete="name" required autoFocus />
            </label>
          )}

          <label className="auth-field">
            <span>Correo electrónico</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              autoFocus={!isRegister}
            />
          </label>

          <label className="auth-field">
            <span>Contraseña</span>
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="auth-submit">
            {isRegister ? 'Registrarme' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="auth-modal__switch">
          {isRegister ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <button type="button" onClick={() => onModeChange(isRegister ? 'login' : 'register')}>
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </div>
    </div>
  );
}