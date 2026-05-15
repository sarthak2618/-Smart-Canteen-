import { 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  orderBy, 
  limit,
  onSnapshot,
  Timestamp,
  doc,
  deleteDoc
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const trafficCollection = 'traffic_data';

export interface TrafficRecord {
  id: string;
  timestamp: Date;
  count: number;
  occupancyLevel: 'low' | 'moderate' | 'high' | 'full';
  location: string;
}

export const trafficService = {
  async getLatestTraffic() {
    try {
      const q = query(
        collection(db, trafficCollection), 
        orderBy('timestamp', 'desc'), 
        limit(1)
      );
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      
      const data = snapshot.docs[0].data();
      return {
        id: snapshot.docs[0].id,
        ...data,
        timestamp: (data.timestamp as Timestamp).toDate()
      } as TrafficRecord;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, trafficCollection);
      return null;
    }
  },

  subscribeToTraffic(callback: (record: TrafficRecord | null) => void) {
    const q = query(
      collection(db, trafficCollection), 
      orderBy('timestamp', 'desc'), 
      limit(1)
    );
    
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        callback(null);
        return;
      }
      const data = snapshot.docs[0].data();
      callback({
        id: snapshot.docs[0].id,
        ...data,
        timestamp: (data.timestamp as Timestamp).toDate()
      } as TrafficRecord);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, trafficCollection);
    });
  },

  async addTrafficRecord(count: number, location: string = 'General Canteen') {
    try {
      let occupancyLevel: TrafficRecord['occupancyLevel'] = 'low';
      if (count > 80) occupancyLevel = 'full';
      else if (count > 50) occupancyLevel = 'high';
      else if (count > 20) occupancyLevel = 'moderate';

      const record = {
        timestamp: Timestamp.now(),
        count,
        location,
        occupancyLevel
      };

      const docRef = await addDoc(collection(db, trafficCollection), record);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, trafficCollection);
    }
  }
};
