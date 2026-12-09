import {
  ClassNote,
  Deliverable,
  MediaResource,
  Reminder,
  SenaCompetencia,
} from '../types/academic';

export const SENA_COMPETENCIAS: SenaCompetencia[] = [
  {
    code: '210601014',
    name: 'Proponer alternativas de solución que contribuyan al logro de los objetivos empresariales',
    shortName: 'Planeación Estratégica',
    trimestre: 'Trimestre IV',
    hours: 180,
    instructor: 'Laura Camila Mendoza',
    outcomes: [
      'Diagnosticar la situación organizacional mediante matrices DOFA, PEYEA y PESTEL.',
      'Formular objetivos estratégicos, indicadores de gestión (KPI) y planes de acción.',
    ],
    accentHex: '#F472B6',
  },
  {
    code: '210301019',
    name: 'Contabilizar los recursos de operación, inversión y financiación de acuerdo con las normas NIIF',
    shortName: 'Gestión Financiera y Contable',
    trimestre: 'Trimestre IV',
    hours: 220,
    instructor: 'Carlos Andrés Restrepo',
    outcomes: [
      'Elaborar estados financieros básicos bajo estándares NIIF para Pymes.',
      'Analizar indicadores de liquidez, endeudamiento, rentabilidad y flujo de caja proyectado.',
    ],
    accentHex: '#FB7185',
  },
  {
    code: '210201025',
    name: 'Estructurar cargos y competencias según requerimientos de talento humano',
    shortName: 'Gestión del Talento Humano',
    trimestre: 'Trimestre III',
    hours: 160,
    instructor: 'Paola Andrea Valencia',
    outcomes: [
      'Diseñar manuales de funciones, perfiles ocupacionales y flujos de selección.',
      'Proponer programas de bienestar, capacitación y evaluación de desempeño.',
    ],
    accentHex: '#0369A1',
  },
  {
    code: '260101021',
    name: 'Dirigir campañas comerciales y planes de mercadeo para posicionamiento de marca',
    shortName: 'Mercadeo y Ventas',
    trimestre: 'Trimestre IV',
    hours: 180,
    instructor: 'Diego Alejandro Ospina',
    outcomes: [
      'Ejecutar investigación de mercados con segmentación y análisis de demanda.',
      'Estructurar mezcla de mercadeo (4P / 7P) y presupuesto comercial.',
    ],
    accentHex: '#B45309',
  },
  {
    code: '210601010',
    name: 'Facilitar el servicio a los clientes internos y externos de acuerdo con políticas organizacionales',
    shortName: 'Servicio al Cliente y CRM',
    trimestre: 'Trimestre III',
    hours: 120,
    instructor: 'Juliana Morales Castro',
    outcomes: [
      'Implementar protocolos de atención omnicanal y trazabilidad PQRS.',
      'Medir satisfacción del cliente mediante métricas NPS y CSAT.',
    ],
    accentHex: '#4338CA',
  },
  {
    code: '210601026',
    name: 'Organizar eventos empresariales y ruedas de negocio teniendo en cuenta protocolo corporativo',
    shortName: 'Eventos Empresariales',
    trimestre: 'Trimestre IV',
    hours: 100,
    instructor: 'Natalia Gómez Ríos',
    outcomes: [
      'Planificar cronograma operativo, presupuesto logístico y comité organizador.',
      'Evaluar el impacto del evento mediante informe pos-evento y ROI.',
    ],
    accentHex: '#BE123C',
  },
];

