import {useState,useEffect,useRef} from 'react'
import {locateStation} from './location.js'
import {stationNames} from './schedule.js'

function saved(key, options) {
  try {
    const value = localStorage.getItem(key)
    if(options.includes(value)) return value
  } catch {}
  return options[0]
}
function remember(key,value) {
  try { localStorage.setItem(key,String(value)) } catch {}
}

export function useJourney() {
  const [station,setStation] = useState(()=>Number(saved('lantai-direction',['0','1','2'])))
  const [preference,setPreference] = useState(()=>saved('lantai-mode',['auto','work','holiday']))
  const [nearby,setNearby] = useState(false)
  const manual = useRef(false)
  function choose(value) {
    manual.current = true
    setNearby(false)
    setStation(Number(value))
    remember('lantai-direction',value)
  }
  function changeMode(value) {
    setPreference(value)
    remember('lantai-mode',value)
  }
  useEffect(()=>{
    if(!window.isSecureContext || !navigator.geolocation) return
    let active = true
    locateStation(navigator.geolocation).then(result=>{
      if(!active || manual.current || result.status!=='selected') return
      setStation(result.station)
      remember('lantai-direction',result.station)
      setNearby(true)
    }).catch(()=>{})
    return ()=>{ active = false }
  },[])
  return {station,origin:stationNames[station],nearby,choose,preference,changeMode}
}
