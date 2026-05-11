// src/hooks/useAuth.js
import { useState, useEffect } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
 
export const useAuth = () => {
  const [usuari, establirUsuari] = useState(null);
  const [carregant, establirCarregant] = useState(true);
  const [error, establirError] = useState(null);
 
  // Escoltar canvis en l'estat d'autenticació
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Usuari autenticat
        establirUsuari({
          id: user.uid,
          nom: user.displayName,
          email: user.email,
          avatar: user.photoURL,
        });
      } else {
        // Usuari no autenticat
        establirUsuari(null);
      }
      establirCarregant(false);
    });
 
    // Neteja de la subscripció
    return () => unsubscribe();
  }, []);
 
  // Iniciar sessió amb Google
  const accedirAmbGoogle = async () => {
    try {
      establirError(null);
      const result = await signInWithPopup(auth, googleProvider);
      return result.user; // onAuthStateChanged actualitzarà l'estat
    } catch (error) {
      console.error('Error al iniciar sessió amb Google:', error);
      establirError(error.message);
      throw error;
    }
  };
 
  // Tancar sessió
  const tancarSessio = async () => {
    try {
      establirError(null);
      await signOut(auth);
    } catch (error) {
      console.error('Error al tancar sessió:', error);
      establirError(error.message);
      throw error;
    }
  };
 
  return {
    usuari,
    carregant,
    error,
    accedirAmbGoogle,
    tancarSessio,
  };
};
