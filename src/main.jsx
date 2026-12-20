import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {GlassTabs} from './liquid-glass/glass-tabs'
import {GlassCard} from './liquid-glass/glass-card'
import {GlassButton} from './liquid-glass/glass-button'
import {GlassAccordion,GlassAccordionItem,GlassAccordionTrigger,GlassAccordionContent} from './liquid-glass/glass-accordion'
import {stationNames,minute,chinaNow,automaticMode,departuresFor,upcoming,morningCycle,upcomingCycle} from './schedule'
import {useJourney} from './useJourney'
import {Notes} from './Notes'
import {stationSweep} from './stationSweep'
import {ClockTime} from './ClockTime'
import './style.css'

const optics={
  bendMode:'bezel',bendDepth:.16,refraction:2.1,rimShine:.48,
  dispersion:.23,saturation:1.14,borderColor:'#fff',borderAlpha:.2,borderWidth:1
}
const stations=stationNames.map((label,i)=>({label,value:String(i)}))
const modes=[{value:'auto',label:'自动'},{value:'work',label:'工作日'},{value:'holiday',label:'节假日'}]
const time=t=><ClockTime value={t.padStart(5,'0')}/>
const range=c=><>{time(c.start)} – {time(c.end)}</>

function Routes({trips}){
  return trips.map(({route,kind},i)=><div key={i} className={kind==='jizhong'?'special':''}>{route}</div>)
}

function Details({departures,morning,next,minutes,station}){
  return <GlassAccordion variant="tiles" optics={optics} tint={.62} blur={7}>
      <GlassAccordionItem value="schedule">
        <GlassAccordionTrigger>全天时刻表</GlassAccordionTrigger>
        <GlassAccordionContent>
          {morning && <p>早间循环发车　{range(morning)}</p>}
          {departures.length ? <>
            <p className="text-xs py-3">共 {departures.length} 个发车时间 · 暗灰为已过班次 · 红点为纪忠楼线</p>
            <div className="times">{departures.map(d=><span key={d.time} title={d.trips.map(t=>t.route).join(' / ')}
              className={minute(d.time)<minutes?'past':d.time===next?.time?'current':''}>
              {time(d.time)}{d.trips.some(t=>t.kind==='jizhong')&&<i/>}
              <span className="sr-only">{d.trips.map(t=>t.route).join(' / ')}</span>
              {d.trips.length>1&&<small>双线路</small>}
            </span>)}</div>
            <p className="text-xs py-2">{station===2?'纪忠楼经北门回兰台':'纪忠楼线经北门到纪忠楼'}</p>
          </>:<p>节假日未列纪忠楼班次。</p>}
        </GlassAccordionContent>
      </GlassAccordionItem>
      <GlassAccordionItem value="info">
        <GlassAccordionTrigger>线路与乘车说明</GlassAccordionTrigger>
        <GlassAccordionContent><Notes/></GlassAccordionContent>
      </GlassAccordionItem>
  </GlassAccordion>
}

function Following({later,cycle,remaining}){
  const [open,setOpen]=useState(false)
  const previewCount=4
  const extra=later.length-previewCount
  const expandable=extra>0
  const expanded=expandable&&open
  const title=cycle?'循环时段后':'后续班次'
  function toggle(event){
    const card=event.currentTarget
    if(expanded&&card.getBoundingClientRect().top<0){
      card.scrollIntoView({block:'start'})
    }
    setOpen(!expanded)
  }
  const interaction=expandable?{
    role:'button',tabIndex:0,'aria-expanded':expanded,
    'aria-label':title+(expanded?'，收起':'，展开其余 '+extra+' 班'),
    onClick:toggle,
    onKeyDown:event=>{
      if(event.key==='Enter'||event.key===' '){
        event.preventDefault()
        if(!event.repeat) toggle(event)
      }
    }
  }:{}
  const row=d=><div key={d.time} className="row">
    <strong>{time(d.time)}</strong>
    <div><Routes trips={d.trips}/></div>
    <span>{remaining(d)} min</span>
  </div>
  return <GlassCard optics={optics} tint={.57} blur={10} className="following rounded-[26px]" {...interaction}>
    <h2>{title}
      {expandable&&<small aria-hidden="true">{expanded?'收起':'还有 '+extra+' 班'}
        <svg width="14" height="14" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </small>}
    </h2>
    <div className="departures">{later.slice(0,previewCount).map(row)}</div>
    {expandable&&<div className="more" aria-hidden={!expanded}>
      <div><div className="departures">{later.slice(previewCount).map(row)}</div></div>
    </div>}
    {!later.length&&<p>今天没有更多班次。</p>}
  </GlassCard>
}

