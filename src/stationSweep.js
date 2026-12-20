import {flushSync} from 'react-dom'
import {sweepFrom,sweepPage} from './liquid-glass/glass-sweep'

const colors=['#871322','#e33324','#ff8266','#ffe4d6']

// The same center wave as GlassActionButton, without an artificial deployment delay.
export function stationSweep(button,commit){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return commit()
  const origin=sweepFrom(button,'center')
  const change=()=>flushSync(commit)
  try{
    if(sweepPage({...origin,under:null,colors,work:Promise.resolve(),change})) return
  }catch(error){
    console.warn('Station wave unavailable',error)
  }
  commit()
  // Older WebViews may lack WebGL2 or View Transitions.
  if(!Element.prototype.animate || document.querySelector('[data-sweep]')) return
  const {x,y}=origin.at
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
  const ring=document.createElement('div')
  ring.setAttribute('aria-hidden','true')
  ring.className='station-wave'
  Object.assign(ring.style,{left:x+'px',top:y+'px',width:radius*2+'px',height:radius*2+'px'})
  document.body.append(ring)
  const animation=ring.animate([
    {transform:'translate(-50%,-50%) scale(.025)',opacity:0},
    {opacity:.82,offset:.14},
    {transform:'translate(-50%,-50%) scale(1.15)',opacity:0}
  ],{duration:950,easing:'cubic-bezier(.18,.55,.38,1)'})
  animation.finished.then(()=>ring.remove(),()=>ring.remove())
}
