# LovIA · Academia, acceso y privacidad

**Entorno:** exclusivamente GeobookerMx/LovIA y Supabase nbpidjpkanwynlhdxowx. Base revisada: 2b011c06e9111dbd3fc97a33148576708451b119. El paquete contiene código y migraciones, no credenciales, datos de usuarios ni binarios firmados. A 26/12/2026 CDMX no se pudo subir una rama: GitHub App devuelve 403 porque LovIA no está seleccionada en la instalación.

## Cambios
- Academia: siete módulos, 35 lecciones originales en español, prácticas, referencias verificadas, tiempos estimados, sin porcentajes de eficacia no sustentados. Conserva los 11 IDs antiguos y no modifica respuestas ni avances. Dos nuevos recorridos: conflictos y reparación; compatibilidad y proyecto de vida.
- Editor en /admin/content: gestionar lecciones, fuentes y enlaces, guardar borradores, publicar/retirar sin borrar avances. Las rutas de usuario filtran publicaciones. El RPC administrativo devuelve exclusivamente agregados de cuentas, onboarding, acceso, analítica consentida y avance; no devuelve datos individuales.
- Biblioteca: 14 nuevas guías públicas (7 temas, ES/EN), sitemap/canonical/hreflang y ambos accesos a tiendas. Los módulos privados siguen fuera del sitemap. Los enlaces abren la web y conservan destino tras login/onboarding; los enlaces universales de apps requieren certificados reales y builds firmados. El archivo de asociación anterior tenía identificador incorrecto y marcadores no válidos; se reemplaza por un arreglo vacío, no se promete asociación activa.
- Login: conserva destino interno seguro con TTL, correo confirmado y recuperación vinculada a callback/sesión, manejo de errores Google/Apple, callbacks nativos. Los parámetros de proveedor y secretos permanecen intactos. La cuenta real y el intercambio de credenciales aún requieren prueba de dispositivo.
- Privacidad: nuevos eventos analíticos sólo para cuenta autenticada propia con opt-in explícito del servidor, sin propiedades sensibles y sin escritura anónima. Texto de reflexiones opcional y sujeto al consentimiento vigente; progreso sin texto sigue permitido. Lectura/borrado de datos propios se mantienen. Los clientes antiguos sin consentimiento pueden recibir denegación de nuevas escrituras sensibles, por lo que debe comunicarse actualización.

- Insignia original de descarga App Store de Apple Marketing Tools (ES-MX y EN-US), sin alterar el SVG, visible en portada y guías; enlace a la ficha oficial ID 6761621432. Se mantiene Google Play. Verificado el 29/12/2026. No desplegado aún.

## Pruebas
- 51/51 pruebas Node: SEO, RLS, privacidad, autenticación, editor/semilla SQL, enlaces y consentimiento.
- Build web y native de staging (configuración ficticia de prueba, sin credenciales reales). No se ejecutaron builds firmados, App Store/Play Console ni un test real con cuentas.
- La producción actual respondió 302 a Google y Apple para redirección web y esquema nativo; sólo demuestra inicio de OAuth, no sesión final.

## Secuencia de release
1. Propietario agrega únicamente LovIA en GitHub App y verifica permiso de escritura. No abrir PR que cree una rama de base de datos de pago innecesaria.
2. Verificar main sigue en 2b011c0 o rebasar y volver a probar. Verificar proyecto exacto en Supabase y Netlify. Resguardar tablas de catálogo público de módulos/lecciones antes de cambios; no leer ni copiar respuestas personales. Revisar versiones presentes y políticas.
3. Subir rama de revisión y comprobar compilación con variables autorizadas. No publicar si falta un prerequisito. Aplicar ambas migraciones aditivas únicamente junto con el frontend: primero Academia, luego privacidad/analytics; si el conector asigna otra versión, alinear nombres y referencias de tests en Git. Las apps antiguas pueden ver el contenido nuevo pero no tendrán el editor/links y nuevas validaciones de texto. No editar configuración OAuth sin evidencia.
4. Avanzar main sin fuerza, esperar Netlify y verificar assets públicos, las 14 páginas, sitemap y acceso de invitado. Confirmar vistas agregadas admin, RLS y ausencia de datos de prueba. No inventar registros.
5. Hacer pruebas con cuentas autorizadas: correo/confirmación/recuperación, Google y Apple, retorno a /modules/:id, onboarding, reflexión sin consentimiento, activar/desactivar analítica. Verificar mx.lovia.app Android y bundle iOS real, certificados Play Signing, Associated Domains/AASA y firmar builds para TestFlight/Play interno antes de anunciar disponibilidad móvil. No realizar publicación en tiendas sin completar pruebas y seguir controles de sus cuentas.

**Rollback web:** revertir commit si es necesario. No eliminar tablas/columnas con datos; pausar publicación de contenidos mediante editor, restaurar catálogo editorial desde respaldo si autorizado y evaluar impacto de revertir políticas. Proteger datos personales y no recargar migraciones históricas.
