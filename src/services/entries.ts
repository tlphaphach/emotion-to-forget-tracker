import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  MAX_CONTENT_LENGTH,
  MAX_REFLECTION_LENGTH,
  TRIGGER_IDS,
  type AngerEntry,
  type CreateEntryInput,
  type IntensityLevel,
  type TriggerId,
} from '../types';

const ENTRIES_COLLECTION = 'entries';

function isTriggerId(value: unknown): value is TriggerId {
  return typeof value === 'string' && (TRIGGER_IDS as readonly string[]).includes(value);
}

function toIntensityLevel(value: unknown): IntensityLevel {
  const num = typeof value === 'number' ? Math.trunc(value) : 3;
  if (num <= 1) return 1;
  if (num === 2) return 2;
  if (num === 3) return 3;
  if (num === 4) return 4;
  return 5;
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function subscribeUserEntries(
  uid: string,
  onData: (entries: AngerEntry[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const q = query(collection(db, ENTRIES_COLLECTION), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AngerEntry[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: snap.id,
          ownerId: typeof data.ownerId === 'string' ? data.ownerId : uid,
          content: typeof data.content === 'string' ? data.content : '',
          intensity: toIntensityLevel(data.intensity),
          trigger: isTriggerId(data.trigger) ? data.trigger : 'other',
          reflection: typeof data.reflection === 'string' ? data.reflection : '',
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });

      items.sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.getTime() : Date.now();
        const timeB = b.createdAt ? b.createdAt.getTime() : Date.now();
        return timeB - timeA;
      });

      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, ENTRIES_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createAngerEntry(input: CreateEntryInput): Promise<string> {
  const trimmed = input.content.trim();
  if (!trimmed || trimmed.length > MAX_CONTENT_LENGTH) {
    throw new Error('Entry content must be between 1 and 4000 characters.');
  }
  const intLevel = Math.trunc(input.intensity);
  if (intLevel < 1 || intLevel > 5) {
    throw new Error('Intensity must be an integer between 1 and 5.');
  }
  if (!isTriggerId(input.trigger)) {
    throw new Error('Invalid trigger category.');
  }

  try {
    const docRef = await addDoc(collection(db, ENTRIES_COLLECTION), {
      ownerId: input.ownerId,
      content: trimmed,
      intensity: intLevel,
      trigger: input.trigger,
      reflection: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, ENTRIES_COLLECTION);
  }
}

export async function updateEntryReflection(
  entryId: string,
  reflection: string,
): Promise<void> {
  const trimmed = reflection.trim();
  if (trimmed.length > MAX_REFLECTION_LENGTH) {
    throw new Error('Reflection must be 2000 characters or fewer.');
  }
  const path = `${ENTRIES_COLLECTION}/${entryId}`;
  try {
    await updateDoc(doc(db, ENTRIES_COLLECTION, entryId), {
      reflection: trimmed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteAngerEntry(entryId: string): Promise<void> {
  const path = `${ENTRIES_COLLECTION}/${entryId}`;
  try {
    await deleteDoc(doc(db, ENTRIES_COLLECTION, entryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
