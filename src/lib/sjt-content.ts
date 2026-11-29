import type { MineduCourse, MineduGrade, RiasecKey } from "./schemas";

export const RIASEC_LABELS: Record<RiasecKey, { nombre: string; eje: string; resumen: string }> = {
  R: {
    nombre: "Práctico / Realista",
    eje: "Cosas y acción concreta",
    resumen: "Aprender haciendo, trabajar con equipos, herramientas, circuitos, campo o resultados tangibles.",
  },
  I: {
    nombre: "Analítico / Investigativo",
    eje: "Ideas y evidencia",
    resumen: "Entender cómo funcionan los problemas, analizar datos, investigar causas y probar soluciones.",
  },
  A: {
    nombre: "Creativo / Expresivo",
    eje: "Ideas y diseño",
    resumen: "Crear piezas visuales, narrativas, interfaces o propuestas originales con identidad propia.",
  },
  S: {
    nombre: "Social / Servicio",
    eje: "Personas y bienestar",
    resumen: "Escuchar, enseñar, cuidar, mediar o generar impacto directo en la vida de otras personas.",
  },
  E: {
    nombre: "Emprendedor / Gestión",
    eje: "Personas y proyectos",
    resumen: "Organizar iniciativas, liderar equipos, negociar alianzas y convertir ideas en proyectos viables.",
  },
  C: {
    nombre: "Ordenado / Estructurado",
    eje: "Datos y sistemas",
    resumen: "Llevar cuentas claras, estructurar procesos, revisar detalles y dar confiabilidad a los sistemas.",
  },
};

export const TURNO1_OPCIONES = [
  {
    id: "descubrir" as const,
    titulo: "Tengo pocas ideas y quiero explorar",
    subtitulo: "Normal a los 15–17 años: abrimos 3 rutas reversibles sin presión.",
  },
  {
    id: "comparar" as const,
    titulo: "Tengo 1 o varias ideas y quiero contrastarlas",
    subtitulo: "Ponemos a prueba tus opciones con costos, duración y alternativas reales.",
  },
  {
    id: "bloqueo" as const,
    titulo: "El tema me genera presión o bloqueo",
    subtitulo: "Bajamos el ritmo (Modo Calma) y priorizamos claridad sin apuros.",
  },
];

export const SJT_1 = {
  titulo: "Escenario 1 · Feria distrital del colegio",
  contexto:
    "Tu colegio organiza una feria este fin de semana y faltan manos para resolver imprevistos. Elige 1 actividad que te daría más energía asumir y 1 que preferirías delegar:",
  opciones: [
    {
      polo: "R" as const,
      etiqueta: "Montar y calibrar equipos técnicos",
      descripcion:
        "Instalar sonido, luces, cableado o prototipos físicos para que todo funcione sin fallas.",
    },
    {
      polo: "C" as const,
      etiqueta: "Ordenar presupuesto y cronograma",
      descripcion:
        "Revisar cuentas, listas de turnos, materiales y asegurar que el horario se cumpla al minuto.",
    },
    {
      polo: "S" as const,
      etiqueta: "Acompañar visitantes y equipos",
      descripcion:
        "Recibir familias, orientar a voluntarios y mediar con calma si algún grupo se estresa.",
    },
  ],
};

export const SJT_2 = {
  titulo: "Escenario 2 · Reto juvenil de ahorro de agua en tu distrito",
  contexto:
    "Un grupo de jóvenes gana un fondo pequeño para reducir el desperdicio de agua en el barrio. ¿Qué rol te daría más energía asumir y cuál preferirías delegar?",
  opciones: [
    {
      polo: "I" as const,
      etiqueta: "Medir datos y probar soluciones",
      descripcion:
        "Registrar el consumo real, analizar causas y testear métodos técnicos hasta ver cuál ahorra más.",
    },
    {
      polo: "A" as const,
      etiqueta: "Crear la campaña visual e historia",
      descripcion:
        "Diseñar afiches, videos cortos o una narrativa creativa que enganche a los vecinos.",
    },
    {
      polo: "E" as const,
      etiqueta: "Gestionar aliados y recursos",
      descripcion:
        "Negociar apoyo con comercios y autoridades locales, y presentar el proyecto para hacerlo crecer.",
    },
  ],
};

export const SONDA_SCCT_OPCIONES = [
  {
    id: "no_gusto" as const,
    etiqueta: "Ya probé algo parecido y no me gustó",
    efecto: "Respetamos tu señal y bajamos su peso en el perfil.",
  },
  {
    id: "falta_exposicion" as const,
    etiqueta: "Casi nunca tuve oportunidad de probarlo bien",
    efecto: "No lo descartamos: queda marcado como área por explorar sin presión.",
  },
  {
    id: "dificultad" as const,
    etiqueta: "Siento que sería difícil o que no soy bueno/a en eso",
    efecto: "No lo penalizamos como falta de interés: las habilidades se entrenan.",
  },
];

export const EFT_INSPIRACION_CHIPS = [
  "Creando tecnología, apps o soluciones digitales útiles",
  "Ayudando a personas a mejorar su salud o bienestar",
  "Diseñando campañas, videos o proyectos visuales con impacto",
  "Reparando, construyendo o mejorando equipos y procesos físicos",
  "Investigando naturaleza, datos o temas sociales complejos",
  "Organizando un emprendimiento propio o liderando proyectos",
];

export const MINEDU_COURSES: MineduCourse[] = [
  "Matemática",
  "Comunicación",
  "Ciencia y Tecnología",
  "Ciencias Sociales",
  "Inglés",
  "Arte y Cultura",
  "Educación para el Trabajo",
];

export const MINEDU_GRADES: { valor: MineduGrade; texto: string }[] = [
  { valor: "AD", texto: "AD · Destacado" },
  { valor: "A", texto: "A · Logrado" },
  { valor: "B", texto: "B · En proceso" },
  { valor: "C", texto: "C · En inicio" },
];

export const PREOCUPACIONES_CHIPS = [
  "Que la universidad sea muy cara o no poder pagar pensión",
  "El costo de mudarse o que no haya la carrera en mi ciudad",
  "Presión familiar por estudiar una carrera específica (ej. Medicina)",
  "Que en casa piensen que lo creativo o el arte no da trabajo",
  "No saber si aguantaré una carrera larga de 5 a 7 años",
  "Elegir mal y perder tiempo o dinero",
  "Que mi rendimiento en letras o matemática no alcance",
  "Sentir que todos ya decidieron menos yo",
];

export const PREFERENCIAS_CHIPS = [
  "Carrera corta (3 años) para trabajar pronto",
  "Opción pública (S/ 0) o con beca",
  "Universidad (5 años) con buena salida laboral",
  "Trabajar y estudiar a la vez",
  "Algo creativo con salida laboral real",
  "Estudiar cerca de casa",
  "Todavía no sé, quiero comparar",
];

export const CIUDADES_PERU = [
  "Lima",
  "Arequipa",
  "Trujillo",
  "Cusco",
  "Piura",
  "Huancayo",
  "Iquitos",
  "Chiclayo",
  "Puno",
  "Otra ciudad del Perú",
];
