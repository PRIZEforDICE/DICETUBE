import { createClient, SupabaseClient, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { CommentItem } from '../types/video';
import { formatRelativeSeconds, isSupportedLanguage, Language } from '../i18n/translations';
import { LibraryEntryDoc, sanitizeFirestoreId, UserLibraryState } from './firestoreSync';

export interface AppUser {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfig: { url: string; anonKey: string } | null = null;
let initPromise: Promise<SupabaseClient | null> | null = null;

function mapSupabaseUser(user: SupabaseAuthUser | null): AppUser | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  const displayName =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    (user.email ? user.email.split('@')[0] : 'DICETUBE User');
  const photoURL =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    null;
  return {
    uid: user.id,
    displayName,
    photoURL,
  };
}

async function isSupabaseSchemaReady(url: string, anonKey: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2500);
  try {
    const resp = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/user_preferences?select=user_id&limit=1`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      signal: controller.signal,
    });
    if (resp.status === 404) {
      return false;
    }
    return resp.ok || resp.status === 401 || resp.status === 403;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (cachedClient) return cachedClient;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    let url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
    let anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

    if (!/^https:\/\/[a-zA-Z0-9.-]+/.test(url) || anonKey.length === 0) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 2500);
      try {
        const resp = await fetch('/api/supabase/config', { signal: controller.signal });
        if (resp.ok) {
          const cfg = (await resp.json()) as { enabled?: boolean; url?: string; anonKey?: string };
          if (cfg.enabled && cfg.url && cfg.anonKey) {
            url = cfg.url.trim();
            anonKey = cfg.anonKey.trim();
          }
        }
      } catch {
        // Ignore config fetch failure and fall back to Firebase
      } finally {
        window.clearTimeout(timer);
      }
    }

    if (!/^https:\/\/[a-zA-Z0-9.-]+/.test(url) || anonKey.length === 0) {
      return null;
    }

    const ready = await isSupabaseSchemaReady(url, anonKey);
    if (!ready) {
      console.warn('Supabase schema (supabase_schema.sql) is not installed yet; falling back to Firebase.');
      return null;
    }

    cachedConfig = { url: url.replace(/\/+$/, ''), anonKey };
    cachedClient = createClient(cachedConfig.url, cachedConfig.anonKey);
    return cachedClient;
  })();

  return initPromise;
}

export async function signInSupabaseWithEmail(
  email: string,
  password: string
): Promise<{ user: AppUser | null; error: string | null }> {
  const sb = await getSupabaseClient();
  if (!sb) return { user: null, error: 'Supabase is not configured.' };
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  return { user: mapSupabaseUser(data.user), error: null };
}

export async function signUpSupabaseWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{ user: AppUser | null; needsConfirmation: boolean; error: string | null }> {
  const sb = await getSupabaseClient();
  if (!sb) return { user: null, needsConfirmation: false, error: 'Supabase is not configured.' };
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: displayName.trim().slice(0, 80) || email.split('@')[0] },
    },
  });
  if (error) return { user: null, needsConfirmation: false, error: error.message };
  const needsConfirmation = Boolean(data.user && !data.session);
  return { user: mapSupabaseUser(data.user), needsConfirmation, error: null };
}

export async function signInSupabaseWithGoogle(): Promise<{ error: string | null }> {
  const sb = await getSupabaseClient();
  if (!sb || !cachedConfig) return { error: 'Supabase is not configured.' };

  try {
    const settingsResp = await fetch(`${cachedConfig.url}/auth/v1/settings`, {
      headers: { apikey: cachedConfig.anonKey },
    });
    if (settingsResp.ok) {
      const settings = (await settingsResp.json()) as { external?: { google?: boolean } };
      if (!settings?.external?.google) {
        return {
          error: 'Google Sign-In is not enabled in this Supabase project (Authentication → Providers → Google). Please sign in with Email instead.',
        };
      }
    }
  } catch {
    // Proceed to OAuth attempt if settings check fails
  }

  try {
    if (window.self !== window.top) {
      return {
        error: 'Google OAuth redirect cannot open inside an embedded preview frame. Please open the app in a new tab or sign in with Email.',
      };
    }
  } catch {
    // Cross-origin frame check
  }

  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  return { error: error ? error.message : null };
}

export async function signOutSupabase(): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export function subscribeSupabaseAuth(
  cb: (user: AppUser | null) => void
): () => void {
  let active = true;
  let unsubscribe = () => {};

  void getSupabaseClient().then((sb) => {
    if (!active || !sb) return;
    void sb.auth.getSession().then(({ data }) => {
      if (active) cb(mapSupabaseUser(data.session?.user ?? null));
    });
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      if (active) cb(mapSupabaseUser(session?.user ?? null));
    });
    unsubscribe = () => data.subscription.unsubscribe();
  });

  return () => {
    active = false;
    unsubscribe();
  };
}

export async function ensureSupabaseUserProfile(
  uid: string,
  defaultTheme: 'light' | 'dark',
  defaultLang: Language
): Promise<{ theme: 'light' | 'dark'; lang: Language } | null> {
  const sb = await getSupabaseClient();
  if (!sb) return null;

  const { data } = await sb
    .from('user_preferences')
    .select('theme, lang')
    .eq('user_id', uid)
    .maybeSingle();

  if (data) {
    return {
      theme: data.theme === 'dark' ? 'dark' : 'light',
      lang: isSupportedLanguage(data.lang) ? data.lang : 'th',
    };
  }

  await sb.from('user_preferences').upsert({
    user_id: uid,
    theme: defaultTheme,
    lang: defaultLang,
    updated_at: new Date().toISOString(),
  });
  return null;
}

export async function saveSupabaseUserPreferences(
  uid: string,
  theme: 'light' | 'dark',
  lang: Language
): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;
  await sb.from('user_preferences').upsert({
    user_id: uid,
    theme,
    lang,
    updated_at: new Date().toISOString(),
  });
}

export async function fetchSupabaseUserLibrary(uid: string): Promise<UserLibraryState> {
  const sb = await getSupabaseClient();
  if (!sb) {
    return { historyIds: [], watchLaterIds: [], likeMap: {}, entriesByVideoId: {} };
  }

  const { data, error } = await sb
    .from('user_library')
    .select('video_id, watched_at_ms, watch_later, reaction')
    .eq('user_id', uid);

  if (error || !data) {
    return { historyIds: [], watchLaterIds: [], likeMap: {}, entriesByVideoId: {} };
  }

  const entriesByVideoId: Record<string, LibraryEntryDoc> = {};
  const historyList: { videoId: string; watchedAtMs: number }[] = [];
  const watchLaterIds: string[] = [];
  const likeMap: Record<string, 'liked' | 'disliked'> = {};

  for (const row of data) {
    const videoId = String(row.video_id);
    const watchedAtMs = Number(row.watched_at_ms) || 0;
    const watchLater = Boolean(row.watch_later);
    const reaction: 'none' | 'liked' | 'disliked' =
      row.reaction === 'liked' || row.reaction === 'disliked' ? row.reaction : 'none';

    entriesByVideoId[videoId] = {
      userId: uid,
      videoId,
      watchedAtMs,
      watchLater,
      reaction,
    };

    if (watchedAtMs > 0) historyList.push({ videoId, watchedAtMs });
    if (watchLater) watchLaterIds.push(videoId);
    if (reaction === 'liked' || reaction === 'disliked') likeMap[videoId] = reaction;
  }

  historyList.sort((a, b) => b.watchedAtMs - a.watchedAtMs);

  return {
    historyIds: historyList.map((i) => i.videoId),
    watchLaterIds,
    likeMap,
    entriesByVideoId,
  };
}

export async function upsertSupabaseLibraryEntry(
  uid: string,
  rawVideoId: string,
  patch: Partial<Pick<LibraryEntryDoc, 'watchedAtMs' | 'watchLater' | 'reaction'>>,
  existingEntry?: LibraryEntryDoc
): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;
  const videoId = sanitizeFirestoreId(rawVideoId);

  const watched_at_ms =
    patch.watchedAtMs !== undefined ? Math.max(0, patch.watchedAtMs) : existingEntry?.watchedAtMs ?? 0;
  const watch_later =
    patch.watchLater !== undefined ? patch.watchLater : existingEntry?.watchLater ?? false;
  const reaction =
    patch.reaction !== undefined ? patch.reaction : existingEntry?.reaction ?? 'none';

  await sb.from('user_library').upsert({
    user_id: uid,
    video_id: videoId,
    watched_at_ms,
    watch_later,
    reaction,
    updated_at: new Date().toISOString(),
  });
}

export async function clearSupabaseWatchHistory(uid: string): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;
  await sb
    .from('user_library')
    .update({ watched_at_ms: 0, updated_at: new Date().toISOString() })
    .eq('user_id', uid)
    .gt('watched_at_ms', 0);
}

function formatIsoRelative(iso: string, lang: Language): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return formatRelativeSeconds(0, lang);
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  return formatRelativeSeconds(diffSec, lang);
}

export async function fetchSupabaseVideoComments(
  rawVideoId: string,
  currentUid: string | null,
  lang: Language
): Promise<CommentItem[]> {
  const sb = await getSupabaseClient();
  if (!sb) return [];
  const videoId = sanitizeFirestoreId(rawVideoId);

  const { data: comments } = await sb
    .from('video_comments')
    .select('id, author_name, author_initials, author_color, text, created_at')
    .eq('video_id', videoId)
    .order('created_at', { ascending: false });

  if (!comments || comments.length === 0) return [];

  const commentIds = comments.map((c) => String(c.id));
  const { data: likes } = await sb
    .from('comment_likes')
    .select('comment_id, user_id')
    .in('comment_id', commentIds);

  const countMap = new Map<string, number>();
  const likedSet = new Set<string>();
  for (const row of likes || []) {
    const cid = String(row.comment_id);
    countMap.set(cid, (countMap.get(cid) || 0) + 1);
    if (currentUid && row.user_id === currentUid) {
      likedSet.add(cid);
    }
  }

  return comments.map((c) => ({
    id: String(c.id),
    author: String(c.author_name || 'DICE Fan'),
    authorInitials: String(c.author_initials || 'DF'),
    authorColor: String(c.author_color || '#7c3aed'),
    timeAgo: formatIsoRelative(String(c.created_at), lang),
    text: String(c.text || ''),
    likes: countMap.get(String(c.id)) || 0,
    liked: likedSet.has(String(c.id)),
  }));
}

export async function addSupabaseVideoComment(
  rawVideoId: string,
  user: AppUser,
  rawText: string
): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;
  const videoId = sanitizeFirestoreId(rawVideoId);
  const id = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const authorName = (user.displayName || 'DICE Fan').trim().slice(0, 80) || 'DICE Fan';
  const authorInitials = authorName.slice(0, 2).toUpperCase() || 'DF';
  const text = rawText.trim().slice(0, 1000);
  if (!text) return;

  await sb.from('video_comments').insert({
    id,
    video_id: videoId,
    author_uid: user.uid,
    author_name: authorName,
    author_initials: authorInitials,
    author_color: '#7c3aed',
    text,
  });
}

export async function toggleSupabaseCommentLike(
  commentId: string,
  uid: string,
  currentlyLiked: boolean
): Promise<void> {
  const sb = await getSupabaseClient();
  if (!sb) return;

  if (currentlyLiked) {
    await sb.from('comment_likes').delete().eq('comment_id', commentId).eq('user_id', uid);
  } else {
    await sb.from('comment_likes').insert({ comment_id: commentId, user_id: uid });
  }
}
