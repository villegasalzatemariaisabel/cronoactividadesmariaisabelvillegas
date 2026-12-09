import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  Clock,
  Cloud,
  CloudOff,
  Film,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import { DeliverableModal } from './components/DeliverableModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MultimediaView } from './components/MultimediaView';
import { NotesView } from './components/NotesView';
import { RemindersView } from './components/RemindersView';
import { ScheduleView } from './components/ScheduleView';
import { useAcademicStore } from './hooks/useAcademicStore';
import { AppTab, Deliverable } from './types/academic';

function ColombiaClock({ fichaCode }: { fichaCode: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const timeFormatted = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);

  const dateFormatted = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  return (
    <footer className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
      <div>
        <span className="font-medium text-slate-800 dark:text-slate-200">
          Tecnólogo en Gestión Empresarial · SENA
        </span>
        <span aria-hidden="true" className="mx-2">
          ·
        </span>
        <span className="font-mono tabular-nums">Ficha {fichaCode}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-300">
        <Clock className="w-4 h-4 text-[#BE185D] dark:text-pink-300 shrink-0" />
        <span className="text-slate-500 dark:text-slate-400">Hora oficial Colombia:</span>
        <time
          dateTime={now.toISOString()}
          className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 text-sm"
        >
          {timeFormatted}
        </time>
        <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
          ·
        </span>
        <span className="capitalize text-slate-600 dark:text-slate-400">{dateFormatted}</span>
      </div>
    </footer>
  );
}

