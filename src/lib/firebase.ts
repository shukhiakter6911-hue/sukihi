import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyAGJMa1GYyUBG9iNBBHKgMSaCoPe31Osr0',
  authDomain: 'sukhi-5da76.firebaseapp.com',
  projectId: 'sukhi-5da76',
  storageBucket: 'sukhi-5da76.firebasestorage.app',
  messagingSenderId: '877133775433',
  appId: '1:877133775433:web:064b3ce5392f979dc8f598',
  measurementId: 'G-1LRFJ6CXMQ',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Safely initialize Analytics only in supported browser contexts
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics blocked or unavailable in sandboxed iframe — safe to ignore
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  projectId: string;
}

export function isPermissionError(error: unknown): boolean {
  if (!error) return false;
  const msg = error instanceof Error ? error.message : String(error);
  const code = (error as { code?: string })?.code ?? '';
  return (
    code === 'permission-denied' ||
    msg.toLowerCase().includes('missing or insufficient permissions') ||
    msg.toLowerCase().includes('permission-denied')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    projectId: firebaseConfig.projectId,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw error instanceof Error ? error : new Error(errInfo.error);
}

export async function testFirestoreConnection(): Promise<{
  ok: boolean;
  offline: boolean;
  permissionDenied: boolean;
}> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true, offline: false, permissionDenied: false };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('the client is offline')) {
      return { ok: false, offline: true, permissionDenied: false };
    }
    if (isPermissionError(error)) {
      return { ok: false, offline: false, permissionDenied: true };
    }
    // Missing document / normal response still proves reachability
    return { ok: true, offline: false, permissionDenied: false };
  }
}
