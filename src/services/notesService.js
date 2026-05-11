import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, getDocs, serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
 
// Helper per obtenir la referència a la col·lecció de l'usuari
const getNotesRef = (userId) => {
  return collection(db, 'users', userId, 'notes');
};

export const obtenirNotesDia = async (userId, data) => {
  try {
    const notesRef = getNotesRef(userId);
    // Consulta composta: filtra per dia i ordena per creació
    const q = query(
      notesRef,
      where('data_dia', '==', data),
      orderBy('data_creacio', 'desc')
    );
 
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      // Transformem el Timestamp de Firebase a string per a React
      data_creacio: doc.data().data_creacio?.toDate?.()?.toISOString() || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error obtenint notes:', error);
    throw error;
  }
};
 
export const afegirNota = async (userId, dataDia, notaDades) => {
  try {
    const notesRef = getNotesRef(userId);
    const novaNota = {
      contingut_text: notaDades.contingut_text,
      ruta_fitxer: notaDades.ruta_fitxer || null,
      etiquetes: notaDades.etiquetes || [],
      data_dia: dataDia,
      data_creacio: serverTimestamp(), // Deixem que el servidor posi l'hora
    };
 
    const docRef = await addDoc(notesRef, novaNota);
    return { id: docRef.id, ...novaNota, data_creacio: new Date().toISOString() };
  } catch (error) {
    console.error('Error afegint nota:', error);
    throw error;
  }
};

export const actualitzarNota = async (userId, noteId, notaDades) => {
  try {
    const noteRef = doc(db, 'users', userId, 'notes', noteId);
    await updateDoc(noteRef, {
      contingut_text: notaDades.contingut_text,
      ruta_fitxer: notaDades.ruta_fitxer || null,
      etiquetes: notaDades.etiquetes || [],
    });
    return { id: noteId, ...notaDades };
  } catch (error) {
    console.error('Error actualitzant nota:', error);
    throw error;
  }
};
 
export const esborrarNota = async (userId, noteId) => {
  try {
    const noteRef = doc(db, 'users', userId, 'notes', noteId);
    await deleteDoc(noteRef);
    return true;
  } catch (error) {
    console.error('Error esborrant nota:', error);
    throw error;
  }
};
