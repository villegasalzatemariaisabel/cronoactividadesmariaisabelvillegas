import { useCallback, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getInitialDemoData } from '../data/senaCurriculum';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAccount,
} from '../lib/firebase';
import {
  ClassNote,
  Deliverable,
  DeliverableStatus,
  MediaResource,
  Reminder,
  UserProfile,
} from '../types/academic';

const LOCAL_KEY = 'cronos_sena_tge_v1';

interface LocalSnapshot {
  deliverables: Deliverable[];
  reminders: Reminder[];
  classNotes: ClassNote[];
  mediaResources: MediaResource[];
  fichaCode: string;
  trimestre: string;
}

function createSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${random}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function loadLocalSnapshot(): LocalSnapshot {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
      if (Array.isArray(parsed.deliverables) && parsed.deliverables.length > 0) {
        const seed = getInitialDemoData('local-demo');
        return {
          deliverables: parsed.deliverables,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : seed.reminders,
          classNotes: Array.isArray(parsed.classNotes) ? parsed.classNotes : seed.classNotes,
          mediaResources: Array.isArray(parsed.mediaResources)
            ? parsed.mediaResources
            : seed.mediaResources,
          fichaCode:
            typeof parsed.fichaCode === 'string' && parsed.fichaCode !== '2879412'
              ? parsed.fichaCode
              : '3474789',
          trimestre: typeof parsed.trimestre === 'string' ? parsed.trimestre : 'Trimestre IV',
        };
      }
    }
  } catch {
    // Ignore storage read failure
  }
  const initial = getInitialDemoData('local-demo');
  return {
    ...initial,
    fichaCode: '3474789',
    trimestre: 'Trimestre IV',
  };
}

export function useAcademicStore() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const initialLocal = loadLocalSnapshot();
  const [deliverables, setDeliverables] = useState<Deliverable[]>(initialLocal.deliverables);
  const [reminders, setReminders] = useState<Reminder[]>(initialLocal.reminders);
  const [classNotes, setClassNotes] = useState<ClassNote[]>(initialLocal.classNotes);
  const [mediaResources, setMediaResources] = useState<MediaResource[]>(initialLocal.mediaResources);
  const [fichaCode, setFichaCode] = useState<string>(initialLocal.fichaCode);
  const [trimestre, setTrimestre] = useState<string>(initialLocal.trimestre);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Persist local mode continuously
  useEffect(() => {
    if (user) return;
    try {
      const payload: LocalSnapshot = {
        deliverables,
        reminders,
        classNotes,
        mediaResources,
        fichaCode,
        trimestre,
      };
      localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors on localStorage
    }
  }, [user, deliverables, reminders, classNotes, mediaResources, fichaCode, trimestre]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Ensure user profile doc exists and subscribe to user's Firestore collections when authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      const snap = loadLocalSnapshot();
      setDeliverables(snap.deliverables);
      setReminders(snap.reminders);
      setClassNotes(snap.classNotes);
      setMediaResources(snap.mediaResources);
      setFichaCode(snap.fichaCode);
      setTrimestre(snap.trimestre);
      return;
    }

    const uid = user.uid;
    setSyncLoading(true);
    setErrorBanner(null);

    const ensureUserProfile = async () => {
      const profileRef = doc(db, 'users', uid);
      try {
        const snap = await getDoc(profileRef);
        if (!snap.exists()) {
          const newProfile: Omit<UserProfile, 'uid'> & {
            uid: string;
            createdAt: unknown;
            updatedAt: unknown;
          } = {
            uid,
            displayName: (user.displayName || 'Aprendiz SENA').slice(0, 100),
            email: (user.email || 'aprendiz@sena.edu.co').slice(0, 150),
            fichaCode: fichaCode.slice(0, 30) || '3474789',
            trimestre: trimestre.slice(0, 30) || 'Trimestre IV',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
        } else {
          const data = snap.data() as Partial<UserProfile>;
          if (data.fichaCode === '2879412') {
            setFichaCode('3474789');
            await updateDoc(profileRef, {
              fichaCode: '3474789',
              updatedAt: serverTimestamp(),
            });
          } else if (data.fichaCode) {
            setFichaCode(data.fichaCode);
          }
          if (data.trimestre) setTrimestre(data.trimestre);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    };

    void ensureUserProfile().catch((err) => {
      setErrorBanner(err instanceof Error ? err.message : 'Error al cargar perfil');
    });

    const delivQuery = query(
      collection(db, 'deliverables'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const remQuery = query(
      collection(db, 'reminders'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const notesQuery = query(
      collection(db, 'classNotes'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const mediaQuery = query(
      collection(db, 'mediaResources'),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubDeliv = onSnapshot(
      delivQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ ...(d.data() as Deliverable), id: d.id }));
        items.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        setDeliverables(items);
        setSyncLoading(false);
      },
      (err) => {
        setSyncLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'deliverables');
      }
    );

    const unsubRem = onSnapshot(
      remQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ ...(d.data() as Reminder), id: d.id }));
        items.sort((a, b) => a.remindAt.localeCompare(b.remindAt));
        setReminders(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'reminders');
      }
    );

    const unsubNotes = onSnapshot(
      notesQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ ...(d.data() as ClassNote), id: d.id }));
        items.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.sessionDate.localeCompare(a.sessionDate));
        setClassNotes(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'classNotes');
      }
    );

    const unsubMedia = onSnapshot(
      mediaQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ ...(d.data() as MediaResource), id: d.id }));
        setMediaResources(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'mediaResources');
      }
    );

    return () => {
      unsubDeliv();
      unsubRem();
      unsubNotes();
      unsubMedia();
    };
  }, [authReady, user]);

  const handleConnectGoogle = async () => {
    setAuthBusy(true);
    setErrorBanner(null);
    try {
      await signInWithGoogle();
      showToast('Sesión conectada con Google · Sincronización activa');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No fue posible iniciar sesión.';
      setErrorBanner(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    setAuthBusy(true);
    try {
      await signOutAccount();
      showToast('Sesión cerrada · Modo local activo');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error al cerrar sesión');
    } finally {
      setAuthBusy(false);
    }
  };

  const seedCloudCurriculum = async () => {
    if (!user) {
      const seed = getInitialDemoData('local-demo');
      setDeliverables(seed.deliverables);
      setReminders(seed.reminders);
      setClassNotes(seed.classNotes);
      setMediaResources(seed.mediaResources);
      showToast('Malla base del Tecnólogo en Gestión Empresarial restaurada');
      return;
    }

    const uid = user.uid;
    const seed = getInitialDemoData(uid);
    const primaryBatch = writeBatch(db);
    const idMap = new Map<string, string>();

    for (const d of seed.deliverables) {
      const newId = createSafeId('deliv');
      idMap.set(d.id, newId);
      const ref = doc(db, 'deliverables', newId);
      primaryBatch.set(ref, {
        ownerId: uid,
        competenciaCode: d.competenciaCode.slice(0, 30),
        competenciaName: d.competenciaName.slice(0, 160),
        resultadoAprendizaje: d.resultadoAprendizaje.slice(0, 240),
        title: d.title.slice(0, 160),
        description: d.description.slice(0, 1000),
        dueDate: d.dueDate,
        dueTime: d.dueTime,
        priority: d.priority,
        status: d.status,
        evidenceType: d.evidenceType,
        instructorName: d.instructorName.slice(0, 100),
        trimestre: d.trimestre.slice(0, 30),
        progress: d.progress,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const n of seed.classNotes) {
      const ref = doc(db, 'classNotes', createSafeId('note'));
      primaryBatch.set(ref, {
        ownerId: uid,
        competenciaCode: n.competenciaCode.slice(0, 30),
        competenciaName: n.competenciaName.slice(0, 160),
        title: n.title.slice(0, 160),
        content: n.content.slice(0, 5000),
        keyTakeaways: n.keyTakeaways.slice(0, 8).map((k) => k.slice(0, 200)),
        sessionDate: n.sessionDate,
        pinned: n.pinned,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const m of seed.mediaResources) {
      const ref = doc(db, 'mediaResources', createSafeId('med'));
      primaryBatch.set(ref, {
        ownerId: uid,
        competenciaCode: m.competenciaCode.slice(0, 30),
        competenciaName: m.competenciaName.slice(0, 160),
        title: m.title.slice(0, 160),
        mediaType: m.mediaType,
        durationLabel: m.durationLabel.slice(0, 30),
        summary: m.summary.slice(0, 1000),
        externalUrl: m.externalUrl.slice(0, 500),
        completed: m.completed,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await primaryBatch.commit();

      const remindersBatch = writeBatch(db);
      for (const r of seed.reminders) {
        const mappedDeliverableId = idMap.get(r.deliverableId);
        if (!mappedDeliverableId) continue;
        const ref = doc(db, 'reminders', createSafeId('rem'));
        remindersBatch.set(ref, {
          ownerId: uid,
          deliverableId: mappedDeliverableId,
          deliverableTitle: r.deliverableTitle.slice(0, 160),
          competenciaName: r.competenciaName.slice(0, 160),
          remindAt: r.remindAt,
          channel: r.channel,
          note: r.note.slice(0, 300),
          completed: r.completed,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await remindersBatch.commit();
      showToast('Cronograma SENA cargado en tu cuenta');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
    }
  };

  const updateAcademicContext = async (nextFicha: string, nextTrimestre: string) => {
    const safeFicha = nextFicha.trim().slice(0, 30) || '3474789';
    const safeTrim = nextTrimestre.trim().slice(0, 30) || 'Trimestre IV';
    setFichaCode(safeFicha);
    setTrimestre(safeTrim);

    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          fichaCode: safeFicha,
          trimestre: safeTrim,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
    showToast(`Ficha ${safeFicha} · ${safeTrim} actualizada`);
  };

  // Deliverables CRUD
  const saveDeliverable = async (
    input: Omit<Deliverable, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const safePayload = {
      competenciaCode: input.competenciaCode.trim().slice(0, 30),
      competenciaName: input.competenciaName.trim().slice(0, 160),
      resultadoAprendizaje: input.resultadoAprendizaje.trim().slice(0, 240),
      title: input.title.trim().slice(0, 160),
      description: input.description.trim().slice(0, 1000),
      dueDate: input.dueDate,
      dueTime: input.dueTime,
      priority: input.priority,
      status: input.status,
      evidenceType: input.evidenceType,
      instructorName: input.instructorName.trim().slice(0, 100),
      trimestre: input.trimestre.trim().slice(0, 30),
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
    };

    if (!user) {
      if (existingId) {
        setDeliverables((prev) =>
          prev
            .map((d) => (d.id === existingId ? { ...d, ...safePayload } : d))
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        );
        showToast('Entrega actualizada en el cronograma');
      } else {
        const newItem: Deliverable = {
          ...safePayload,
          id: createSafeId('deliv'),
          ownerId: 'local-demo',
        };
        setDeliverables((prev) =>
          [...prev, newItem].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        );
        showToast('Nueva entrega programada');
      }
      return;
    }

    const id = existingId || createSafeId('deliv');
    const ref = doc(db, 'deliverables', id);
    try {
      if (existingId) {
        await updateDoc(ref, {
          ...safePayload,
          updatedAt: serverTimestamp(),
        });
        showToast('Entrega actualizada y sincronizada');
      } else {
        await setDoc(ref, {
          ...safePayload,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Nueva entrega guardada en la nube');
      }
    } catch (err) {
      handleFirestoreError(
        err,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        `deliverables/${id}`
      );
    }
  };

  const updateDeliverableProgress = async (
    id: string,
    status: DeliverableStatus,
    progress: number
  ) => {
    const safeProgress = Math.max(0, Math.min(100, Math.round(progress)));
    if (!user) {
      setDeliverables((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status, progress: safeProgress } : d))
      );
      showToast(status === 'entregada' ? 'Entrega marcada como completada' : 'Avance actualizado');
      return;
    }

    try {
      await updateDoc(doc(db, 'deliverables', id), {
        status,
        progress: safeProgress,
        updatedAt: serverTimestamp(),
      });
      showToast(status === 'entregada' ? 'Entrega marcada como completada' : 'Avance guardado');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `deliverables/${id}`);
    }
  };

  const removeDeliverable = async (id: string) => {
    if (!user) {
      setDeliverables((prev) => prev.filter((d) => d.id !== id));
      setReminders((prev) => prev.filter((r) => r.deliverableId !== id));
      showToast('Entrega eliminada del cronograma');
      return;
    }

    try {
      await deleteDoc(doc(db, 'deliverables', id));
      showToast('Entrega eliminada');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `deliverables/${id}`);
    }
  };

  // Reminders CRUD
  const addReminder = async (
    input: Omit<Reminder, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    const safePayload = {
      deliverableId: input.deliverableId,
      deliverableTitle: input.deliverableTitle.trim().slice(0, 160),
      competenciaName: input.competenciaName.trim().slice(0, 160),
      remindAt: input.remindAt,
      channel: input.channel,
      note: input.note.trim().slice(0, 300),
      completed: Boolean(input.completed),
    };

    if (!user) {
      const item: Reminder = {
        ...safePayload,
        id: createSafeId('rem'),
        ownerId: 'local-demo',
      };
      setReminders((prev) =>
        [...prev, item].sort((a, b) => a.remindAt.localeCompare(b.remindAt))
      );
      showToast('Recordatorio programado');
      return;
    }

    const id = createSafeId('rem');
    try {
      await setDoc(doc(db, 'reminders', id), {
        ...safePayload,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Recordatorio guardado en la nube');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reminders/${id}`);
    }
  };

  const toggleReminderComplete = async (id: string, nextCompleted: boolean) => {
    if (!user) {
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, completed: nextCompleted } : r))
      );
      return;
    }

    try {
      await updateDoc(doc(db, 'reminders', id), {
        completed: nextCompleted,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  const removeReminder = async (id: string) => {
    if (!user) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
      showToast('Recordatorio eliminado');
      return;
    }
    try {
      await deleteDoc(doc(db, 'reminders', id));
      showToast('Recordatorio eliminado');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reminders/${id}`);
    }
  };

  // Class Notes CRUD
  const saveClassNote = async (
    input: Omit<ClassNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const safePayload = {
      competenciaCode: input.competenciaCode.trim().slice(0, 30),
      competenciaName: input.competenciaName.trim().slice(0, 160),
      title: input.title.trim().slice(0, 160),
      content: input.content.trim().slice(0, 5000),
      keyTakeaways: input.keyTakeaways
        .map((k) => k.trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 8),
      sessionDate: input.sessionDate,
      pinned: Boolean(input.pinned),
    };

    if (!user) {
      if (existingId) {
        setClassNotes((prev) =>
          prev.map((n) => (n.id === existingId ? { ...n, ...safePayload } : n))
        );
        showToast('Nota de clase actualizada');
      } else {
        const newNote: ClassNote = {
          ...safePayload,
          id: createSafeId('note'),
          ownerId: 'local-demo',
        };
        setClassNotes((prev) => [newNote, ...prev]);
        showToast('Nota de clase guardada');
      }
      return;
    }

    const id = existingId || createSafeId('note');
    const ref = doc(db, 'classNotes', id);
    try {
      if (existingId) {
        await updateDoc(ref, {
          ...safePayload,
          updatedAt: serverTimestamp(),
        });
        showToast('Nota actualizada en la nube');
      } else {
        await setDoc(ref, {
          ...safePayload,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Nota de clase guardada en la nube');
      }
    } catch (err) {
      handleFirestoreError(
        err,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        `classNotes/${id}`
      );
    }
  };

  const toggleNotePin = async (id: string, nextPinned: boolean) => {
    if (!user) {
      setClassNotes((prev) =>
        prev
          .map((n) => (n.id === id ? { ...n, pinned: nextPinned } : n))
          .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.sessionDate.localeCompare(a.sessionDate))
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'classNotes', id), {
        pinned: nextPinned,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `classNotes/${id}`);
    }
  };

  const removeClassNote = async (id: string) => {
    if (!user) {
      setClassNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Nota eliminada');
      return;
    }
    try {
      await deleteDoc(doc(db, 'classNotes', id));
      showToast('Nota eliminada');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `classNotes/${id}`);
    }
  };

  // Media Resources CRUD
  const addMediaResource = async (
    input: Omit<MediaResource, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    const safePayload = {
      competenciaCode: input.competenciaCode.trim().slice(0, 30),
      competenciaName: input.competenciaName.trim().slice(0, 160),
      title: input.title.trim().slice(0, 160),
      mediaType: input.mediaType,
      durationLabel: input.durationLabel.trim().slice(0, 30) || 'Recurso',
      summary: input.summary.trim().slice(0, 1000),
      externalUrl: input.externalUrl.trim().slice(0, 500),
      completed: Boolean(input.completed),
    };

    if (!user) {
      const item: MediaResource = {
        ...safePayload,
        id: createSafeId('med'),
        ownerId: 'local-demo',
      };
      setMediaResources((prev) => [item, ...prev]);
      showToast('Recurso multimedia agregado');
      return;
    }

    const id = createSafeId('med');
    try {
      await setDoc(doc(db, 'mediaResources', id), {
        ...safePayload,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Recurso multimedia guardado');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `mediaResources/${id}`);
    }
  };

  const toggleMediaCompleted = async (id: string, nextCompleted: boolean) => {
    if (!user) {
      setMediaResources((prev) =>
        prev.map((m) => (m.id === id ? { ...m, completed: nextCompleted } : m))
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'mediaResources', id), {
        completed: nextCompleted,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `mediaResources/${id}`);
    }
  };

  const removeMediaResource = async (id: string) => {
    if (!user) {
      setMediaResources((prev) => prev.filter((m) => m.id !== id));
      showToast('Recurso eliminado');
      return;
    }
    try {
      await deleteDoc(doc(db, 'mediaResources', id));
      showToast('Recurso eliminado');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `mediaResources/${id}`);
    }
  };

  return {
    authReady,
    user,
    syncLoading,
    authBusy,
    toastMessage,
    errorBanner,
    deliverables,
    reminders,
    classNotes,
    mediaResources,
    fichaCode,
    trimestre,
    handleConnectGoogle,
    handleDisconnectGoogle,
    seedCloudCurriculum,
    updateAcademicContext,
    saveDeliverable,
    updateDeliverableProgress,
    removeDeliverable,
    addReminder,
    toggleReminderComplete,
    removeReminder,
    saveClassNote,
    toggleNotePin,
    removeClassNote,
    addMediaResource,
    toggleMediaCompleted,
    removeMediaResource,
    showToast,
    clearErrorBanner: () => setErrorBanner(null),
  };
}
