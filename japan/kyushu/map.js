const $=s=>document.getElementById(s),esc=v=>String(v??'').replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const dur=m=>(m>=60?Math.floor(m/60)+'시간 ':'')+(m%60||!m?m%60+'분':'')
function ic(k,w=19){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'}
const btn=(a,t,c='',title='')=>'<button type="button" class="'+c+'" data-act="'+a+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+t+'</button>'
const tag=(i)=>'<b class="dot" style="--c:'+colors[i]+'">'+(i+1)+'</b>'
function lodgingLink(q,compact=false){
 const [source,href]=lodgingPage(q)
 return '<a class="lodgingLink" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(q.name+' · '+source+' 바로가기 (새 탭)')+'">'+
 (compact?'':ic('bed',16)+'<span>'+esc(q.name)+'</span>')+
 '<strong>'+(compact?'숙소 보기':source)+'<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg></strong></a>'
}
function itinerary(){return '<div class="layout"><div class="left"><section class="panel" id="list"><div class="bar"><h2>날짜별 일정</h2></div>'+tot.all.map(d=>{
 let i=d.i,h=d.pts.find(p=>p.kind==='hotel'&&p.i===i),open=i===day
 return '<div class="day '+(h?'hasRoom ':'')+(open?'chosen':'')+'" style="--c:'+colors[i]+'">'+btn('day:'+i,tag(i)+'<span class="date">'+date(i)+'</span><span class="course"><b>'+esc(d.title)+'</b>'+(h?'':'<small>'+ic('plane',16)+esc('진에어 '+trip.flight[3]+' · '+trip.flight[4]+' 출발')+'</small>')+'</span><span class="drive"><b>'+d.km+' km</b><small>'+dur(d.min)+'</small></span>'+ic(open?'down':'right',17),'daybtn')+lodgingRow(h,i)+(open?detail(d):'')+'</div>'
 }).join('')+'</section>'+transport()+'</div><section class="panel mapping" id="mapping"><div class="bar"><h2>'+(day<0?'전체 여행 경로':date(day)+' 경로')+'</h2><div class="actions">'+(day>=0?btn('day:-1','전체 경로','light'):'')+btn('layers',ic('gear',18)+'표시','light')+btn('expand',ic('expand',18),'light','지도 크게 보기')+'</div></div><div id="map"></div><div class="legend"><span><b class="sample">1</b>숙박 순서</span><span><b class="spot"></b>방문지</span><span>'+ic('plane',16)+'공항</span>'+btn('fit',ic('focus',17)+'경로 맞춤','plain')+'</div><div class="help">핀은 대략적인 위치입니다. 점선은 추정 경로입니다.</div></section></div>'}
function drawMap(){
 map=L.map('map',{zoomSnap:.1,zoomDelta:.8,attributionControl:false,zoomControl:false,minZoom:7,maxZoom:18,scrollWheelZoom:false})
 L.control.zoom({position:'bottomright'}).addTo(map)
 let layer=L.layerGroup().addTo(map),t=day<0?tot.all:[tot.all[day]],bounds=L.latLngBounds(t.flatMap(d=>d.pts.map(coord)))
 let base=L.imageOverlay('region.webp',[[32.709,130.176],[33.962,131.700]]).addTo(map)
 L.control.attribution({prefix:false}).addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>').addTo(map)
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:vis[3]?7:10,maxZoom:18,opacity:.87}).addTo(map)
 map.refit=()=>{map.invalidateSize();map.fitBounds(bounds,{animate:false,padding:[Math.min(64,$('map').clientWidth*.15),50],maxZoom:15})};map.refit()
 function path(line,c,dash){for(let [weight,color] of [[8,'#fff'],[4.6,c]])L.polyline(line,{weight,color,opacity:.97,interactive:false,dashArray:dash?'6 7':null,smoothFactor:1.25}).addTo(layer)}
 for(const d of t)for(const segment of trip.lines[d.i])path(segment.line,colors[d.i],segment.dash)
 const labels=[[33.26,130.30,'사가'],[33.305,130.395,'구루메'],[33.234,131.61,'오이타'],[33.635,131.27,'나카쓰'],[33.65,130.69,'이즈카'],[33.075,130.448,'오무타'],[33.055,131.37,'구주산'],[33.46,130.84,'후쿠오카현'],[33.095,130.77,'구마모토현'],[32.97,131.56,'오이타현'],[33.77,131.44,'스오나다'],[33.797,130.34,'하카타만']]
 if(day<0&&!vis[3])labels.filter((_,i)=>$('map').clientWidth>500||[2,3,4,5].includes(i)).forEach(([y,x,name])=>L.marker([y,x],{interactive:false,icon:L.divIcon({className:'city',html:name,iconSize:[80,20]})}).addTo(layer))
 const ps=[...new Set(t.flatMap(d=>d.pts))];if(vis[2])ps.push(...trip.places.filter(p=>!p.on&&(day===-1||p.i===day)))
 
 for(let p of ps.sort((a,b)=>rank(b)-rank(a))){
 let h=p.kind==='hotel',a=p.kind==='airport',i=p.i,pt=coord(p)
 if((day<0&&p.id===50)||(h&&!vis[0])||(!a&&!h&&!vis[1]&&p.on))continue
 let text=h?(p.city||'후쿠오카'):a?'기타큐슈공항':({9:'유후인',30:'구마모토',20:'히타',33:'다자이후',22:'오야마댐',23:'다이칸보',46:'아울렛'})[p.id],c=a?'#233e56':!p.on?'#798296':colors[i],big=h||a,z=big?30:day<0?12:24
 let pin=L.marker(pt,{title:p.name,zIndexOffset:rank(p)*1000,icon:L.divIcon({className:'mark',iconSize:[z,z],html:'<span style="background:'+c+'">'+(h?i+1:a?ic('plane',17):day<0?'':!p.on?'+':ic('pin',14))+'</span>'})}).addTo(layer)
 let direction=p.id===9?'bottom':a?'right':h?['top','bottom','right','left','top','top'][i]:i===4?'right':'left'
 if(day<0&&(big||[33,23].includes(p.id)))pin.bindTooltip(esc(text),{permanent:true,direction,offset:direction==='right'?[13,0]:direction==='left'?[-13,0]:[0,direction==='top'?-13:13],className:'maptag '+(big?'':'minor')})
 pin.bindPopup('<strong>'+esc(date(i)+' · '+p.name)+'</strong><p>'+(h?'예약 완료 · '+lodgingLink(p,true):p.on?'방문 예정':'선택 관광지')+'</p>'+link(p.mapUrl,'Google 지도 ↗'))
 pin.pid=p.id
 }
 function rank(p){return p.kind==='airport'?4:p.kind==='hotel'?3:p.on?1:0}
 map.layer=layer
}
const {colors,flight}=trip,icons=trip.icons,coord=p=>[p.y,p.x],lodgingPage=q=>q.link
const byId=new Map(trip.places.map(p=>[p.id,p]))
const tot={all:trip.schedule.map(d=>({...d,pts:d.pts.map(id=>byId.get(id))}))}
const date=i=>trip.schedule[i].date
const link=(href,label)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'
const modal=$('modal')
let day=-1,map,expanded=false,vis=[true,true,false,false],timer
function transport(){
 return '<section class="panel block" id="transport"><div class="bar"><h2>항공 · 렌터카</h2></div><p>'+ic('plane')+'2/4　진에어 '+flight[0]+' · 인천 '+flight[1]+' → 기타큐슈 '+flight[2]+'</p><p>'+ic('plane')+'2/10　진에어 '+flight[3]+' · 기타큐슈 '+flight[4]+' → 인천 '+flight[5]+'</p><p>'+ic('car')+esc(trip.car)+'</p><p class="muted">항공 시간은 예약 내역에서 다시 확인해 주세요.</p></section>'
}
function lodgingRow(h,i){
 if(!h)return ''
 return '<div class="lodgingRow"><span class="bookedMark">예약 완료</span>'+lodgingLink(h)+'</div>'
}
function stayNote(i){
 const notes=[
 '숙소에서 받은 체크인 코드를 미리 확인하세요. '+link('https://hpdsp.jp/resortstay-tsurumi/news/198145','체크인 안내 ↗'),
 '석식과 다음 날 조식 포함','다이칸보는 일요일로 이동했어요. 히타에서 ANNEX·오야마댐 관광 후 숙소로 바로 이동하세요.', '다음 날 조식 포함 · 09:00경 출발 권장. 다이칸보 → 구사센리 → 아소산. 겨울타이어 필수, 결빙·안개·통제 시 전망대와 산 정상은 건너뛰세요. '+link('https://www.pref.kumamoto.jp/site/kenhoku/8335.html','도로 상황')+' · '+link('https://www.aso-volcano.jp/','화구 통제'),
 '호텔 전용 주차장 없음 · 에코로파크 하카타구 스미요시 제3<br>'+link(trip.lotDirections,'주차장 길찾기 ↗')+'　'+link(trip.otherLot,'만차 시 대체 주차장 ↗'),
 '호텔 전용 주차장 없음 · 에코로파크 아사노 제3에서 도보 약 7분<br>'+link('https://www.google.com/maps/search/?api=1&query=エコロパーク北九州浅野第3','주차장 지도 ↗')+'　'+link('https://www.google.com/maps/search/?api=1&query=タイムズ小倉駅新幹線口','타임즈 고쿠라역 신칸센 출구 ↗'),
 '오전에는 주유와 렌터카 반납, 공항 셔틀 이동 시간을 확보하세요.']
 return notes[i]?'<div class="parkCard">'+notes[i]+'</div>':''
}
function detail(d){
 let i=d.i,off=trip.places.filter(q=>!q.on&&q.i===i)
 return '<div class="detail"><div class="line"><b>'+date(i)+' 동선</b>'+btn('showmap',ic('map',16)+'지도 보기','light')+'</div>'+d.pts.map((p,k)=>{
 const l=d.legs[k-1],label=!k?(i?'출발':'렌터카 인수'):p.kind==='hotel'?'숙박':p.kind==='airport'?'공항 도착':'방문'
 return (l?'<div class="leg">'+(l.walk?'도보':'차량')+' '+l.km+' km · '+dur(l.min)+'</div>':'')+'<div class="stop">'+ic(p.kind==='hotel'?'bed':p.kind==='airport'?'plane':'pin',17)+btn('focus:'+p.id,'<span><small>'+label+' '+(k?esc(p.time):'')+'</small>'+esc(p.name)+'</span>','place')+link(p.mapUrl,'지도 ↗')+'</div>'
 }).join('')+stayNote(i)+(off.length?'<details><summary>선택 관광지 '+off.length+'곳</summary>'+off.map(p=>'<p>'+link(p.mapUrl,p.name+' ↗')+'</p>').join('')+'</details>':'')+'</div>'
}
function render(){
 if(map) map.remove()
 $('main').innerHTML=itinerary()
 drawMap()
}
function zoomMap(){
 expanded=!expanded
 $('mapping').classList.toggle('expanded',expanded);document.body.classList.toggle('lock',expanded)
 const b=document.querySelector('[data-act="expand"]')
 b.innerHTML=ic(expanded?'close':'expand')
 b.title=expanded?'지도 닫기':'지도 크게 보기';b.setAttribute('aria-label',b.title)
 map.refit()
}
function layers(){
 modal.innerHTML='<form method="dialog"><div class="bar"><h2>지도 표시 설정</h2>'+btn('close',ic('close',20),'plain','닫기')+'</div><div class="body">'+['숙박 위치','방문 장소','선택 관광지','전체 경로에도 상세 지도 사용'].map((t,i)=>'<label class="check"><input type="checkbox" '+(vis[i]?'checked':'')+'>'+t+'</label>').join('')+'</div><div class="end"><button class="primary">적용</button></div></form>'
 modal.querySelector('form').onsubmit=()=>{vis=Array.from(modal.querySelectorAll('input'),x=>x.checked);map.remove();drawMap();if(expanded)map.refit()}
 modal.showModal()
}
async function share(){
 const url=new URL('./',location.href);if(day>=0)url.hash='day'+(day+1)
 try{
 if(navigator.share)return await navigator.share({title:document.title,url:url.href})
 await navigator.clipboard.writeText(url.href)
 $('toast').textContent='일정 링크를 복사했어요.';$('toast').classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2400)
 }catch(e){if(e.name!=='AbortError')prompt('공유할 일정 링크',url.href)}
}
function selectDay(i){
 day=i
 if(expanded)zoomMap()
 render()
 if(day!==-1)document.querySelector('.chosen').scrollIntoView({block:'start'})
}
function scroll(id){$(id).scrollIntoView({block:'start'})}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [action,id]=b.dataset.act.split(':')
 switch(action){
 case 'share':return share()
 case 'list':return scroll('list')
 case 'showmap':return scroll('mapping')
 case 'flight':return scroll('transport')
 case 'fit':return map.refit()
 case 'day':{
 const i=day===+id?-1:+id
 history.replaceState(null,'',location.pathname+(i<0?'':'#day'+(i+1)))
 selectDay(i)
 if(i<0)scroll(b.closest('.mapping')?'mapping':'list')
 return}
 case 'expand':return zoomMap()
 case 'layers':return layers()
 case 'close':return modal.close()
 case 'focus':{
 const p=byId.get(+id),j=p.kind==='hotel'?0:1
 if(!vis[j]){vis[j]=true;map.remove();drawMap()}
 scroll('mapping');map.setView(coord(p),14,{animate:false})
 map.layer.eachLayer(marker=>{if(marker.pid===p.id)marker.openPopup()})
 }
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded&&!modal.open)zoomMap()})
$('share').innerHTML=ic('share',17)+'공유하기'
$('dates').innerHTML='<span>'+ic('calendar',17)+'2027. 2. 4 (목) – 2. 10 (수)</span><span>6박 7일</span>'
$('summary').innerHTML=[['route','총 이동 거리',trip.km+' km'],['clock','예상 운전 시간',dur(trip.min)],['bed','예약 숙소','6곳'],['plane','왕복 항공','진에어']].map(([k,l,v])=>'<div class="stat"><i>'+ic(k,23)+'</i><span>'+l+'<strong>'+v+'</strong></span></div>').join('')
function openDay(){selectDay(/^#day[1-7]$/.test(location.hash)?Number(location.hash.at(-1))-1:-1)}
window.addEventListener('hashchange',openDay)
openDay()