// Helper to create relative dates around current local date (2026-12-08)
function addDaysIso(baseDate: string, days: number): string {
  const [y, m, d] = baseDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getInitialDemoData(ownerId = 'local-demo'): {
  deliverables: Deliverable[];
  reminders: Reminder[];
  classNotes: ClassNote[];
  mediaResources: MediaResource[];
} {
  const today = new Date();
  const baseDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;

  const deliverables: Deliverable[] = [
    {
      id: 'deliv_dofa_estrategia',
      ownerId,
      competenciaCode: '210601014',
      competenciaName: 'Planeación Estratégica',
      resultadoAprendizaje:
        'Diagnosticar la situación organizacional mediante matrices DOFA, PEYEA y PESTEL.',
      title: 'Entrega Final: Matriz DOFA Cruzada y Cuadro de Mando Integral',
      description:
        'Consolidar el diagnóstico estratégico de la empresa proyecto formativo, incluyendo estrategias FO, FA, DO, DA y 6 KPI en formato Balanced Scorecard.',
      dueDate: addDaysIso(baseDate, 2),
      dueTime: '23:59',
      priority: 'alta',
      status: 'en_progreso',
      evidenceType: 'Matriz Estratégica',
      instructorName: 'Laura Camila Mendoza',
      trimestre: 'Trimestre IV',
      progress: 75,
    },
    {
      id: 'deliv_flujo_niif',
      ownerId,
      competenciaCode: '210301019',
      competenciaName: 'Gestión Financiera y Contable',
      resultadoAprendizaje:
        'Analizar indicadores de liquidez, endeudamiento, rentabilidad y flujo de caja proyectado.',
      title: 'Entrega Final: Modelo Financiero y Flujo de Caja a 3 Años (NIIF)',
      description:
        'Presentar libro de cálculo con estado de resultados, balance general clasificado, punto de equilibrio y análisis vertical/horizontal sustentado.',
      dueDate: addDaysIso(baseDate, 5),
      dueTime: '18:00',
      priority: 'alta',
      status: 'en_progreso',
      evidenceType: 'Modelo Financiero',
      instructorName: 'Carlos Andrés Restrepo',
      trimestre: 'Trimestre IV',
      progress: 45,
    },
    {
      id: 'deliv_plan_mercadeo',
      ownerId,
      competenciaCode: '260101021',
      competenciaName: 'Mercadeo y Ventas',
      resultadoAprendizaje:
        'Estructurar mezcla de mercadeo (4P / 7P) y presupuesto comercial.',
      title: 'Sustentación Final: Plan Estratégico de Mercadeo Digital y Segmentación',
      description:
        'Exposición de 12 minutos por equipo sobre buyer persona, estrategia de precios, embudo de conversión y presupuesto de lanzamiento.',
      dueDate: addDaysIso(baseDate, 8),
      dueTime: '14:30',
      priority: 'media',
      status: 'pendiente',
      evidenceType: 'Plan de Mercadeo',
      instructorName: 'Diego Alejandro Ospina',
      trimestre: 'Trimestre IV',
      progress: 20,
    },
    {
      id: 'deliv_manual_talento',
      ownerId,
      competenciaCode: '210201025',
      competenciaName: 'Gestión del Talento Humano',
      resultadoAprendizaje:
        'Diseñar manuales de funciones, perfiles ocupacionales y flujos de selección.',
      title: 'Entrega Final: Manual de Funciones por Competencias y Plan de Inducción',
      description:
        'Documento técnico con 8 fichas de cargo, matriz de evaluación 360 y cronograma de bienestar laboral para la Pyme aliada.',
      dueDate: addDaysIso(baseDate, 12),
      dueTime: '20:00',
      priority: 'media',
      status: 'pendiente',
      evidenceType: 'Manual de Procesos',
      instructorName: 'Paola Andrea Valencia',
      trimestre: 'Trimestre III',
      progress: 15,
    },
    {
      id: 'deliv_protocolo_crm',
      ownerId,
      competenciaCode: '210601010',
      competenciaName: 'Servicio al Cliente y CRM',
      resultadoAprendizaje:
        'Implementar protocolos de atención omnicanal y trazabilidad PQRS.',
      title: 'Informe Final: Manual de Protocolos PQRS y Tablero NPS',
      description:
        'Entrega cargada en plataforma Territorium/Zajuna con flujograma de escalamiento y encuesta de satisfacción validada.',
      dueDate: addDaysIso(baseDate, -2),
      dueTime: '17:00',
      priority: 'baja',
      status: 'entregada',
      evidenceType: 'Informe Ejecutivo',
      instructorName: 'Juliana Morales Castro',
      trimestre: 'Trimestre III',
      progress: 100,
    },
    {
      id: 'deliv_rueda_negocios',
      ownerId,
      competenciaCode: '210601026',
      competenciaName: 'Eventos Empresariales',
      resultadoAprendizaje:
        'Planificar cronograma operativo, presupuesto logístico y comité organizador.',
      title: 'Sustentación: Propuesta Operativa Feria Empresarial Regional',
      description:
        'Guion minuto a minuto, plano de distribución de stands, protocolo de invitados y matriz de riesgos del evento.',
      dueDate: addDaysIso(baseDate, 15),
      dueTime: '09:00',
      priority: 'media',
      status: 'pendiente',
      evidenceType: 'Sustentación Oral',
      instructorName: 'Natalia Gómez Ríos',
      trimestre: 'Trimestre IV',
      progress: 30,
    },
  ];

  const reminders: Reminder[] = [
    {
      id: 'rem_dofa_1',
      ownerId,
      deliverableId: 'deliv_dofa_estrategia',
      deliverableTitle: 'Entrega Final: Matriz DOFA Cruzada y Cuadro de Mando Integral',
      competenciaName: 'Planeación Estratégica',
      remindAt: `${addDaysIso(baseDate, 1)}T19:00`,
      channel: 'alarma',
      note: 'Revisar redacción de 4 indicadores KPI y exportar PDF para subir a Zajuna.',
      completed: false,
    },
    {
      id: 'rem_niif_1',
      ownerId,
      deliverableId: 'deliv_flujo_niif',
      deliverableTitle: 'Entrega Final: Modelo Financiero y Flujo de Caja a 3 Años (NIIF)',
      competenciaName: 'Gestión Financiera y Contable',
      remindAt: `${addDaysIso(baseDate, 3)}T16:30`,
      channel: 'push',
      note: 'Validar cuadre del balance general y tasa de descuento WACC con el equipo.',
      completed: false,
    },
    {
      id: 'rem_mercadeo_1',
      ownerId,
      deliverableId: 'deliv_plan_mercadeo',
      deliverableTitle: 'Sustentación Final: Plan Estratégico de Mercadeo Digital y Segmentación',
      competenciaName: 'Mercadeo y Ventas',
      remindAt: `${addDaysIso(baseDate, 6)}T10:00`,
      channel: 'app',
      note: 'Ensayar pitch de 12 minutos con diapositivas de embudo de ventas.',
      completed: false,
    },
  ];

  const classNotes: ClassNote[] = [
    {
      id: 'note_dofa_session',
      ownerId,
      competenciaCode: '210601014',
      competenciaName: 'Planeación Estratégica',
      title: 'Criterios de evaluación para Matriz DOFA Cruzada y Balanced Scorecard',
      content:
        'La instructora Laura enfatizó que cada estrategia FO, FA, DO y DA debe nacer del cruce explícito de factores numerados (ej. F1 + O3). No colocar enunciados genéricos: todo objetivo estratégico requiere meta numérica, responsable, periodicidad de medición e iniciativa asociada dentro de las cuatro perspectivas (Financiera, Clientes, Procesos Internos y Aprendizaje).',
      keyTakeaways: [
        'Numerar fortalezas, debilidades, oportunidades y amenazas antes de cruzar',
        'Incluir mínimo 2 KPI por cada perspectiva del Cuadro de Mando Integral',
        'Adjuntar ficha técnica de indicador con fórmula y línea base',
      ],
      sessionDate: addDaysIso(baseDate, -1),
      pinned: true,
    },
    {
      id: 'note_niif_session',
      ownerId,
      competenciaCode: '210301019',
      competenciaName: 'Gestión Financiera y Contable',
      title: 'Ajustes de depreciación, capital de trabajo y punto de equilibrio',
      content:
        'Para la entrega final del modelo financiero NIIF Pymes se debe calcular la razón corriente (Activo Corriente / Pasivo Corriente), prueba ácida sin inventarios y ciclo de conversión de efectivo. Recordar que los aportes de socios van en patrimonio y no generan gasto financiero en el estado de resultados.',
      keyTakeaways: [
        'Margen de contribución unitario = Precio de venta - Costo variable unitario',
        'Separar flujo de caja operativo, de inversión y de financiación',
        'Verificar que Activo = Pasivo + Patrimonio en los 3 años proyectados',
      ],
      sessionDate: addDaysIso(baseDate, -3),
      pinned: false,
    },
    {
      id: 'note_talento_session',
      ownerId,
      competenciaCode: '210201025',
      competenciaName: 'Gestión del Talento Humano',
      title: 'Estructura del manual de funciones y competencias laborales',
      content:
        'Cada perfil de cargo debe incluir propósito principal, funciones esenciales con verbos en infinitivo, competencias comportamentales (liderazgo, trabajo en equipo, orientación al logro), requisitos de formación SENA o equivalente y riesgos laborales asociados al puesto según matriz GTC 45.',
      keyTakeaways: [
        'Usar verbos observables de acción en cada función esencial',
        'Vincular competencias técnicas con resultados de aprendizaje',
      ],
      sessionDate: addDaysIso(baseDate, -5),
      pinned: false,
    },
  ];

  const mediaResources: MediaResource[] = [
    {
      id: 'med_audio_dofa',
      ownerId,
      competenciaCode: '210601014',
      competenciaName: 'Planeación Estratégica',
      title: 'Audio-cápsula: Cómo sustentar tu Matriz DOFA y Balanced Scorecard sin leer diapositivas',
      mediaType: 'audio_capsula',
      durationLabel: '03:45 min',
      summary:
        'Guía narrada paso a paso para conectar el diagnóstico interno/externo con indicadores de gestión y responder preguntas del comité evaluador SENA.',
      externalUrl: '',
      completed: false,
    },
    {
      id: 'med_info_phva',
      ownerId,
      competenciaCode: '210601014',
      competenciaName: 'Planeación Estratégica',
      title: 'Diagrama Interactivo: Ciclo PHVA y Matriz DOFA Aplicada',
      mediaType: 'infografia_interactiva',
      durationLabel: 'Interactivo',
      summary:
        'Explora cada cuadrante de la matriz estratégica y las 4 fases del ciclo de mejora continua (Planear, Hacer, Verificar, Actuar) con ejemplos de proyecto formativo.',
      externalUrl: '',
      completed: true,
    },
    {
      id: 'med_video_finanzas',
      ownerId,
      competenciaCode: '210301019',
      competenciaName: 'Gestión Financiera y Contable',
      title: 'Cápsula Visual: Lectura de Razones Financieras y Flujo de Caja',
      mediaType: 'video_guia',
      durationLabel: '04:20 min',
      summary:
        'Recorrido por capítulos sobre liquidez, margen EBITDA, punto de equilibrio y errores frecuentes al proyectar ventas en el proyecto formativo.',
      externalUrl: '',
      completed: false,
    },
    {
      id: 'med_cards_talento',
      ownerId,
      competenciaCode: '210201025',
      competenciaName: 'Gestión del Talento Humano',
      title: 'Tarjetas de Repaso: Normativa Laboral, Selección y Evaluación 360',
      mediaType: 'flashcards',
      durationLabel: '6 tarjetas',
      summary:
        'Mazo interactivo de repaso rápido para preparar la sustentación de Gestión del Talento Humano y Servicio al Cliente.',
      externalUrl: '',
      completed: false,
    },
  ];

  return { deliverables, reminders, classNotes, mediaResources };
}
