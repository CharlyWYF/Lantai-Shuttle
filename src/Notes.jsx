import {ClockTime} from './ClockTime'
import {special,calendars} from './schedule.js'
import {GlassButton} from './liquid-glass/glass-button'
export function Notes(){return <div className="notes"><h3>工作日 · 纪忠楼线路</h3><p>兰台 → 北门 → 文学院 → 纪忠楼。以下为兰台发车时间；同一时间若有两条线路，将分别标注。</p><div className="special-times">{special[0].map(t=><ClockTime key={t} value={t}/>)}</div><p>纪忠楼 → 文学院 → 北门 → 兰台。以下为纪忠楼发车时间。</p><div className="special-times">{special[1].map(t=><ClockTime key={t} value={t}/>)}</div><h3>早高峰</h3><p>工作日兰台出发 <ClockTime value="7:20"/>–<ClockTime value="9:40"/> 循环发车，纪忠楼回兰台 <ClockTime value="7:30"/>–<ClockTime value="9:50"/> 循环发车，均途经北门。早间段统一显示“循环发车”。</p><h3>节假日与晚间</h3><p>节假日兰台出发 <ClockTime value="7:40"/> 班标注经纪忠楼。工作日 <ClockTime value="19:45"/>–<ClockTime value="21:45"/>、节假日 <ClockTime value="19:35"/>–<ClockTime value="21:35"/>，南师附中下课，兰台回北门时间存在不确定性。</p><p>“北门”指原表的北门转盘。自动模式已包含 {Object.keys(calendars).join("、")} 年法定节假日与调休；其他年份按周一至周五／周末判断。学校特殊安排请手动选择对应时刻表。</p>
<div className="flex flex-wrap gap-2">
  {Object.entries(calendars).map(([year,calendar])=>
    <GlassButton key={year} asChild size="sm"><a href={calendar.source} target="_blank" rel="noopener">{year} 年假日依据 ↗</a></GlassButton>
  )}
</div>
<GlassButton asChild><a className="source-link" href="timetable.jpg" target="_blank" rel="noopener">查看原始时刻表 ↗</a></GlassButton></div>}
