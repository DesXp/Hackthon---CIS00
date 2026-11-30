# Diagnóstico de UX, Flujo Lúdico y Chatbot con Agente IA en Vivo

> **Estado:** Documento vivo de alineación de producto antes de rediseñar la capa visual (`src/components/`).  
> **Regla acordada:** Cero escribir código basura en la interfaz hasta validar referencias visuales y flujo definitivo. Todos los commits del repositorio se redactan en **español**.

---

## 1. Diagnóstico Honesto de la Interfaz Actual (Versión Base v1)

Tras revisar las capturas reales de la primera versión funcional, identificamos con claridad qué falta para que sea un producto ganador:

1. **Se siente como un formulario, no como una conversación viva ni una experiencia lúdica:**
   * Actualmente el usuario llena pasos tipo asistente/encuesta (`select` de cursos, botones estáticos) y recién al final recibe las 3 rutas.
   * **Problema:** Un adolescente de 15–17 años siente que está haciendo "tarea/trámite", y un jurado **no ve al Agente de IA conversando en vivo** durante el proceso.
2. **Falta el Chatbot / Agente Conversacional en Vivo (Requisito Central de Manantial):**
   * Las bases y el video oficial de Manantial piden explícitamente: *"El estudiante **conversa** con la herramienta → el agente hace preguntas para descubrir fortalezas e intereses → entrega al menos 3 caminos → explica en lenguaje simple"*, en formato **Web + Chatbot Híbrido** (20 pts en *Uso de agentes de IA* + 25 pts en *Prototipo funcionando*).
   * En la v1 el LLM solo redactaba el resultado final al terminar los 6 pasos, pero **no había un chat interactivo en vivo** donde el estudiante (o su familia) pueda dialogar, repreguntar dudas o ensayar conversaciones.
3. **Falta portada real y casos de uso con identidad (no una tira técnica de `P01..P10`):**
   * Mostrar chips crudos (`P01 · Lima`) arriba parece consola de pruebas. Deben presentarse como **historias/casos de uso cercanos** (ej. *Chiclayo · Presión por Medicina*, *Trujillo · Arte con salida laboral*, *Cusco · Estudiar sin mudarse*) que abran la experiencia real.
4. **Aclaración técnica (TypeScript vs. Diseño Visual):**
   * TypeScript (`.ts` / `.tsx`) es solo el lenguaje base de React/Next.js para evitar errores; **no limita para nada el diseño**. Sobre este mismo stack construiremos animaciones fluidas, burbujas de chat en tiempo real (*streaming*), cartas lúdicas y visualizaciones dinámicas.

---

## 2. Qué Debe Hacer el Chatbot con Agente de IA en Vivo (Recordatorio de Ideas Clave del Repo)

Consolidando lo definido en [`notas-brainstorming-y-enfoque.md`](./notas-brainstorming-y-enfoque.md), [`evidencia-investigacion.md`](./evidencia-investigacion.md) y [`SPEC.md`](./SPEC.md), estas son las capacidades exactas del **Agente Conversacional en Vivo** que ayudan a los perfiles y nos diferencian:

### Fase A — Durante el Descubrimiento (Chat Ágil Anti-Ansiedad, 5–6 turnos)
1. **Conversación real con estilo cercano (tipo WhatsApp moderno, sin muros de texto):**
   * Mensajes cortos (2–3 líneas), cálidos y en español natural, combinando **texto libre** (el joven puede escribir lo que quiera con sus propias palabras) + **tarjetas/chips dinámicos** (para quien no sabe qué escribir, cerrando el *"abismo de la imaginación"*).
2. **Traductor de Pasiones Reales → "Carreras Puente" en vivo:**
   * Si el estudiante escribe *"me gustan los videojuegos, el anime o hacer videos"* (`P01`, `P03`, `P10`), el agente no lo descarta: conversa para entender *qué parte* disfruta (crear la historia, diseñarlo o programarlo) y lo conecta con opciones reales del catálogo (`C27`, `C30`, `C39`, `C22`).
3. **Micro-dilemas lúdicos en el chat (SJT conversacional):**
   * En vez de preguntar *"¿eres líder?"*, el agente plantea una situación rápida e interactiva en el mismo hilo del chat y actualiza en vivo el **Mapa/Brújula del Estudiante** en el panel lateral.
