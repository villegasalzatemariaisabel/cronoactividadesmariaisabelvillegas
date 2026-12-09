import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Headphones,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCw,
  Trash2,
  Volume2,
} from 'lucide-react';
import { SENA_COMPETENCIAS } from '../data/senaCurriculum';
import { MediaResource, MediaType } from '../types/academic';

interface MultimediaViewProps {
  resources: MediaResource[];
  onAddResource: (
    payload: Omit<MediaResource, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onToggleCompleted: (id: string, nextCompleted: boolean) => Promise<void>;
  onDeleteResource: (id: string) => Promise<void>;
}

const DOFA_QUADRANTS = [
  {
    id: 'fortalezas',
    code: 'F',
    title: 'Fortalezas (Interno)',
    strategy: 'Estrategia FO (Ofensiva)',
    summary:
      'Capacidades propias del proyecto formativo: equipo multidisciplinario, costos operativos bajos o propuesta de valor diferenciada.',
    example:
      'Ejemplo SENA: Reducción del 18% en tiempos de despacho gracias a control de inventarios digitalizado.',
  },
  {
    id: 'oportunidades',
    code: 'O',
    title: 'Oportunidades (Externo)',
    strategy: 'Estrategia DO (Reorientación)',
    summary:
      'Tendencias favorables del entorno regional, alianzas con cámaras de comercio, digitalización Pyme o incentivos Fondo Emprender.',
    example:
      'Ejemplo SENA: Crecimiento del 24% en compras B2B digitales en el área metropolitana.',
  },
  {
    id: 'debilidades',
    code: 'D',
    title: 'Debilidades (Interno)',
    strategy: 'Estrategia FA (Defensiva)',
    summary:
      'Brechas operativas o financieras internas: dependencia de un solo proveedor, baja liquidez inicial o ausencia de CRM.',
    example:
      'Ejemplo SENA: Implementación de manual de procesos y flujos PQRS para estandarizar atención.',
  },
  {
    id: 'amenazas',
    code: 'A',
    title: 'Amenazas (Externo)',
    strategy: 'Estrategia DA (Supervivencia)',
    summary:
      'Riesgos macroeconómicos, ingreso de competidores con precios agresivos o cambios normativos tributarios y laborales.',
    example:
      'Ejemplo SENA: Cobertura con contratos de suministro semestrales para estabilizar margen bruto.',
  },
];

const AUDIO_CAPSULES = [
  {
    id: 'cap_dofa',
    competencia: 'Planeación Estratégica',
    title: 'Cómo sustentar la Matriz DOFA y el Cuadro de Mando Integral',
    duration: '01:45',
    script:
      'Para una sustentación sobresaliente en Gestión Empresarial del SENA, inicia siempre presentando el diagnóstico cuantitativo de la empresa. Conecta cada fortaleza y debilidad interna con los factores externos del entorno PESTEL. Al pasar al Balanced Scorecard, explica exactamente cómo cada objetivo estratégico se mide con un indicador claro, su fórmula de cálculo, su meta trimestral y el responsable directo.',
  },
  {
    id: 'cap_niif',
    competencia: 'Gestión Financiera y Contable',
    title: 'Claves para explicar liquidez, punto de equilibrio y flujo de caja',
    duration: '01:55',
    script:
      'En tu entrega financiera bajo NIIF para Pymes, separa con claridad la rentabilidad contable del flujo de efectivo real. Una empresa puede mostrar utilidad neta positiva y aun así sufrir iliquidez si su cartera supera los sesenta días. Demuestra al comité evaluador cuántas unidades necesitas vender mensualmente para cubrir costos fijos y cuál es tu razón corriente proyectada.',
  },
];

const VISUAL_CHAPTERS = [
  {
    id: 'ch_1',
    title: '01. Diagnóstico y Planeación Estratégica',
    competencia: '210601014 · Planeación Estratégica',
    image: '/src/assets/images/media_planeacion_estrategica_1796781503585.jpg',
    caption:
      'Estructura tu matriz cruzada FO-FA-DO-DA y alinea tus 4 perspectivas estratégicas antes de diseñar los indicadores KPI.',
    checklist: [
      'Matriz PESTEL y 5 Fuerzas de Porter documentadas',
      'Cruce numérico de factores internos y externos',
      'Mapa estratégico con metas a 12 meses',
    ],
  },
  {
    id: 'ch_2',
    title: '02. Estados Financieros y Flujo de Caja NIIF',
    competencia: '210301019 · Gestión Financiera',
    image: '/src/assets/images/media_gestion_financiera_1796781502161.jpg',
    caption:
      'Valida la ecuación patrimonial, el margen de contribución unitario y la tasa interna de retorno de tu proyecto formativo.',
    checklist: [
      'Balance General clasificado (Activo = Pasivo + Patrimonio)',
      'Flujo de caja operativo proyectado a 36 meses',
      'Cálculo de punto de equilibrio en unidades y pesos',
    ],
  },
  {
    id: 'ch_3',
    title: '03. Estructura Organizacional y Talento Humano',
    competencia: '210201025 · Talento Humano',
    image: '/src/assets/images/media_talento_humano_1796781503835.jpg',
    caption:
      'Define perfiles de cargo observables, matriz de capacitación y plan de inducción acorde a la normativa laboral vigente.',
    checklist: [
      'Organigrama funcional y líneas de reporte claras',
      'Manual de funciones con competencias técnicas',
      'Programa de bienestar y evaluación 360',
    ],
  },
];

const FLASHCARDS = [
  {
    id: 'fc_1',
    topic: 'Planeación Estratégica',
    front: '¿Qué diferencia a una estrategia FO de una estrategia DO en la Matriz DOFA?',
    back: 'FO (Maxi-Maxi) usa fortalezas internas para aprovechar oportunidades externas. DO (Mini-Maxi) busca superar debilidades internas aprovechando oportunidades del mercado.',
  },
  {
    id: 'fc_2',
    topic: 'Gestión Financiera',
    front: '¿Cómo se interpreta una Razón Corriente igual a 1,8?',
    back: 'Por cada $1 de pasivo corriente a corto plazo, la empresa cuenta con $1,80 en activos corrientes para respaldar sus obligaciones sin comprometer la operación.',
  },
  {
    id: 'fc_3',
    topic: 'Ciclo PHVA (Deming)',
    front: '¿Qué ocurre en la fase Verificar del ciclo PHVA?',
    back: 'Se comparan los resultados obtenidos frente a los indicadores KPI planeados, detectando desviaciones antes de ejecutar acciones correctivas en la fase Actuar.',
  },
  {
    id: 'fc_4',
    topic: 'Mercadeo y Ventas',
    front: '¿Cuáles son las 3 variables clave para calcular el Punto de Equilibrio en unidades?',
    back: 'Costos Fijos Totales divididos entre el Margen de Contribución Unitario (Precio de venta unitario menos Costo variable unitario).',
  },
  {
    id: 'fc_5',
    topic: 'Servicio al Cliente',
    front: '¿Qué mide el indicador NPS (Net Promoter Score)?',
    back: 'La lealtad del cliente restando el porcentaje de detractores (calificación 0–6) al porcentaje de promotores (calificación 9–10).',
  },
  {
    id: 'fc_6',
    topic: 'Talento Humano',
    front: '¿Qué elementos mínimos integran una ficha de perfil de cargo SENA?',
    back: 'Identificación del cargo, propósito principal, funciones esenciales, competencias requeridas, formación/experiencia y condiciones de seguridad laboral.',
  },
];

type StudioModule = 'audio' | 'infografia' | 'capitulos' | 'flashcards';

export const MultimediaView: React.FC<MultimediaViewProps> = ({
  resources,
  onAddResource,
  onToggleCompleted,
  onDeleteResource,
}) => {
  const [activeModule, setActiveModule] = useState<StudioModule>('audio');

  // Audio player state (Web Speech API)
  const [selectedAudioIdx, setSelectedAudioIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<1 | 1.25>(1);

  // Infographic state
  const [activeDofaId, setActiveDofaId] = useState('fortalezas');

  // Visual chapters + live financial simulator state
  const [chapterIdx, setChapterIdx] = useState(0);
  const [fixedCosts, setFixedCosts] = useState(12000000);
  const [unitPrice, setUnitPrice] = useState(85000);
  const [unitVariableCost, setUnitVariableCost] = useState(45000);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Custom resource form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCompCode, setNewCompCode] = useState(SENA_COMPETENCIAS[0].code);
  const [newType, setNewType] = useState<MediaType>('video_guia');
  const [newDuration, setNewDuration] = useState('05:00 min');
  const [newUrl, setNewUrl] = useState('');
  const [newSummary, setNewSummary] = useState('');

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentAudio = AUDIO_CAPSULES[selectedAudioIdx];
  const activeDofa = DOFA_QUADRANTS.find((q) => q.id === activeDofaId) || DOFA_QUADRANTS[0];
  const currentChapter = VISUAL_CHAPTERS[chapterIdx];
  const currentCard = FLASHCARDS[cardIdx];

  const breakEvenUnits = useMemo(() => {
    const margin = unitPrice - unitVariableCost;
    if (margin <= 0) return null;
    return Math.ceil(fixedCosts / margin);
  }, [fixedCosts, unitPrice, unitVariableCost]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(currentAudio.script);
    utterance.lang = 'es-CO';
    utterance.rate = speechRate;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    synth.speak(utterance);
  };

  const handleSelectAudio = (idx: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSelectedAudioIdx(idx);
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const comp =
      SENA_COMPETENCIAS.find((c) => c.code === newCompCode) || SENA_COMPETENCIAS[0];
    await onAddResource({
      competenciaCode: comp.code,
      competenciaName: comp.shortName,
      title: newTitle.trim(),
      mediaType: newType,
      durationLabel: newDuration.trim() || 'Recurso',
      summary: newSummary.trim() || 'Material de apoyo para sustentación de competencia.',
      externalUrl: newUrl.trim(),
      completed: false,
    });
    setNewTitle('');
    setNewUrl('');
    setNewSummary('');
    setShowAddForm(false);
  };

  const mediaTypeLabel: Record<MediaType, string> = {
    audio_capsula: 'Audio-cápsula',
    infografia_interactiva: 'Infografía',
    video_guia: 'Cápsula visual',
    flashcards: 'Flashcards',
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Interactive Module Switcher */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Estudio multimedia dinámico
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Repasa competencias con audio narrado, diagramas interactivos, simulador NIIF y
              tarjetas de sustentación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Cerrar formulario' : 'Agregar recurso'}</span>
          </button>
        </div>

        {/* Interactive Segmented Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {(
            [
              { key: 'audio', label: 'Audio-cápsulas', icon: Headphones },
              { key: 'infografia', label: 'Matriz DOFA', icon: Layers },
              { key: 'capitulos', label: 'Cápsula y Simulador', icon: Film },
              { key: 'flashcards', label: 'Flashcards', icon: RotateCw },
            ] as const
          ).map((mod) => {
            const Icon = mod.icon;
            const active = activeModule === mod.key;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => setActiveModule(mod.key)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                  active
                    ? 'bg-[#F9A8D4] text-rose-950 border-[#F472B6] font-semibold'
                    : 'bg-[#FFF9FB] dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-pink-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Module 1: Audio Capsules */}
      {activeModule === 'audio' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Cápsulas de audio para estudiar en movimiento
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Escucha resúmenes ejecutivos usando síntesis de voz integrada en tu dispositivo.
            </p>
            <div className="space-y-2 pt-1">
              {AUDIO_CAPSULES.map((cap, idx) => (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => handleSelectAudio(idx)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors min-h-[64px] ${
                    selectedAudioIdx === idx
                      ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-300 dark:border-pink-800'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <p className="text-xs text-[#BE185D] dark:text-pink-300 font-medium">
                    {cap.competencia} · <span className="font-mono tabular-nums">{cap.duration}</span>
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{cap.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFF7FA] dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{currentAudio.competencia}</p>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {currentAudio.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSpeechRate((r) => (r === 1 ? 1.25 : 1))}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {speechRate}x
              </button>
            </div>

            {/* Dynamic SVG Waveform Equalizer */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex items-center gap-4">
              <button
                type="button"
                onClick={handleToggleSpeech}
                aria-label={isSpeaking ? 'Pausar audio-cápsula' : 'Reproducir audio-cápsula'}
                className="min-h-[48px] min-w-[48px] rounded-full bg-[#F9A8D4] text-rose-950 flex items-center justify-center hover:bg-[#F472B6] transition-colors shrink-0"
              >
                {isSpeaking ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>

              <div className="flex-1 flex items-center gap-1.5 h-10 overflow-hidden" aria-hidden="true">
                {[38, 65, 82, 46, 92, 58, 74, 42, 88, 62, 70, 48, 84, 54, 76, 40, 66, 52].map(
                  (heightPct, idx) => (
                    <span
                      key={idx}
                      className={`flex-1 rounded-full transition-transform duration-200 ${
                        isSpeaking ? 'bg-[#F472B6]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={{
                        height: `${isSpeaking ? Math.max(24, (heightPct + ((idx * 17) % 30)) % 100) : heightPct}%`,
                      }}
                    />
                  )
                )}
              </div>

              <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200">Guion narrado de estudio</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{currentAudio.script}</p>
            </div>
          </div>
        </section>
      )}

      {/* Module 2: Interactive DOFA & PHVA Infographic */}
      {activeModule === 'infografia' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Matriz DOFA interactiva para proyecto formativo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toca cada cuadrante para explorar cómo formular estrategias cruzadas SENA.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              {DOFA_QUADRANTS.map((q) => {
                const selected = q.id === activeDofaId;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveDofaId(q.id)}
                    className={`min-h-[112px] p-4 rounded-2xl border text-left transition-colors flex flex-col justify-between ${
                      selected
                        ? 'bg-[#F9A8D4] text-rose-950 border-[#F472B6]'
                        : 'bg-[#FFF9FB] dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-pink-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className={`font-mono text-xl font-semibold ${
                        selected ? 'text-rose-900' : 'text-[#BE185D] dark:text-pink-300'
                      }`}
                    >
                      {q.code}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{q.title}</p>
                      <p className={`text-xs mt-0.5 ${selected ? 'text-rose-900' : 'text-slate-500 dark:text-slate-400'}`}>
                        {q.strategy}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#FFF7FA] dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
            <div className="text-xs font-medium text-[#BE185D] dark:text-pink-300">
              {activeDofa.strategy}
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{activeDofa.title}</h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeDofa.summary}</p>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Aplicación en evidencia</p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{activeDofa.example}</p>
            </div>
          </div>
        </section>
      )}

      {/* Module 3: Visual Chapters + Interactive Break-Even Simulator */}
      {activeModule === 'capitulos' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 relative min-h-[240px] bg-slate-100 dark:bg-slate-800">
              <img
                src={currentChapter.image}
                alt={currentChapter.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover lg:absolute lg:inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-xs text-pink-200 font-medium">
                  {currentChapter.competencia}
                </p>
                <h2 className="text-lg font-semibold mt-0.5">{currentChapter.title}</h2>
              </div>
            </div>

            <div className="lg:col-span-6 p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  Capítulo 0{chapterIdx + 1} / 0{VISUAL_CHAPTERS.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setChapterIdx((i) => (i - 1 + VISUAL_CHAPTERS.length) % VISUAL_CHAPTERS.length)
                    }
                    aria-label="Capítulo anterior"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapterIdx((i) => (i + 1) % VISUAL_CHAPTERS.length)}
                    aria-label="Siguiente capítulo"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{currentChapter.caption}</p>

              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {currentChapter.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#BE185D] dark:text-pink-300 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Interactive Financial Break-Even Micro-Simulator */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Simulador interactivo: Punto de Equilibrio
                  </h3>
                  <span className="text-sm font-mono tabular-nums font-semibold text-[#BE185D] dark:text-pink-300">
                    {breakEvenUnits !== null ? `${breakEvenUnits} unidades/mes` : 'Revisar margen'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Costos fijos (COP)
                    </label>
                    <input
                      type="number"
                      step={500000}
                      min={0}
                      value={fixedCosts}
                      onChange={(e) => setFixedCosts(Number(e.target.value) || 0)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Precio unitario
                    </label>
                    <input
                      type="number"
                      step={5000}
                      min={0}
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Costo variable unit.
                    </label>
                    <input
                      type="number"
                      step={5000}
                      min={0}
                      value={unitVariableCost}
                      onChange={(e) => setUnitVariableCost(Number(e.target.value) || 0)}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Module 4: Dynamic Flashcards */}
      {activeModule === 'flashcards' && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Tarjetas rápidas para sustentación oral
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Toca la tarjeta para ver la respuesta modelo y registra tu dominio.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#BE185D] dark:text-pink-300 font-medium">
              Dominadas: {masteredIds.length} / {FLASHCARDS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[220px] p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-700 bg-[#FFF9FB] dark:bg-slate-800/70 hover:bg-pink-50 dark:hover:bg-slate-800 transition-transform active:scale-[0.99] text-left flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-[#BE185D] dark:text-pink-300">{currentCard.topic}</span>
              <span className="font-mono tabular-nums">
                {cardIdx + 1} / {FLASHCARDS.length} · {flipped ? 'Respuesta' : 'Pregunta'}
              </span>
            </div>

            <p className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {flipped ? currentCard.back : currentCard.front}
            </p>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              Toca para girar la tarjeta
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % FLASHCARDS.length);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMasteredIds((prev) =>
                  prev.includes(currentCard.id)
                    ? prev.filter((id) => id !== currentCard.id)
                    : [...prev, currentCard.id]
                );
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                masteredIds.includes(currentCard.id)
                  ? 'bg-[#F9A8D4] text-rose-950 font-semibold'
                  : 'bg-pink-100 dark:bg-pink-950/60 text-rose-900 dark:text-pink-200 hover:bg-pink-200 dark:hover:bg-pink-900/60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {masteredIds.includes(currentCard.id) ? 'Concepto dominado' : 'Marcar dominada'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Add Custom Media Form */}
      {showAddForm && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Guardar nuevo recurso multimedia de apoyo
          </h2>
          <form onSubmit={handleCreateResource} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Título del recurso
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Video guía: Plantilla de Estado de Resultados NIIF"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Formato
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as MediaType)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                >
                  <option value="video_guia">Cápsula visual</option>
                  <option value="audio_capsula">Audio-cápsula</option>
                  <option value="infografia_interactiva">Infografía</option>
                  <option value="flashcards">Flashcards</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Competencia
                </label>
                <select
                  value={newCompCode}
                  onChange={(e) => setNewCompCode(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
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
                  Duración o alcance
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Enlace externo (opcional)
                </label>
                <input
                  type="url"
                  maxLength={500}
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Resumen de aprendizaje
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F9A8D4] text-rose-950 text-sm font-semibold hover:bg-[#F472B6]"
              >
                Guardar recurso
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Saved Multimedia Library */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
            Biblioteca de recursos por competencia ({resources.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {resources.map((res) => (
            <div
              key={res.id}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-[#BE185D] dark:text-pink-300">{res.competenciaName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{mediaTypeLabel[res.mediaType]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{res.durationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={res.completed ? 'text-[#BE185D] dark:text-pink-300 font-medium' : 'text-slate-600 dark:text-slate-300'}>
                    {res.completed ? 'Revisado' : 'Por revisar'}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{res.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{res.summary}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {res.externalUrl && (
                  <a
                    href={res.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onToggleCompleted(res.id, !res.completed)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                    res.completed
                      ? 'bg-pink-100 dark:bg-pink-950/60 text-rose-900 dark:text-pink-200 hover:bg-pink-200 dark:hover:bg-pink-900/60'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{res.completed ? 'Completado' : 'Marcar visto'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteResource(res.id)}
                  aria-label="Eliminar recurso"
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-400 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
