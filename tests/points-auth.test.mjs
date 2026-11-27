import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
registerHooks({resolve(specifier,context,next){if(specifier==='cloudflare:workers')return {url:'test:cloudflare',shortCircuit:true};return next(specifier,context);},load(url,context,next){if(url==='test:cloudflare')return {format:'module',source:'export const env = globalThis.__testCloudflareEnv;',shortCircuit:true};return next(url,context);}});
import worker from '../dist/server/index.js';

test('test login, persistent weighted points, replay protection and isolated vouchers', async () => {
  const sql = new DatabaseSync(':memory:');
  for (const file of readdirSync(new URL('../drizzle/', import.meta.url)).filter(f=>f.endsWith('.sql')).sort()) sql.exec(readFileSync(new URL('../drizzle/'+file, import.meta.url),'utf8'));
  function prepare(query, args=[]) {
    return { bind: (...values)=>prepare(query, values),
      first: async()=>sql.prepare(query).get(...args) ?? null,
      all: async()=>({results: sql.prepare(query).all(...args)}),
      run: async()=>({success:true,meta:sql.prepare(query).run(...args)}) };
  }
  const DB = {prepare, batch: async statements=>{sql.exec('BEGIN');try {const results=[];for(const s of statements)results.push(await s.run());sql.exec('COMMIT');return results;}catch(e){sql.exec('ROLLBACK');throw e;}}};
  const env={DB,TEST_LOGIN_HASH:createHash('sha256').update('local-test-password').digest('hex'),TEST_SESSION_SECRET:'local-secret-not-production',ASSETS:{fetch:async()=>new Response('',{status:404})}};
  globalThis.__testCloudflareEnv=env;
  const ctx={waitUntil(){},passThroughOnException(){}};
  let cookie='';
  async function call(path,body,extra={}) {return worker.fetch(new Request('https://test'+path,{method:body?'POST':'GET',headers:{origin:'https://test',cookie,'content-type':'application/json',...extra},...(body?{body:JSON.stringify(body)}:{})}),env,ctx);}
  assert.equal((await call('/api/puanlar')).status,401);
  assert.equal((await call('/api/hesap/giris',{email:'test@kampus.example',password:'wrong'})).status,401);
  const login=await call('/api/hesap/giris',{email:'test@kampus.example',password:'local-test-password'});
  assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];
  assert.match(login.headers.get('set-cookie'),/HttpOnly/);
  let state=await (await call('/api/puanlar')).json();assert.equal(state.balance,0,JSON.stringify(state));assert.equal(state.isTest,true);
  for(const [projectId,expected] of [['orientation',800],['environment',2000],['mentoring',3600]]) {
    assert.equal((await call('/api/puanlar',{action:'test-complete',projectId})).status,200);
    assert.equal((await call('/api/puanlar',{action:'test-complete',projectId})).status,200);
    assert.equal((await (await call('/api/puanlar')).json()).balance,expected);
  }
  assert.equal((await call('/api/puanlar',{action:'claim',rewardId:'gym'})).status,200);
  assert.equal((await call('/api/puanlar',{action:'claim',rewardId:'gym'})).status,200);
  state=await (await call('/api/puanlar')).json();assert.equal(state.balance,100);assert.equal(state.claims.length,1);assert.match(state.claims[0].kupon_kodu,/^TEST-/);
  assert.equal((await call('/api/puanlar',{action:'claim',rewardId:'padel'})).status,409);
  assert.equal((await call('/api/etkinlikler',{name:'forbidden'})).status,410);
  cookie+='tampered';assert.equal((await call('/api/puanlar')).status,401);
  sql.close();
});
