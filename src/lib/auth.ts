"use client";

import type { User } from "firebase/auth";

export const isFirebaseReady = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

// Firebase throws on load without its settings, so it's only loaded when used.
async function load() {
  if (!isFirebaseReady) throw new Error("not-configured");
  const [client, auth, store] = await Promise.all([
    import("@/lib/firebase"),
    import("firebase/auth"),
    import("firebase/firestore")
  ]);
  return { ...client, ...auth, ...store };
}

async function startSession(user: User) {
  const response = await fetch("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: await user.getIdToken() })
  });
  if (!response.ok) throw new Error("session-refused");
}

async function saveProfile(user: User, name: string) {
  const { db, doc, getDoc, setDoc, serverTimestamp } = await load();
  const profile = doc(db, "users", user.uid);
  if ((await getDoc(profile)).exists()) return;
  await setDoc(profile, { email: user.email, name, role: "guest", favorites: [], createdAt: serverTimestamp() });
}

export async function signIn(email: string, password: string) {
  const { auth, signInWithEmailAndPassword } = await load();
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  await startSession(user);
}

export async function signInWithGoogle() {
  const { auth, googleProvider, signInWithPopup } = await load();
  const { user } = await signInWithPopup(auth, googleProvider);
  await saveProfile(user, user.displayName ?? "Guest");
  await startSession(user);
}

export async function register(name: string, email: string, password: string) {
  const { auth, createUserWithEmailAndPassword } = await load();
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await saveProfile(user, name);
  await startSession(user);
}

export async function sendReset(email: string) {
  const { auth, sendPasswordResetEmail } = await load();
  await sendPasswordResetEmail(auth, email);
}

export async function signOutUser() {
  const { auth, signOut } = await load();
  await signOut(auth);
  await fetch("/api/session", { method: "DELETE" });
}

/** Reports who is signed in, and renews the hourly session. Returns a function that stops it. */
export function watchUser(onChange: (user: User | null) => void) {
  let stop = () => {};
  let stopped = false;
  if (isFirebaseReady) {
    load().then(({ auth, onIdTokenChanged }) => {
      if (stopped) return;
      stop = onIdTokenChanged(auth, (user) => {
        onChange(user);
        if (user) startSession(user).catch(() => {});
      });
    });
  }
  return () => {
    stopped = true;
    stop();
  };
}

const messages: Record<string, string> = {
  "not-configured": "Sign-in isn't set up yet. Add the Firebase settings from .env.example.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
  "auth/weak-password": "Choose a longer password.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
  "auth/popup-closed-by-user": "The Google window was closed before you finished.",
  "auth/network-request-failed": "Can't connect. Check your internet connection."
};

export function explain(error: unknown) {
  const { code, message } = error as { code?: string; message?: string };
  return messages[code ?? message ?? ""] ?? "That didn't work. Try again.";
}
