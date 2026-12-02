import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Language } from '../i18n/translations';
import {
  signInSupabaseWithEmail,
  signInSupabaseWithGoogle,
  signUpSupabaseWithEmail,
} from '../lib/supabaseSync';

interface SupabaseAuthModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSuccess: () => void;
}

export const SupabaseAuthModal: React.FC<SupabaseAuthModalProps> = ({
  open,
  onClose,
  lang,
  onSuccess,
}) => {
  const isEn = lang === 'en';
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);

    try {
      if (mode === 'signin') {
        const res = await signInSupabaseWithEmail(email.trim(), password);
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        onSuccess();
        onClose();
      } else {
        const res = await signUpSupabaseWithEmail(email.trim(), password, displayName);
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
        if (res.needsConfirmation) {
          setInfoMsg(
            isEn
              ? 'Check your email inbox to confirm your account, then sign in.'
              : 'กรุณาตรวจสอบอีเมลของคุณเพื่อยืนยันบัญชี แล้วเข้าสู่ระบบอีกครั้ง'
          );
          setMode('signin');
          return;
        }
        onSuccess();
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setBusy(true);
    const res = await signInSupabaseWithGoogle();
    if (res.error) {
      setErrorMsg(res.error);
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-white/90 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/70 dark:border-white/15 shadow-2xl p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">
            {mode === 'signin'
              ? isEn
                ? 'Sign in to DICETUBE'
                : 'เข้าสู่ระบบ DICETUBE'
              : isEn
                ? 'Create DICETUBE Account'
                : 'สมัครสมาชิก DICETUBE'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'ปิด'}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-800 dark:text-purple-200">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                {isEn ? 'Display Name' : 'ชื่อที่แสดง'}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder={isEn ? 'Your name' : 'ชื่อของคุณ'}
                className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-white/5 border border-purple-200/70 dark:border-white/15 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              {isEn ? 'Email' : 'อีเมล'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-white/5 border border-purple-200/70 dark:border-white/15 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              {isEn ? 'Password' : 'รหัสผ่าน'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 rounded-xl bg-white/80 dark:bg-white/5 border border-purple-200/70 dark:border-white/15 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy
              ? isEn
                ? 'Processing...'
                : 'กำลังดำเนินการ...'
              : mode === 'signin'
                ? isEn
                  ? 'Sign in'
                  : 'เข้าสู่ระบบ'
                : isEn
                  ? 'Sign up'
                  : 'สมัครสมาชิก'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-zinc-400">
          <div className="flex-1 h-px bg-purple-200/50 dark:bg-white/10" />
          <span>{isEn ? 'or' : 'หรือ'}</span>
          <div className="flex-1 h-px bg-purple-200/50 dark:bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy}
          className="w-full py-2.5 rounded-full bg-white hover:bg-zinc-50 dark:bg-white/10 dark:hover:bg-white/15 border border-purple-200/70 dark:border-white/15 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
        >
          {isEn ? 'Continue with Google' : 'ดำเนินการต่อด้วย Google'}
        </button>

        <p className="mt-4 text-center text-xs text-zinc-600 dark:text-zinc-400">
          {mode === 'signin' ? (
            <>
              {isEn ? "Don't have an account?" : 'ยังไม่มีบัญชี?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
              >
                {isEn ? 'Sign up' : 'สมัครสมาชิก'}
              </button>
            </>
          ) : (
            <>
              {isEn ? 'Already have an account?' : 'มีบัญชีอยู่แล้ว?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
              >
                {isEn ? 'Sign in' : 'เข้าสู่ระบบ'}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
};
