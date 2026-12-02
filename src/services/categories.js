import {
  collection, doc, onSnapshot, addDoc, updateDoc, writeBatch, serverTimestamp, query, where, getDocs,
} from 'firebase/firestore';
import { db } from '../firebase/config';

const categoriesRef = (uid) => collection(db, 'users', uid, 'categories');

export function subscribeCategories(uid, onData, onError) {
  return onSnapshot(
    categoriesRef(uid),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      onData(items);
    },
    onError,
  );
}

export function createCategory(uid, { name, color }) {
  return addDoc(categoriesRef(uid), {
    name: name.trim(),
    color,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function updateCategory(uid, categoryId, { name, color }) {
  return updateDoc(doc(db, 'users', uid, 'categories', categoryId), {
    name: name.trim(),
    color,
    updatedAt: serverTimestamp(),
  });
}

/** Exclui a categoria e deixa seus certificados sem categoria. */
export async function deleteCategory(uid, categoryId) {
  const certs = await getDocs(
    query(collection(db, 'users', uid, 'certificates'), where('categoryId', '==', categoryId)),
  );
  const docs = certs.docs;
  // Lotes de até 450 operações para respeitar o limite do Firestore.
  for (let i = 0; i < docs.length || i === 0; i += 450) {
    const batch = writeBatch(db);
    docs.slice(i, i + 450).forEach((d) =>
      batch.update(d.ref, { categoryId: null, updatedAt: serverTimestamp() }),
    );
    if (i + 450 >= docs.length) batch.delete(doc(db, 'users', uid, 'categories', categoryId));
    await batch.commit();
  }
}
