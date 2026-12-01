// Find continuous architectural strokes, then locate clear spaces for optional furnishing.
function interpretarPlanta(light, w, h) {
  const histogram = new Uint32Array(256);
  let total = 0;
  for (const v of light) { histogram[v]++; total += v; }
  let count = 0, sum = 0, best = 0, cutoff = 0;
  for (let v = 0; v < 255; v++) {
    count += histogram[v]; sum += histogram[v] * v;
    const rest = light.length - count;
    if (!count || !rest) continue;
    const difference = sum / count - (total - sum) / rest;
    const score = count * rest * difference * difference;
    if (score > best) { best = score; cutoff = v; }
  }
  const mask = new Uint8Array(w*h), span = Math.max(5,Math.round(Math.max(w,h)*.042));
  function trace(startX,startY,dx,dy) {
    let x=startX,y=startY,run=0;
    while(x>=0 && y>=0 && x<w && y<h) {
      const i=y*w+x;
      run=best && light[i]<=cutoff ? run+1 : 0;
      if(run===span) for(let k=0;k<span;k++) mask[i-k*(dy*w+dx)]=1;
      if(run>span) mask[i]=1;
      x+=dx;y+=dy;
    }
  }
  for(let y=0;y<h;y++) trace(0,y,1,0);
  for(let x=0;x<w;x++) trace(x,0,0,1);
  for(const dx of [-1,1]) {
    for(let x=0;x<w;x++) trace(x,0,dx,1);
    for(let y=1;y<h;y++) trace(dx===1?0:w-1,y,dx,1);
  }
  // Long thin measurement leaders may touch the building. A 2x2 structural
  // core removes their unsupported runs even when they join a thick wall.
  const core = new Uint8Array(w*h);
  let coreCount=0;
  for(let y=1;y<h;y++)for(let x=1;x<w;x++){
    const p=y*w+x;
    if(mask[p] && mask[p-1] && mask[p-w] && mask[p-w-1]){
      for(const n of [p,p-1,p-w,p-w-1])if(!core[n]){core[n]=1;coreCount++;}
    }
  }
  const useCore=coreCount>Math.max(45,(w+h)*.6);
  if(useCore)mask.set(core);
  // Bridge openings only for room detection. Doorways remain visible in the geometry.
  const closed=mask.slice(), gap=Math.round(Math.max(w,h)*.1);
  function bridge(start,step,length) {
    let last=-length;
    for(let k=0;k<length;k++) {
      const i=start+k*step;
      if(!mask[i])continue;
      if(last>=0 && k-last<=gap) for(let j=last+1;j<k;j++) closed[start+j*step]=1;
      last=k;
    }
  }
  for(let y=0;y<h;y++)bridge(y*w,1,w);
  for(let x=0;x<w;x++)bridge(x,w,h);
  const visited=new Uint8Array(w*h),queue=new Int32Array(w*h),rooms=[];
  for(let i=0;i<mask.length;i++) {
    if(closed[i]||visited[i])continue;
    let head=0,tail=1,outside=false;
    queue[0]=i;visited[i]=1;
    while(head<tail) {
      const p=queue[head++],x=p%w,y=Math.floor(p/w);
      if(x===0||y===0||x===w-1||y===h-1)outside=true;
      for(const n of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) {
        if(n<0||n>=w*h||closed[n]||visited[n])continue;
        visited[n]=1;queue[tail++]=n;
      }
    }
    if(outside||tail<Math.max(65,w*h*.009))continue;
    // Largest empty square strictly inside the component, including irregular rooms.
    const cells=Array.from(queue.subarray(0,tail)).sort((a,b)=>a-b);
    const sizes=new Uint16Array(w*h);let side=0,end=0;
    for(const p of cells) {
      sizes[p]=1+Math.min(sizes[p-1],sizes[p-w],sizes[p-w-1]);
      if(sizes[p]>side){side=sizes[p];end=p;}
    }
    if(side>=Math.max(8,Math.min(w,h)*.05) && tail/(side*side)<8) rooms.push({x:end%w-side/2+.5,y:Math.floor(end/w)-side/2+.5,size:side,area:tail,cells});
  }
  rooms.sort((a,b)=>b.area-a.area);
  // Limit the footprint to enclosed rooms and their adjoining structure.
  // Open dimension lines in the margin do not bound a room.
  const footprint=new Uint8Array(w*h), reach=new Uint8Array(w*h);
  const radius=Math.max(2, Math.round(Math.max(w,h)*.025));
  let head=0, tail=0;
  for(const room of rooms)for(const p of room.cells){
    footprint[p]=1;reach[p]=1;queue[tail++]=p;
  }
  while(head<tail){
    const p=queue[head++],x=p%w;
    if(reach[p]>radius)continue;
    for(const n of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]){
      if(n<0||n>=w*h||reach[n]||!closed[n])continue;
      reach[n]=reach[p]+1;footprint[n]=1;queue[tail++]=n;
    }
  }
  const structure=estruturaOrtogonal(light,w,h,cutoff);
  if(structure){
    const validRooms=rooms.filter(room=>room.cells.every(p=>structure.footprint[p]));
    return {w,h,mask:structure.walls,rooms:validRooms,footprint:structure.footprint};
  }
  if(rooms.length)for(let i=0;i<mask.length;i++)if(!footprint[i])mask[i]=0;
  return {w,h,mask,rooms,footprint};
}

