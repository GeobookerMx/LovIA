import test from 'node:test'
import assert from 'node:assert/strict'
import { parseAcademySources,safeAcademyUrl,reflectionForSave,PUBLIC_MODULE_RESOURCES } from '../src/lib/academyContent.ts'
test('lesson links are HTTPS-only and sources are rendered as structured data',()=>{
 assert.equal(safeAcademyUrl('javascript:alert(1)'),null)
 assert.equal(safeAcademyUrl('https://me:password@example.org'),null)
 assert.equal(safeAcademyUrl('http://example.org'),null)
 assert.equal(parseAcademySources([{label:'Fuente',url:'https://doi.org/10.1/example'},{label:'bad',url:'javascript:alert(1)'}]).length,1)
 assert.equal(Object.keys(PUBLIC_MODULE_RESOURCES).length,7)
})
test('private reflection is optional and consent is required to send text',()=>{
 assert.equal(reflectionForSave(false,'reflection','respuesta privada'),null)
 assert.equal(reflectionForSave(true,'article','respuesta privada'),null)
 assert.equal(reflectionForSave(true,'reflection','  '),null)
 assert.equal(reflectionForSave(true,'reflection','  hola  '),'hola')
})
