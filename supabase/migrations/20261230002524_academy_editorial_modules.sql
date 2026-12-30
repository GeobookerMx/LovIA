BEGIN;

-- Existing lesson identifiers are retained to preserve historical progress.
-- Drafts are only visible to authorized editors; published educational material
-- remains readable. No personal answers or progress records are modified.
ALTER TABLE public.growth_module_lessons
 ADD COLUMN publication_status text NOT NULL DEFAULT 'published' CHECK(publication_status IN ('draft','published')),
 ADD COLUMN source_links jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(source_links)='array' AND jsonb_array_length(source_links)<=12);
ALTER TABLE public.growth_module_lessons ALTER COLUMN publication_status SET DEFAULT 'draft';
ALTER TABLE public.growth_module_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_modules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura publica de growth_module_lessons" ON public.growth_module_lessons;
CREATE POLICY lovia_lesson_published_read ON public.growth_module_lessons FOR SELECT TO anon, authenticated USING(publication_status='published');
CREATE POLICY lovia_lesson_editor_read ON public.growth_module_lessons FOR SELECT TO authenticated USING((SELECT public.is_admin()));
CREATE POLICY lovia_lesson_editor_insert ON public.growth_module_lessons FOR INSERT TO authenticated WITH CHECK((SELECT public.is_admin()));
CREATE POLICY lovia_lesson_editor_update ON public.growth_module_lessons FOR UPDATE TO authenticated USING((SELECT public.is_admin())) WITH CHECK((SELECT public.is_admin()));
REVOKE INSERT,UPDATE,DELETE ON public.growth_module_lessons FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.growth_module_lessons TO anon,authenticated;
GRANT INSERT,UPDATE ON public.growth_module_lessons TO authenticated;

-- Original educational material, not a clinical intervention. Remove old
-- unsupported percentages from module cards; no fake claim of efficacy.
INSERT INTO public.growth_modules(id,title,subtitle,icon_name,color,author,duration,benefit,science_basis,key_research,required_tier,order_index) VALUES
('ie','Inteligencia emocional','Reconoce, comprende y expresa tus emociones','brain','var(--love-rose)','Salovey y Mayer; Gross','5 prácticas a tu ritmo','Aprende a nombrar emociones, escuchar y responder con intención.','Marco de inteligencia emocional y regulación de emociones.','Salovey y Mayer (1990); Gross (2015).','free',1),
('cnv','Comunicación no violenta','Expresa lo que necesitas y escucha con respeto','message-circle','var(--love-warm)','Educación relacional','5 prácticas a tu ritmo','Practica observación, escucha, peticiones y límites respetuosos.','Habilidades de comunicación y educación relacional; no garantiza resultados de pareja.','Doss y cols. (2016); ensayo de educación relacional (2016).','free',2),
('regulation','Regulación emocional','Elige estrategias según lo que está pasando','shield','var(--love-rose)','Gross; Troy y cols.','5 prácticas a tu ritmo','Explora recursos para pausar, interpretar y actuar de forma segura.','Modelo de proceso emocional y regulación dependiente del contexto.','Gross (2015); Gross y John (2003); Troy y cols. (2013).','free',3),
('attachment','Estilos de apego','Explora cómo buscas cercanía, apoyo y autonomía','heart','var(--love-warm)','Hazan y Shaver','5 prácticas a tu ritmo','Comprende patrones de vínculo sin etiquetar ni diagnosticar a las personas.','Investigación de apego adulto y vínculos afectivos.','Hazan y Shaver (1987).','free',4),
('sexuality','Sexualidad consciente','Intimidad, consentimiento y respeto mutuo (18+)','flame','var(--love-rose)','OMS; educación relacional','5 prácticas a tu ritmo','Practica conversaciones sobre comodidad, consentimiento y bienestar.','Salud sexual desde un enfoque respetuoso y libre de coerción.','OMS, definición de salud sexual.','free',5),
('conflict','Conflictos y reparación','Aborda diferencias sin perder el respeto','message-circle','var(--love-warm)','Educación relacional; Gross','5 prácticas a tu ritmo','Aprende a delimitar problemas, pausar y reparar desacuerdos cotidianos.','Educación relacional y estrategias de regulación; no aplica a situaciones de violencia.','Doss y cols. (2016); Gross (2015).','free',6),
('compatibility','Compatibilidad y proyecto de vida','Conoce valores, expectativas y acuerdos importantes','heart','var(--love-rose)','Sternberg; educación relacional','5 prácticas a tu ritmo','Reflexiona sobre prioridades y decisiones sin convertirlas en un puntaje de calidad personal.','Modelos conceptuales del amor y habilidades de conversación.','Sternberg (1986); Doss y cols. (2016).','free',7)
ON CONFLICT(id) DO UPDATE SET title=excluded.title,subtitle=excluded.subtitle,icon_name=excluded.icon_name,color=excluded.color,author=excluded.author,duration=excluded.duration,benefit=excluded.benefit,science_basis=excluded.science_basis,key_research=excluded.key_research,order_index=excluded.order_index;

