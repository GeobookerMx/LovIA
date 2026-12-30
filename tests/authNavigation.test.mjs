import { test } from 'node:test'
import assert from 'node:assert/strict'
import { safeAuthNext, rememberAuthNext, peekAuthNext, postAuthDestination, finishOnboardingDestination, authLink, markRecoverySession, isRecoverySession, clearRecoverySession } from '../src/lib/authNavigation.ts'
const data = new Map()
globalThis.localStorage = globalThis.sessionStorage = {getItem:k => data.get(k) ?? null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
test('safe internal routes only and no query tokens',()=> {
 assert.equal(safeAuthNext('/modules/ie?token=private'),'/modules/ie')
 for(const v of ['https://evil.example','//evil.example','/\\evil.example','/%2f%2fevil','/home/../login','/home/%2e%2e/login','/login','/auth/callback','/home%0a']) assert.equal(safeAuthNext(v),null,v)
 assert.equal(authLink('/register','/modules/regulation'),'/register?next=%2Fmodules%2Fregulation')
})
test('retains module through login and onboarding then consumes',()=>{
 data.clear(); rememberAuthNext('/modules/ie')
 assert.equal(postAuthDestination(false),'/onboarding')
 assert.equal(peekAuthNext(),'/modules/ie')
 assert.equal(finishOnboardingDestination(),'/modules/ie')
 assert.equal(peekAuthNext(),null)
 rememberAuthNext('/modules/regulation')
 assert.equal(postAuthDestination(true),'/modules/regulation')
 assert.equal(peekAuthNext(),null)
 assert.equal(postAuthDestination(true),'/home')
})
test('admin destination remains behind existing guard and expired intent clears',()=>{
 data.clear(); rememberAuthNext('/admin'); assert.equal(postAuthDestination(false),'/admin')
 data.set('lovia.auth.next.v1',JSON.stringify({next:'/modules/ie',at:Date.now()-31*60_000}))
 assert.equal(peekAuthNext(),null)
})
test('recovery marker is session-bound and expires',()=>{
 data.clear(); markRecoverySession('user-a')
 assert.equal(isRecoverySession('user-a'),true)
 assert.equal(isRecoverySession('user-b'),false)
 clearRecoverySession();assert.equal(isRecoverySession('user-a'),false)
 data.set('lovia.auth.recovery.v1',JSON.stringify({userId:'user-a',at:Date.now()-31*60_000}))
 assert.equal(isRecoverySession('user-a'),false)
})
