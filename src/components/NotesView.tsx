import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Edit3,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SENA_COMPETENCIAS } from '../data/senaCurriculum';
import { ClassNote } from '../types/academic';

interface NotesViewProps {
  notes: ClassNote[];
  initialCompetenciaFilter?: string;
  onSaveNote: (
    payload: Omit<ClassNote, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onTogglePin: (id: string, nextPinned: boolean) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  initialCompetenciaFilter = 'todas',
  onSaveNote,
  onTogglePin,
  onDeleteNote,
}) => {
  const [competenciaFilter, setCompetenciaFilter] = useState(initialCompetenciaFilter);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNote, setEditingNote] = useState<ClassNote | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  // Editor form state
  const [competenciaCode, setCompetenciaCode] = useState(SENA_COMPETENCIAS[0].code);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [takeawaysText, setTakeawaysText] = useState('');
  const [sessionDate, setSessionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  const openNewEditor = () => {
    setEditingNote(null);
    const initialComp =
      competenciaFilter !== 'todas' ? competenciaFilter : SENA_COMPETENCIAS[0].code;
    setCompetenciaCode(initialComp);
    setTitle('');
    setContent('');
    setTakeawaysText('');
    setSessionDate(new Date().toISOString().slice(0, 10));
    setPinned(false);
    setShowEditor(true);
  };

  const openEditEditor = (note: ClassNote) => {
    setEditingNote(note);
    setCompetenciaCode(note.competenciaCode);
    setTitle(note.title);
    setContent(note.content);
    setTakeawaysText(note.keyTakeaways.join('\n'));
    setSessionDate(note.sessionDate);
    setPinned(note.pinned);
    setShowEditor(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const comp =
      SENA_COMPETENCIAS.find((c) => c.code === competenciaCode) || SENA_COMPETENCIAS[0];
    const keyTakeaways = takeawaysText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8);

    setSaving(true);
    try {
      await onSaveNote(
        {
          competenciaCode: comp.code,
          competenciaName: comp.shortName,
          title: title.trim(),
          content: content.trim(),
          keyTakeaways,
          sessionDate,
          pinned,
        },
        editingNote?.id
      );
      setShowEditor(false);
    } finally {
      setSaving(false);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notes.filter((n) => {
      if (competenciaFilter !== 'todas' && n.competenciaCode !== competenciaFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.competenciaName.toLowerCase().includes(q) ||
        n.keyTakeaways.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [notes, competenciaFilter, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Notas de clase por competencia
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Registra acuerdos de evaluación, fórmulas y puntos clave vistos en formación.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewEditor}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva nota</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar apuntes, fórmulas o temas..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          <select
            value={competenciaFilter}
            onChange={(e) => setCompetenciaFilter(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400 md:w-72"
          >
            <option value="todas">Todas las competencias</option>
            {SENA_COMPETENCIAS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} · {c.shortName}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No hay notas registradas en esta vista
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 mb-4">
            Crea una nota rápida para guardar criterios de tu instructor o ideas del proyecto.
          </p>
          <button
            type="button"
            onClick={openNewEditor}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Crear primera nota</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
                      {note.competenciaCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#BE185D] dark:text-pink-300">{note.competenciaName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{note.sessionDate}</span>
                    {note.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">Fijada</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePin(note.id, !note.pinned)}
                      title={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
                      aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
                      className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                        note.pinned
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Pin className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditEditor(note)}
                      aria-label="Editar nota"
                      className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label="Eliminar nota"
                      className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {note.title}
                </h2>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {note.content}
                </p>
              </div>

              {note.keyTakeaways.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">
                    Ideas clave de la sesión
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {note.keyTakeaways.map((item, index) => (
                      <li key={`${note.id}_tk_${index}`} className="flex items-start gap-2">
                        <span className="font-mono text-[#BE185D] dark:text-pink-300 font-semibold">
                          0{index + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Note Editor Sheet/Modal */}
      {showEditor && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 dark:bg-slate-950/75 backdrop-blur-xs flex items-end md:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-editor-title"
        >
          <div className="bg-white dark:bg-slate-900 w-full md:max-w-xl rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
            <div className="md:hidden pt-3 pb-1">
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 id="note-editor-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {editingNote ? 'Editar nota de clase' : 'Nueva nota de clase'}
              </h2>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                aria-label="Cerrar editor"
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Competencia
                  </label>
                  <select
                    value={competenciaCode}
                    onChange={(e) => setCompetenciaCode(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400"
                  >
                    {SENA_COMPETENCIAS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Fecha de sesión
                  </label>
                  <input
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Título de la clase o tema
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Estructura de costos fijos y variables"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Desarrollo del apunte
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={5000}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Escribe aquí las explicaciones del instructor, ejemplos o requisitos de la entrega..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ideas clave (una por línea, máximo 8)
                </label>
                <textarea
                  rows={3}
                  value={takeawaysText}
                  onChange={(e) => setTakeawaysText(e.target.value)}
                  placeholder="Ej. Validar fórmula de margen de contribución&#10;Revisar rúbrica en Zajuna"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>

              <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-5 h-5 rounded accent-pink-400"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  Fijar esta nota al inicio de mi cuaderno
                </span>
              </label>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2 pb-safe">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6] disabled:opacity-60"
                >
                  {saving ? 'Guardando...' : 'Guardar nota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
