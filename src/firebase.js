import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBGtiuT1fPf9Nh3PY-keyFbpVpY7sT3h3o",
  authDomain: "greenhouse-monitor-e9056.firebaseapp.com",
  projectId: "greenhouse-monitor-e9056",
  storageBucket: "greenhouse-monitor-e9056.firebasestorage.app",
  messagingSenderId: "267003662038",
  appId: "1:267003662038:web:f49f7d6d61e89757000377",
  measurementId: "G-2JEXYFL9DL"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
