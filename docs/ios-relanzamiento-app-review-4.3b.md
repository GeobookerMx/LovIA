# LovIA: preparación del siguiente envío a App Review

Fecha de trabajo: 23 de noviembre de 2026.

## Motivo y propuesta

Apple rechazó la versión 1.0.1 (41), envío `f3629443-e3d1-4f06-8d0c-cbe1c79b8ffb`, bajo la directriz 4.3(b): la experiencia parecía centrarse en funciones de citas similares a otras apps. La nueva propuesta visible es **Mi camino**: elegir un objetivo, realizar tres actividades concretas, guardar avance en la cuenta y continuar después. Las conexiones siguen disponibles y se describen con honestidad.

La directriz no garantiza aprobación tras estos cambios. Apple revisará la app completa: <https://developer.apple.com/app-store/review/guidelines/>.

## Cambios preparados en este repositorio

- Al terminar el onboarding se abre `Mi camino`.
- La navegación principal da acceso a `Mi camino`, Guía y Diario. Las conexiones siguen accesibles desde Inicio.
- El recorrido utiliza lecciones existentes del servidor y `growth_progress` para mostrar el avance de la cuenta. Si falta contenido o falla la carga, se informa al usuario.
- Los módulos sin lecciones y los videos sin enlace se excluyen de la lista utilizable.
- La Chispa sólo anuncia éxito después de confirmar que se guardó la respuesta.
- La pantalla del recorrido muestra dos fuentes verificadas y frases breves atribuidas. Ningún dato se presenta como predicción de compatibilidad.

## Nombre y categoría

**Conservar por ahora el nombre `LovIA!`.** Renombrarla no cambia la evaluación de la función principal. Si más adelante se desea, el nombre localizado de App Store puede modificarse al crear una nueva versión; Apple fija un máximo de 30 caracteres: <https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information>.

**Categoría sugerida para evaluar en App Store Connect: Lifestyle como principal y Social Networking como secundaria**, sólo si las pruebas de uso confirman que el recorrido de aprendizaje es la experiencia central. Si las conexiones vuelven a ser el propósito principal, Social Networking describe mejor el producto. Apple pide elegir la categoría que mejor represente la app: <https://developer.apple.com/app-store/categories/>. Cambiar la categoría no elimina la aplicación de 4.3(b) ni permite omitir la pregunta sobre “Dating and Relationships” en la clasificación por edad si existen perfiles y conexiones: <https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions>.

Subtítulo propuesto: **Relaciones con intención**. Descripción breve propuesta: “Elige un objetivo, practica habilidades de comunicación, guarda tu avance y reflexiona en un diario privado. Si lo deseas, también puedes conocer personas mediante conexiones con consentimiento mutuo.” Verificar que cada frase corresponda al build enviado.

## Fuentes del nuevo contenido

- Joel y colaboradores, *PNAS* (2020): 43 conjuntos de datos longitudinales y 11,196 parejas. Los indicadores de calidad relacional más consistentes incluyeron compromiso percibido, aprecio y conflicto. El estudio no permite predecir con certeza una pareja individual: <https://pmc.ncbi.nlm.nih.gov/articles/PMC7431040/>.
- Joel, Eastwick y Finkel, *Psychological Science* (2017): en dos estudios de citas rápidas, más de 100 medidas anteriores al encuentro no predijeron la atracción específica entre dos personas. No extrapolar esta conclusión a todas las relaciones: <https://journals.sagepub.com/doi/full/10.1177/0956797617714580>.
- INEGI, Estadística de Divorcios 2025: 155,254 divorcios registrados y 31.6 divorcios por cada 100 matrimonios del mismo año. Esta razón no es la probabilidad de divorcio de una pareja recién casada: <https://www.inegi.org.mx/app/saladeprensa/noticia/11248>.
- Esther Perel: <https://www.estherperel.com/blog/letters-from-esther-67-the-work-between-us>.
- John Gottman, frase atribuida por The Gottman Institute: <https://www.gottman.com/blog/financial-infidelity-keeping-the-peace/>.

## Puertas antes de enviar un build nuevo