function App(){
  const journey=useJourney()
  const {station,origin,preference,choose,nearby}=journey
  const [now,setNow]=useState(()=>chinaNow())
  useEffect(()=>{
    const tick=()=>setNow(chinaNow())
    const timer=setInterval(tick,1000)
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
  },[])
  const mode=preference==='auto'?automaticMode(now.day,now.date):preference
  const day=mode==='work'?'工作日':'节假日'
  const minutes=Math.floor(now.minutes)
  const departures=departuresFor(mode,station)
  const future=upcoming(mode,station,now.minutes)
  const next=future[0],cycle=upcomingCycle(mode,station,now.minutes)
  const later=future.slice(cycle?0:1)
  const remaining=d=>Math.max(0,minute(d.time)-minutes)
  const evening=mode==='work'?1185:1175
  const late=station===0&&next&&minute(next.time)>=evening&&minute(next.time)<=evening+120
  return <>
    <main>
      <header>
        <h1>
          <GlassButton asChild material="tinted" className="logo rounded-full">
            <a href="./" aria-label="兰台 · 下一班首页">
              <svg aria-hidden="true" viewBox="0 0 64 64" fill="none">
                <path d="M18 46 46 18M19 18h27v27" stroke="white" strokeWidth="6"/>
              </svg>
            </a>
          </GlassButton>
          兰台 · 下一班
        </h1>
        <div className="meta">
          <span>{now.date.slice(5).replace('.',' 月 ')} 日　周{'日一二三四五六'[now.day]}</span>
          <div aria-label="北京时间"><ClockTime value={[now.hour,now.min,now.sec].map(timeDigit).join(':')}/></div>
        </div>
      </header>
      <section aria-labelledby="station-heading">
        <h2 id="station-heading">从哪里出发？{nearby&&<small>附近 · {origin}</small>}</h2>
        <div className="stations">
          {stations.map(({label,value})=>{
            const selected=String(station)===value
            return <GlassButton key={value} aria-pressed={selected} onClick={event=>choose(value,commit=>stationSweep(event.currentTarget,commit))}
              material={selected?'tinted':'clear'} tint={.65} className="station rounded-[22px]">
              {label}
            </GlassButton>
          })}
        </div>
      </section>
      <div className="calendar">
        <GlassTabs aria-label="选择时刻表" options={modes} value={preference}
          onValueChange={journey.changeMode} className="switcher" size="lg"/>
        <span aria-live="polite">{preference==='auto'?'今日':'已选'} · {day}</span>
      </div>
      <div className="dashboard">
        <GlassCard optics={optics} tint={.48} blur={10} className="departure rounded-[28px]" aria-live="polite">
          <div className="when">
            <h2>{origin}发车{cycle?' · 早间段':next?' · 下一班':''}</h2>
            <div className={cycle||!next?'message':'digits'}>{cycle?'循环发车':next?time(next.time):departures.length?'今日已结束':'未列班次'}</div>
          </div>
          {(cycle||next)&&<div className="count">
            <span>{cycle?(cycle.active?'正在循环':'循环时段'):remaining(next)?'距发车还有':'即将发车'}</span>
            <strong className={cycle?'range':'minutes'}>{cycle?range(cycle):<>{remaining(next)} <small>min</small></>}</strong>
          </div>}
          <div className="route">{cycle?cycle.route:next?<Routes trips={next.trips}/>:departures.length?'请查看明日时刻表':'节假日未提供纪忠楼发车时间'}</div>
          {late&&<p className="col-span-full text-xs">南师附中下课时段，发车时间可能浮动。</p>}
        </GlassCard>
        <Following key={station+'-'+preference+'-'+now.date} {...{later,cycle,remaining}}/>
      </div>
      <Details {...{departures,next,minutes,station}} morning={morningCycle(mode,station)}/>
    </main>
  </>
}
const timeDigit=n=>String(n).padStart(2,'0')
createRoot(document.getElementById('root')).render(<App/>)
