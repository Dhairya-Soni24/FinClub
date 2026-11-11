import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, doc,
  updateDoc, deleteDoc, query, orderBy, serverTimestamp, setDoc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBs-QwtVn0fbs-jpXZRwNP61WRb7ZRpjd8",
  authDomain: "financeclub-2026.firebaseapp.com",
  projectId: "financeclub-2026",
  storageBucket: "financeclub-2026.firebasestorage.app",
  messagingSenderId: "140452905287",
  appId: "1:140452905287:web:669588b5d15bcd77aa8c62"
};

const app  = initializeApp(firebaseConfig);
const db   = getFirestore(app);
const auth = getAuth(app);
export { db, auth };

export function onAuthChange(cb) { return onAuthStateChanged(auth, cb); }
export async function loginEmail(e, p) { return signInWithEmailAndPassword(auth, e, p); }
export async function loginGoogle() { return signInWithPopup(auth, new GoogleAuthProvider()); }
export async function logout() { return signOut(auth); }

export async function createMemberAccount(email, password) {
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`;
  const res  = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = await res.json();
  if (data.error) {
    const m = data.error.message;
    if (m === "EMAIL_EXISTS")        throw new Error("This email is already registered.");
    if (m === "INVALID_EMAIL")       throw new Error("Please enter a valid email.");
    if (m.includes("WEAK_PASSWORD")) throw new Error("Password must be at least 6 characters.");
    throw new Error(m);
  }
  return data;
}

export async function addMember(d)    { return addDoc(collection(db,"members"),{...d,createdAt:serverTimestamp()}); }
export async function getMembers()    { const s=await getDocs(query(collection(db,"members"),orderBy("createdAt","asc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
export async function deleteMember(id){ return deleteDoc(doc(db,"members",id)); }

export async function addEvent(d)     { return addDoc(collection(db,"events"),{...d,createdAt:serverTimestamp()}); }
export async function getEvents()     { const s=await getDocs(query(collection(db,"events"),orderBy("createdAt","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
export async function updateEvent(id,d){ return updateDoc(doc(db,"events",id),d); }
export async function deleteEvent(id) { return deleteDoc(doc(db,"events",id)); }

export async function addAnnouncement(d)    { return addDoc(collection(db,"announcements"),{...d,createdAt:serverTimestamp()}); }
export async function getAnnouncements()    { const s=await getDocs(query(collection(db,"announcements"),orderBy("createdAt","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
export async function deleteAnnouncement(id){ return deleteDoc(doc(db,"announcements",id)); }

export async function addPost(d)    { return addDoc(collection(db,"forum"),{...d,likes:0,createdAt:serverTimestamp()}); }
export async function getPosts()    { const s=await getDocs(query(collection(db,"forum"),orderBy("createdAt","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
export async function likePost(id,n){ return updateDoc(doc(db,"forum",id),{likes:n+1}); }
export async function deletePost(id){ return deleteDoc(doc(db,"forum",id)); }

export async function addQuiz(d)    { return addDoc(collection(db,"quizzes"),{...d,createdAt:serverTimestamp()}); }
export async function getQuizzes()  { const s=await getDocs(query(collection(db,"quizzes"),orderBy("createdAt","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
export async function deleteQuiz(id){ return deleteDoc(doc(db,"quizzes",id)); }

export async function saveAttendance(eId,eTitle,date,ids){
  return setDoc(doc(db,"attendance",`${eId}_${date}`),{eventId:eId,eventTitle:eTitle,date,presentIds:ids,updatedAt:serverTimestamp()});
}
export async function getAllAttendance(){ const s=await getDocs(query(collection(db,"attendance"),orderBy("date","desc"))); return s.docs.map(d=>({id:d.id,...d.data()})); }