function AppShell() {
  const {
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
    clearErrorBanner,
  } = useAcademicStore();

  const [activeTab, setActiveTab] = useState<AppTab>('cronograma');
  const [deliverableModalOpen, setDeliverableModalOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);
  const [reminderTargetId, setReminderTargetId] = useState<string | null>(null);
  const [notesCompetenciaFilter, setNotesCompetenciaFilter] = useState<string>('todas');

  const [showContextModal, setShowContextModal] = useState(false);
  const [draftFicha, setDraftFicha] = useState(fichaCode);
  const [draftTrimestre, setDraftTrimestre] = useState(trimestre);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('sena_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('sena_theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const pendingRemindersCount = reminders.filter((r) => !r.completed).length;

  const openNewDeliverable = () => {
    setEditingDeliverable(null);
    setDeliverableModalOpen(true);
  };

  const openEditDeliverable = (item: Deliverable) => {
    setEditingDeliverable(item);
    setDeliverableModalOpen(true);
  };

  const handleQuickReminder = (item: Deliverable) => {
    setReminderTargetId(item.id);
    setActiveTab('recordatorios');
  };

  const handleOpenCompetenciaNotes = (competenciaCode: string) => {
    setNotesCompetenciaFilter(competenciaCode);
    setActiveTab('notas');
  };

  const handleSaveAcademicContext = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateAcademicContext(draftFicha, draftTrimestre);
    setShowContextModal(false);
  };

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'cronograma', label: 'Cronograma', icon: CalendarDays },
    { id: 'recordatorios', label: 'Recordatorios', icon: Bell },
    { id: 'notas', label: 'Notas', icon: BookOpen },
    { id: 'multimedia', label: 'Multimedia', icon: Film },
  ];

  return (
    <div className="min-h-screen bg-[#FFF7FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Desktop Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('cronograma')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 inline-flex items-center gap-2.5"
          >
            <img
              src="/assets/aistudio/image_db78dce4.png"
              alt="Logo SENA"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain shrink-0"
            />
            <span>SENA</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="flex items-center gap-6" aria-label="Navegación principal">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#BE185D] dark:text-pink-300 border-[#F472B6]'
                      : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.id === 'recordatorios' && pendingRemindersCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-amber-700 dark:text-amber-400">
                      ({pendingRemindersCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={openNewDeliverable}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F9A8D4] text-rose-950 text-xs font-semibold hover:bg-[#F472B6] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Programar entrega</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top App Bar (52px) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('cronograma')}
          className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 inline-flex items-center gap-2"
        >
          <img
            src="/assets/aistudio/image_db78dce4.png"
            alt="Logo SENA"
            referrerPolicy="no-referrer"
            className="w-6 h-6 object-contain shrink-0"
          />
          <span>SENA</span>
        </button>

        <button
          type="button"
          onClick={openNewDeliverable}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-xs font-semibold hover:bg-[#F472B6] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nueva entrega</span>
        </button>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-5">
        {/* Workspace Cloud Sync & Ficha Toolbar (below header) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-b border-slate-200/80 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
              {user ? (
                <Cloud className="w-4 h-4 text-[#BE185D] dark:text-pink-300" />
              ) : (
                <CloudOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              )}
              {user ? `Sincronizado · ${user.email}` : 'Modo prototipo local'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Ficha {fichaCode}</span>
            <span aria-hidden="true">·</span>
            <span>{trimestre}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Light / Dark Mode Switch beside Cambiar ficha */}
            <div
              role="group"
              aria-label="Seleccionar tema visual"
              className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  theme === 'light'
                    ? 'bg-[#F9A8D4] text-rose-950 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  theme === 'dark'
                    ? 'bg-[#F9A8D4] text-rose-950 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Oscuro</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setDraftFicha(fichaCode);
                setDraftTrimestre(trimestre);
                setShowContextModal(true);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Cambiar ficha</span>
            </button>

            {user && deliverables.length === 0 && !syncLoading && (
              <button
                type="button"
                onClick={seedCloudCurriculum}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-rose-900 dark:text-pink-200 font-medium hover:bg-pink-200 dark:hover:bg-pink-900/60 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Cargar malla SENA</span>
              </button>
            )}

            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleDisconnectGoogle}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Salir</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleConnectGoogle}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-medium hover:bg-slate-800 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{authBusy ? 'Conectando...' : 'Sincronizar con Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Error Banner if any */}
        {errorBanner && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center justify-between gap-3 text-xs text-red-800 dark:text-red-200">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={clearErrorBanner}
              aria-label="Cerrar aviso"
              className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Active View */}
        {activeTab === 'cronograma' && (
          <ScheduleView
            deliverables={deliverables}
            fichaCode={fichaCode}
            trimestre={trimestre}
            onCreateNew={openNewDeliverable}
            onEditDeliverable={openEditDeliverable}
            onUpdateProgress={updateDeliverableProgress}
            onDeleteDeliverable={removeDeliverable}
            onQuickReminder={handleQuickReminder}
            onOpenCompetenciaNotes={handleOpenCompetenciaNotes}
          />
        )}

        {activeTab === 'recordatorios' && (
          <RemindersView
            reminders={reminders}
            deliverables={deliverables}
            preselectedDeliverableId={reminderTargetId}
            onAddReminder={addReminder}
            onToggleComplete={toggleReminderComplete}
            onDeleteReminder={removeReminder}
          />
        )}

        {activeTab === 'notas' && (
          <NotesView
            key={notesCompetenciaFilter}
            notes={classNotes}
            initialCompetenciaFilter={notesCompetenciaFilter}
            onSaveNote={saveClassNote}
            onTogglePin={toggleNotePin}
            onDeleteNote={removeClassNote}
          />
        )}

        {activeTab === 'multimedia' && (
          <MultimediaView
            resources={mediaResources}
            onAddResource={addMediaResource}
            onToggleCompleted={toggleMediaCompleted}
            onDeleteResource={removeMediaResource}
          />
        )}

        <ColombiaClock fichaCode={fichaCode} />
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation Bar (64px height) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center h-16 pb-safe"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
                isActive
                  ? 'text-[#BE185D] dark:text-pink-300'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium tracking-tight">{item.label}</span>
              {item.id === 'recordatorios' && pendingRemindersCount > 0 && (
                <span className="absolute top-1.5 right-4 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                  {pendingRemindersCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Deliverable Create/Edit Modal */}
      <DeliverableModal
        open={deliverableModalOpen}
        editingItem={editingDeliverable}
        defaultTrimestre={trimestre}
        onClose={() => setDeliverableModalOpen(false)}
        onSave={saveDeliverable}
      />

      {/* Ficha / Trimestre Context Modal */}
      {showContextModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ficha-modal-title"
        >
          <div className="bg-white dark:bg-slate-900 w-full md:max-w-md rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="ficha-modal-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Configurar ficha de formación
              </h2>
              <button
                type="button"
                onClick={() => setShowContextModal(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAcademicContext} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Número de ficha SENA
                </label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={draftFicha}
                  onChange={(e) => setDraftFicha(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Trimestre actual
                </label>
                <select
                  value={draftTrimestre}
                  onChange={(e) => setDraftTrimestre(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                >
                  {[
                    'Trimestre I',
                    'Trimestre II',
                    'Trimestre III',
                    'Trimestre IV',
                    'Trimestre V',
                    'Trimestre VI',
                    'Etapa Productiva',
                  ].map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    await seedCloudCurriculum();
                    setShowContextModal(false);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium text-[#BE185D] dark:text-pink-300 hover:bg-pink-50 dark:hover:bg-pink-950/50"
                >
                  Restaurar malla base
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6]"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Non-blocking Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 md:max-w-sm bg-slate-900 dark:bg-slate-800 text-white border border-transparent dark:border-slate-700 text-xs font-medium px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between gap-3"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
