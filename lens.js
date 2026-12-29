function Lens(canvas){
    const T=THREE,E=Dimension
    const scene=new T.Scene()
    const cam=new T.PerspectiveCamera(36,1,.02,180)
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    scene.background=new T.Color(0x080c20)
    const stars=[]
    for(let i=0;i<2400;i++){
        const a=i*2.39996,y=(i+1)/1201-1,r=Math.sqrt(1-y*y)
        stars.push(66*r*Math.cos(a),66*y,66*r*Math.sin(a))
    }
    const sky=new T.BufferGeometry()
    sky.setAttribute('position',new T.Float32BufferAttribute(stars,3))
    scene.add(new T.Points(sky,new T.PointsMaterial({color:0x899bd5,
        size:.088,transparent:true,opacity:.63,depthWrite:false})))
    const key=new T.DirectionalLight(0xffeedf,2.1)
    key.position.set(6,9,7)
    scene.add(key,new T.HemisphereLight(0xe4faff,0x6451ce,1.66))
    const temp=new T.Object3D(),color=new T.Color()
    const groups=[]
    function group(shape,amount,mat){
        const g=new T.InstancedMesh(shape,mat,amount)
        g.frustumCulled=false
        g.count=0
        groups.push(g)
        scene.add(g)
        return g
    }
    const gloss=new T.MeshStandardMaterial({roughness:.27,metalness:.22})
    const flat=new T.MeshBasicMaterial()
    const haze=new T.MeshBasicMaterial({transparent:true,opacity:.145,
        depthWrite:false,blending:T.AdditiveBlending})
    const sphere=new T.SphereGeometry(1,20,14)
    const rod=new T.CylinderGeometry(1,1,1,10)
    const joints=group(sphere,400,gloss)
    const marks=group(sphere,400,haze)
    const beams=group(rod,750,flat),halo=group(rod,750,haze)
    const crystal=group(new T.OctahedronGeometry(1),5,gloss)
    const walls=group(new T.BoxGeometry(),16,
        new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false}))
    const ring=group(new T.TorusGeometry(1,.116,8,36),40,flat)
    const Y=new T.Vector3(0,1,0)
    const white=0xffffff,gold=0xffbb38,mint=0x44ffb8
    function put(g,c,w,h=w,d=w){
        temp.scale.set(w,h,d)
        temp.updateMatrix()
        g.setColorAt(g.count,color.set(c))
        g.setMatrixAt(g.count++,temp.matrix)
    }
    function point(p,c,r){
        temp.position.fromArray(p)
        temp.rotation.set(0,0,0)
        put(joints,c,r)
        put(marks,c,r*1.63)
    }
    function line(a,b,c,r,shine=true){
        const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
        const h=v.length()
        if(h<.000001)return
        temp.position.fromArray(E.mix(a,b,.5))
        temp.quaternion.setFromUnitVectors(Y,v.normalize())
        put(beams,c,r,h,r)
        if(shine)put(halo,c,r*3.1,h,r*3.1)
    }
    function clear(){
        for(const g of groups)g.count=0
    }
    function send(){
        for(const g of groups)if(g.count){
            g.instanceMatrix.needsUpdate=true
            g.instanceColor.needsUpdate=true
        }
    }
    const blue=0x39dffb,rose=0xff5088,plum=0xaf86ff
    const ink=[blue,plum,rose]
    function shape(s,degrees,depth,h){
        clear()
        const points=s.points.map(p=>E.rotate(p,degrees))
        const cutting=h!==null
        const part=cutting?E.slice(points,s.faces,h):{
            points:points.map(p=>E.project(p,depth)),edges:s.edges}
        const pos=part.points.map(p=>p.map(x=>1.56*x))
        const tint=w=>new T.Color(blue).lerp(new T.Color(rose),
            Math.max(0,Math.min(1,(w+1)/2)))
        for(const [a,b] of part.edges){
            const u=points[a]?.[3],v=points[b]?.[3]
            const c=cutting?mint:Math.abs(u-v)>1.24?plum:tint((u+v)/2)
            line(pos[a],pos[b],c,part.edges.length>50?.014:.022)
        }
        pos.forEach((v,i)=>point(v,cutting?mint:tint(points[i][3]),.098))
        send()
        return [pos.length,part.edges.length]
    }
    function wall(p){
        temp.position.fromArray(p)
        temp.rotation.set(0,0,0)
        put(walls,0xff4277,.88)
        for(let i=0;i<8;i++)for(let j=1;j<=4;j*=2){
            if(i&j)continue
            const corner=k=>p.map((x,a)=>x+(k&(1<<a)?.44:-.44))
            line(corner(i),corner(i|j),0xe44277,.009,false)
        }
    }
    const shift=(p,all)=>[p[0]+(all?(p[3]-1)*6.6:0),p[1],p[2]]
    function maze(m,trail,mode,limit){
        clear()
        const all=mode==='all',id=trail.at(-1),here=m.pos[id]
        const pos=m.pos.map(p=>shift(p,all))
        const visible=p=>all||p[3]===here[3]
        const local=mode==='core'
        for(const p of m.walls)if(visible(p))wall(shift(p,all))
        if(!local)for(const [a,b] of m.roads){
            const p=m.pos[a],q=m.pos[b],gate=p[3]!==q[3]
            const active=p[3]<=limit&&q[3]<=limit
            if(visible(p)&&visible(q)){
                const near=id===a||id===b
                const c=!active?0x2d3556:gate?gold:near?white:0x374974
                line(pos[a],pos[b],c,near||gate?.031:.016,active&&(gate||near))
            }
            if(gate)for(const v of [a,b])if(visible(m.pos[v])){
                temp.position.fromArray(pos[v])
                temp.rotation.set(Math.PI/2,0,0)
                put(ring,active?gold:0x784c2c,.27)
                temp.rotation.set(0,0,0)
                put(ring,active?gold:0x784c2c,.27)
            }
        }
        m.pos.forEach((p,i)=>{
            if(!visible(p))return
            if(i===m.goal){
                temp.position.fromArray(pos[i])
                temp.rotation.set(0,.35,0)
                put(crystal,mint,.39)
                put(marks,mint,.47)
            }else if(!local){
                const c=p[3]>limit?0x3b4163:ink[p[3]]
                point(pos[i],c,i===m.start?.155:.063)
            }
        })
        if(!local){
            for(let i=1;i<trail.length;i++){
                const a=trail[i-1],b=trail[i]
                if(visible(m.pos[a])&&visible(m.pos[b]))
                    line(pos[a],pos[b],gold,.048)
            }
            point(pos[id],white,.155)
            temp.rotation.set(Math.PI/2,0,0)
            put(ring,white,.37)
        }
        send()
        return pos[id]
    }
    let pose,drag,mode
    function view(name){
        mode=name
        pose={
            solid:[.58,.33,13.7],layer:[.41,.63,12.6],
            all:[.15,.42,18],core:[.69,.55,6.6],follow:[.28,.6,6.5]
        }[name].slice()
    }
    view('solid')
    function draw(center=[0,0,0]){
        const w=canvas.clientWidth,h=canvas.clientHeight,d=gl.getPixelRatio()
        if(!w||!h)return
        if(Math.abs(w*d-canvas.width)>1||Math.abs(h*d-canvas.height)>1)
            gl.setSize(w,h,false)
        cam.aspect=w/h
        cam.updateProjectionMatrix()
        const [u,v,r]=pose
        const dist=r*Math.max(1,(mode==='all'?1.91:1.04)/cam.aspect)
        const flat=dist*Math.cos(v)
        const [x,y,z]=mode==='follow'?center:[0,0,0]
        cam.position.set(x+flat*Math.sin(u),y+dist*Math.sin(v),z+flat*Math.cos(u))
        cam.lookAt(x,y,z)
        gl.render(scene,cam)
    }
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[0],b:pose[1]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        pose[0]=drag.a-(e.clientX-drag.x)*.007
        pose[1]=Math.min(1.54,Math.max(-1.54,drag.b+(e.clientY-drag.y)*.006))
    }
    canvas.onpointerup=canvas.onpointercancel=()=>drag=null
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[2]=Math.min(54,Math.max(3,pose[2]*Math.exp(e.deltaY*.001)))
    }
    return {shape,maze,draw,view}
}
