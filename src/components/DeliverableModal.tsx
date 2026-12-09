import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SENA_COMPETENCIAS } from '../data/senaCurriculum';
import {
  Deliverable,
  DeliverableStatus,
  EvidenceType,
  PriorityLevel,
} from '../types/academic';

interface DeliverableModalProps {
  open: boolean;
  editingItem: Deliverable | null;
  defaultTrimestre: string;
  onClose: () => void;
  onSave: (
    payload: Omit<Deliverable, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
}

const EVIDENCE_TYPES: EvidenceType[] = [
  'Informe Ejecutivo',
  'Sustentación Oral',
  'Modelo Financiero',
  'Plan de Mercadeo',
  'Matriz Estratégica',
  'Manual de Procesos',
];

export const DeliverableModal: React.FC<DeliverableModalProps> = ({
  open,
  editingItem,
  defaultTrimestre,
  onClose,
  onSave,
}) => {
  const [competenciaCode, setCompetenciaCode] = useState(SENA_COMPETENCIAS[0].code);
  const [resultadoAprendizaje, setResultadoAprendizaje] = useState(
    SENA_COMPETENCIAS[0].outcomes[0]
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 4);
    return dt.toISOString().slice(0, 10);
  });
  const [dueTime, setDueTime] = useState('18:00');
  const [priority, setPriority] = useState<PriorityLevel>('alta');
  const [status, setStatus] = useState<DeliverableStatus>('pendiente');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('Informe Ejecutivo');
  const [instructorName, setInstructorName] = useState(SENA_COMPETENCIAS[0].instructor);
  const [trimestre, setTrimestre] = useState(defaultTrimestre);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (editingItem) {
      setCompetenciaCode(editingItem.competenciaCode);
      setResultadoAprendizaje(editingItem.resultadoAprendizaje);
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setDueDate(editingItem.dueDate);
      setDueTime(editingItem.dueTime);
      setPriority(editingItem.priority);
      setStatus(editingItem.status);
      setEvidenceType(editingItem.evidenceType);
      setInstructorName(editingItem.instructorName);
      setTrimestre(editingItem.trimestre);
      setProgress(editingItem.progress);
    } else {
      const first = SENA_COMPETENCIAS[0];
      const dt = new Date();
      dt.setDate(dt.getDate() + 4);
      setCompetenciaCode(first.code);
      setResultadoAprendizaje(first.outcomes[0]);
      setTitle('');
      setDescription('');
      setDueDate(dt.toISOString().slice(0, 10));
      setDueTime('18:00');
      setPriority('alta');
      setStatus('pendiente');
      setEvidenceType('Informe Ejecutivo');
      setInstructorName(first.instructor);
      setTrimestre(defaultTrimestre);
      setProgress(0);
    }
  }, [open, editingItem, defaultTrimestre]);

  if (!open) return null;

  const selectedComp =
    SENA_COMPETENCIAS.find((c) => c.code === competenciaCode) || SENA_COMPETENCIAS[0];

  const handleCompetenciaChange = (code: string) => {
    setCompetenciaCode(code);
    const comp = SENA_COMPETENCIAS.find((c) => c.code === code);
    if (comp) {
      setResultadoAprendizaje(comp.outcomes[0]);
      setInstructorName(comp.instructor);
      setTrimestre(comp.trimestre);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setErrorMsg('Escribe un título claro para la entrega final.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSave(
        {
          competenciaCode: selectedComp.code,
          competenciaName: selectedComp.shortName,
          resultadoAprendizaje: resultadoAprendizaje.trim() || selectedComp.outcomes[0],
          title: title.trim(),
          description: description.trim(),
          dueDate,
          dueTime,
          priority,
          status: progress >= 100 ? 'entregada' : status,
          evidenceType,
          instructorName: instructorName.trim() || selectedComp.instructor,
          trimestre: trimestre.trim() || selectedComp.trimestre,
          progress: status === 'entregada' ? 100 : progress,
        },
        editingItem?.id
      );
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No fue posible guardar la entrega.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 dark:bg-slate-950/75 backdrop-blur-xs flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deliverable-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 w-full md:max-w-2xl rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
        {/* Mobile grab bar */}
        <div className="md:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 id="deliverable-modal-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {editingItem ? 'Editar entrega final' : 'Programar entrega final'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tecnólogo en Gestión Empresarial · SENA
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Competencia del programa
            </label>
            <select
              value={competenciaCode}
              onChange={(e) => handleCompetenciaChange(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
            >
              {SENA_COMPETENCIAS.map((comp) => (
                <option key={comp.code} value={comp.code}>
                  {comp.code} · {comp.shortName} ({comp.trimestre})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Resultado de aprendizaje (RAP)
            </label>
            <select
              value={resultadoAprendizaje}
              onChange={(e) => setResultadoAprendizaje(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
            >
              {selectedComp.outcomes.map((out) => (
                <option key={out} value={out}>
                  {out}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Título de la evidencia o entrega final
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Entrega Final: Plan de Negocios y Flujo de Caja"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Fecha límite
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Hora límite
              </label>
              <input
                type="time"
                required
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tipo de evidencia
              </label>
              <select
                value={evidenceType}
                onChange={(e) => setEvidenceType(e.target.value as EvidenceType)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              >
                {EVIDENCE_TYPES.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Estado
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DeliverableStatus)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              >
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En progreso</option>
                <option value="entregada">Entregada</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Instructor responsable
              </label>
              <input
                type="text"
                maxLength={100}
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Avance actual ({progress}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full h-11 accent-pink-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Indicaciones y criterios de entrega
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles sobre formato, plataforma (Zajuna), integrantes o rúbrica..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? 'Guardando...'
                : editingItem
                  ? 'Guardar cambios'
                  : 'Guardar entrega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
