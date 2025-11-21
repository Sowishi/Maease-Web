// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB7Pvj4QCDmofZotnUywILcNWH9ndS-yOI",
  authDomain: "maease.firebaseapp.com",
  projectId: "maease",
  storageBucket: "maease.firebasestorage.app",
  messagingSenderId: "663819119560",
  appId: "1:663819119560:web:709ea378208962caccaefd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);