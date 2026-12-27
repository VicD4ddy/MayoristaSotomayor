import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, ShieldAlert, User } from 'lucide-react';
import {
  MAX_LOGIN_ATTEMPTS,
  clearLockoutState,
  createSession,
  getLockoutState,
  recordFailedAttempt,
  saveAuthSession,
  verifyCredentials,
  type AuthSession,
} from '../lib/auth';

export interface LoginScreenProps {
  isDarkMode: boolean;
  onLoginSuccess: (session: AuthSession) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ isDarkMode, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number>(() => getLockoutState().lockedUntil);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const remainingLockSec = lockedUntil > nowMs ? Math.ceil((lockedUntil - nowMs) / 1000) : 0;
  const isLocked = remainingLockSec > 0;

  useEffect(() => {
    if (lockedUntil <= Date.now()) {
      if (lockedUntil > 0) {
        clearLockoutState();
        setLockedUntil(0);
        setErrorMessage(null);
      }
      return;
    }

    const interval = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (lockedUntil <= current) {
        window.clearInterval(interval);
        clearLockoutState();
        setLockedUntil(0);
        setErrorMessage(null);
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [lockedUntil]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const currentLock = getLockoutState();
    if (currentLock.lockedUntil > Date.now()) {
      setLockedUntil(currentLock.lockedUntil);
      setNowMs(Date.now());
      return;
    }

    if (!username.trim() || !password) {
      setErrorMessage('Ingresa tu usuario y contraseña para continuar.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const isValid = await verifyCredentials(username, password);
      if (!isValid) {
        const nextLock = recordFailedAttempt();
        if (nextLock.lockedUntil > Date.now()) {
          setLockedUntil(nextLock.lockedUntil);
          setNowMs(Date.now());
          setErrorMessage(null);
        } else {
          const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - nextLock.failedAttempts);
          setErrorMessage(
            `Usuario o contraseña incorrectos. Te ${remaining === 1 ? 'queda' : 'quedan'} ${remaining} ${remaining === 1 ? 'intento' : 'intentos'}.`
          );
        }
        return;
      }

      clearLockoutState();
      const session = createSession(rememberMe);
      saveAuthSession(session, rememberMe);
      onLoginSuccess(session);
    } catch {
      setErrorMessage('No se pudo verificar el acceso. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 min-h-screen w-full relative z-10 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-[410px] w-full rounded-2xl bg-white dark:bg-[#0E1422] border border-gray-200 dark:border-[#1E293B] shadow-2xl p-6 sm:p-8 transition-colors">
        {/* Encabezado y Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`px-4 py-2.5 rounded-xl mb-4 flex items-center justify-center ${
              isDarkMode
                ? 'bg-[#F8FAFC] border border-slate-200/80 shadow-xs'
                : 'bg-slate-50/80 border border-slate-200/60'
            }`}
          >
            <img
              src="/SOTOMAYORmayoristasinfondo.png"
              alt="Repuestos Sotomayor Mayorista"
              className="h-14 w-auto object-contain"
            />
          </div>
          <h1 className="font-display text-lg font-bold text-gray-900 dark:text-white tracking-tight">
            Repuestos Sotomayor, C.A.
          </h1>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Sistema ERP Mayorista &bull; Control de Acceso
          </p>
        </div>

        {/* Formulario de Acceso */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="login-username"
              className="block text-[11px] font-semibold uppercase tracking-wide text-gray-600 dark:text-slate-300"
            >
              Usuario
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                disabled={isLocked || isSubmitting}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ingresa tu usuario"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#FF5C1B] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-[11px] font-semibold uppercase tracking-wide text-gray-600 dark:text-slate-300"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                disabled={isLocked || isSubmitting}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ingresa tu contraseña"
                className="w-full h-10 pl-9 pr-10 rounded-lg border border-gray-300 dark:border-[#28354D] bg-white dark:bg-[#161F33] text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-[#FF5C1B] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isLocked || isSubmitting}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-gray-400 hover:text-gray-700 dark:text-slate-500 dark:hover:text-slate-200 cursor-pointer transition disabled:opacity-50"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isLocked || isSubmitting}
              className="w-3.5 h-3.5 rounded border-gray-300 accent-[#FF5C1B] cursor-pointer"
            />
            <span className="text-xs text-gray-600 dark:text-slate-300">
              Mantener sesión iniciada
            </span>
          </label>

          {/* Alerta de bloqueo temporal */}
          {isLocked && (
            <div
              role="alert"
              className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-3 py-2.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Demasiados intentos fallidos. Intenta nuevamente en{' '}
                <strong className="font-mono tabular-nums font-bold">{remainingLockSec} s</strong>.
              </span>
            </div>
          )}

          {/* Alerta de error de credenciales */}
          {!isLocked && errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300/80 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/40 px-3 py-2.5 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLocked || isSubmitting}
            className="btn-primary w-full h-10 text-sm font-semibold mt-1"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {isLocked
                ? `Bloqueado (${remainingLockSec}s)`
                : isSubmitting
                ? 'Verificando...'
                : 'Ingresar al Sistema'}
            </span>
          </button>
        </form>

        {/* Pie institucional */}
        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-[#1E293B] flex items-center justify-between text-[10px] font-mono tabular-nums text-gray-400 dark:text-slate-500">
          <span>J-07590371-4</span>
          <span>Valencia, VE</span>
        </div>
      </div>
    </main>
  );
};

export default LoginScreen;