INSERT INTO public.growth_module_lessons(id,module_id,title,duration,type,content_type,content_url,description,rich_content,order_index,source_links,publication_status) VALUES
('ie-1','ie','Reconocimiento emocional','8 min','theory','article',NULL,'Distinguir lo que sientes de lo que supones y de lo que haces.','Objetivo
Distinguir lo que sientes de lo que supones y de lo que haces.

Comprende
Una emoción aporta información sobre cómo interpretamos una situación; no es una prueba de las intenciones de otra persona. Nombrarla con precisión puede ayudar a elegir una respuesta. Si te cuesta encontrar una palabra, comienza por describir si la experiencia es agradable, desagradable o mixta.

Un ejemplo
Una cita cancela por mensaje. Puedes sentir tristeza, enfado o alivio. El dato es la cancelación; que no le importes es una interpretación aún sin confirmar.

Practica a tu ritmo
1. Recuerda una situación cotidiana de intensidad tolerable.
2. Anota para ti el hecho observable, una emoción y el impulso que apareció.
3. Elige una acción respetuosa que no dependa de adivinar lo que otra persona piensa.

Reflexión opcional
¿Qué emoción te resultó más fácil reconocer y cuál te gustaría comprender mejor?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Salovey y Mayer (1990), Emotional Intelligence","url":"https://doi.org/10.2190/DUGG-P24E-52WK-6CDG"},{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"}]'::jsonb,'published'),
('ie-2','ie','Ejercicio: Diario emocional','8 min','exercise','article',NULL,'Usar un registro breve para reconocer patrones propios.','Objetivo
Usar un registro breve para reconocer patrones propios.

Comprende
Observar varias experiencias ayuda a descubrir qué situaciones te afectan y qué hábitos te resultan útiles. No necesitas escribir detalles íntimos ni nombres; el registro es opcional y no sirve para diagnosticar.

Un ejemplo
Después de una conversación difícil notas tensión y ganas de dejar de responder. El registro te permite reconocer la señal antes de decidir qué hacer.

Practica a tu ritmo
1. Elige una situación de hoy y describe sólo lo necesario.
2. Distingue emoción, intensidad subjetiva de 0 a 10 y necesidad posible.
3. Escribe una próxima acción concreta: descansar, preguntar o pedir tiempo. Puedes hacerlo mentalmente y completar sin guardar texto.

Reflexión opcional
¿Qué pequeña acción te ayudaría la próxima vez?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Salovey y Mayer (1990), Emotional Intelligence","url":"https://doi.org/10.2190/DUGG-P24E-52WK-6CDG"},{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"}]'::jsonb,'published'),
('ie-3','ie','Empatía y perspectiva','7 min','theory','article',NULL,'Practicar curiosidad sin tomar hipótesis como verdades.','Objetivo
Practicar curiosidad sin tomar hipótesis como verdades.

Comprende
Entender a alguien no significa estar de acuerdo ni responsabilizarte de su bienestar. Una hipótesis sobre su emoción puede guiar una pregunta, pero sólo esa persona puede confirmar cómo se siente.

Un ejemplo
Tu pareja llega callada. En vez de asumir que está molesta contigo, puedes preguntar si necesita descansar o conversar.

Practica a tu ritmo
1. Describe una conducta observable sin interpretarla.
2. Imagina dos explicaciones posibles, incluida una que no tenga que ver contigo.
3. Formula una pregunta abierta que permita a la otra persona corregirte.

Reflexión opcional
¿Qué pregunta concreta podrías hacer sin exigir una respuesta inmediata?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Salovey y Mayer (1990), Emotional Intelligence","url":"https://doi.org/10.2190/DUGG-P24E-52WK-6CDG"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('ie-4','ie','Reflexión: Mi patrón empático','8 min','reflection','reflection',NULL,'Detectar maneras propias de escuchar y respetar límites.','Objetivo
Detectar maneras propias de escuchar y respetar límites.

Comprende
A veces escuchamos para resolver el problema, defendernos o tranquilizar, cuando la otra persona sólo quiere ser escuchada. Ayuda preguntar qué necesita y respetar si no quiere hablar. La empatía no exige tolerar agresiones ni renunciar a tus límites.

Un ejemplo
Una amistad comparte una preocupación. Antes de aconsejar, consultas si quiere ideas o compañía.

Practica a tu ritmo
1. Recuerda una conversación en la que quisiste responder demasiado rápido.
2. Diferencia lo que escuchaste de lo que asumiste.
3. Ensaya una respuesta breve que valide la experiencia y respete tu propio límite.

Reflexión opcional
¿Qué hábito de escucha quieres practicar durante esta semana?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Salovey y Mayer (1990), Emotional Intelligence","url":"https://doi.org/10.2190/DUGG-P24E-52WK-6CDG"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('ie-5','ie','Gestión de emociones intensas','10 min','exercise','article',NULL,'Elegir una respuesta segura ante una emoción intensa.','Objetivo
Elegir una respuesta segura ante una emoción intensa.

Comprende
La reevaluación cognitiva propone examinar la interpretación de un evento y considerar alternativas plausibles. No es negar lo ocurrido ni obligarte a sentirte bien; su utilidad depende del contexto. Si puedes cambiar una situación dañina, actuar o buscar ayuda puede ser más apropiado.

Un ejemplo
Una persona no contesta durante varias horas. El hecho es la demora; la idea de que te rechaza puede ser una hipótesis. Si hay control, amenazas o maltrato, la prioridad es seguridad, no cambiar tu interpretación.

Practica a tu ritmo
1. Haz una pausa en un entorno seguro y nombra la emoción y el impulso que notas.
2. Separa el hecho de tu interpretación; considera otra explicación sin descartar señales reales de riesgo.
3. Decide entre preguntar con respeto, pedir tiempo, establecer un límite o buscar apoyo. Revisa después si la acción te acercó a tus valores.

Reflexión opcional
¿Cuál sería la respuesta que mejor respeta tus necesidades y las de la otra persona?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Gross y John (2003), estrategias de regulación y relaciones","url":"https://pubmed.ncbi.nlm.nih.gov/12916575/"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('cnv-1','cnv','Reconocer patrones de conversación dañinos','8 min','theory','article',NULL,'Identificar conductas específicas sin clasificar a las personas.','Objetivo
Identificar conductas específicas sin clasificar a las personas.

Comprende
Los desacuerdos son distintos de los insultos, el desprecio o la coerción. Una conversación puede deteriorarse cuando se sustituye el tema por ataques personales o se niega una voz al otro. Reconocer una conducta permite elegir alternativas, no predecir una ruptura.

Un ejemplo
En una discusión de horarios, «siempre eres egoísta» ataca a la persona en lugar de describir el problema.

Practica a tu ritmo
1. Identifica una frase que podría aumentar tensión.
2. Transforma la frase en una descripción específica, sin etiquetas globales.
3. Expresa lo que necesitas y decide cuándo sería mejor hablar.

Reflexión opcional
¿Qué frase respetuosa usarías en lugar de una generalización?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('cnv-2','cnv','Observar sin juzgar','7 min','exercise','article',NULL,'Separar hechos observables, interpretaciones y peticiones.','Objetivo
Separar hechos observables, interpretaciones y peticiones.

Comprende
Una observación concreta permite verificar si ambas personas están hablando de lo mismo. No elimina sentimientos ni convierte una petición en obligación. Al describir hechos, evita adjetivos sobre carácter y absolutos como siempre o nunca.

Un ejemplo
«Llegaste a las nueve cuando habíamos acordado las ocho» es más concreto que «no respetas mi tiempo».

Practica a tu ritmo
1. Elige un desacuerdo cotidiano.
2. Reformula la frase con hora, acción o acuerdo observable.
3. Añade cómo te afectó y pregunta por una solución posible, sin suponer intenciones.

Reflexión opcional
¿Qué parte de tu mensaje era observable y qué parte una interpretación?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('cnv-3','cnv','Reflexión: Mis hábitos al discutir','8 min','reflection','reflection',NULL,'Reconocer tus señales de escalada sin culpabilizarte.','Objetivo
Reconocer tus señales de escalada sin culpabilizarte.

Comprende
Cuando aumenta la tensión puede disminuir la capacidad de escuchar con calma. Notar una señal temprana permite detenerte y volver al tema cuando sea apropiado. En situaciones de violencia no es tu deber convencer a la persona agresora.

Un ejemplo
Notas que empiezas a elevar la voz y repetir argumentos sin escuchar.

Practica a tu ritmo
1. Recuerda una situación segura en la que subió la tensión.
2. Identifica una señal corporal o conductual sin juzgarte.
3. Ensaya una frase para pedir una pausa y una forma de retomar la conversación si ambas personas desean hacerlo.

Reflexión opcional
¿Qué señal te indicaría que es momento de hacer una pausa?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('cnv-4','cnv','Peticiones claras y límites','8 min','exercise','article',NULL,'Comunicar una necesidad sin imponerla.','Objetivo
Comunicar una necesidad sin imponerla.

Comprende
Una petición concreta describe algo observable y permite un no. Un límite se refiere a lo que tú aceptarás o harás para cuidarte; no es un permiso para controlar las decisiones de otra persona.

Un ejemplo
Puedes pedir que te avisen si cambian los planes y decidir qué harás si esa situación se repite, sin exigir acceso al teléfono.

Practica a tu ritmo
1. Identifica una necesidad: claridad, descanso, confianza o espacio.
2. Formula una petición específica y negociable.
3. Distingue el límite personal de la exigencia. Considera cómo responderías a un no respetuoso.

Reflexión opcional
¿Qué petición puedes expresar dejando espacio para que la otra persona decida?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('cnv-5','cnv','Escucha activa y acuerdos','9 min','exercise','article',NULL,'Verificar comprensión y acordar un paso pequeño.','Objetivo
Verificar comprensión y acordar un paso pequeño.

Comprende
Escuchar incluye dejar espacio, parafrasear y comprobar si has entendido. Un acuerdo útil especifica qué hará cada persona y puede revisarse. El objetivo no es ganar la discusión ni asegurar que la relación continúe.

Un ejemplo
Ambas personas tienen expectativas distintas sobre el tiempo compartido, pero quieren conversar sobre una alternativa.

Practica a tu ritmo
1. Resume el punto de vista de la otra persona sin añadir una crítica.
2. Pregunta si tu resumen es correcto y escucha la corrección.
3. Acordar, sólo si ambas quieren, un cambio concreto y cuándo revisarlo.

Reflexión opcional
¿Qué acuerdo pequeño y revisable te gustaría ensayar?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('reg-1','regulation','El modelo de proceso emocional','8 min','theory','article',NULL,'Identificar distintos momentos en los que puedes elegir una estrategia.','Objetivo
Identificar distintos momentos en los que puedes elegir una estrategia.

Comprende
El modelo de Gross distingue estrategias relacionadas con la situación, la atención, la interpretación y la respuesta. Ninguna es una solución universal. Puedes cambiar una situación, dirigir tu atención a otra tarea o reconsiderar una interpretación, según lo que sea posible y seguro.

Un ejemplo
Antes de una charla difícil puedes cambiar el lugar, pedir un momento tranquilo o detenerte si no te sientes seguro.

Practica a tu ritmo
1. Identifica una situación cotidiana que te genere tensión.
2. Elige qué parte puedes modificar y cuál no.
3. Elige una estrategia, comprueba su efecto y reajusta si no te ayuda.

Reflexión opcional
¿Qué parte de la situación estaba bajo tu control?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('reg-2','regulation','Reevaluación y supresión: elegir con contexto','9 min','theory','article',NULL,'Comprender ventajas y límites de dos estrategias diferentes.','Objetivo
Comprender ventajas y límites de dos estrategias diferentes.

Comprende
Reevaluar cambia cómo entiendes un evento; suprimir se refiere a reducir la expresión de una emoción que ya apareció. La investigación describe asociaciones promedio con el bienestar y las relaciones; no permite declarar que una estrategia sea siempre mejor. A veces proteger tu privacidad es importante.

Un ejemplo
Una conversación pública te incomoda. Puedes esperar a un lugar seguro para hablar, sin negar lo que sentiste.

Practica a tu ritmo
1. Describe una situación en que te fue difícil expresar algo.
2. Considera si convenía hablar, esperar, pedir ayuda o cambiar la situación.
3. Identifica una alternativa que respete tu privacidad, seguridad y necesidades.

Reflexión opcional
¿Cuándo sería útil reconsiderar una interpretación, y cuándo sería preferible actuar?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Gross y John (2003), estrategias de regulación y relaciones","url":"https://pubmed.ncbi.nlm.nih.gov/12916575/"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('reg-3','regulation','Ejercicio: Mi plan de regulación','9 min','reflection','reflection',NULL,'Diseñar un plan personal breve y adaptable.','Objetivo
Diseñar un plan personal breve y adaptable.

Comprende
Un plan puede incluir señales tempranas, un recurso de apoyo y una acción segura. No hace falta controlar todas las emociones ni usar la misma técnica siempre. Si hay riesgo inmediato, maltrato o angustia persistente, busca ayuda adecuada en vez de depender de un ejercicio.

Un ejemplo
Identificas que, durante desacuerdos, necesitas tiempo para organizar ideas antes de responder.

Practica a tu ritmo
1. Elige dos señales personales de tensión.
2. Escribe o piensa una acción segura que puedas tomar en cada caso.
3. Define a quién acudirías si necesitas apoyo y revisa el plan después de practicarlo.

Reflexión opcional
¿Cuál es tu primer paso seguro cuando notas tensión?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('reg-4','regulation','Pausa y retorno a una conversación','7 min','exercise','article',NULL,'Practicar una pausa acordada sin usarla como castigo.','Objetivo
Practicar una pausa acordada sin usarla como castigo.

Comprende
Una pausa puede ser útil si la tensión impide conversar. Puede incluir una explicación breve y un momento tentativo para retomar, siempre que ambas personas estén de acuerdo y sea seguro. Si alguien no respeta tus límites, no estás obligado a regresar a la discusión.

Un ejemplo
Dices que necesitas tiempo antes de contestar un mensaje que te molestó.

Practica a tu ritmo
1. Identifica una señal temprana de tensión.
2. Formula una pausa: «Necesito un momento; podemos retomarlo más tarde si ambos estamos de acuerdo».
3. Elige una actividad tranquila y revisa si deseas retomar, sin presión.

Reflexión opcional
¿Qué diferencia hay entre tomar una pausa y castigar con silencio?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('reg-5','regulation','Aceptación, acción y apoyo','8 min','exercise','article',NULL,'Elegir entre reconocer una emoción, cambiar una situación o buscar ayuda.','Objetivo
Elegir entre reconocer una emoción, cambiar una situación o buscar ayuda.

Comprende
Aceptar una emoción significa reconocer su presencia sin aprobar una conducta ni resignarte. Cuando una situación es modificable, una acción concreta puede ser útil. No debes adaptar tu interpretación para tolerar daño. El apoyo profesional puede ser apropiado si el malestar interfiere con tu vida.

Un ejemplo
Sientes preocupación porque una persona cruza repetidamente un límite. Puedes reconocer la emoción y tomar medidas para protegerte.

Practica a tu ritmo
1. Nombra una emoción que te cuesta aceptar.
2. Pregúntate si existe una acción segura y realista que puedas tomar.
3. Identifica una fuente de apoyo y una acción pequeña para el día siguiente.

Reflexión opcional
¿Qué necesitas hoy: reconocer, actuar o buscar apoyo?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('att-1','attachment','Qué es el apego adulto','8 min','theory','article',NULL,'Explorar la cercanía y seguridad sin convertir estilos en etiquetas.','Objetivo
Explorar la cercanía y seguridad sin convertir estilos en etiquetas.

Comprende
La investigación sobre apego adulto examina cómo las personas buscan apoyo y cercanía en sus relaciones. Los patrones pueden variar entre relaciones y circunstancias. No constituyen diagnósticos ni categorías permanentes, ni indican quién vale más como pareja.

Un ejemplo
Puedes buscar cercanía con una persona y sentir necesidad de autonomía con otra, dependiendo de la confianza y el contexto.

Practica a tu ritmo
1. Piensa en una relación en la que sientes confianza.
2. Identifica qué conductas de apoyo te resultan útiles.
3. Distingue tu preferencia de las necesidades de otra persona, sin asignarle una etiqueta.

Reflexión opcional
¿Qué conductas te ayudan a sentir seguridad en una relación?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Hazan y Shaver (1987), apego en relaciones románticas","url":"https://pubmed.ncbi.nlm.nih.gov/3572722/"}]'::jsonb,'published'),
('att-2','attachment','Cercanía y autonomía','8 min','exercise','article',NULL,'Reconocer tus necesidades de conexión y espacio personal.','Objetivo
Reconocer tus necesidades de conexión y espacio personal.

Comprende
El deseo de cercanía y el deseo de autonomía pueden coexistir. La comunicación respetuosa permite negociar tiempo, espacio y contacto sin exigir la disponibilidad constante de alguien. No hay una cantidad ideal de contacto para todas las personas.

Un ejemplo
Una persona desea conversar diariamente y otra prefiere dedicar tiempo a sus actividades.

Practica a tu ritmo
1. Describe cuándo disfrutas de la cercanía y cuándo necesitas espacio.
2. Formula una petición sobre comunicación concreta y negociable.
3. Considera cómo respetarías una preferencia distinta sin abandonar tus propios límites.

Reflexión opcional
¿Qué equilibrio de cercanía y autonomía te gustaría conversar?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Hazan y Shaver (1987), apego en relaciones románticas","url":"https://pubmed.ncbi.nlm.nih.gov/3572722/"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('att-3','attachment','Incertidumbre y búsqueda de seguridad','8 min','reflection','reflection',NULL,'Reconocer cómo reaccionas cuando una relación resulta incierta.','Objetivo
Reconocer cómo reaccionas cuando una relación resulta incierta.

Comprende
La incertidumbre puede despertar preocupación o deseo de distancia. Es válido pedir claridad, pero nadie está obligado a contestar de inmediato o compartir información privada. Observa lo que haces sin asumir que un patrón es tu identidad.

Un ejemplo
No sabes si una persona quiere seguir conociéndote; sientes ganas de enviar muchos mensajes para obtener seguridad.

Practica a tu ritmo
1. Separa lo que sabes de lo que estás suponiendo.
2. Identifica una conducta que respete a ambas personas.
3. Si lo deseas, formula una pregunta clara y decide cuánto tiempo estás dispuesto a esperar.

Reflexión opcional
¿Qué acción te permitiría buscar claridad sin presionar?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Hazan y Shaver (1987), apego en relaciones románticas","url":"https://pubmed.ncbi.nlm.nih.gov/3572722/"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('att-4','attachment','Solicitar apoyo de forma clara','8 min','exercise','article',NULL,'Practicar una solicitud de ayuda sin exigir que otra persona adivine tus necesidades.','Objetivo
Practicar una solicitud de ayuda sin exigir que otra persona adivine tus necesidades.

Comprende
La confianza se beneficia de oportunidades de expresar necesidades y escuchar respuestas. Una persona puede ofrecer apoyo y también establecer límites. Tener varias fuentes de apoyo evita depositar toda la responsabilidad del bienestar en una sola relación.

Un ejemplo
Pasaste un día difícil y te gustaría hablar, pero tu pareja está ocupada.

Practica a tu ritmo
1. Identifica qué apoyo deseas: escucha, compañía o ayuda práctica.
2. Pregunta si la otra persona tiene disposición y tiempo.
3. Identifica una alternativa respetuosa si no puede acompañarte ahora.

Reflexión opcional
¿Cómo expresarías tu necesidad de apoyo de forma concreta?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Hazan y Shaver (1987), apego en relaciones románticas","url":"https://pubmed.ncbi.nlm.nih.gov/3572722/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('att-5','attachment','Construir confianza sin controlar','9 min','reflection','reflection',NULL,'Distinguir acuerdos de confianza de vigilancia y coerción.','Objetivo
Distinguir acuerdos de confianza de vigilancia y coerción.

Comprende
La seguridad relacional se construye con conductas consistentes, comunicación y respeto. No requiere compartir contraseñas, ubicación o acceso al dispositivo de otra persona. Si alguien amenaza, vigila o invade tus límites, busca apoyo y prioriza tu seguridad.

Un ejemplo
Alguien pide acceder a tu teléfono como prueba de amor. Puedes decidir que tu privacidad no está en negociación.

Practica a tu ritmo
1. Define dos conductas que para ti expresan confianza.
2. Define un límite sobre información personal que no quieres compartir.
3. Identifica una respuesta y una fuente de apoyo si ese límite no se respeta.

Reflexión opcional
¿Qué diferencia observas entre confianza y control?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Hazan y Shaver (1987), apego en relaciones románticas","url":"https://pubmed.ncbi.nlm.nih.gov/3572722/"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('sex-1','sexuality','Intimidad, bienestar y consentimiento','8 min','theory','article',NULL,'Comprender que el consentimiento es libre, específico y puede cambiar.','Objetivo
Comprender que el consentimiento es libre, específico y puede cambiar.

Comprende
La salud sexual contempla el bienestar físico, emocional y social y experiencias respetuosas, libres de coerción. Consentir una actividad no significa consentir otras ni futuras; cada persona puede decir no o cambiar de opinión. El silencio, la presión o la incapacidad para decidir libremente no constituyen consentimiento.

Un ejemplo
Durante una conversación sobre intimidad una persona expresa dudas. La respuesta respetuosa es detenerse, escuchar y no presionar.

Practica a tu ritmo
1. Piensa en cómo pedir permiso antes de una acción íntima.
2. Formula una manera clara de expresar un no o un cambio de opinión.
3. Ensaya cómo responderías con respeto a una negativa.

Reflexión opcional
¿Qué señales te permitirían confirmar que existe una decisión libre y mutua?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"}]'::jsonb,'published'),
('sex-2','sexuality','Conversaciones sobre deseos y límites','8 min','exercise','article',NULL,'Comunicar comodidad, expectativas y límites sin presión.','Objetivo
Comunicar comodidad, expectativas y límites sin presión.

Comprende
Las personas tienen preferencias distintas y pueden querer hablar sobre ellas en momentos diferentes. Una conversación no obliga a realizar ninguna actividad. Cada persona conserva el derecho a no responder, detener la conversación y decidir sobre su información íntima.

Un ejemplo
Una persona quiere conversar sobre sus preferencias, mientras la otra necesita tiempo antes de hacerlo.

Practica a tu ritmo
1. Elige un momento privado y pregunta si ambas personas desean conversar.
2. Utiliza una frase sobre tus propias preferencias, sin exigir detalles.
3. Acordar sólo lo que ambas desean y respetar la opción de no seguir.

Reflexión opcional
¿Cómo crearías un espacio seguro y voluntario para hablar de límites?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('sex-3','sexuality','Deseo, comodidad y expectativas','8 min','reflection','reflection',NULL,'Reconocer que el deseo y la comodidad pueden variar.','Objetivo
Reconocer que el deseo y la comodidad pueden variar.

Comprende
Las diferencias de deseo no convierten a nadie en una pareja defectuosa. El contexto, la salud, el estrés y la relación pueden influir, pero no debemos deducir causas sin escuchar ni diagnosticar. Cualquier actividad íntima requiere acuerdo libre.

Un ejemplo
Una persona desea cercanía y otra prefiere descansar. La diferencia puede conversarse sin reproches.

Practica a tu ritmo
1. Identifica una expectativa sobre intimidad que te gustaría revisar.
2. Separa lo que tú deseas de lo que consideras que la otra persona debe hacer.
3. Propón una conversación sin obligación de llegar a un acuerdo inmediato.

Reflexión opcional
¿Qué expectativa puedes comunicar sin convertirla en presión?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"}]'::jsonb,'published'),
('sex-4','sexuality','Privacidad y cuidado digital','7 min','theory','article',NULL,'Respetar la privacidad y decidir qué compartir de forma consciente.','Objetivo
Respetar la privacidad y decidir qué compartir de forma consciente.

Comprende
Compartir información o imágenes íntimas es una decisión personal y voluntaria. El consentimiento para recibirlas no equivale al consentimiento para reenviarlas. Nunca presiones a alguien para enviarte contenido; si existe acoso o amenaza, prioriza seguridad, bloqueo y apoyo.

Un ejemplo
Una persona pide una imagen íntima como prueba de confianza. No necesitas enviarla para demostrar afecto.

Practica a tu ritmo
1. Define qué información no quieres compartir digitalmente.
2. Ensaya una respuesta breve ante una solicitud que te incomode.
3. Identifica las opciones de bloqueo, denuncia y apoyo disponibles si alguien cruza un límite.

Reflexión opcional
¿Qué regla personal de privacidad digital te gustaría establecer?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"}]'::jsonb,'published'),
('sex-5','sexuality','Cuidado mutuo y fuentes confiables','8 min','exercise','article',NULL,'Identificar conversaciones y fuentes fiables sobre salud sexual.','Objetivo
Identificar conversaciones y fuentes fiables sobre salud sexual.

Comprende
El cuidado incluye información fiable, consentimiento, acceso a atención de salud y respeto. LovIA es un recurso educativo, no realiza diagnósticos ni sustituye asistencia profesional. Las dudas médicas o de prevención pueden consultarse con personal de salud cualificado.

Un ejemplo
Antes de tomar decisiones sobre intimidad, ambas personas pueden conversar acerca de sus preferencias de cuidado y buscar información profesional si lo necesitan.

Practica a tu ritmo
1. Elige una pregunta de bienestar que quieras aclarar.
2. Consulta una fuente oficial de salud o a un profesional, sin publicar información personal.
3. Prepara una conversación voluntaria y respetuosa sobre cuidado mutuo.

Reflexión opcional
¿Qué fuente o conversación te ayudaría a tomar una decisión informada?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"}]'::jsonb,'published'),
('conflict-1','conflict','Distinguir un desacuerdo de una situación de riesgo','8 min','theory','article',NULL,'Identificar cuándo conviene conversar y cuándo priorizar seguridad.','Objetivo
Identificar cuándo conviene conversar y cuándo priorizar seguridad.

Comprende
Un desacuerdo permite que ambas personas expresen opiniones y límites sin temor. Las amenazas, la intimidación y el control cambian la situación: no son simples problemas de comunicación. No tienes obligación de dialogar si hacerlo puede ponerte en riesgo.

Un ejemplo
Diferir sobre los planes del fin de semana no es lo mismo que recibir amenazas por decidir salir.

Practica a tu ritmo
1. Piensa sólo en un desacuerdo cotidiano y seguro.
2. Describe cómo se expresan ambas posiciones e identifica límites respetados.
3. Si reconoces riesgo, no hagas práctica conjunta; considera apoyo de personas de confianza o servicios locales.

Reflexión opcional
¿Qué condiciones necesitas para conversar con seguridad?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"OMS, definición de salud sexual","url":"https://www.who.int/teams/sexual-and-reproductive-health-and-research/key-areas-of-work/sexual-health/defining-sexual-health"}]'::jsonb,'published'),
('conflict-2','conflict','Definir un problema concreto','7 min','exercise','article',NULL,'Transformar un conflicto amplio en un tema conversable.','Objetivo
Transformar un conflicto amplio en un tema conversable.

Comprende
Cuando mezclamos muchos desacuerdos resulta difícil acordar pasos concretos. Identificar una situación y una necesidad permite explorar opciones sin atacar la identidad de la otra persona. No tienes que resolver todos los temas de una vez.

Un ejemplo
En vez de discutir «todo va mal», enfocas el tema en cómo repartir una tarea doméstica.

Practica a tu ritmo
1. Elige un tema seguro y específico.
2. Describe el hecho y cómo te afecta, sin acusaciones globales.
3. Formula una pregunta sobre una alternativa que pueda revisarse.

Reflexión opcional
¿Cuál es el tema concreto que sí puedes abordar hoy?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('conflict-3','conflict','Pausar antes de escalar','8 min','exercise','article',NULL,'Practicar un límite y una pausa respetuosa.','Objetivo
Practicar un límite y una pausa respetuosa.

Comprende
La regulación se elige según el contexto. Si ambas personas quieren conversar pero aumenta la tensión, acordar un descanso puede ayudar. La pausa no obliga a continuar cuando ya no existe seguridad o disposición.

Un ejemplo
Una discusión empieza a repetirse y notas que has dejado de escuchar.

Practica a tu ritmo
1. Nombra tu señal de escalada.
2. Expresa una necesidad de tiempo sin amenazar a la otra persona.
3. Planifica si sería seguro y voluntario retomar el tema después.

Reflexión opcional
¿Cuál es tu señal para pausar una conversación?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Gross (2015), Emotion Regulation: Current Status and Future Prospects","url":"https://doi.org/10.1080/1047840X.2014.940781"},{"label":"Troy, Shallcross y Mauss (2013), reevaluación y contexto","url":"https://pubmed.ncbi.nlm.nih.gov/24145331/"}]'::jsonb,'published'),
('conflict-4','conflict','Reparar sin excusas','8 min','reflection','reflection',NULL,'Practicar responsabilidad por una conducta propia sin forzar perdón.','Objetivo
Practicar responsabilidad por una conducta propia sin forzar perdón.

Comprende
Reparar puede incluir reconocer qué ocurrió, escuchar el impacto y ofrecer un cambio concreto. Una disculpa no obliga a la otra persona a perdonar ni a continuar una relación. Evita justificar daño por tus emociones.

Un ejemplo
Interrumpiste a alguien repetidamente. Puedes reconocer la conducta y preguntar si quiere continuar conversando.

Practica a tu ritmo
1. Identifica una conducta propia que quisieras corregir.
2. Formula un reconocimiento específico sin exigir respuesta.
3. Propón una acción observable que dependa de ti y respeta la decisión de la otra persona.

Reflexión opcional
¿Qué cambio concreto acompañaría tu disculpa?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('conflict-5','conflict','Acuerdos y revisión','9 min','exercise','article',NULL,'Practicar un acuerdo pequeño, voluntario y revisable.','Objetivo
Practicar un acuerdo pequeño, voluntario y revisable.

Comprende
Un acuerdo no tiene que resolver toda una diferencia. Puede definir qué harán, cuándo lo probarán y cómo revisarán si funciona. Si no hay acuerdo, es posible reconocer la diferencia y tomar decisiones sobre tus límites.

Un ejemplo
Deciden probar una nueva distribución de tareas durante una semana y revisar cómo les va.

Practica a tu ritmo
1. Define un tema y una propuesta específica.
2. Comprueba que ambas personas quieran probarla sin presión.
3. Establece una fecha para revisar y cambiar el acuerdo si es necesario.

Reflexión opcional
¿Cómo sabrías si el acuerdo debe ajustarse?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"},{"label":"Ensayo de educación relacional y comunicación (2016)","url":"https://pubmed.ncbi.nlm.nih.gov/26501497/"}]'::jsonb,'published'),
('comp-1','compatibility','Amor, intimidad y compromiso','8 min','theory','article',NULL,'Reflexionar sobre distintas dimensiones del vínculo.','Objetivo
Reflexionar sobre distintas dimensiones del vínculo.

Comprende
Sternberg propuso un marco conceptual que distingue intimidad, pasión y decisión o compromiso. Puede orientar preguntas personales, pero no permite certificar una relación ideal ni garantizar su éxito. En LovIA puedes explorar, además, realización y seguridad como temas de conversación.

Un ejemplo
Disfrutas la cercanía con alguien, pero todavía no sabes si tus expectativas de compromiso son compartidas.

Practica a tu ritmo
1. Elige una dimensión importante para ti hoy.
2. Describe qué conductas concretas representarían esa dimensión.
3. Formula una pregunta abierta para conversar sobre expectativas sin exigir respuestas.

Reflexión opcional
¿Qué dimensión del vínculo te gustaría comprender mejor?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',1,'[{"label":"Sternberg (1986), A Triangular Theory of Love","url":"https://doi.org/10.1037/0033-295X.93.2.119"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('comp-2','compatibility','Valores y no negociables','8 min','reflection','reflection',NULL,'Distinguir prioridades personales de preferencias flexibles.','Objetivo
Distinguir prioridades personales de preferencias flexibles.

Comprende
Los valores orientan decisiones; las preferencias pueden variar. Los límites personales no son una puntuación ni una medida de superioridad. Explorar diferencias ayuda a decidir qué conversar y qué no podrías aceptar.

Un ejemplo
Una persona desea vivir cerca de su familia y otra prefiere mudarse por trabajo.

Practica a tu ritmo
1. Elige tres prioridades personales y una preferencia flexible.
2. Define qué límite necesitas proteger sin imponerlo a otra persona.
3. Formula una pregunta para conocer las prioridades de alguien, sin evaluarlo como bueno o malo.

Reflexión opcional
¿Qué valor te gustaría proteger al tomar decisiones afectivas?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',2,'[{"label":"Sternberg (1986), A Triangular Theory of Love","url":"https://doi.org/10.1037/0033-295X.93.2.119"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('comp-3','compatibility','Proyecto de vida y decisiones de dinero','9 min','exercise','article',NULL,'Conversar sobre expectativas de futuro sin compartir cifras privadas por obligación.','Objetivo
Conversar sobre expectativas de futuro sin compartir cifras privadas por obligación.

Comprende
Las metas de trabajo, vivienda, dinero y familia pueden cambiar y merecen conversaciones específicas. No hace falta revelar ingresos exactos, cuentas ni documentos a alguien que estás conociendo. Un acuerdo financiero debe ser informado y voluntario.

Un ejemplo
Ambas personas consideran vivir juntas, pero sus prioridades de ahorro y gasto difieren.

Practica a tu ritmo
1. Describe una meta personal para los próximos años.
2. Identifica una pregunta de proyecto de vida o cuidado económico que quieras conversar.
3. Utiliza el módulo opcional de dinero y proyecto de vida de LovIA si quieres explorar más preguntas.

Reflexión opcional
¿Qué conversación de futuro te daría claridad sin comprometer tu privacidad?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',3,'[{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('comp-4','compatibility','Expectativas de relación y decisiones conscientes','8 min','exercise','article',NULL,'Comunicar lo que buscas sin prometer compatibilidad automática.','Objetivo
Comunicar lo que buscas sin prometer compatibilidad automática.

Comprende
Conocer a una persona implica escuchar, observar consistencia y tomar decisiones. Un perfil o un test no determina que alguien sea compatible. Puedes compartir tus expectativas y cambiar de opinión de manera respetuosa.

Un ejemplo
Una persona busca algo estable y otra quiere conocerse sin definir aún el compromiso.

Practica a tu ritmo
1. Identifica qué tipo de relación deseas en este momento.
2. Formula una pregunta abierta sobre las expectativas de la otra persona.
3. Decide qué harías si las expectativas difieren, respetando ambas decisiones.

Reflexión opcional
¿Qué pregunta te ayudaría a conocer las expectativas de otra persona?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',4,'[{"label":"Sternberg (1986), A Triangular Theory of Love","url":"https://doi.org/10.1037/0033-295X.93.2.119"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published'),
('comp-5','compatibility','Mi siguiente paso relacional','9 min','reflection','reflection',NULL,'Elegir una acción que refleje tus valores y autonomía.','Objetivo
Elegir una acción que refleje tus valores y autonomía.

Comprende
La evolución relacional no depende de completar todos los módulos ni de obtener un match. Puedes aprender a conocerte, establecer límites o construir un acuerdo sin estar en pareja. El progreso es personal y no debe convertirse en un requisito para ser visible en LovIA.

Un ejemplo
Después de revisar tus prioridades decides abordar una conversación o dedicar tiempo a ti mismo.

Practica a tu ritmo
1. Identifica algo que aprendiste de estas lecciones.
2. Elige una habilidad que quieras practicar en la semana.
3. Define un paso pequeño, revisable y voluntario; decide si deseas guardar tu avance sin escribir datos íntimos.

Reflexión opcional
¿Cuál es el próximo paso que eliges para ti?

Contenido educativo; no sustituye la atención profesional ni mide tu valor o compatibilidad.',5,'[{"label":"Sternberg (1986), A Triangular Theory of Love","url":"https://doi.org/10.1037/0033-295X.93.2.119"},{"label":"Doss y cols. (2016), ensayo de educación relacional en línea","url":"https://pubmed.ncbi.nlm.nih.gov/26999504/"}]'::jsonb,'published')
ON CONFLICT(id) DO UPDATE SET module_id=excluded.module_id,title=excluded.title,duration=excluded.duration,type=excluded.type,content_type=excluded.content_type,content_url=excluded.content_url,description=excluded.description,rich_content=excluded.rich_content,order_index=excluded.order_index,source_links=excluded.source_links,publication_status=excluded.publication_status;

-- A narrowly scoped admin aggregate. Never return user IDs, diary answers,
-- assessment values, individual progress or OAuth credentials.
CREATE FUNCTION lovia_private.admin_academy_metrics_v1()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_admin() THEN
   RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501';
 END IF;
 RETURN jsonb_build_object(
   'accounts_total',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false)),
   'new_accounts_30d',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false) AND created_at>=now()-interval '30 days'),
   'new_accounts_onboarded_30d',(SELECT count(*) FROM auth.users u JOIN public.profiles p ON p.id=u.id WHERE u.deleted_at IS NULL AND NOT coalesce(u.is_anonymous,false) AND u.created_at>=now()-interval '30 days' AND p.onboarding_completed IS TRUE),
   'accounts_with_access_30d',(SELECT count(*) FROM auth.users WHERE deleted_at IS NULL AND NOT coalesce(is_anonymous,false) AND last_sign_in_at>=now()-interval '30 days'),
   'audit_login_events_30d',(SELECT count(*) FROM auth.audit_log_entries WHERE created_at>=now()-interval '30 days' AND payload->>'action'='login'),
   'consented_analytics_events_30d',(SELECT count(*) FROM public.analytics_events WHERE timestamp>=now()-interval '30 days'),
   'lessons_completed_30d',(SELECT count(*) FROM public.growth_progress WHERE completed IS TRUE AND completed_at>=now()-interval '30 days'),
   'learners_30d',(SELECT count(DISTINCT user_id) FROM public.growth_progress WHERE completed IS TRUE AND completed_at>=now()-interval '30 days')
 );
END;
$$;
CREATE FUNCTION public.admin_academy_metrics_v1()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$ SELECT lovia_private.admin_academy_metrics_v1() $$;
REVOKE ALL ON FUNCTION lovia_private.admin_academy_metrics_v1(),public.admin_academy_metrics_v1() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION lovia_private.admin_academy_metrics_v1(),public.admin_academy_metrics_v1() TO authenticated,service_role;
COMMIT;
