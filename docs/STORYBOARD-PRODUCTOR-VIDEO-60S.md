# Storyboard de Producción y Edición Profesional — Video Demo 60 s (`Rumbo`)

> **Enfoque de productor/editor:** En vez de grabar 1 bloque plano de 60 s (donde la voz pierde ritmo y se descuadra con los clics), dividimos el video en **7 tomas modulares (`VO_01` a `VO_07`)**.  
> Así puedes generar cada frase suelta en **Sol AI** con su **emoción exacta** (y repetir solo una si no te convence), y luego el montaje automático (**Playwright 1080p + FFmpeg**) encaja cada toma al milisegundo con su escena, transición, subtítulo y música.

---

## Arquitectura del Montaje (56 s totales · Ritmo estilo lanzamiento EdTech/SaaS)

* **Formato:** `1920×1080` · `30 fps` · MP4 (H.264 + AAC) · Duración objetivo: **55–57 s** *(colchón de 3 s bajo el límite de 1:00 min)*.
* **Diseño sonoro (Audio Bed):**
  * **0:00 – 0:15 (Tensión):** Música ambiental minimalista (piano suave / pulso sutil al 10% de volumen).
  * **0:15 (El "Beat Drop" / Giro):** Sonido limpio de transición (*whoosh* sutil) → entra beat moderno optimista y limpio (lo-fi / tech upbeat al 12% bajo la voz).
  * **0:30 – 0:46 (Demo viva):** Micro-clics táctiles sutiles sincronizados cuando el cursor pulsa `S/ 0 Pública` y `Modo Familia`.
  * **0:48 – 0:56 (Cierre):** Música sube un toque al 18% en los últimos 2 s tras la última palabra (*fade out* elegante).
* **Lenguaje visual:** Cortes cada **2.5 a 4 segundos** (nunca una pantalla quieta > 5 s), zoom digital suave (`1.00 → 1.06`) hacia el elemento clave que nombra la voz, y rótulos cortos estilo *lower-third* con la paleta oficial (`#0B1B3A`, `#F25C1F`, `#16A34A`).

---

## Hoja de Producción Modular (7 Tomas Sueltas para Sol AI)

Guarda cada audio descargado en **`docs/video/takes/`** con su nombre exacto (`VO_01.mp3` ... `VO_07.mp3`).

