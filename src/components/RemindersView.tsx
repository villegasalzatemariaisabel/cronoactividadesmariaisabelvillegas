import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react';
import { Deliverable, Reminder, ReminderChannel } from '../types/academic';

interface RemindersViewProps {
  reminders: Reminder[];
  deliverables: Deliverable[];
  preselectedDeliverableId?: string | null;
  onAddReminder: (
    payload: Omit<Reminder, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onToggleComplete: (id: string, nextCompleted: boolean) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.12;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  } catch {
    // Ignore audio context block
  }
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  deliverables,
  preselectedDeliverableId,
  onAddReminder,
  onToggleComplete,
  onDeleteReminder,
}) => {
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string>(
    preselectedDeliverableId || deliverables[0]?.id || ''
  );
  const [remindDate, setRemindDate] = useState(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 1);
    return dt.toISOString().slice(0, 10);
  });
  const [remindTime, setRemindTime] = useState('18:30');
  const [channel, setChannel] = useState<ReminderChannel>('app');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [chimeFeedback, setChimeFeedback] = useState(false);

  const activeDeliverableId =
    selectedDeliverableId && deliverables.some((d) => d.id === selectedDeliverableId)
      ? selectedDeliverableId
      : deliverables[0]?.id || '';

  const pendingReminders = useMemo(
    () => reminders.filter((r) => !r.completed),
    [reminders]
  );
  const completedReminders = useMemo(
    () => reminders.filter((r) => r.completed),
    [reminders]
  );

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setNotifStatus(result);
    if (result === 'granted') {
      new Notification('Cronos SENA · Alertas activadas', {
        body: 'Recibirás avisos previos a tus entregas de Gestión Empresarial.',
      });
    }
  };

  const handleTestSound = () => {
    playGentleChime();
    setChimeFeedback(true);
    window.setTimeout(() => setChimeFeedback(false), 1800);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = deliverables.find((d) => d.id === activeDeliverableId);
    if (!target) return;
    setSubmitting(true);
    try {
      await onAddReminder({
        deliverableId: target.id,
        deliverableTitle: target.title,
        competenciaName: target.competenciaName,
        remindAt: `${remindDate}T${remindTime}`,
        channel,
        note: note.trim() || `Preparar evidencia: ${target.evidenceType}`,
        completed: false,
      });
      setNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const channelLabel: Record<ReminderChannel, string> = {
    app: 'Aviso en app',
    push: 'Notificación móvil',
    alarma: 'Alarma sonora',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Create Reminder Form */}
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Programar recordatorio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Vincula alertas previas a tus entregas finales SENA
            </p>
          </div>
          <button
            type="button"
            onClick={handleTestSound}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 shrink-0"
          >
            <Volume2 className="w-4 h-4 text-[#BE185D] dark:text-pink-300" />
            <span>{chimeFeedback ? 'Sonando...' : 'Probar tono'}</span>
          </button>
        </div>

        {notifStatus !== 'unsupported' && notifStatus !== 'granted' && (
          <div className="p-3.5 rounded-2xl bg-pink-50 dark:bg-pink-950/40 border border-pink-100 dark:border-pink-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              Activa notificaciones del navegador para recibir alertas antes de cada corte.
            </p>
            <button
              type="button"
              onClick={handleRequestNotifications}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              Activar alertas
            </button>
          </div>
        )}

        {deliverables.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Primero programa al menos una entrega final en el cronograma para asociar un
            recordatorio.
          </p>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Entrega asociada
              </label>
              <select
                value={activeDeliverableId}
                onChange={(e) => setSelectedDeliverableId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
              >
                {deliverables.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.competenciaName} — {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Fecha del aviso
                </label>
                <input
                  type="date"
                  required
                  value={remindDate}
                  onChange={(e) => setRemindDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Hora
                </label>
                <input
                  type="time"
                  required
                  value={remindTime}
                  onChange={(e) => setRemindTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tipo de recordatorio
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['app', 'push', 'alarma'] as ReminderChannel[]).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      channel === ch
                        ? 'bg-[#F9A8D4] text-rose-950 border-[#F472B6] font-semibold'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {channelLabel[ch]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nota de acción rápida
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Subir archivo PDF a Zajuna y confirmar con el grupo..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Programando...' : 'Agregar recordatorio'}</span>
            </button>
          </form>
        )}
      </section>

      {/* Right: Reminders List */}
      <section className="lg:col-span-7 space-y-5">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Recordatorios activos ({pendingReminders.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Orden cronológico</span>
          </div>

          {pendingReminders.length === 0 ? (
            <div className="py-8 text-center">
              <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No tienes recordatorios pendientes en este momento.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingReminders.map((rem) => {
                const [datePart, timePart] = rem.remindAt.split('T');
                return (
                  <div
                    key={rem.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-[#BE185D] dark:text-pink-300">
                          {rem.competenciaName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{channelLabel[rem.channel]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {datePart} {timePart}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {rem.deliverableTitle}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{rem.note}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(rem.id, true)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-rose-900 dark:text-pink-200 text-xs font-medium hover:bg-pink-200 dark:hover:bg-pink-900/60 transition-colors inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Listo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(rem.id)}
                        aria-label="Eliminar recordatorio"
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {completedReminders.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
              Completados ({completedReminders.length})
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {completedReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 opacity-75"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{rem.competenciaName}</p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 line-through truncate">
                      {rem.deliverableTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(rem.id, false)}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 inline-flex items-center gap-1.5"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Reactivar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      aria-label="Eliminar recordatorio completado"
                      className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
