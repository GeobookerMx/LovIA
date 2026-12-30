// Public pages are generated as HTML for both people and crawlers, without Auth or API calls.
const origin = 'https://lovia.com.mx'
const reviewedOn = '2026-11-12'

// Only public module slugs and their existing growth_modules IDs. No account data.
const moduleGuides = [
  {
    "id": "regulation",
    "es": [
      "gestion-de-emociones-intensas",
      "Gestión de emociones intensas",
      "Una pausa para identificar la emoción, considerar interpretaciones alternativas y elegir una respuesta.",
      "Cuando una conversación provoca enojo o ansiedad, no siempre es el mejor momento para responder. La regulación emocional incluye distintas maneras de influir en cómo experimentamos y expresamos una emoción. Una alternativa es revisar qué estamos interpretando y cuáles son los hechos disponibles.",
      "Tu pareja tarda en responder un mensaje. Antes de asumir que no le importas, distingue: no ha respondido en dos horas; desconozco el motivo. Considera otras explicaciones y decide cuándo conversar.",
      "Escribe mentalmente qué ocurrió sin interpretar intenciones.",
      "Nombra qué sientes y considera qué necesitas.",
      "Piensa en otra explicación plausible y elige cuándo hablar."
    ],
    "en": [
      "managing-intense-emotions",
      "Managing intense emotions",
      "Pause to recognize an emotion, consider alternatives and choose a response.",
      "When a conversation triggers anger or anxiety, responding immediately may not be helpful. Emotion regulation includes different ways to influence how we experience and express emotions. One approach is to reconsider our interpretation and distinguish it from available facts.",
      "A partner takes time to reply. Before assuming they do not care, separate the fact (no reply for two hours) from the explanation, which is unknown. Consider alternatives and decide when to talk.",
      "Describe what happened without assigning intentions.",
      "Name the feeling and consider what you need.",
      "Think of another plausible explanation and choose when to talk."
    ],
    "ref": "https://doi.org/10.1037/1089-2680.2.3.271",
    "citation": "Gross (1998). The Emerging Field of Emotion Regulation"
  },
  {
    "id": "ie",
    "es": [
      "inteligencia-emocional",
      "Inteligencia emocional en pareja",
      "Reconoce, distingue y expresa emociones sin convertirlas en etiquetas.",
      "La inteligencia emocional estudia habilidades para percibir, comprender y manejar información emocional. Reconocer una emoción puede ayudar a poner en palabras qué sucede sin asumir que conocemos lo que piensa otra persona.",
      "Después de cancelar una salida, quizá notes frustración y tristeza al mismo tiempo. En vez de concluir que tu pareja no te valora, puedes compartir cómo te afectó y preguntar qué ocurrió.",
      "Identifica una emoción y la situación que la precedió.",
      "Distingue la emoción de tu interpretación de la conducta ajena.",
      "Formula una pregunta abierta y escucha la respuesta."
    ],
    "en": [
      "emotional-intelligence",
      "Emotional intelligence in relationships",
      "Recognize, distinguish and express emotions without labeling people.",
      "Emotional intelligence concerns abilities to perceive, understand and manage emotional information. Recognizing a feeling can help us explain an experience without assuming we know someone else's thoughts.",
      "When plans are cancelled, you might notice disappointment and sadness together. Rather than concluding your partner does not value you, share how you felt and ask what happened.",
      "Identify a feeling and what happened before it.",
      "Distinguish the feeling from your interpretation of another person's behavior.",
      "Ask an open question and listen to the answer."
    ],
    "ref": "https://doi.org/10.2190/DUGG-P24E-52WK-6CDG",
    "citation": "Salovey & Mayer (1990). Emotional Intelligence"
  },
  {
    "id": "cnv",
    "es": [
      "comunicacion-no-violenta",
      "Comunicación no violenta en pareja",
      "Una manera de practicar observación, sentimientos, necesidades y peticiones.",
      "La comunicación no violenta propone distinguir observaciones, sentimientos, necesidades y peticiones. La investigación sobre educación relacional se ha realizado en contextos específicos y no valida ni garantiza resultados de este ejercicio en una pareja.",
      "En lugar de decir «nunca me escuchas», describe que la conversación se interrumpió dos veces, explica que te frustró y pregunta si pueden hablar diez minutos sin pantallas.",
      "Describe una conducta concreta y observable.",
      "Expresa una necesidad sin exigir ni amenazar.",
      "Haz una petición que la otra persona pueda rechazar o reformular."
    ],
    "en": [
      "nonviolent-communication",
      "Nonviolent communication in relationships",
      "Practice observation, feelings, needs and requests.",
      "Nonviolent communication proposes distinguishing observations, feelings, needs and requests. Relationship education research has taken place in specific settings; it does not validate this exercise or guarantee any outcome for a couple.",
      "Instead of saying “you never listen”, describe two interruptions, explain your frustration and ask whether you can talk for ten minutes without screens.",
      "Describe a specific observable action.",
      "Express a need without threats or demands.",
      "Make a request the other person can decline or revise."
    ],
    "ref": "https://pubmed.ncbi.nlm.nih.gov/26501497/",
    "citation": "Relationship education randomized trial (2016): communication and satisfaction"
  },
  {
    "id": "attachment",
    "es": [
      "estilos-de-apego",
      "Estilos de apego y vínculos adultos",
      "Explora patrones de cercanía y autonomía sin diagnósticos ni etiquetas fijas.",
      "La investigación sobre apego adulto explora cómo las personas experimentan la cercanía, la seguridad y la separación en sus vínculos. Las experiencias y los contextos importan; una reacción aislada no determina un estilo fijo.",
      "Si una persona quiere conversar inmediatamente y otra necesita tiempo, ambas pueden explicar qué les ayuda a sentirse seguras y acordar cuándo retomar el tema.",
      "Observa qué haces cuando necesitas contacto o espacio.",
      "Piensa en situaciones que cambian tu reacción.",
      "Pregunta qué necesita la otra persona y acuerda una pausa concreta."
    ],
    "en": [
      "attachment-styles",
      "Attachment styles in adult relationships",
      "Explore patterns of closeness and autonomy without diagnoses or fixed labels.",
      "Adult attachment research explores how people experience closeness, security and separation in relationships. Experience and context matter; an isolated reaction does not establish a fixed style.",
      "If one person wants to talk immediately but another needs time, both can explain what helps them feel safe and agree when to resume the discussion.",
      "Notice what you do when you need contact or space.",
      "Consider contexts that change your reaction.",
      "Ask what the other person needs and agree on a specific pause."
    ],
    "ref": "https://pubmed.ncbi.nlm.nih.gov/3572722/",
    "citation": "Hazan & Shaver (1987). Romantic love conceptualized as an attachment process"
  },
  {
    "id": "sexuality",
    "es": [
      "sexualidad-consciente",
      "Sexualidad consciente, consentimiento y respeto",
      "Preguntas para conversar sobre deseos, límites, privacidad y consentimiento entre adultos.",
      "La salud sexual incluye el bienestar y relaciones respetuosas, libres de coerción y violencia. El consentimiento debe ser libre, específico y reversible; una pareja no tiene obligación de aceptar una práctica ni compartir información íntima.",
      "En una conversación sobre intimidad, una persona puede pedir tiempo o declinar una propuesta. Escucha esa decisión sin insistir ni reclamar una explicación.",
      "Identifica qué información deseas mantener privada.",
      "Pregunta qué conversación sería cómoda para ambas personas.",
      "Acuerda que cualquiera puede detener la conversación o cambiar de opinión."
    ],
    "en": [
      "consent-and-sexuality",
      "Conscious sexuality, consent and respect",
      "Questions about desires, boundaries, privacy and consent for adults.",
      "Sexual health includes well-being and respectful relationships free from coercion and violence. Consent must be freely given, specific and reversible; no partner is obliged to accept a practice or disclose intimate information.",
      "During an intimate conversation, a person may ask for time or decline a proposal. Respect that decision without insisting or demanding an explanation.",
      "Identify what information you want to keep private.",
      "Ask which conversation would be comfortable for both.",
      "Agree that anyone can stop the discussion or change their mind."
    ],
    "ref": "https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health",
    "citation": "World Health Organization. Defining sexual health"

  },
  {
    "id":"conflict",
    "es":["conflictos-y-reparacion","Conflictos y reparación en pareja","Practica desacuerdos, pausas y reparación respetuosa.","Un desacuerdo permite expresar límites y opiniones sin temor. Ante amenazas, coerción o violencia, la prioridad es la seguridad, no negociar ni completar ejercicios juntos.","Si una conversación de horarios se repite, pide una pausa acordada y retoma solamente si ambas personas desean hacerlo y es seguro.","Elige un problema específico y describe el hecho.","Pide tiempo si la tensión aumenta.","Propón una acción reparadora sin exigir perdón."],
    "en":["conflict-and-repair","Conflict and repair in relationships","Practice disagreement, pauses and respectful repair.","Disagreement allows people to express boundaries and opinions without fear. When there are threats, coercion or violence, safety takes priority over negotiation or joint exercises.","If a scheduling disagreement keeps repeating, ask for a mutually agreed pause and return only if both people want to and it is safe.","Choose a specific issue and describe the fact.","Ask for time if tension rises.","Offer a repair action without demanding forgiveness."],
    "ref":"https://pubmed.ncbi.nlm.nih.gov/26999504/",
    "citation":"Doss et al. (2016). Online relationship program randomized trial"
  },
  {
    "id":"compatibility",
    "es":["compatibilidad-y-proyecto-de-vida","Compatibilidad y proyecto de vida","Reflexiona sobre tus valores, expectativas y acuerdos sin puntuaciones de compatibilidad.","Los modelos del amor ofrecen categorías para conversar, no certificados de compatibilidad. Conocer a una persona requiere escuchar, respetar límites y decidir de forma consciente.","Una persona desea vivir cerca de su familia y otra considera mudarse por trabajo. Pueden explorar ambas prioridades antes de decidir.","Identifica dos valores que te importan.","Distingue una preferencia flexible de un límite personal.","Haz una pregunta abierta sobre las expectativas de futuro."],
    "en":["compatibility-and-life-plans","Compatibility and life plans","Reflect on values, expectations and agreements without compatibility scores.","Models of love offer concepts for reflection, not certificates of compatibility. Getting to know someone requires listening, respecting boundaries and making conscious choices.","One person wants to live near family while the other is considering moving for work. They can explore both priorities before deciding.","Identify two values that matter to you.","Distinguish a flexible preference from a personal boundary.","Ask an open question about future expectations."],
    "ref":"https://doi.org/10.1037/0033-295X.93.2.119",
    "citation":"Sternberg (1986). A triangular theory of love"
  }
]

