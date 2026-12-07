import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "interviewiq-4a61f.firebaseapp.com",
  projectId: "interviewiq-4a61f",
  storageBucket: "interviewiq-4a61f.firebasestorage.app",
  messagingSenderId: "836492093793",
  appId: "1:836492093793:web:874ebe5d2c80fe94b8bd20"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };