export type PriorityLevel = 'alta' | 'media' | 'baja';
export type DeliverableStatus = 'pendiente' | 'en_progreso' | 'entregada';
export type EvidenceType =
  | 'Informe Ejecutivo'
  | 'Sustentación Oral'
  | 'Modelo Financiero'
  | 'Plan de Mercadeo'
  | 'Matriz Estratégica'
  | 'Manual de Procesos';

export type ReminderChannel = 'app' | 'push' | 'alarma';
export type MediaType = 'audio_capsula' | 'infografia_interactiva' | 'video_guia' | 'flashcards';
export type AppTab = 'cronograma' | 'recordatorios' | 'notas' | 'multimedia';

export interface SenaCompetencia {
  code: string;
  name: string;
  shortName: string;
  trimestre: string;
  hours: number;
  instructor: string;
  outcomes: string[];
  accentHex: string;
}

export interface Deliverable {
  id: string;
  ownerId: string;
  competenciaCode: string;
  competenciaName: string;
  resultadoAprendizaje: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  priority: PriorityLevel;
  status: DeliverableStatus;
  evidenceType: EvidenceType;
  instructorName: string;
  trimestre: string;
  progress: number; // 0..100
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Reminder {
  id: string;
  ownerId: string;
  deliverableId: string;
  deliverableTitle: string;
  competenciaName: string;
  remindAt: string; // YYYY-MM-DDTHH:mm
  channel: ReminderChannel;
  note: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClassNote {
  id: string;
  ownerId: string;
  competenciaCode: string;
  competenciaName: string;
  title: string;
  content: string;
  keyTakeaways: string[];
  sessionDate: string; // YYYY-MM-DD
  pinned: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaResource {
  id: string;
  ownerId: string;
  competenciaCode: string;
  competenciaName: string;
  title: string;
  mediaType: MediaType;
  durationLabel: string;
  summary: string;
  externalUrl: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  fichaCode: string;
  trimestre: string;
}
