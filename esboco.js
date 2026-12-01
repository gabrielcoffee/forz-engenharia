// The editor and the model share the same coordinates (one grid step = 0.5 m).
function iniciarEsboco(onGenerate) {
  const get=id=>document.getElementById(id);
  const board=get('sketch-board'), ctx=board.getContext('2d');
  const step=20, cols=32, rows=22;
  let segments=[], pending=null, hover=null, mode='wall', history=[], future=[];
  let feedback='';
  const snap=(n,max)=>Math.max(1,Math.min(max-1,Math.round(n/step)));
  function point(event){
    const rect=board.getBoundingClientRect();
    if(['door','window','erase'].includes(mode))return [(event.clientX-rect.left)*cols/rect.width,(event.clientY-rect.top)*rows/rect.height];
    return [snap((event.clientX-rect.left)*board.width/rect.width,cols),snap((event.clientY-rect.top)*board.height/rect.height,rows)];
  }
  const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  function line(a,b,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(a[0]*step,a[1]*step);ctx.lineTo(b[0]*step,b[1]*step);ctx.stroke();
  }
  function proposed(a,b){
    if(mode==='room')return [[a,[b[0],a[1]]],[[b[0],a[1]],b],[b,[a[0],b[1]]],[[a[0],b[1]],a]];
    return [[a,b]];
  }
  function paint(){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,board.width,board.height);
    for(let x=0;x<=cols;x++)line([x,0],[x,rows],x%2?'#ecebe6':'#d6d6ce',1);
    for(let y=0;y<=rows;y++)line([0,y],[cols,y],y%2?'#ecebe6':'#d6d6ce',1);
    segments.forEach(([a,b])=>line(a,b,'#363c40',5));
    for(const [a,b,parts=[]] of segments){
      ctx.save();ctx.translate(a[0]*step,a[1]*step);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      for(const {start,width,kind} of parts){
        ctx.save();ctx.translate(start*step,0);const len=width*step;
        ctx.fillStyle='#fff';ctx.fillRect(0,-4,len,8);
        ctx.strokeStyle=kind==='door'?'#92542d':'#23788c';ctx.lineWidth=2;
        ctx.beginPath();
        if(kind==='door'){ctx.moveTo(0,0);ctx.lineTo(0,-len);ctx.stroke();ctx.beginPath();ctx.arc(0,0,len,-Math.PI/2,0);}
        else{ctx.strokeRect(0,-3,len,6);ctx.moveTo(0,0);ctx.lineTo(len,0);}
        ctx.stroke();ctx.restore();
      }
      ctx.restore();
    }
    if(pending){
      if(hover) proposed(pending,hover).forEach(([a,b])=>line(a,b,'#bc263b',3));
      ctx.fillStyle='#bc263b';ctx.beginPath();ctx.arc(pending[0]*step,pending[1]*step,5,0,2*Math.PI);ctx.fill();
    }
    get('sketch-generate').disabled=!segments.length;
    get('sketch-undo').disabled=!history.length&&!pending;
    get('sketch-redo').disabled=!future.length;
    get('sketch-hint').textContent=feedback || (mode==='door'?'Toque na parede para encaixar uma porta de 0,90 m.':mode==='window'?'Toque na parede para encaixar uma janela de 1,20 m.':mode==='erase'?'Toque na porta, na janela ou na parede para apagar.':pending?'Marque o segundo ponto. Esc cancela este traço.':mode==='room'?'Marque dois cantos opostos para criar um cômodo.':'Marque o início e o fim de cada parede.');
  }
  function commit(next){history.push(segments);future=[];segments=next;}
  function apply(p){
    feedback='';
    if(['door','window','erase'].includes(mode)){
      let index=-1,best=.8,along=0,length=0;
      segments.forEach(([a,b],i)=>{
        const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
        const distance=Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
        if(distance<best){best=distance;index=i;length=Math.hypot(dx,dy);along=t*length;}
      });
      if(index===-1)feedback='Toque mais perto de uma parede desenhada.';
      else{
        const [a,b,parts=[]]=segments[index];
        const update=next=>commit(segments.map((wall,i)=>i===index?[a,b,next]:wall));
        if(mode==='erase'){
          const hit=parts.find(o=>along>=o.start-.12 && along<=o.start+o.width+.12);
          if(hit)update(parts.filter(o=>o!==hit));
          else commit(segments.filter((_,i)=>i!==index));
        }else{
          const width=mode==='door'?1.8:2.4;
          const start=Math.max(.15,Math.min(along-width/2,length-width-.15));
          if(length<width+.3)feedback='Essa parede é curta demais para a peça.';
          else if(parts.some(o=>start<o.start+o.width+.15 && start+width+.15>o.start))feedback='Já existe uma abertura nesse trecho. Toque em outro ponto.';
          else{update([...parts,{kind:mode,start,width}]);feedback=mode==='door'?'Porta inserida. Toque em outra parede para adicionar mais uma.':'Janela inserida. Toque em outra parede para adicionar mais uma.';}
        }
      }
    }else if(!pending){pending=p;hover=p;}
    else if(!equal(pending,p) && (mode!=='room'||(pending[0]!==p[0]&&pending[1]!==p[1]))){
      const fresh=proposed(pending,p).filter(([a,b])=>!segments.some(([c,d])=>equal(a,c)&&equal(b,d)||equal(a,d)&&equal(b,c)));
      if(fresh.length)commit([...segments,...fresh]);pending=hover=null;
    }
    paint();
  }
  board.onpointerdown=e=>{apply(point(e));board.focus();};
  board.onpointermove=e=>{if(pending){hover=point(e);paint();}};
  board.onkeydown=e=>{if(e.key==='Escape'){pending=hover=null;paint();}};
  get('sketch-tools').onclick=e=>{
    const button=e.target.closest('[data-tool]');if(!button)return;
    feedback='';mode=button.dataset.tool;pending=hover=null;
    for(const b of get('sketch-tools').querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(b===button));
    paint();
  };
  get('sketch-undo').onclick=()=>{feedback='';if(!pending&&history.length){future.push(segments);segments=history.pop();}pending=hover=null;paint();};
  get('sketch-redo').onclick=()=>{feedback='';if(future.length){history.push(segments);segments=future.pop();}pending=hover=null;paint();};
  get('sketch-generate').onclick=()=>{pending=hover=null;paint();onGenerate(modeloDoEsboco(segments));};
  paint();
}

