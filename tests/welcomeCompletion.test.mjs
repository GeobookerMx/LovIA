import {test} from 'node:test'
import assert from 'node:assert/strict'
import {completeWelcome} from '../src/lib/welcomeCompletion.ts'
import {readFileSync} from 'node:fs'
const source = p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const fake = (options={}) => {
  const calls=[]
  let current=true
  return {calls,ops:{
    isCurrentAccount:()=>current,
    saveGoal:async goal=>{calls.push(['goal',goal]);if(options.goalError)throw Error();if(options.switched)current=false},
    confirmWelcome:async()=>{calls.push(['profile']);if(options.profileError)throw Error()},
  }}
}
test('evita un segundo guardado de una preferencia ya confirmada',async()=>{
 const x=fake();assert.equal(await completeWelcome('care','care',x.ops),'complete');assert.deepEqual(x.calls,[['profile']])
})
test('permite explorar explícitamente sin inventar una preferencia',async()=>{
 const x=fake();assert.equal(await completeWelcome(null,null,x.ops),'complete');assert.deepEqual(x.calls,[['profile']])
})
test('no declara éxito si no se guardó perfil',async()=>{
 const x=fake({profileError:true});assert.equal(await completeWelcome('meet',null,x.ops),'profile_error');assert.deepEqual(x.calls,[['goal','meet'],['profile']])
})
test('sesión cambiada evita escribir el siguiente paso',async()=>{
 const x=fake({switched:true});assert.equal(await completeWelcome('meet',null,x.ops),'session_changed');assert.deepEqual(x.calls,[['goal','meet']])
})
test('si falla preferencia no se marca bienvenida como completada',async()=>{
 const x=fake({goalError:true});assert.equal(await completeWelcome('meet',null,x.ops),'goal_error');assert.deepEqual(x.calls,[['goal','meet']])
})
test('vista mantiene protección legal, carga explícita y etiqueta exacta',()=>{
 assert.match(source('src/components/auth/ProtectedRoute.tsx'),/LegalConsentGate/)
 assert.match(source('src/features/onboarding/OnboardingFlow.tsx'),/Explorar sin elegir un objetivo/)
 assert.match(source('src/features/admin-dashboard/Overview.tsx'),/Inicio pendiente significa que la cuenta existe/)
})
