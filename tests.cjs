const test=require('node:test')
const assert=require('node:assert/strict')
const E=require('./space.js')
test('Regular polytopes have the expected faces, edges and corners',()=>{
    for(const [name,n,e,f,d] of [['Cube',16,32,24,4],['Cross',8,24,32,8],['24',24,96,96,2]]){
        const s=E.poly(name)
        assert.deepEqual([s.points.length,s.edges.length,s.faces.length],[n,e,f])
        assert.equal(new Set(s.faces.map(a=>[...a].sort().join())).size,f)
        for(const a of s.faces)a.forEach((v,i)=>assert.equal(E.squared(s.points[v],s.points[a[(i+1)%a.length]]),d))
    }
})
test('Six independent quarter turns preserve length and rotate only their chosen pair',()=>{
    E.planes.forEach(([a,b],k)=>{
        const p=[1,2,3,4],q=E.rotate(p,E.planes.map((_,j)=>j===k?90:0))
        const i=E.axes.indexOf(a),j=E.axes.indexOf(b)
        const z=[...p]
        z[i]=-p[j];z[j]=p[i]
        q.forEach((x,i)=>assert.ok(Math.abs(x-z[i])<1e-10))
    })
    for(const p of E.poly().points)assert.ok(Math.abs(4-E.length2(E.rotate(p,[6,13,27,84,56,38])))<1e-9)
})
test('Perspective retains a point at W=0 and doubles size at half distance',()=>{
    assert.deepEqual(E.project([1,2,-1,0],4),[1,2,-1])
    assert.deepEqual(E.project([1,2,-1,2],4),[2,4,-2])
})
function section(name,angles,h,n,l){
    const s=E.poly(name),v=E.slice(s.points.map(p=>E.rotate(p,angles)),s.faces,h)
    assert.deepEqual([v.points.length,v.edges.length],[n,l])
    assert.equal(new Set(v.edges.map(e=>e.slice().sort().join())).size,l)
    for(const [i,j] of v.edges)assert.ok(E.squared(v.points[i],v.points[j])>1e-15)
}
test('A face exactly in the cut keeps its outline only once',()=>{
    for(const h of [-1,0,1])section('Cube',[0,0,0,0,0,0],h,8,12)
    section('Cross',[0,0,0,0,0,0],2,1,0)
})
test('A tilted cut passes through a series of distinct solids',()=>{
    const a=[0,0,0,40,31,24]
    for(const [h,n,e] of [[0,12,18],[1,8,12],[1.3,4,6],[2,0,0]])section('Cube',a,h,n,e)
    section('Cross',a,0,12,24)
    section('24',a,0,32,48)
})
test('The two shells block all six ordinary directions',()=>{
    const m=E.maze()
    assert.equal(m.walls.length,12)
    assert.equal(m.pos.length,213)
    for(const p of m.walls){
        assert.ok(p[3]<2&&E.length2(p.slice(0,3))===1)
        assert.ok(!m.pos.some(q=>E.squared(p,q)===0))
    }
    assert.equal(m.graph[m.goal].length,1)
})
test('Passages are reversible unit steps and only four of them change W',()=>{
    const m=E.maze()
    let count=0
    for(const [a,b] of m.roads){
        assert.equal(E.squared(m.pos[a],m.pos[b]),1)
        assert.ok(m.graph[a].includes(b)&&m.graph[b].includes(a))
        if(m.pos[a][3]!==m.pos[b][3])count++
    }
    assert.equal(count,4)
})
test('Seed 17 enters the center along W and never opens a wall',()=>{
    const m=E.maze(17),s=E.search(m)
    assert.equal(s.path.length,31)
    assert.deepEqual(s.path.slice(-3).map(i=>m.pos[i]),[[0,0,0,2],[0,0,0,1],[0,0,0,0]])
    assert.deepEqual(E.search(m,m.goal).path,[m.goal])
})
test('Reproducible mazes change the walk when the seed changes',()=>{
    assert.deepEqual(E.maze(17),E.maze(17))
    assert.equal(E.search(E.maze(18)).path.length-1,42)
})
test('Across 200 mazes the first two ranges cannot reach the goal and the third can',()=>{
    for(let n=1;n<=200;n++){
        const m=E.maze(n)
        assert.deepEqual(E.search(m,m.start,0),{reached:68,path:[]})
        assert.deepEqual(E.search(m,m.start,1),{reached:136,path:[]})
        const s=E.search(m)
        assert.equal(s.reached,213)
        assert.equal(s.path.at(0),m.start)
        assert.equal(s.path.at(-1),m.goal)
        for(let i=1;i<s.path.length;i++)assert.ok(m.graph[s.path[i-1]].includes(s.path[i]))
    }
})