| Toma / Archivo | Duración | Escena Visual + Movimiento de Cámara | Texto en Pantalla (Kinetic Title) | Frase Exacta para Sol AI (copiar tal cual) | Dirección de Emoción / Estilo en Sol AI |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`VO_01.mp3`** *(Gancho)* | **0:00 – 0:06** *(5.5 s)* | Fondo azul marino `#0B1B3A` → entra tarjeta animada con `16 años` y fade rápido a portada real de `rumbo-vocacional.vercel.app`. | `16 años. Una decisión.` | `¿Recuerdas el miedo de tener dieciséis años... y sentir que elegir mal arruina tu futuro?` | **Íntimo, pausado, reflexivo.** Pregunta real, no apresurada. |
| **`VO_02.mp3`** *(Dolor Perú)* | **0:06 – 0:14** *(7.5 s)* | Corte dinámico a **3 tarjetas KPI gigantes** (`64%` → `55.1%` → `65% vs 33%`) sobre fondo oscuro con entrada rítmica. | `64% hizo un test... y sigue perdido` | `En el Perú, sesenta y cuatro por ciento ya hizo un test clásico y sigue sin claridad... porque nunca explican el porqué ni hablan de soles.` | **Firme, directo, revelando la injusticia.** Énfasis claro en *sesenta y cuatro por ciento* y *porqué*. |
| **`VO_03.mp3`** *(El Giro — Rumbo)* | **0:14 – 0:23** *(8.5 s)* | **BEAT DROP.** Pantalla completa de `rumbo-vocacional.vercel.app`: clic en switch **Estudiante / Padre** → clic en **"Empezar gratis"** → entra a **Paso 2 (Escenario SJT visual)** con el chat lateral abriéndose. | `Rumbo · Gratis · Sin registro` | `Por eso creamos Rumbo: un orientador con IA, gratuito, en español y sin datos de menores. En cinco minutos conversa contigo por chat o voz y descubre tus fortalezas reales.` | **Luminoso, enérgico, fresco.** Aquí cambia la música a optimista. Sonrisa audible en la voz. |
| **`VO_04.mp3`** *(0% Alucinaciones + 3 Rutas)* | **0:23 – 0:32** *(8.5 s)* | Corte limpio a **Resultados**: aparecen las **3 tarjetas Plan A, Plan B (Técnica 3 años) y Plan C**, con zoom suave al bloque *"¿Por qué encaja contigo?"* y badge `Pública S/ 0`. | `40 carreras oficiales · 0% alucinaciones` | `Cruza las cuarenta carreras oficiales con cero alucinaciones... y te entrega tres caminos reversibles en lenguaje simple, siempre comparando una ruta técnica de tres años.` | **Seguro, claro, autoridad técnica amigable.** Micro-pausa antes de *"y te entrega"*. |
| **`VO_05.mp3`** *(Momento "Aha!" — Simulador)* | **0:32 – 0:41** *(8.5 s)* | Zoom al **Simulador "¿Y si cambia tu realidad?"**: cursor hace clic en **`S/ 0 Pública`** → las 3 tarjetas se reordenan en vivo → corte rápido de 2.5 s abriendo **"Probar caso real (60 s)"**. | `Simulador en vivo + Prueba 60 s` | `No es un chatbot plano: puedes simular en vivo qué cambia si tu presupuesto es cero soles... y probar un caso real frente a la IA antes de decidir.` | **Entusiasmo práctico ("mira lo que hace").** Ritmo vivo sincronizado con el clic. |
| **`VO_06.mp3`** *(Modo Familia + `/demo`)* | **0:41 – 0:49** *(8.0 s)* | Corte a pestaña **Modo Familia** (Horizonte 8 años + slider mudanza `+S/ 1,260/mes` + botón **Enviar por WhatsApp**) → corte ágil de 2.5 s a **`/demo`** mostrando `P01–P10` + Chat IA. | `Modo Familia · WhatsApp / PDF · P01–P10` | `Incluye Modo Familia listo para WhatsApp y PDF, además de diez perfiles ficticios auditados en vivo con respaldo determinista.` | **Confiable, concreto, resolutivo.** Transmite solidez de producto terminado. |
| **`VO_07.mp3`** *(Cierre inolvidable)* | **0:49 – 0:56** *(7.0 s)* | Placa final oscura `#0B1B3A`: logo **Rumbo**, QR grande escaneable, `rumbo-vocacional.vercel.app`, **Equipo PROBLEMIA** y badge **Licencia MIT · Manantial × UNI**. | `rumbo-vocacional.vercel.app` | `Rumbo orienta... nunca decide por ti. Código abierto bajo licencia MIT, listo para transformar futuros junto a Manantial.` | **Sereno, inspirador, memorable.** Pausa dramática en *"Rumbo orienta..."* y cierre firme hacia arriba. |

---

## Ventajas de este Flujo Modular (por qué queda nivel agencia)

1. **Cero riesgo de descuadre:** Al tener `VO_01.mp3` a `VO_07.mp3` por separado, nuestro script mide la duración exacta en milisegundos de cada audio (ej. `VO_01 = 5.42 s`, `VO_05 = 8.15 s`) y **ajusta automáticamente la velocidad/corte de cada clip de pantalla** para que el clic en `S/ 0 Pública` ocurra en el instante exacto en que la voz dice *"presupuesto es cero soles"*.
2. **Control total de emoción:** Si `VO_01` te quedó demasiado rápido o `VO_07` sin fuerza, solo regeneras **esa sola frase de 6 segundos** en Sol AI sin tocar las otras 6.
3. **Subtítulos perfectos:** Como cada frase es una unidad cerrada, los subtítulos en pantalla (clave si un revisor ve los primeros segundos en silencio) quedan **100% limpios y sin errores de transcripción**.

---

## Qué necesitas entregar para que el ensamblaje arranque

1. **Los 7 audios cortos** (`VO_01.mp3` a `VO_07.mp3`) en `docs/video/takes/` *(o si prefieres, genera 1 solo audio continuo en `docs/video/locucion-rumbo.mp3` — el script soporta ambos, aunque los 7 modulares quedan 10× más pro)*.
2. *(Opcional)* Si tienes una pista instrumental sin copyright que te guste (o dejo que generemos/descarguemos una pista minimalista libre de derechos / dejamos audio limpio voz + micro-SFX).
3. **Tus instrucciones / URL de referencia para el Pitch** cuando gustes pasármelas, y adaptamos [GUION-VIDEO-Y-PITCH-FINAL.md](./GUION-VIDEO-Y-PITCH-FINAL.md) a tu estilo exacto.
