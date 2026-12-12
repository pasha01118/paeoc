import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export function getBackend() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("Firebase project is missing");
  const credentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const app = getApps().find(item => item.name === "paeoc-server") ?? initializeApp({
    projectId,
    credential: credentials ? cert(JSON.parse(credentials)) : applicationDefault(),
  }, "paeoc-server");
  return { auth: getAuth(app), db: getFirestore(app) };
}
