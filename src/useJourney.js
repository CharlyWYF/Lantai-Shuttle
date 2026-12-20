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
  const manual = useRef(0)
  function choose(value,transition) {
    // Reserve the choice now so GPS and older animation callbacks cannot overwrite it.
    const request=++manual.current
    const commit=()=>{
      if(request!==manual.current) return
      setNearby(false)
      setStation(Number(value))
      remember('lantai-direction',value)
    }
    if(transition) transition(commit)
    else commit()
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