const appStore = 'https://apps.apple.com/mx/app/lovia-i-evolucion-de-parejas/id6761621432'
const playStore = 'https://play.google.com/store/apps/details?id=mx.lovia.app'
const modulePages = moduleGuides.flatMap(guide => ['es','en'].map(language => {
  const english = language === 'en'
  const [slug, heading, description, intro, example, ...steps] = guide[language]
  const prefix = english ? '/en/resources/' : '/recursos/'
  const alternate = (english ? '/recursos/' : '/en/resources/') + guide[english ? 'es' : 'en'][0]
  const headingExercise = english ? 'Try a brief reflection' : 'Prueba una reflexión breve'
  const body = '<p class="intro">'+escapeHtml(intro)+'</p><section><h2>'+(english?'Everyday example':'Ejemplo cotidiano')+'</h2><p>'+escapeHtml(example)+'</p></section><section><h2>'+headingExercise+'</h2><ol>'+steps.map(step=>'<li>'+escapeHtml(step)+'</li>').join('')+'</ol><p>'+(english?'This exercise is optional: nothing is submitted or saved on this page.':'Este ejercicio es opcional: esta página no envía ni guarda respuestas.')+'</p></section><section><h2>'+(english?'Continue in LovIA':'Continúa en LovIA')+'</h2><p>'+(english?'Open the module in the Spanish-language web app. If you need to sign in, LovIA will try to preserve your destination; if needed, choose the module in the Academy. This guide remains accessible without an account.':'Abre el módulo en la aplicación web. Si necesitas iniciar sesión, LovIA intentará conservar el destino; si no, selecciona el módulo en Academia LovIA. Esta guía seguirá disponible sin cuenta.')+'</p><p><a class="button" href="/modules/'+guide.id+'">'+(english?'Open web module (Spanish)':'Abrir módulo en web')+'</a></p></section><section><h2>'+(english?'Sources and limits':'Fuentes y límites')+'</h2><p><a href="'+guide.ref+'">'+escapeHtml(guide.citation)+'</a>. '+(english?'The source informs the topic; it does not validate or endorse LovIA or its reflection exercise. These resources are educational, not professional care, diagnosis, or a compatibility score. If you feel unsafe or experience coercion or violence, prioritize safety and seek appropriate professional or trusted support.':'La fuente orienta el tema; no valida ni avala a LovIA ni su ejercicio. Son recursos educativos, no atención profesional, diagnóstico ni calificación de compatibilidad. Si existe coerción, violencia o inseguridad, prioriza tu seguridad y busca apoyo profesional o de confianza.')+'</p></section>'
  return { path: prefix+slug, fileName: (prefix+slug).slice(1)+'.html', language: english ? 'en' : 'es-MX', alternate, title: heading+' | LovIA', description, heading, type: 'Article', publishedOn: '2026-12-27', body }
}))