1. Recuperar en la Mac el proyecto `ios/` y confirmar que usa esta revisión de código. Este repositorio no contiene `ios/`; un `npm run build:native` correcto no produce un archivo IPA.
2. Crear un build con número superior a 41. Probar instalación limpia y actualización desde la última versión en iPhone y iPad, especialmente iPad Air de 11 pulgadas o un simulador equivalente.
3. Completar sin ayuda el flujo: registro o inicio de sesión → consentimiento → objetivo → Mi camino → lección → guardado → cierre de app → reapertura → avance recuperado → Diario. Probar también fallo de red y consentimiento sensible rechazado.
4. Verificar en el backend de producción que las lecciones y las políticas de acceso al progreso están operativas con una cuenta ficticia de revisión. `setup_reviewer.cjs` sólo prepara cuentas en un proyecto de pruebas, no una cuenta de App Review en producción.
5. Preparar nuevas capturas reales del build: Mi camino, ejercicio, avance, Diario y Guía. Retirar las capturas antiguas con “Radar/Matches” como navegación principal o actividades vacías si ya no corresponden a la versión.
6. Revisar la ficha, clasificación por edad, privacidad, enlaces, moderación de contenido generado por usuarios y credenciales de revisión. No ocultar funciones de citas para la revisión ni activarlas después con otro comportamiento.
7. En las notas de App Review, indicar el número de build y la ruta exacta: “Tras iniciar sesión: Mi camino → elegir objetivo → abrir primera actividad → completar → regresar para ver avance; Diario está en la barra inferior”. Adjuntar cuenta y contraseña ficticias mediante el campo seguro de App Store Connect, nunca en este repositorio.

Apple exige versiones completas y acceso de prueba para apps con login: <https://developer.apple.com/app-store/review/guidelines/>. Las notas y adjuntos se envían desde App Store Connect: <https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/reply-to-app-review-messages/>.

## Preparar y distribuir la siguiente beta en TestFlight

**Estado local (23/11/2026):** la compilación web nativa se puede verificar aquí, pero no existe `ios/` en este checkout. `package.json` indica `1.2.1`; esa cifra no confirma la versión ni el número de build configurados en Xcode. El último build rechazado conocido fue `1.0.1 (41)`; comprobar también en App Store Connect si hay builds posteriores antes de elegir el siguiente número. El identificador de la app debe seguir siendo `com.geobooker.lovia`.

1. En la iMac, abrir el proyecto iOS existente y actualizarlo con este código. Ejecutar `bash build-ios.sh`: instala dependencias fijadas, compila los recursos nativos, comprueba el entorno, sincroniza Capacitor y abre Xcode. No ejecutar `npx cap add ios` sobre el proyecto original sin revisar antes su configuración nativa, firma, Apple Sign In y enlaces.
2. En Xcode, revisar `Bundle Identifier`, equipo, firma para distribución, `Version` y `Build`. Elegir un build único y superior al último cargado para esa versión. La compilación de iOS para distribución requiere Xcode 26 o posterior según la tabla actual de Apple. Crear un *Archive* con destino de dispositivo genérico y subirlo desde Organizer a App Store Connect. La subida requiere un rol autorizado. <https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/>
3. Esperar a que App Store Connect procese el build y resolver cualquier aviso de cumplimiento de cifrado. Luego comprobar que aparezca en **TestFlight → Builds** con el número esperado. <https://developer.apple.com/help/app-store-connect/reference/app-uploads/app-build-statuses> y <https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/>
4. Crear un grupo interno, asignar el build y recorrerlo en iPhone y iPad. Para abrirlo a personas externas, crear también un grupo externo, completar la descripción beta, correo de comentarios, contacto, credenciales de demo y “What to Test”; añadir el build y enviarlo a **TestFlight App Review** cuando la interfaz lo solicite. La primera beta externa de una versión pasa por revisión y la aprobación de TestFlight no garantiza la de App Store. <https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers> y <https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information/>

**Texto sugerido para “What to Test”:** “Prueba el registro e inicio de sesión, el consentimiento, Mi camino (elige un objetivo, completa una actividad y comprueba que el avance se conserve tras cerrar y abrir la app), la Guía y Mi Diario. Revisa la navegación y el contenido en iPhone y iPad. Informa cualquier pantalla vacía, error de guardado o problema con la cuenta.”

## Temporada navideña de esta beta

Los adornos están programados del **12 de noviembre de 2026 al 6 de enero de 2027, inclusive, hora de Ciudad de México**. Se conservan el banner, cinco distintivos de la barra inferior, la tarjeta de fin de año en Inicio y la etiqueta de la demo del mapa. El banner lleva a **Mi camino** cuando hay sesión iniciada y habla de las actividades que ya existen. Tras el 6 de enero, se ocultan automáticamente; comprobar en el dispositivo el aspecto real de la beta durante la prueba. La prueba de límites está en `tests/campaignDates.test.mjs`.
