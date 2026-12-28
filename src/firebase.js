import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyAGLvgHAJL8ERtMcrjqMUELrrwJhjMrb-8',
  authDomain: 'lostandfoundukh.firebaseapp.com',
  projectId: 'lostandfoundukh',
  storageBucket: 'lostandfoundukh.firebasestorage.app',
  messagingSenderId: '819533677651',
  appId: '1:819533677651:web:5860b994aabc2c8d2872a6',
  measurementId: 'G-9D24SGGE1R',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export let analytics = null;
isSupported()
  .then((ok) => {
    if (ok) analytics = getAnalytics(app);
  })
  .catch(() => {});