const guideCards = language => moduleGuides.map(guide => {
  const [slug, heading, description] = guide[language]
  return '<section class="card"><h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(description)+'</p><a class="button" href="'+(language==='en'?'/en/resources/':'/recursos/')+slug+'">'+(language==='en'?'Read the guide':'Leer la guía')+'</a></section>'
}).join('')

export const publicPages = [
  {
    path: '/como-funciona', fileName: 'como-funciona.html', language: 'es-MX', alternate: '/en/how-it-works',
    title: 'Cómo funciona LovIA: guía, diario y conexiones',
    description: 'Qué puedes hacer en LovIA, cómo empezar y qué significa una conexión. Información para personas adultas en México y de habla hispana.',
    heading: 'Cómo funciona LovIA', type: 'WebPage',
    body: `<p class="intro">LovIA reúne actividades educativas sobre relaciones de pareja, un diario personal y conversaciones con conexiones disponibles. Está dirigida a personas de 18 años o más; la aplicación interactiva está en español.</p>
    <section><h2>¿Por dónde empiezo?</h2><ol><li>Crea una cuenta con correo, Google o Apple y revisa el aviso de privacidad.</li><li>Completa tu perfil y elige qué quieres explorar: conocerte, cuidar tu relación o conocer personas.</li><li>Prueba una actividad de la Guía o una pregunta para tu diario. Puedes omitir preguntas y avanzar a tu ritmo.</li></ol></section>
    <section><h2>¿Tengo que buscar pareja para usar LovIA?</h2><p>No. Puedes utilizar las actividades de comunicación, valores, límites y acuerdos aunque ya tengas pareja o prefieras reflexionar por tu cuenta.</p></section>
    <section><h2>¿Cómo se ven las conexiones y el mapa?</h2><p>La sección Conexiones muestra las conversaciones activas que el servidor autoriza para tu cuenta. No muestra un catálogo de todos los usuarios. El mapa de personas reales todavía no está habilitado y no se desbloquea al completar evaluaciones. Puedes <a href="/demo/mapa">explorar una demostración con cinco perfiles ficticios</a>, sin GPS, mensajes ni matches reales.</p><p>Crear una cuenta no garantiza recibir candidatos o un match. El descubrimiento por ubicación requiere controles adicionales de consentimiento, bloqueos y ubicación aproximada antes de estar disponible.</p></section>
    <section><h2>¿Qué es Economía de la relación?</h2><p>Es un recorrido opcional sobre dinero, cuidados, autonomía y metas compartidas. Incluye cuatro sesiones breves; no exige revelar tus ingresos ni califica tu valor como persona.</p><p><a href="/recursos/dinero-y-proyecto-de-vida">Lee la guía de dinero y proyecto de vida sin registrarte</a>.</p></section>
    <section><h2>¿LovIA es terapia o una prueba de compatibilidad?</h2><p>Las actividades son educativas. No sustituyen atención profesional, no emiten diagnósticos ni demuestran que dos personas sean compatibles. Los resultados deben interpretarse con contexto.</p></section>
    <section><h2>¿Puedo revisar mis opciones de privacidad y solicitar la baja?</h2><p>Consulta el <a href="/privacy">aviso de privacidad</a> y las <a href="/delete-account">instrucciones para solicitar eliminación de cuenta y datos</a>. Revisa el alcance de cada opción antes de compartir información personal.</p></section>
    <section><h2>LovIA en México y para otras comunidades</h2><p>Los recursos en español pueden servir a personas de México y de otras comunidades hispanohablantes. Las guías en inglés permiten conocer el proyecto; la interfaz interactiva continúa en español. La disponibilidad de las tiendas puede variar por país.</p><p><a href="https://play.google.com/store/apps/details?id=mx.lovia.app">Consultar LovIA en Google Play</a> · <a href="/recursos/">Explorar recursos educativos</a></p></section>`,
  },
  {
    path: '/en/how-it-works', fileName: 'en/how-it-works.html', language: 'en', alternate: '/como-funciona',
    title: 'How LovIA works: relationship tools and connections',
    description: 'Learn what LovIA offers, how to get started and how connections work. Educational resources for adults; the interactive app is in Spanish.',
    heading: 'How LovIA works', type: 'WebPage',
    body: `<p class="intro">LovIA brings together educational relationship activities, a personal journal and conversations with available connections. It is for adults 18 and older. The interactive app is currently in Spanish.</p>
    <section><h2>How do I get started?</h2><ol><li>Create an account with email, Google or Apple and review the privacy notice.</li><li>Complete your profile and choose what you want to explore: yourself, your relationship or meeting people.</li><li>Try a guide activity or a journal prompt. You can skip questions and move at your own pace.</li></ol></section>
    <section><h2>Do I have to be looking for a partner?</h2><p>No. You can explore communication, values, boundaries and agreements while in a relationship or when reflecting on your own.</p></section>
    <section><h2>How do connections and the map work?</h2><p>The Connections section shows active conversations authorized by the server for your account. It does not list every user. The map of real people is not enabled yet; completing assessments does not unlock it. A <a href="/demo/mapa">Spanish-language demo uses five clearly labeled fictional profiles</a>, without GPS, messages or real matches.</p><p>Creating an account does not guarantee candidates or a match. Location discovery needs additional consent, blocking and approximate-location controls before it becomes available.</p></section>
    <section><h2>What is the money and life plans module?</h2><p>It is an optional four-session exercise about money, care, autonomy and shared goals. It does not require you to disclose your income or rate your worth.</p><p><a href="/en/resources/money-and-life-plans">Read the money and life plans guide without an account</a>.</p></section>
    <section><h2>Is LovIA therapy or a compatibility test?</h2><p>The activities are educational. They do not replace professional care, diagnose conditions or prove that two people are compatible. Interpret results in context.</p></section>
    <section><h2>Where can I review privacy or request account deletion?</h2><p>Read the <a href="/privacy">privacy notice</a> and the <a href="/delete-account">account and data deletion instructions</a>, currently in Spanish. Review each setting before sharing personal information.</p></section>
    <section><h2>Mexico and international readers</h2><p>Spanish resources serve adults in Mexico and other Spanish-speaking communities. English guides introduce the project; they do not indicate that the full app is available in English. Store availability may differ by country.</p><p><a href="https://play.google.com/store/apps/details?id=mx.lovia.app">View LovIA on Google Play</a> · <a href="/en/resources/">Explore educational resources</a></p></section>`,
  },
  {
    path: '/recursos/', fileName: 'recursos/index.html', language: 'es-MX', alternate: '/en/resources/',
    title: 'Recursos para relaciones de pareja y acuerdos | LovIA',
    description: 'Guías educativas de LovIA sobre comunicación, límites, dinero y proyecto de vida. Lecturas abiertas para personas adultas en México y de habla hispana.',
    heading: 'Recursos para tus relaciones', type: 'CollectionPage',
    body: `<p class="intro">Lecturas abiertas para pensar en tus relaciones, con preguntas que puedes usar a solas o conversar con tu pareja. No necesitas crear una cuenta para leer estas páginas.</p>
    <section class="card"><h2>Dinero y proyecto de vida</h2><p>Cuatro preguntas para conversar sobre autonomía, aportaciones, gastos y metas compartidas. Incluye un ejemplo cotidiano y fuentes de contexto de México.</p><a class="button" href="/recursos/dinero-y-proyecto-de-vida">Leer la guía de economía de la relación</a></section>
    ${guideCards("es")}<section><h2>Comunicación: empieza por una situación concreta</h2><p>Elige un momento reciente que quieras comprender. Describe lo que ocurrió sin atribuir intenciones y explica qué necesitas. Después pregunta cómo lo vivió la otra persona.</p><ul><li>¿Qué observé y qué estoy suponiendo?</li><li>¿Qué petición concreta puedo hacer?</li><li>¿Cuándo podemos revisar este acuerdo?</li></ul></section>
    <section><h2>Límites y acuerdos</h2><p>Un límite expresa qué puedes aceptar y cómo cuidarás tus decisiones. Un acuerdo requiere que ambas personas puedan elegir sin presión. Tener intereses distintos no obliga a abandonar tus límites.</p><ul><li>¿Qué quiero decidir de forma individual?</li><li>¿Qué tema necesita una decisión compartida?</li><li>¿Cómo podremos cambiar de opinión y volver a conversar?</li></ul></section>
    <section><h2>Fuentes, autoría y alcance</h2><p>Edición: equipo de LovIA. Estas preguntas son propuestas educativas de reflexión; no son citas atribuidas a especialistas ni instrumentos clínicos validados. La guía económica enlaza las fuentes del INEGI que utiliza como contexto, sin afirmar su aval.</p><p><a href="/como-funciona">Conoce cómo funciona LovIA y sus límites</a>. Las actividades no sustituyen terapia ni asesoría financiera personalizada.</p></section>`,
  },
  {
    path: '/en/resources/', fileName: 'en/resources/index.html', language: 'en', alternate: '/recursos/',
    title: 'Relationship communication and shared-goal resources | LovIA',
    description: 'Open LovIA resources about communication, boundaries, money and life plans for adults. Read educational guides without creating an account.',
    heading: 'Resources for your relationships', type: 'CollectionPage',
    body: `<p class="intro">Open readings and questions you can reflect on alone or discuss with a partner. You do not need a LovIA account to read these pages.</p>
    <section class="card"><h2>Money and life plans</h2><p>Four questions about independence, contributions, expenses and shared goals, with an everyday example and links to context from Mexico.</p><a class="button" href="/en/resources/money-and-life-plans">Read the money and life plans guide</a></section>
    ${guideCards("en")}<section><h2>Communication: start with a specific situation</h2><p>Choose a recent moment you want to understand. Describe what happened without assigning intentions, explain what you need and ask how the other person experienced it.</p><ul><li>What did I observe, and what am I assuming?</li><li>What specific request could I make?</li><li>When can we review this agreement?</li></ul></section>
    <section><h2>Boundaries and agreements</h2><p>A boundary expresses what you can accept and how you will act on your decisions. An agreement requires both people to choose without pressure. Different interests do not require you to abandon your boundaries.</p><ul><li>What do I want to decide independently?</li><li>What needs a shared decision?</li><li>How can we change our minds and return to the conversation?</li></ul></section>
    <section><h2>Sources, authorship and scope</h2><p>Edited by the LovIA team. These reflection questions are educational suggestions, not quotations attributed to specialists or validated clinical instruments. The money guide links to INEGI sources as context and does not claim their endorsement.</p><p><a href="/en/how-it-works">Learn how LovIA works and what its limits are</a>. These activities do not replace therapy or personalized financial advice. The interactive app is currently in Spanish.</p></section>`,
  },
  ...modulePages,
]

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function renderPublicPage(page) {
  const english = page.language === 'en'
  const spanishPath = english ? page.alternate : page.path
  const englishPath = english ? page.path : page.alternate
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'LovIA', url: `${origin}/`, logo: `${origin}/icons/icon-512.png` },
      { '@type': page.type, '@id': `${origin}${page.path}#page`, url: `${origin}${page.path}`, name: page.title, description: page.description, inLanguage: page.language, dateModified: page.publishedOn || reviewedOn, ...(page.publishedOn ? { datePublished: page.publishedOn, author: { '@type': 'Organization', name: 'LovIA editorial team', url: `${origin}/recursos/` } } : {}), publisher: { '@id': `${origin}/#organization` } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: english ? 'Home' : 'Inicio', item: `${origin}${english ? '/en/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: page.heading, item: `${origin}${page.path}` },
      ] },
    ],
  }
  return `<!doctype html>
<html lang="${page.language}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${origin}${page.path}">
<link rel="alternate" hreflang="es-MX" href="${origin}${spanishPath}">
<link rel="alternate" hreflang="es" href="${origin}${spanishPath}">
<link rel="alternate" hreflang="en" href="${origin}${englishPath}">
<link rel="alternate" hreflang="x-default" href="${origin}${spanishPath}">
<meta property="og:type" content="${page.type === 'Article' ? 'article' : 'website'}"><meta property="og:site_name" content="LovIA">
<meta property="og:title" content="${escapeHtml(page.title)}"><meta property="og:description" content="${escapeHtml(page.description)}">
<meta property="og:url" content="${origin}${page.path}"><meta property="og:locale" content="${english ? 'en_US' : 'es_MX'}">
<meta property="og:image" content="${origin}/icons/icon-512.png"><meta property="og:image:alt" content="LovIA">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${escapeHtml(page.title)}">
<meta name="twitter:description" content="${escapeHtml(page.description)}"><meta name="twitter:image" content="${origin}/icons/icon-512.png">
<meta name="theme-color" content="#0E0B2A"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/public-guides.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head><body>
<a class="skip" href="#content">${english ? 'Skip to content' : 'Ir al contenido'}</a>
<header><a class="brand" href="${english ? '/en/' : '/'}">LovIA!</a><nav aria-label="${english ? 'Public resources' : 'Recursos públicos'}"><a href="${english ? '/en/how-it-works' : '/como-funciona'}">${english ? 'How it works' : 'Cómo funciona'}</a><a href="${english ? '/en/resources/' : '/recursos/'}">${english ? 'Resources' : 'Recursos'}</a><a href="${page.alternate}" lang="${english ? 'es' : 'en'}">${english ? 'Español' : 'English'}</a></nav></header>
<main id="content"><p class="eyebrow">${english ? 'Educational resources · Adults 18+' : 'Recursos educativos · Mayores de 18 años'}</p><h1>${page.heading}</h1>${page.body}<p class="reviewed">${page.publishedOn ? (english ? 'LovIA editorial team · Published ' : 'Equipo editorial de LovIA · Publicado ') + page.publishedOn : english ? 'LovIA editorial team · Reviewed November 12, 2026' : 'Equipo editorial de LovIA · Revisado el 12 de noviembre de 2026'}</p><a class="button" href="/register">${english ? 'Explore the app in Spanish' : 'Explorar la aplicación'}</a><section aria-label="${english ? 'Get LovIA' : 'Descarga LovIA'}"><h2>${english ? 'Get LovIA' : 'Descarga LovIA'}</h2><p>${english ? 'The interactive app is available in Spanish. Store availability varies by country.' : 'La aplicación interactiva está en español. La disponibilidad puede variar por país.'}</p><p><a class="app-store-badge" href="${appStore}" aria-label="${english ? 'Download LovIA on the App Store for iPhone and iPad' : 'Descargar LovIA en App Store para iPhone o iPad'}"><img src="/brand/app-store-${english ? 'en-us' : 'es-mx'}.svg" alt="${english ? 'Download on the App Store' : 'Descargar en App Store'}" width="120" height="40"></a> <a href="${playStore}">Google Play · Android</a></p></section></main>
<footer><a href="/privacy">${english ? 'Privacy (Spanish)' : 'Privacidad'}</a> · <a href="/delete-account">${english ? 'Account deletion (Spanish)' : 'Eliminar cuenta'}</a> · <a href="mailto:clienteslovia@gmail.com">${english ? 'Contact LovIA' : 'Contactar con LovIA'}</a></footer>
</body></html>`
}

export function publicPagesPlugin() {
  return {
    name: 'lovia-public-pages',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
        const page = publicPages.find(item => item.path === pathname || `/${item.fileName}` === pathname)
        if (!page) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(renderPublicPage(page))
      })
    },
    generateBundle() {
      for (const page of publicPages) this.emitFile({ type: 'asset', fileName: page.fileName, source: renderPublicPage(page) })
    },
  }
}
