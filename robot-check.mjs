import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const targets=await fetch('http://127.0.0.1:9437/json').then(r=>r.json())
const ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let id=0
function run(method,params={}){return new Promise(resolve=>{
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)resolve(m.result);else if(m.method==='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception?.description?.slice(0,180))}
 ws.send(JSON.stringify({id:++id,method,params}))
})}
await run('Runtime.enable')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const evaluate=async expression=>(await run('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
const size=width=>run('Emulation.setDeviceMetricsOverride',{width,height:width>1600?1080:850,deviceScaleFactor:1,mobile:false})
await size(1366)
await run('Page.navigate',{url:pathToFileURL('index.html').href})
const snap=async (x,width)=>fs.writeFileSync('nav'+x+'.png',Buffer.from((await run('Page.captureScreenshot',{clip:{x:0,y:await evaluate("scrollY"),width,height:width>1600?1080:850,scale:width>1600?.43:.6}})).data,'base64'))
await sleep(4200)
const go=async y=>{await evaluate('scrollTo({top:'+y+',behavior:"instant"})');await sleep(120)}
for(const width of [1366,1920,1001,1152,390,320]){
 await size(width)
 await go(0)
 await sleep(520)
 console.log(width,await evaluate("[document.body.scrollWidth,bar.firstChild.scrollWidth-bar.firstChild.clientWidth,document.querySelector('.intro h1').scrollWidth-document.querySelector('.intro h1').clientWidth,document.querySelector('.art').className]"))
 if(width===1366||width===390)await snap(width,width)
 if(width>1000){
 await go(await evaluate("document.querySelector('.hero').getBoundingClientRect().top-90"))
 await sleep(520)
 await snap(width+'hero',width)
 }else{
 await evaluate("menu.click()")
 await sleep(400)
 await snap(width+'menu',width)
 }
 if([1920,390].includes(width)){
 await evaluate("links[1].click()")
 await sleep(1600)
 await snap(width+'courses',width)
 console.log(await evaluate("[scrollY,selectedLink.hash,topLink.className,nav.className]"))
 console.log('chat',await evaluate("ask.click();getComputedStyle(topLink).display"))
 await evaluate("dismiss.click();topLink.click()")
 await sleep(1300)
 console.log('top',await evaluate("[scrollY,selectedLink.hash]"))
 }
}
ws.send(JSON.stringify({id:++id,method:'Browser.close'}))
