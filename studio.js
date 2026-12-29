const E=Dimension
const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const on=(id,value)=>$(id).classList.toggle('on',value)
const lens=Lens($('sky'))
let game=false,center,spin=false,auto=false
const select=(ids,id)=>ids.forEach(k=>on(k,id===k))
const names={Cube:'Tesseract',Cross:'16-cell',p24:'24-cell'}
let name,solid,cut
function reset(){
    cut=spin=false
    $('depth').value=40
    $('height').value=0
    setAngles([0,0,0,0,0,0])
    choose('Cube')
}
function setAngles(a){
    E.planes.forEach((p,i)=>$(p).value=a[i])
}
function choose(k){
    name=k
    solid=E.poly(k==='p24'?'24':k)
    show()
}
const message=t=>text('status',t)
function show(){
    const a=E.planes.map(k=>{
        text('out'+k,$(k).value+'°')
        return +$(k).value
    })
    const d=$('depth').value/10,h=$('height').value/10
    const [v,e]=lens.shape(solid,a,d,cut?h:null)
    text('title',names[name])
    text('over',cut?'Section  /  W = '+h.toFixed(1):'Perspective  /  4D → 3D')
    text('vertices',v)
    text('edges',e)
    text('faces',solid.faces.length)
    text('level',h.toFixed(1))
    text('distance',d.toFixed(1))
    select(Object.keys(names),name)
    select(['slice','shadow'],cut?'slice':'shadow')
    $('eye').hidden=cut
    $('plane').hidden=!cut
    text('spin',spin?'Pause':'Spin')
    message(v?'':'Empty section · Slide back toward W = 0')
    key(cut?{Section:'#62f7bf'}:{Far:'#54dcff',Connecting:'#bc97ff',Near:'#ff79aa'})
}
function key(colors){
    $('legend').replaceChildren()
    for(const k in colors){
        const b=document.createElement('b')
        b.textContent=k
        b.style.color=colors[k]
        $('legend').append(b)
    }
}
for(const k in names)$(k).onclick=()=>choose(k)
$('slice').onclick=()=>{cut=true;show()}
$('shadow').onclick=()=>{cut=false;show()}
$('tilt').onclick=()=>{
    spin=false
    setAngles([0,0,0,40,31,24])
    show()
}
$('spin').onclick=()=>{spin=!spin;show()}
for(const k of [...E.planes,'height','depth'])
    $(k).oninput=()=>{spin=false;show()}
let seed=17,m=E.maze(seed),trail=[m.start],limit=0,mode='layer'
let result=E.search(m,m.start,limit)
const here=()=>trail.at(-1)
const views=['layer','all','core','follow']
const reached=()=>here()===m.goal
function camera(k){
    mode=k
    lens.view(k)
    update()
}
function direction(i,j){
    const p=m.pos[i],q=m.pos[j]
    const k=q.findIndex((v,k)=>p[k]!==v)
    return E.axes[k]+(q[k]>p[k]?'+':'-')
}
const moves=()=>m.graph[here()].filter(j=>m.pos[j][3]<=limit)
const button=k=>$( (k[1]==='+'?'up':'down')+k[0] )
function update(note=''){
    const p=m.pos[here()]
    center=lens.maze(m,trail,mode,limit)
    const free=moves().map(j=>direction(here(),j))
    for(const [i,c] of [...E.axes].entries()){
        text('at'+c,c+' '+p[i])
        for(const sign of ['+','-']){
            const k=c+sign
            button(k).className=free.includes(k)&&!reached()?'open':''
        }
    }
    select(views,mode)
    select(['limit0','limit1','limit2'],'limit'+limit)
    text('reach',result.reached)
    text('best',result.path.length?result.path.length-1:'Sealed')
    text('count',trail.length-1)
    text('over','Maze '+seed+'   /   W = '+p[3])
    text('title',reached()?'Inside the chamber':mode==='core'?'Chamber view':'The sealed room')
    const locked=!result.path.length||reached()
    $('hint').disabled=locked
    $('auto').disabled=locked
    $('undo').disabled=trail.length<2
    text('auto',auto?'Stop':'Auto')
    key({You:'#ffffff',Gate:'#ffcb6b',Wall:'#ff709c',Goal:'#6affc3'})
    message(reached()?'Escaped in '+(trail.length-1)+' moves · W = 0':note)
}
function step(k){
    if(reached())return
    const j=moves().find(j=>direction(here(),j)===k)
    if(j===undefined)return update(k+' is closed here')
    trail.push(j)
    if(reached())auto=false
    if(mode==='core')return camera('layer')
    update(k[0]==='W'?'Layer changed · X, Y and Z held still':'')
}
function undo(){
    auto=false
    if(trail.length>1)trail.pop()
    update()
}
$('undo').onclick=undo
function move(k){
    auto=false
    step(k)
}
for(const c of E.axes)for(const sign of ['+','-'])
    button(c+sign).onclick=()=>move(c+sign)
