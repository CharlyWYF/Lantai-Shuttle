import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {act,createElement} from 'react'
import {createRoot} from 'react-dom/client'
import {stationLocations} from '../src/location.js'
import {useJourney} from '../src/useJourney.js'

function app(t,{savedStation,secure=true,geolocation=true}={}){
  const {window}=new JSDOM('<main></main>',{url:'https://example.org'})
  let success,failure,requests=0,state
  window.isSecureContext=secure
  if(geolocation) window.navigator.geolocation={getCurrentPosition(ok,error){requests++;success=ok;failure=error}}
  const globals={window,document:window.document,navigator:window.navigator,localStorage:window.localStorage,IS_REACT_ACT_ENVIRONMENT:true}
  const previous=Object.getOwnPropertyDescriptors(globalThis)
  for(const [key,value] of Object.entries(globals)) Object.defineProperty(globalThis,key,{value,configurable:true})
  if(savedStation!==undefined) localStorage.setItem('lantai-direction',savedStation)
  function Probe(){
    state=useJourney()
    return createElement('div',null,state.origin+'发车')
  }
  const root=createRoot(document.querySelector('main'))
  act(()=>root.render(createElement(Probe)))
  t.after(()=>{
    act(()=>root.unmount())
    window.close()
    for(const key of Object.keys(globals)) {
      if(previous[key]) Object.defineProperty(globalThis,key,previous[key])
      else delete globalThis[key]
    }
  })
  return {
    get state(){return state},requests,
    text:()=>document.body.textContent,
    select:value=>act(()=>state.choose(value)),
    success:i=>act(async()=>success({coords:{...stationLocations[i],accuracy:15}})),
    failure:code=>act(async()=>failure({code}))
  }
}

test('nearby station updates displayed origin and saved choice',async t=>{
  const ui=app(t)
  assert.equal(ui.requests,1)
  await ui.success(2)
  assert.equal(ui.text(),'纪忠楼发车')
  assert.equal(ui.state.station,2)
  assert.equal(ui.state.nearby,true)
  assert.equal(localStorage.getItem('lantai-direction'),'2')
})
test('manual station selection wins over late GPS',async t=>{
  const ui=app(t)
  ui.select('1')
  await ui.success(0)
  assert.equal(ui.text(),'北门发车')
  assert.equal(ui.state.nearby,false)
  assert.equal(localStorage.getItem('lantai-direction'),'1')
})
for(const code of [1,2,3]) test('preserve station on GPS error '+code,async t=>{
  const ui=app(t,{savedStation:1})
  await ui.failure(code)
  assert.equal(ui.text(),'北门发车')
  assert.equal(ui.state.nearby,false)
  assert.equal(ui.requests,1)
})
for(const options of [{secure:false},{geolocation:false}]) test('skip GPS '+JSON.stringify(options),t=>{
  const ui=app(t,{...options,savedStation:2})
  assert.equal(ui.requests,0)
  assert.equal(ui.text(),'纪忠楼发车')
})

test('pending station transition supersedes GPS and ignores stale callbacks',async t=>{
  const ui=app(t)
  let first,second
  ui.state.choose('1',commit=>{first=commit})
  await ui.success(2)
  assert.equal(ui.state.nearby,false)
  ui.state.choose('0',commit=>{second=commit})
  act(()=>{second();first()})
  assert.equal(ui.state.station,0)
  assert.equal(localStorage.getItem('lantai-direction'),'0')
})
