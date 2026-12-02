export type ChatTurnIntent =
  | "interest_share"
  | "career_request"
  | "previous_routes"
  | "general";

function normalizeForChatMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function isPureGreeting(text: string): boolean {
  return /^(hola|holi|buenas|buenos d[ií]as|buenas tardes|buenas noches|hey|qu[eé] tal|saludos)[!.,?\s]*$/i.test(
    text.trim()
  );
}

export function isInterestSharingStatement(text: string): boolean {
  const normalized = normalizeForChatMatch(text);
  const sharesInterest =
    /\b(me gusta(?:n)?|me interesa(?:n)?|me encanta(?:n)?|disfruto|me llama la atencion|soy bueno(?:a)?|se me da bien)\b/.test(
      normalized
    ) ||
    (/\b(dije|mencione|te dije|lo que dije fue)\b/.test(normalized) &&
      /\b(arte|disen\w*|dibuj\w*|creativ\w*|musica|audiovisual|historias)\b/.test(
        normalized
      ));
  const asksForMore =
    /[?¿]|\b(carrera\w*|profesion\w*|opcion\w*|alternativa\w*|recomiend\w*|sugier\w*|que estudiar|donde estudiar|que puedo estudiar|que podria estudiar|habilidad\w*|competencia\w*|fortaleza\w*)\b/.test(
      normalized
    );
  return sharesInterest && !asksForMore;
}

export function isCareerOptionsRequest(text: string): boolean {
  const normalized = normalizeForChatMatch(text);
  return /\b(carrera\w*|profesion\w*|opcion\w*|alternativa\w*|que estudiar|que podria estudiar|que puedo estudiar|recomiend\w*|sugier\w*|quiero estudiar|quisiera estudiar)\b/.test(
    normalized
  );
}

export function isOutsideVocationalScope(
  text: string,
  history: { role: "user" | "agent"; text: string }[] = []
): boolean {
  if (isPureGreeting(text) || isInterestSharingStatement(text)) return false;
  const normalized = normalizeForChatMatch(text);
  const vocationalTopic =
    /\b(carrera\w*|profesion\w*|vocacion\w*|estudi\w*|universidad\w*|instituto\w*|curso\w*|interes\w*|habilidad\w*|competencia\w*|fortaleza\w*|trabajo|empleo|sueldo|salario|presupuesto|costo\w*|pension\w*|beca\w*|tecnic\w*|profesional\w*|disen\w*|arte|creativ\w*|tecnologia|salud|ingenier\w*|mercado laboral|2030|recomiend\w*|opcion\w*|actividad\w*|ciudad|region|donde estudiar)\b/.test(
      normalized
    );
  if (vocationalTopic) return false;

  const obviousOffTopic =
    /\b(clima|tiempo|receta|futbol|partido|presidente|eleccion|cancion|pelicula|serie|chiste|traduce|traduccion|poema|capital de|noticias|horoscopo|tarea de|resuelve|dibuja)\b/.test(
      normalized
    );
  if (obviousOffTopic) return true;

  const lastAgentTurn = [...history].reverse().find((turn) => turn.role === "agent");
  const previousQuestionWasVocational = Boolean(
    lastAgentTurn &&
      /\b(interes|actividad|habilidad|carrera|ruta|estudiar|fortaleza|disfrut\w*|arte|disen\w*|dibuj\w*|ciudad|presupuesto|costos?|donde estudiar|region)\b/.test(
        normalizeForChatMatch(lastAgentTurn.text)
      )
  );
  if (previousQuestionWasVocational && normalized.length <= 120) return false;
  return true;
}

export function isQuestionAboutPreviousRoutes(
  text: string,
  previousRouteNames: string[] = []
): boolean {
  const normalized = normalizeForChatMatch(text);
  const explicitReference =
    /\b(mis rutas?|mis carreras?|mis opciones?|mi resultado|esas opciones|estas opciones|esa carrera|esta carrera|esa opcion|esta opcion|esa ruta|esta ruta|las rutas que me|por que me (?:recomendaste|sugeriste|salio)|la primera|la segunda|la tercera|compara mis)\b/.test(
      normalized
    );
  if (explicitReference) return true;
  return previousRouteNames.some((name) => {
    const normalizedName = normalizeForChatMatch(name.trim());
    return normalizedName.length >= 5 && normalized.includes(normalizedName);
  });
}

export function classifyChatTurnIntent(
  text: string,
  previousRouteNames: string[] = []
): ChatTurnIntent {
  if (isInterestSharingStatement(text)) return "interest_share";
  if (isQuestionAboutPreviousRoutes(text, previousRouteNames)) {
    return "previous_routes";
  }
  if (isCareerOptionsRequest(text)) return "career_request";
  return "general";
}