4. **Sonda empática SCCT y Anti-Sicofancia:**
   * Si el joven dice *"soy malo en letras"* (`P06`) o *"nadie sabe menos que yo"* (`P10`), el agente valida sin adular, diferencia falta de práctica vs. desinterés real y activa el **Modo Calma** cuando nota ansiedad.
5. **Detector en vivo de "Vocación Prestada" (`P08`, `P03`):**
   * Cuando detecta frases como *"en mi casa quieren Medicina pero a mí me gusta debatir"*, el agente hace una pregunta desbloqueadora respetuosa sin poner al joven en contra de sus padres.

### Fase B — Después de Recibir las 3 Rutas (Co-Piloto Interactivo Post-Resultados)
Una vez que aparecen las **3 Rutas Reversibles** en el panel visual, **el chat sigue vivo** con modos prácticos de altísimo valor en demo:
1. **Pregúntale al Agente sobre tus 3 caminos (Anclado al CSV, 0% alucinación):**
   * El estudiante puede preguntar en vivo: *"¿Cuál me permite trabajar más rápido?"*, *"¿Qué pasa si solo tengo S/ 400 al mes en Huancayo?"*, *"¿Cómo paso de la técnica de 3 años a la universidad?"*.
2. **Modo "Ensayo de Conversación con Papá/Mamá" (*Roleplay* / Guion en vivo):**
   * Para casos como `P08` (presión por Medicina) o `P03` (prejuicio contra el arte), el joven toca **"Ayúdame a explicárselo a mis papás"** y el agente le arma o ensaya en el chat argumentos serenos con datos oficiales (duración, S/ 0 en públicas, demanda técnica 65%) + genera la tarjeta lista para **enviar por WhatsApp**.
3. **"Auditoría de TikTok / Derribo de Mitos" en vivo:**
   * Si el estudiante pregunta un mito (*"vi en TikTok que la IA va a eliminar programación"* o *"dicen que en institutos no hay trabajo"*), el agente responde con el **Radar IA 2026–2030** y la advertencia honesta de **licenciamiento MINEDU/SUNEDU**.

---

## 3. Arquitectura de Interfaz Propuesta: Experiencia Híbrida Viva (No Formulario)

```mermaid
flowchart LR
  subgraph SG1["1. Portada e Historias Reales"]
    HERO["Portada Visual Atractiva"]
    CASOS["Galeria de Casos de Uso Reales P01-P10"]
    HERO --> CASOS
  end

  subgraph SG2["2. Estudio Interactivo Hibrido (Pantalla Principal)"]
    CHAT["Izquierda: Chat en Vivo con Agente IA + Cartas Ludicas"]
    MAPA["Derecha: Brujula Viva + Desbloqueo de las 3 Rutas"]
    CHAT <--> MAPA
  end

  subgraph SG3["3. Accion Real para Joven y Familia"]
    SIM["Chat Post-Resultados + Ensayo con Padres"]
    WA["Ficha Modo Familia estilo WhatsApp / PDF"]
    MAPA --> SIM --> WA
  end

  CASOS --> CHAT
```

---

## 4. Decisiones de Producto Acordadas (Listas para Implementación v2)
* [x] **Identidad visual viva sin saturación:** Cabecera **Azul Marino `#0B1B3A`**, lienzo luminoso `#F8FAFC`, botones táctiles en **Naranja de Acción `#F25C1F`**, acentos semánticos **Verde de Éxito (`#16A34A` / `S/ 0` / 3 años)**, **Cobalto (universitaria)** y **Ámbar (Opción C / mudanza)**, con cinética rápida (`60–160ms`).
* [x] **Chat flotante / pop-up acoplable sincronizado:** Ventana emergente compacta que se acopla con 1 clic para actualizar en tiempo real las 4 gráficas y las 3 rutas del lienzo derecho.
* [x] **Sin login + Continuidad local Zero-PII:** Auto-guardado en navegador (`localStorage` sanitizado), **Exportar / Importar avance (`.json` anónimo)**, ficha **WhatsApp / PNG / PDF A4** y botón fijo **"Borrar sesión"**.
* [ ] Validar prototipo visual actualizado (o pasar directo a construcción en `src/components/` y `POST /api/chat`).
