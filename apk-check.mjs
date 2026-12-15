import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const apk='EVOLVE.apk'
const entries=execFileSync('tar.exe',['-tf',apk],{encoding:'utf8'}).split(/\r?\n/).filter(x=>x.startsWith('assets/'))
const files={}
for(let name of entries){
 const path=name.slice(7)
 const data=execFileSync('tar.exe',['-xOf',apk,name])
 assert.deepEqual(data,fs.readFileSync('dist/'+path))
 files['/'+path]=data
}
console.log('APK payload matches dist',entries.length)
const b=await chromium.launch({channel:'msedge'})
try{
const c=await b.newContext({viewport:{width:390,height:850},isMobile:true,hasTouch:true,timezoneId:'America/Los_Angeles'})
const p=await c.newPage()
const errors=[],outside=[]
p.on('pageerror',x=>errors.push(x))
await p.addInitScript(()=>{window.EvolveAndroid={allowed:()=>true,remind:(x,y)=>window.reminder=y}})
await p.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.hostname!=='appassets.androidplatform.net'){outside.push(u.hostname);return r.abort()}
 const file=u.pathname==='/'?'/index.html':u.pathname
 return r.fulfill({body:files[file],contentType:({js:'application/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml',webmanifest:'application/manifest+json',png:'image/png'})[file.split('.').pop()]})
})
p.setDefaultTimeout(6000)
await p.clock.setFixedTime(new Date('2026-12-12T18:29:00Z'))
await p.goto('https://appassets.androidplatform.net/#Home')
const has=async x=>p.getByText(x,{exact:false}).first().waitFor(),click=async name=>p.getByRole('button',{name,exact:true}).first().click()
await has('Saturday, December 12')
await p.clock.setFixedTime(new Date('2026-12-12T18:31:00Z'))
await p.reload()
await has('Sunday, December 13')
await has('Solve five Python')
for(const [mode,budget] of Object.entries({College:60,Holiday:180,Weekend:240,Examination:60,Placement:60,Content:180,Custom:14})){
 await p.locator('.between button').first().click()
 await p.locator('select').first().selectOption(mode)
 if(mode==='Custom')await p.getByLabel('Available',{exact:true}).fill('14')
 await click('Save')
 await has(mode+' Mode')
 await click('Missions')
 const times=await p.locator('.row .grow small').allTextContents()
 const total=times.reduce((n,t)=>n+Number(t.match(/(\d+) min/)?.[1]||0),0)
 console.log(mode,total,'/',budget-5)
 assert(total<=budget-5&& (mode==='Custom'||total>0))
 await click('Home')
}
await click('Reminders');await click('Test reminder')
assert.equal(await p.evaluate(()=>window.reminder),'Missions')
await click('Close');await click('Missions');await click('Edit evidence')
await p.getByLabel('Evidence',{exact:true}).fill('Isolated test fixture')
await click('Save')
p.on('dialog',x=>x.accept())
await click('Claim once');await has('Completed');await click('Home');await has('50 / 238 XP')
await p.reload();await has('50 / 238 XP')
assert.deepEqual(errors,[])
assert.deepEqual(outside,[])
console.log('Packaged web UI, Kolkata rollover, all modes, simulated notification bridge and 150 XP claim passed')
await c.close()
}finally{await b.close()}