window.onkeydown=e=>{
    if(!game||$('guide').open||e.target===$('seed'))return
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const c=e.key.toUpperCase()
    if(c==='BACKSPACE'){
        e.preventDefault()
        undo()
    }else if(c.length===1&&E.axes.includes(c))move(c+(e.shiftKey?'-':'+'))
}
function advice(){
    const a=E.search(m,here(),limit).path
    return direction(a[0],a[1])
}
$('hint').onclick=()=>{
    auto=false
    const k=advice()
    update('Try '+k+' from here')
    button(k).classList.add('tip')
}
$('auto').onclick=()=>{
    auto=!auto
    update()
}
function restart(k){
    auto=false
    limit=k
    trail=[m.start]
    result=E.search(m,m.start,limit)
    camera('layer')
}
for(let k=0;k<3;k++)$('limit'+k).onclick=()=>restart(k)
for(const v of views)$(v).onclick=()=>camera(v)
$('back').onclick=()=>restart(limit)
function load(n){
    seed=Math.max(1,Math.min(99999,Math.round(n)||1))
    $('seed').value=seed
    m=E.maze(seed)
    restart(limit)
}
$('apply').onclick=()=>load(+$('seed').value)
$('next').onclick=()=>load(seed%99999+1)
$('seed').onkeydown=e=>{if(e.key==='Enter')$('apply').click()}
$('csv').onclick=()=>{
    const rows=['maze,maxW,step,room,X,Y,Z,W,move']
    trail.forEach((id,i)=>{
        const k=i?direction(trail[i-1],id):'Start'
        rows.push([seed,limit,i,id,...m.pos[id],k].join())
    })
    const blob=new Blob([rows.join('\n')],{type:'text/csv'})
    const a=document.createElement('a')
    a.download='dimension-'+seed+'.csv'
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('frame').onclick=()=>lens.view(game?mode:'solid')
$('help').onclick=()=>{
    spin=auto=false
    game?update():show()
    $('guide').showModal()
}
function openTab(next){
    game=next
    spin=auto=false
    on('game',game)
    on('lab',!game)
    $('puzzle').hidden=!game
    $('shapes').hidden=game
    lens.view(game?mode:'solid')
    if(game)update()
    else show()
}
$('game').onclick=()=>openTab(true)
$('lab').onclick=()=>openTab(false)
$('home').onclick=()=>{
    if(game){
        limit=0
        load(17)
    }else{
        lens.view('solid')
        reset()
    }
}
let last=0,walked=0
function frame(t){
    if(spin&&t-last>=32){
        last=t
        for(const [p,n] of [['XW',2],['ZW',1]])
            $(p).value=(+$(p).value+180+n)%360-180
        show()
    }
    if(auto&&t-walked>=410){
        walked=t
        step(advice())
    }
    lens.draw(center)
    requestAnimationFrame(frame)
}
reset()
requestAnimationFrame(frame)
