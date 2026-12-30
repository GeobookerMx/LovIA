# LovIA: descubrimiento público y enlaces a módulos — 2026-12-27

## Web
Amplía páginas abiertas en /recursos (ES) y /en/resources (EN), no cambia módulos privados, sesiones, OAuth ni analítica. En inglés se aclara que la app interactiva sigue en español. Cada URL tiene canonical recíproco, sitemap y reglas Netlify anteriores al fallback SPA; usa las pruebas `npm run test:seo`. Las páginas no recopilan respuestas; referencias académicas no son avales ni validaciones de LovIA. No se publica ningún cambio en tiendas mediante este branch.

## Android App Links: pendiente de datos reales de firma
- `android/app/build.gradle` declara applicationId `mx.lovia.app`, igual a Google Play. El viejo assetlinks JSON utilizaba el ID iOS y placeholders. Ahora contiene [] (no concede asociación ni simula verificación). Antes de producción, comparar el archivo live y conservar cualquier asociación legítima que ya exista; no sobrescribir un certificado válido.
- Obtener SHA-256 del **certificado de firma de la aplicación** en Play Console > Integridad de la app, no clave de carga, comprobar package del APK/AAB. Publicar HTTPS /.well-known/assetlinks.json con una declaración delegate_permission/common.handle_all_urls, namespace android_app, package_name mx.lovia.app y SHA-256 real. No agregar filtros HTTPS hasta verificar dominio y credenciales; preservar lovia://auth/callback OAuth.
- Añadir intent-filter autoVerify para HTTPS lovia.com.mx limitado a /recursos/ y /en/resources/; manejar appUrlOpen/cold start con tabla de slugs permitidos (regulation, ie, cnv, attachment, sexuality), no URLs arbitrarias o rutas privadas. Probar `adb shell pm verify-app-links --re-verify mx.lovia.app`, `adb shell pm get-app-links mx.lovia.app` y apertura desde otro navegador con el **build firmado**; prueba instalada/no instalada, cierre y reanudación.

## iOS Universal Links: pendiente de equipo y firma
Confirmar Team ID y bundle del build publicado (ficha Apple ID 6761621432; configuración fuente com.geobooker.lovia). Configurar entitlement Associated Domains applinks:lovia.com.mx, perfil firmado, /.well-known/apple-app-site-association sin extensión ni redirecciones, appID con Team ID y bundle reales y componentes limitados a rutas públicas. No inventar Team ID ni añadir AASA placeholder; conservar OAuth. Probar en iOS firmado: enlaces desde Notas, cold start, sesión cerrada, retorno al módulo y fallback web.

Referencias oficiales: [Apple](https://developer.apple.com/documentation/xcode/supporting-associated-domains), [Android](https://developer.android.com/training/app-links/about), [Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

## ASO
Ficha mexicana iOS: revisar subtítulo/idioma en App Store Connect; posible subtítulo ES “Construye relaciones sanas”, EN “Build healthier relationships”. Unificar descripción y creatividades alrededor de vínculos reales, reflexión, comunicación y ejercicios, sin prometer diagnósticos/compatibilidad; probar Product Page Optimization y Store Listing Experiments tras recibir tráfico suficiente. Verificar la clasificación de edad IARC/Play respecto de iOS 18+. Mantener locales coherentes y pedir reseñas tras experiencia útil, sin incentivos. No se han cambiado fichas ni solicitado reseñas.

## Antes de publicar
Probar rutas HTML limpias, sitemap, enlaces, pantalla pequeña, ambos botones de tienda, login real y retorno al módulo (ProtectedRoute actual envía a /login sin conservar destino; no se modificó aquí). Enviar sitemap a Search Console tras despliegue autorizado; inspeccionar URLs e indexación. No prometer App Links hasta verificar en dispositivos reales. No agregar diario/perfiles, resultados psicométricos, datos sensibles ni calificaciones a sitemap.
