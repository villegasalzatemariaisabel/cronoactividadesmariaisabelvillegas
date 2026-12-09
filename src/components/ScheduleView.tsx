import React, { useMemo, useState } from 'react';
import {
  BellPlus,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { SENA_COMPETENCIAS } from '../data/senaCurriculum';
import { Deliverable, DeliverableStatus } from '../types/academic';

interface ScheduleViewProps {
  deliverables: Deliverable[];
  fichaCode: string;
  trimestre: string;
  onCreateNew: () => void;
  onEditDeliverable: (item: Deliverable) => void;
  onUpdateProgress: (id: string, status: DeliverableStatus, progress: number) => void;
  onDeleteDeliverable: (id: string) => void;
  onQuickReminder: (item: Deliverable) => void;
  onOpenCompetenciaNotes: (competenciaCode: string) => void;
}

function formatShortSpanishDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
}

function getDaysDiffFromToday(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getCountdownLabel(iso: string, status: DeliverableStatus): {
  text: string;
  tone: 'done' | 'urgent' | 'soon' | 'normal';
} {
  if (status === 'entregada') return { text: 'Entregada', tone: 'done' };
  const diff = getDaysDiffFromToday(iso);
  if (diff < 0) return { text: `Vencida (${Math.abs(diff)} d)`, tone: 'urgent' };
  if (diff === 0) return { text: 'Entrega hoy', tone: 'urgent' };
  if (diff === 1) return { text: 'Mañana', tone: 'urgent' };
  if (diff <= 5) return { text: `En ${diff} días`, tone: 'soon' };
  return { text: `En ${diff} días`, tone: 'normal' };
}

function buildDateStrip(daysCount = 14) {
  const result: { iso: string; weekday: string; dayNum: string; month: string }[] = [];
  const now = new Date();
  for (let i = -2; i < daysCount - 2; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const weekday = dt
      .toLocaleDateString('es-CO', { weekday: 'short' })
      .replace('.', '')
      .slice(0, 3);
    const month = dt.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '');
    result.push({
      iso: `${yyyy}-${mm}-${dd}`,
      weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
      dayNum: dd,
      month,
    });
  }
  return result;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  deliverables,
  fichaCode,
  trimestre,
  onCreateNew,
  onEditDeliverable,
  onUpdateProgress,
  onDeleteDeliverable,
  onQuickReminder,
  onOpenCompetenciaNotes,
}) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [competenciaFilter, setCompetenciaFilter] = useState<string>('todas');
  const [statusFilter, setStatusFilter] = useState<'todas' | DeliverableStatus>('todas');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const dateStrip = useMemo(() => buildDateStrip(14), []);

  const stats = useMemo(() => {
    const total = deliverables.length;
    const completed = deliverables.filter((d) => d.status === 'entregada').length;
    const avgProgress =
      total > 0
        ? Math.round(deliverables.reduce((acc, d) => acc + d.progress, 0) / total)
        : 0;
    const dueNextWeek = deliverables.filter((d) => {
      if (d.status === 'entregada') return false;
      const diff = getDaysDiffFromToday(d.dueDate);
      return diff >= 0 && diff <= 7;
    }).length;
    const activeCompetencias = new Set(deliverables.map((d) => d.competenciaCode)).size;
    return { total, completed, avgProgress, dueNextWeek, activeCompetencias };
  }, [deliverables]);

  const dueDatesSet = useMemo(() => new Set(deliverables.map((d) => d.dueDate)), [deliverables]);

  const filteredDeliverables = useMemo(() => {
    return deliverables.filter((d) => {
      if (selectedDate && d.dueDate !== selectedDate) return false;
      if (competenciaFilter !== 'todas' && d.competenciaCode !== competenciaFilter) return false;
      if (statusFilter !== 'todas' && d.status !== statusFilter) return false;
      return true;
    });
  }, [deliverables, selectedDate, competenciaFilter, statusFilter]);

  const statusLabelMap: Record<DeliverableStatus, string> = {
    pendiente: 'Pendiente',
    en_progreso: 'En progreso',
    entregada: 'Entregada',
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner Image */}
      <section className="rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900">
        <img
          src="/assets/aistudio/image_1b34ac2b.png"
          alt="¡Bienvenidos! Que pases los días más especiales, Feliz Navidad y Próspero Año Nuevo"
          referrerPolicy="no-referrer"
          className="w-full h-auto block"
        />
      </section>

      {/* Hero Split Banner */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs transition-colors">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-[#BE185D] dark:text-pink-300 tracking-tight mb-2">
                Tecnólogo en Gestión Empresarial · Ficha {fichaCode} · {trimestre}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight leading-tight text-balance">
                Cronograma de entregas finales por competencia
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Programa evidencias finales, activa recordatorios oportunos y vincula tus apuntes de
                clase y cápsulas multimedia en un espacio optimizado para estudiar desde el móvil.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCreateNew}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] active:scale-[0.99] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Programar entrega final</span>
              </button>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Ver todas las fechas
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-slate-100 dark:bg-slate-800">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_sena_gestion_1796781502595.jpg"
                alt="Aprendices de Gestión Empresarial SENA organizando cronograma de competencias"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full min-h-[200px] bg-gradient-to-br from-pink-50 via-slate-50 to-pink-100 dark:from-pink-950/60 dark:via-slate-900 dark:to-slate-900 flex flex-col items-center justify-center p-6 text-center">
                <Calendar className="w-10 h-10 text-[#BE185D] dark:text-pink-300 mb-2" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Gestión Empresarial · SENA
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs text-pink-200 font-medium">
                Ruta formativa activa
              </p>
              <p className="text-sm font-medium mt-0.5">
                {stats.completed} de {stats.total} entregas finales completadas
              </p>
            </div>
          </div>
        </div>

        {/* 4-column KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 dark:border-slate-800 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 bg-[#FFF9FB] dark:bg-slate-800/60">
          <div className="p-4 sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Entregas programadas</p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {stats.total}
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Avance acumulado</p>
            <p className="text-2xl font-semibold text-[#BE185D] dark:text-pink-300 tabular-nums mt-1">
              {stats.avgProgress}%
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Próximos 7 días</p>
            <p className="text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
              {stats.dueNextWeek}
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">Competencias activas</p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
              {stats.activeCompetencias}
            </p>
          </div>
        </div>
      </section>

      {/* Mobile-friendly Horizontal Date Scroller */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Calendario rápido de entregas
          </h2>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="text-xs font-medium text-[#BE185D] dark:text-pink-300 hover:underline min-h-[40px] px-2"
            >
              Limpiar fecha
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className={`min-h-[60px] min-w-[74px] px-3 py-2 rounded-2xl border text-center transition-colors shrink-0 ${
              selectedDate === null
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span className="block text-[11px] opacity-80">Vista</span>
            <span className="block text-sm font-semibold mt-0.5">Todas</span>
          </button>

          {dateStrip.map((day) => {
            const isSelected = selectedDate === day.iso;
            const hasDeliverable = dueDatesSet.has(day.iso);
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : day.iso)}
                className={`min-h-[60px] min-w-[60px] px-3 py-2 rounded-2xl border text-center transition-colors shrink-0 flex flex-col items-center justify-center ${
                  isSelected
                    ? 'bg-[#F9A8D4] text-rose-950 border-[#F472B6] font-semibold'
                    : hasDeliverable
                      ? 'bg-pink-50 dark:bg-pink-950/40 text-slate-900 dark:text-pink-100 border-pink-200 dark:border-pink-800/60 hover:bg-pink-100 dark:hover:bg-pink-950/60'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-[11px] opacity-80">{day.weekday}</span>
                <span className="text-base font-semibold tabular-nums leading-tight">
                  {day.dayNum}
                </span>
                <span className="text-[10px] opacity-75">
                  {hasDeliverable ? 'Entrega' : day.month}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Competency & Status Filters */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setCompetenciaFilter('todas')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              competenciaFilter === 'todas'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Todas las competencias
          </button>
          {SENA_COMPETENCIAS.map((comp) => (
            <button
              key={comp.code}
              type="button"
              onClick={() => setCompetenciaFilter(comp.code)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                competenciaFilter === comp.code
                  ? 'bg-[#F9A8D4] text-rose-950 font-semibold'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {comp.shortName}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto max-w-full">
          {(
            [
              { key: 'todas', label: 'Todos los estados' },
              { key: 'pendiente', label: 'Pendientes' },
              { key: 'en_progreso', label: 'En progreso' },
              { key: 'entregada', label: 'Entregadas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.key
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Deliverables List */}
      {filteredDeliverables.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <Layers className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No hay entregas programadas con este filtro
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 mb-4">
            Ajusta los filtros de fecha o competencia, o programa una nueva entrega final.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Crear entrega</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredDeliverables.map((item) => {
            const countdown = getCountdownLabel(item.dueDate, item.status);
            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
                      {item.competenciaCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{item.competenciaName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.evidenceType}</span>
                  </div>

                  <h3 className="mt-2 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Resultado de aprendizaje: {item.resultadoAprendizaje}
                  </p>

                  {item.description && (
                    <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {/* Date, countdown and explicit status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 tabular-nums">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        {formatShortSpanishDate(item.dueDate)} · {item.dueTime}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          countdown.tone === 'urgent'
                            ? 'text-red-700 dark:text-red-400 font-semibold'
                            : countdown.tone === 'soon'
                              ? 'text-amber-700 dark:text-amber-400 font-semibold'
                              : countdown.tone === 'done'
                                ? 'text-[#BE185D] dark:text-pink-300 font-semibold'
                                : 'text-slate-600 dark:text-slate-300 font-medium'
                        }
                      >
                        {countdown.text}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      {statusLabelMap[item.status]} · Prioridad {item.priority}
                    </div>
                  </div>

                  {/* Interactive Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                      <span>Avance de evidencia</span>
                      <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                        {item.progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          item.status === 'entregada' ? 'bg-[#F472B6]' : 'bg-pink-300 dark:bg-pink-400'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Touch-first action toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      {item.status !== 'entregada' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const nextProgress = Math.min(100, item.progress + 25);
                              const nextStatus: DeliverableStatus =
                                nextProgress >= 100 ? 'entregada' : 'en_progreso';
                              onUpdateProgress(item.id, nextStatus, nextProgress);
                            }}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                          >
                            +25% avance
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateProgress(item.id, 'entregada', 100)}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-rose-900 dark:text-pink-200 text-xs font-medium hover:bg-pink-200 dark:hover:bg-pink-900/60 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Entregar</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onUpdateProgress(item.id, 'en_progreso', 75)}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                        >
                          Reabrir entrega
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onQuickReminder(item)}
                        title="Programar recordatorio"
                        aria-label="Programar recordatorio"
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors"
                      >
                        <BellPlus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCompetenciaNotes(item.competenciaCode)}
                        title="Ver notas de clase"
                        aria-label="Ver notas de clase"
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditDeliverable(item)}
                        title="Editar entrega"
                        aria-label="Editar entrega"
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDeliverable(item.id)}
                        title="Eliminar entrega"
                        aria-label="Eliminar entrega"
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
