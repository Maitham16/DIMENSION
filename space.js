const Dimension=(()=>{
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const axes='XYZW'
    const planes=['XY','XZ','YZ','XW','YW','ZW']
    const length2=p=>p.reduce((s,v)=>s+v*v,0)
    const squared=(p,q)=>length2(p.map((x,i)=>x-q[i]))
    const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
    function poly(name='Cube'){
        const points=[]
        if(name==='Cube'){
            for(let i=0;i<16;i++)
                points.push(list(4,j=>i&(1<<j)?1:-1))
        }else{
            for(let i=0;i<4;i++)for(const a of [-1,1]){
                const p=[0,0,0,0]
                p[i]=name==='Cross'?a*2:a
                if(name==='Cross')points.push(p)
                else for(let j=i+1;j<4;j++)for(const b of [-1,1]){
                    p[j]=b
                    points.push(p.slice())
                    p[j]=0
                }
            }
        }
        const edges=[],faces=[]
        const d=name==='Cube'?4:name==='Cross'?8:2
        const adjacent=(i,j)=>squared(points[i],points[j])===d
        for(let i=0;i<points.length;i++){
            for(let j=i+1;j<points.length;j++){
                if(adjacent(i,j)){
                    edges.push([i,j])
                    for(let k=j+1;k<points.length;k++)
                        if(adjacent(i,k)&&adjacent(j,k))faces.push([i,j,k])
                }else if(name==='Cube'){
                    const m=points.map((_,k)=>k)
                        .filter(k=>adjacent(i,k)&&adjacent(j,k))
                    if(m.length===2&&i<Math.min(...m))faces.push([i,m[0],j,m[1]])
                }
            }
        }
        return {points,edges,faces}
    }
    function rotate(p,degrees){
        const q=p.slice()
        planes.forEach(([a,b],k)=>{
            const i=axes.indexOf(a),j=axes.indexOf(b)
            const t=degrees[k]*Math.PI/180
            const c=Math.cos(t),s=Math.sin(t)
            const x=q[i],y=q[j]
            q[i]=c*x-s*y
            q[j]=s*x+c*y
        })
        return q
    }
    function project(p,d=6){
        const scale=d/(d-p[3])
        return p.slice(0,3).map(v=>v*scale)
    }
    function slice(points,faces,h){
        const ids=new Map(),points3=[],edges=[],seen=new Set()
        function id(p){
            const q=p.slice(0,3)
            const key=q.map(x=>Math.round(x*1e7)).join()
            if(!ids.has(key)){
                ids.set(key,points3.length)
                points3.push(q)
            }
            return ids.get(key)
        }
        function line(a,b){
            const key=[a,b].sort().join()
            if(a!==b&&!seen.has(key)){
                seen.add(key)
                edges.push([a,b])
            }
        }
        for(const face of faces){
            const hits=new Set()
            face.forEach((v,k)=>{
                const p=points[v],q=points[face[(k+1)%face.length]]
                const a=p[3]-h,b=q[3]-h
                if(Math.abs(a)<1e-8)hits.add(id(p))
                if(Math.abs(a)>=1e-8&&Math.abs(b)>=1e-8&&a*b<0)hits.add(id(mix(p,q,a/(a-b))))
            })
            const a=[...hits]
            if(a.length===2)line(a[0],a[1])
            if(a.length>2)face.forEach((v,i)=>
                line(id(points[v]),id(points[face[(i+1)%face.length]])))
        }
        return {points:points3,edges}
    }
    function maze(seed=17){
        const pos=[],graph=[],walls=[],roads=[],lookup=new Map()
        const at=p=>lookup.get(p.join())
        for(let w=0;w<3;w++)for(let y=-1;y<=1;y++)
            for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){
                const p=[x,y,z,w]
                if(w<2&&length2([x,y,z])===1)walls.push(p)
                else{
                    lookup.set(p.join(),pos.length)
                    graph.push([])
                    pos.push(p)
                }
            }
        function connect(i,j){
            roads.push([i,j])
            graph[i].push(j)
            graph[j].push(i)
        }
        const pool=[]
        pos.forEach((p,i)=>{
            for(let k=0;k<3;k++){
                const q=p.slice()
                q[k]++
                const j=at(q)
                if(j!==undefined)pool.push([i,j])
            }
        })
        const id=pos.map((_,i)=>i)
        const random=()=>{
            seed=(Math.imul(seed,1664525)+1013904223)>>>0
            return seed/4294967296
        }
        while(pool.length){
            const k=Math.floor(random()*pool.length)
            const [a,b]=pool.splice(k,1)[0]
            if(id[a]===id[b]){
                if(random()<.085)connect(a,b)
            }else{
                const old=id[b]
                for(let j=0;j<id.length;j++)if(id[j]===old)id[j]=id[a]
                connect(a,b)
            }
        }
        function gate(x,y,z,w){
            connect(at([x,y,z,w]),at([x,y,z,w+1]))
        }
        gate(2,1,-2,0)
        gate(-2,-1,-2,1)
        gate(0,0,0,1)
        gate(0,0,0,0)
        return {pos,graph,walls,roads,start:at([-2,0,2,0]),goal:at([0,0,0,0])}
    }
    function search(m,from=m.start,limit=2){
        const queue=[from],parent=new Map([[from,-1]])
        for(let k=0;k<queue.length;k++){
            const i=queue[k]
            for(const j of m.graph[i]){
                if(parent.has(j)||m.pos[j][3]>limit)continue
                parent.set(j,i)
                queue.push(j)
            }
        }
        const path=[]
        if(parent.has(m.goal))
            for(let i=m.goal;i!==-1;i=parent.get(i))path.unshift(i)
        return {path,reached:queue.length}
    }
    return {axes,planes,length2,squared,mix,poly,rotate,project,slice,maze,search}
})()
if(typeof module!=='undefined')module.exports=Dimension
