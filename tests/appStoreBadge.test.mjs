import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicPages, renderPublicPage } from '../scripts/public-pages.mjs'
const read = p => readFileSync(new URL('../'+p, import.meta.url), 'utf8')
const link = 'https://apps.apple.com/mx/app/lovia-i-evolucion-de-parejas/id6761621432'
test('LovIA landing offers an original localized App Store badge ahead of Android', () => {
 const landing = read('src/features/auth/Landing.tsx')
 assert.ok(landing.includes(link))
 assert.ok(landing.includes('/brand/app-store-es-mx.svg'))
 assert.ok(landing.indexOf(link)<landing.indexOf('https://play.google.com/store/apps/details?id=mx.lovia.app'))
 assert.match(read('public/brand/app-store-es-mx.svg'), /Download_on_the_App_Store_Badge_ESMX/)
 assert.match(read('public/brand/app-store-en-us.svg'), /Download_on_the_App_Store_Badge_/)
 assert.ok(read('public/en/index.html').includes('/brand/app-store-en-us.svg'))
})
test('public LovIA guide links point to the verified store listing and localized badge', () => {
 for (const page of publicPages) {
  const html = renderPublicPage(page)
  assert.ok(html.includes(link))
  assert.ok(html.includes('/brand/app-store-'+(page.language==='en'?'en-us':'es-mx')+'.svg'))
 }
})
