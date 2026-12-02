import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CommentItem } from '../types/video';
import { Language } from '../i18n/translations';
import { db, handleFirestoreError, OperationType } from './firebase';

const VALID_ID_RE = /^[a-zA-Z0-9_\-]+$/;

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned.length > 0 && VALID_ID_RE.test(cleaned) ? cleaned : 'unknown';
}

export interface LibraryEntryDoc {
  userId: string;
  videoId: string;
  watchedAtMs: number;
  watchLater: boolean;
  reaction: 'none' | 'liked' | 'disliked';
}

export interface UserLibraryState {
  historyIds: string[];
  watchLaterIds: string[];
  likeMap: Record<string, 'liked' | 'disliked'>;
  entriesByVideoId: Record<string, LibraryEntryDoc>;
}

export async function ensureUserProfile(
  user: User,
  defaultTheme: 'light' | 'dark',
  defaultLang: Language
): Promise<{ theme: 'light' | 'dark'; lang: Language } | null> {
  const uid = sanitizeFirestoreId(user.uid);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const theme = data.theme === 'dark' ? 'dark' : 'light';
      const lang: Language = data.lang === 'en' ? 'en' : 'th';
      return { theme, lang };
    }

    await setDoc(ref, {
      uid,
      theme: defaultTheme,
      lang: defaultLang,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserPreferences(
  uid: string,
  theme: 'light' | 'dark',
  lang: Language
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const path = `users/${safeUid}`;
  const ref = doc(db, 'users', safeUid);

  try {
    await updateDoc(ref, {
      theme,
      lang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserLibrary(
  uid: string,
  onData: (state: UserLibraryState) => void,
  onError?: (err: Error) => void
): () => void {
  const safeUid = sanitizeFirestoreId(uid);
  const path = `users/${safeUid}/library`;
  const q = query(collection(db, 'users', safeUid, 'library'), where('userId', '==', safeUid));

  return onSnapshot(
    q,
    (snapshot) => {
      const entriesByVideoId: Record<string, LibraryEntryDoc> = {};
      const historyList: { videoId: string; watchedAtMs: number }[] = [];
      const watchLaterIds: string[] = [];
      const likeMap: Record<string, 'liked' | 'disliked'> = {};

      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const videoId = typeof d.videoId === 'string' ? d.videoId : docSnap.id;
        const watchedAtMs = typeof d.watchedAtMs === 'number' ? d.watchedAtMs : 0;
        const watchLater = Boolean(d.watchLater);
        const reaction: 'none' | 'liked' | 'disliked' =
          d.reaction === 'liked' || d.reaction === 'disliked' ? d.reaction : 'none';

        entriesByVideoId[videoId] = {
          userId: safeUid,
          videoId,
          watchedAtMs,
          watchLater,
          reaction,
        };

        if (watchedAtMs > 0) {
          historyList.push({ videoId, watchedAtMs });
        }
        if (watchLater) {
          watchLaterIds.push(videoId);
        }
        if (reaction === 'liked' || reaction === 'disliked') {
          likeMap[videoId] = reaction;
        }
      });

      historyList.sort((a, b) => b.watchedAtMs - a.watchedAtMs);

      onData({
        historyIds: historyList.map((item) => item.videoId),
        watchLaterIds,
        likeMap,
        entriesByVideoId,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function upsertLibraryEntry(
  uid: string,
  rawVideoId: string,
  patch: Partial<Pick<LibraryEntryDoc, 'watchedAtMs' | 'watchLater' | 'reaction'>>,
  existingEntry?: LibraryEntryDoc
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const videoId = sanitizeFirestoreId(rawVideoId);
  const path = `users/${safeUid}/library/${videoId}`;
  const ref = doc(db, 'users', safeUid, 'library', videoId);

  const nextWatchedAtMs =
    patch.watchedAtMs !== undefined ? Math.max(0, patch.watchedAtMs) : existingEntry?.watchedAtMs ?? 0;
  const nextWatchLater =
    patch.watchLater !== undefined ? patch.watchLater : existingEntry?.watchLater ?? false;
  const nextReaction =
    patch.reaction !== undefined ? patch.reaction : existingEntry?.reaction ?? 'none';

  try {
    if (existingEntry) {
      await updateDoc(ref, {
        watchedAtMs: nextWatchedAtMs,
        watchLater: nextWatchLater,
        reaction: nextReaction,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: safeUid,
        videoId,
        watchedAtMs: nextWatchedAtMs,
        watchLater: nextWatchLater,
        reaction: nextReaction,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingEntry ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function clearUserWatchHistory(
  uid: string,
  entriesByVideoId: Record<string, LibraryEntryDoc>
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid);
  const watchedEntries = Object.values(entriesByVideoId).filter((e) => e.watchedAtMs > 0);
  if (watchedEntries.length === 0) return;

  const path = `users/${safeUid}/library`;
  try {
    for (let i = 0; i < watchedEntries.length; i += 400) {
      const chunk = watchedEntries.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const entry of chunk) {
        const ref = doc(db, 'users', safeUid, 'library', sanitizeFirestoreId(entry.videoId));
        if (!entry.watchLater && entry.reaction === 'none') {
          batch.delete(ref);
        } else {
          batch.update(ref, {
            watchedAtMs: 0,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function formatRelativeTime(ts: unknown, lang: Language): string {
  if (!(ts instanceof Timestamp)) {
    return lang === 'en' ? 'Just now' : 'เมื่อสักครู่';
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - ts.toMillis()) / 1000));
  if (diffSec < 60) return lang === 'en' ? 'Just now' : 'เมื่อสักครู่';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return lang === 'en' ? `${diffMin}m ago` : `${diffMin} นาทีที่แล้ว`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return lang === 'en' ? `${diffHr}h ago` : `${diffHr} ชั่วโมงที่แล้ว`;
  const diffDay = Math.floor(diffHr / 24);
  return lang === 'en' ? `${diffDay}d ago` : `${diffDay} วันที่แล้ว`;
}

export function subscribeVideoComments(
  rawVideoId: string,
  lang: Language,
  onData: (comments: CommentItem[]) => void
): () => void {
  const videoId = sanitizeFirestoreId(rawVideoId);
  const path = `videos/${videoId}/comments`;
  const q = query(collection(db, 'videos', videoId, 'comments'), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CommentItem[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: docSnap.id,
          author: typeof d.authorName === 'string' ? d.authorName : 'DICE Fan',
          authorInitials: typeof d.authorInitials === 'string' ? d.authorInitials : 'DF',
          authorColor: typeof d.authorColor === 'string' ? d.authorColor : '#7c3aed',
          timeAgo: formatRelativeTime(d.createdAt, lang),
          text: typeof d.text === 'string' ? d.text : '',
          likes: 0,
          liked: false,
        });
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCommentLikes(
  rawVideoId: string,
  rawCommentId: string,
  currentUid: string | null,
  onData: (count: number, likedByMe: boolean) => void
): () => void {
  const videoId = sanitizeFirestoreId(rawVideoId);
  const commentId = sanitizeFirestoreId(rawCommentId);
  const path = `videos/${videoId}/comments/${commentId}/likes`;
  const ref = collection(db, 'videos', videoId, 'comments', commentId, 'likes');

  return onSnapshot(
    ref,
    (snapshot) => {
      let likedByMe = false;
      if (currentUid) {
        const safeUid = sanitizeFirestoreId(currentUid);
        snapshot.forEach((docSnap) => {
          if (docSnap.id === safeUid) likedByMe = true;
        });
      }
      onData(snapshot.size, likedByMe);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addVideoComment(
  rawVideoId: string,
  user: User,
  rawText: string
): Promise<void> {
  const videoId = sanitizeFirestoreId(rawVideoId);
  const uid = sanitizeFirestoreId(user.uid);
  const commentId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `videos/${videoId}/comments/${commentId}`;

  const rawName = (user.displayName || user.email?.split('@')[0] || 'DICE Fan').trim();
  const authorName = rawName.slice(0, 80) || 'DICE Fan';
  const authorInitials = authorName.slice(0, 2).toUpperCase() || 'DF';
  const text = rawText.trim().slice(0, 1000);
  if (!text) return;

  try {
    await setDoc(doc(db, 'videos', videoId, 'comments', commentId), {
      videoId,
      authorUid: uid,
      authorName,
      authorInitials,
      authorColor: '#7c3aed',
      text,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleVideoCommentLike(
  rawVideoId: string,
  rawCommentId: string,
  uid: string,
  currentlyLiked: boolean
): Promise<void> {
  const videoId = sanitizeFirestoreId(rawVideoId);
  const commentId = sanitizeFirestoreId(rawCommentId);
  const safeUid = sanitizeFirestoreId(uid);
  const path = `videos/${videoId}/comments/${commentId}/likes/${safeUid}`;
  const ref = doc(db, 'videos', videoId, 'comments', commentId, 'likes', safeUid);

  try {
    if (currentlyLiked) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        userId: safeUid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, currentlyLiked ? OperationType.DELETE : OperationType.CREATE, path);
  }
}
