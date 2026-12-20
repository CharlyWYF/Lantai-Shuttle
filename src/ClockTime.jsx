// Keep machine-readable times intact while spacing only the separators.
export function ClockTime({value}){
  const [hour,minute,second]=value.split(':')
  return <time className="clock-time" dateTime={value.padStart(5,'0')}>
    {hour}<span>:</span>{minute}{second&&<><span>:</span>{second}</>}
  </time>
}