// Each furnishing is laid out inside the clear square found in its room.
function mobiliarAmbiente(room,index,wallHeight,box) {
  const {x,y,size}=room;
  const unit=Math.min(size*.70,wallHeight*2.3);
  const part=(cx,cy,width,length,base,height,color)=>box(x+(cx-width/2)*unit,y+(cy-length/2)*unit,width*unit,length*unit,base*unit,height*unit,color);
  if(index===0) {
    part(0,0,1,.84,0,.012,'#ada695');
    part(-.13,-.18,.70,.31,.015,.13,'#a39c88');
    part(-.13,-.33,.70,.08,.10,.17,'#c2bba6');
    for(const cx of [-.31,.04])part(cx,-.16,.32,.23,.14,.04,'#d7cdb7');
    for(const cx of [-.46,.20])part(cx,-.18,.06,.31,.12,.12,'#bbb19d');
    part(.03,.18,.43,.22,.03,.09,'#89684e');
  } else if(index===1 || index>=3) {
    part(0,0,.66,.92,.01,.11,'#947359');
    part(0,-.44,.70,.06,.05,.22,'#8d7057');
    part(0,0,.64,.86,.12,.07,'#f0eadc');
    part(0,.15,.65,.55,.19,.027,'#9baa9a');
    for(const cx of [-.16,.16])part(cx,-.28,.27,.16,.19,.045,'#fff7e8');
    part(.44,-.28,.16,.18,0,.15,'#a78d73');
  } else {
    for(const cx of [-.32,.32])for(const cy of [-.21,.21]){
      part(cx,cy,.19,.18,0,.12,'#96765b');part(cx+Math.sign(cx)*.08,cy,.04,.18,.12,.13,'#a2866a');
    }
    part(0,0,.43,.7,.02,.18,'#aa8868');
    part(0,0,.49,.76,.20,.028,'#d8ba91');
  }
}

// Assemble orthogonal wall runs by their thickness and continuity. Dimension
// strings and furniture outlines usually have neither thickness nor junctions.
function estruturaOrtogonal(light,w,h,cutoff){
  const scale=Math.max(w,h), minimum=Math.max(6,Math.round(scale*.030));
  const ink=Math.min(135,cutoff), junction=Math.max(4,scale*.024);
  function axes(horizontal){
    const rows=horizontal?h:w, cols=horizontal?w:h, list=[];
    const pixel=(r,c)=>light[horizontal?r*w+c:c*w+r];
    for(let r=0;r<rows-1;r++){
      for(let c=0;c<cols;){
        const start=c;
        while(c<cols && pixel(r,c)<=ink && pixel(r+1,c)<=ink)c++;
        if(c-start>=minimum){
          let axis=list.find(a=>Math.abs(r-a.pos)<=2);
          if(!axis){axis={pos:r,spans:[]};list.push(axis);}
          axis.spans.push([start,c]);
        }
        c++;
      }
    }
    for(const axis of list){
      const merged=[];
      for(const [a,b] of axis.spans.sort((p,q)=>p[0]-q[0])){
        const last=merged[merged.length-1];
        if(last && a<=last[1]+scale*.12)last[1]=Math.max(last[1],b);
        else merged.push([a,b]);
      }
      axis.spans=merged;
    }
    return list;
  }
  const horizontal=axes(true), vertical=axes(false);
  const nearby=(v,[a,b])=>v>=a-junction && v<=b+junction;
  function linked(lines,perpendicular){
    return lines.map(l=>({...l,spans:l.spans.filter(span=>perpendicular.some(p=>
      nearby(p.pos,span)&&p.spans.some(s=>nearby(l.pos,s)) ))})).filter(l=>l.spans.length);
  }
  const rows=linked(horizontal,vertical),cols=linked(vertical,horizontal);
  if(rows.length<2||cols.length<2)return null;
  const footprint=new Uint8Array(w*h),walls=new Uint8Array(w*h);
  for(let i=1;i<rows.length;i++){
    const top=rows[i-1].pos,bottom=rows[i].pos;
    const sides=cols.filter(col=>col.spans.some(([a,b])=>
      Math.min(b,bottom+junction)-Math.max(a,top-junction)>=(bottom-top)*.32));
    if(sides.length<2)continue;
    for(let y=top;y<=bottom;y++)
      footprint.fill(1,y*w+sides[0].pos,y*w+sides[sides.length-1].pos+1);
  }
  // Retain real gaps in the rendered partitions, including doors and windows.
  for(const horizontal of [true,false])for(const l of horizontal?rows:cols)
    for(const [a,b] of l.spans)for(let v=a;v<b;v++)for(let k=0;k<3;k++){
      const x=horizontal?v:l.pos+k,y=horizontal?l.pos+k:v;
      if(x<w&&y<h&&light[y*w+x]<=ink && footprint[y*w+x])walls[y*w+x]=1;
    }
  if(footprint.reduce((a,b)=>a+b,0)<w*h*.035)return null;
  return {footprint,walls};
}
