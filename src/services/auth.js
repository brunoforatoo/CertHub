import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

async function ensureUserProfile(user, displayName) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: displayName || user.displayName || '',
      email: user.email || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * "Lembrar de mim": mantém a sessão após fechar o navegador. Sem ela, a
 * sessão termina quando a aba ou janela é fechada.
 */
function applyPersistence(remember) {
  return setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
}

export async function register({ name, email, password }) {
  await applyPersistence(true);
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(user, { displayName: name.trim() });
  await ensureUserProfile(user, name.trim());
  return user;
}

export async function login({ email, password, remember = true }) {
  await applyPersistence(remember);
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return user;
}

export async function loginWithGoogle({ remember = true } = {}) {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  // O popup abre primeiro (antes de qualquer espera) para não ser bloqueado;
  // a persistência escolhida é aplicada em seguida à sessão já criada.
  const { user } = await signInWithPopup(auth, provider);
  await applyPersistence(remember);
  await ensureUserProfile(user);
  return user;
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export function logout() {
  return signOut(auth);
}

export async function updateDisplayName(user, name) {
  const displayName = name.trim();
  await updateProfile(user, { displayName });
  await ensureUserProfile(user, displayName);
  await updateDoc(doc(db, 'users', user.uid), { displayName, updatedAt: serverTimestamp() });
}
