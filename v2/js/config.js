/* Configuración pública del proyecto. La apiKey de Firebase no es secreta: la protección está en las reglas de Firestore
   y en restringir la clave a tu dominio en Google Cloud Console. */
export const firebaseConfig = {
  apiKey: "AIzaSyDnzXP59rK49bmKbDeYX8oUtobVaKyI2A4",
  authDomain: "mi-lms-563bf.firebaseapp.com",
  projectId: "mi-lms-563bf",
  storageBucket: "mi-lms-563bf.firebasestorage.app",
  messagingSenderId: "303910884065",
  appId: "1:303910884065:web:5f2fe854e17fd25ed21da0"
};

export const APP = {
  name: 'INASEP',
  passPercent: 60,          // nota mínima por defecto (en la etapa 3 se podrá fijar por examen)
  workerUrl: '',            // etapa 2: URL del Worker que califica los exámenes
  loginMaxFails: 5,
  loginLockMs: 5 * 60 * 1000
};