// Rasterize only authored walls; flood fill the air to distinguish enclosed floors.
function modeloDoEsboco(segments){
  const unit=5,pad=5, points=segments.flatMap(([a,b])=>[a,b]), xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys),w=(Math.max(...xs)-left)*unit+pad*2+1,h=(Math.max(...ys)-top)*unit+pad*2+1;
  const mask=new Uint8Array(w*h);
  const fittings=new Uint8Array(w*h);
  for(const [a,b,parts=[]] of segments){
    const dx=(b[0]-a[0])*unit,dy=(b[1]-a[1])*unit,n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let i=0;i<=n;i++){
      const x=pad+(a[0]-left)*unit+Math.round(dx*i/n), y=pad+(a[1]-top)*unit+Math.round(dy*i/n);
      const along=Math.hypot(dx,dy)*i/(n*unit);
      const part=parts.find(o=>along>=o.start&&along<=o.start+o.width);
      for(const offset of [0,1,w,w+1]){
        const cell=y*w+x+offset;
        mask[cell]=1;
        if(part){
          const end=along-part.start<.17 || part.start+part.width-along<.17;
          fittings[cell]=part.kind==='door'?(end?2:1):(end||Math.abs(along-part.start-part.width/2)<.1?4:3);
        }
      }
    }
  }
  const footprint=mask.slice(),seen=mask.slice(),rooms=[];
  for(let i=0;i<seen.length;i++){
    if(seen[i])continue;
    const cells=[i];seen[i]=1;let outside=false;
    for(let j=0;j<cells.length;j++){
      const p=cells[j],x=p%w,y=Math.floor(p/w);
      if(!x||!y||x===w-1||y===h-1)outside=true;
      for(const k of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]){
        if(k>=0&&k<seen.length&&!seen[k]){seen[k]=1;cells.push(k);}
      }
    }
    if(outside)continue;
    const sizes=new Uint16Array(w*h);let end=0,size=0;
    cells.sort((a,b)=>a-b);
    for(const p of cells){footprint[p]=1;sizes[p]=1+Math.min(sizes[p-1],sizes[p-w],sizes[p-w-1]);if(sizes[p]>size){size=sizes[p];end=p;}}
    rooms.push({cells,x:end%w-size/2+.5,y:Math.floor(end/w)-size/2+.5,size,area:cells.length});
  }
  rooms.sort((a,b)=>b.area-a.area);
  return {w,h,mask,footprint,rooms,fittings};
}
