(() => {
  const el = id => document.getElementById(id);
  const type = el('ref-type'), file = el('ref-file'), style = el('ref-style');
  const angle = el('ref-angle'), depth = el('ref-depth'), layout = el('ref-layout');
  const canvas = el('ref-view'), g = canvas.getContext('2d');
  const status = el('ref-status'), prompt = el('ref-prompt');
  const palettes = {
    areia: ['#d6bd96','#a58560','#79654e','#ece2cd'],
    grafite: ['#b4b7ba','#797e82','#50565a','#dfe1e2'],
    terracota: ['#d49875','#ae7156','#815446','#eee0d7']
  };
  const sample = document.createElement('canvas');
  sample.width = 480; sample.height = 320;
  const ink = sample.getContext('2d');
  ink.fillStyle = '#fff'; ink.fillRect(0,0,480,320);
  ink.strokeStyle = '#222'; ink.lineWidth = 9; ink.strokeRect(24,24,432,272);
  for (const [x,y,dx,dy] of [[220,24,0,98],[220,159,0,137],[220,160,94,0],[350,160,106,0],[24,190,120,0],[176,190,44,0]]) {
    ink.beginPath(); ink.moveTo(x,y); ink.lineTo(x+dx,y+dy); ink.stroke();
  }
  const facade = new Image();
  facade.onload = () => { if (!uploaded && type.value === 'front') draw(); };
  let uploaded = null, version = 0, grid, frame = 0;
  facade.src = 'assets/belvedere-residencia-1-640.webp';
  let sketch=false, sketchGrid=null;
  const group=document.querySelector('.studio-layout');
  function switchMode(active,editing){
    sketch=active;
    group.hidden=editing;
    el('sketch-editor').hidden=!editing;
    el('upload-fields').hidden=active;
    el('edit-sketch').hidden=!active;
    group.querySelector('details').hidden=active;
    el('use-image').setAttribute('aria-pressed',String(!active));
    el('use-sketch').setAttribute('aria-pressed',String(active));
    if(!editing)refresh();
  }
  el('use-image').onclick=()=>switchMode(false,false);
  el('use-sketch').onclick=el('edit-sketch').onclick=()=>switchMode(true,true);
  iniciarEsboco(model=>{
    sketchGrid=model;
    layout.value='empty';
    switchMode(true,false);
  });
  function source() { return sketch?sample:uploaded || (type.value === 'plan' ? sample : facade); }
  function scan(img) {
    const reduced = document.createElement('canvas');
    const ratio = Math.min(1, 440 / Math.max(img.width,img.height));
    reduced.width = Math.max(1,Math.round(img.width*ratio));
    reduced.height = Math.max(1,Math.round(img.height*ratio));
    const ctx = reduced.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0,0,reduced.width,reduced.height);
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(img,0,0,reduced.width,reduced.height);
    const pixels = ctx.getImageData(0,0,reduced.width,reduced.height).data;
    const light = new Uint8Array(pixels.length/4);
    for(let i=0;i<light.length;i++) light[i]=.299*pixels[i*4]+.587*pixels[i*4+1]+.114*pixels[i*4+2];
    return interpretarPlanta(light,reduced.width,reduced.height);
  }
  function draw() {
    const plan = sketch || type.value === 'plan', img = source();
    g.resetTransform(); g.fillStyle='#f6f5f0'; g.fillRect(0,0,canvas.width,canvas.height);
    if (!img.width || !img.height) return;
    if(sketch&&!grid)return;
    const colors=palettes[style.value], rad=Number(angle.value)*Math.PI/180;
    const c=Math.cos(rad), s=Math.sin(rad);
    const w=plan?grid.w:120, d=plan?grid.h:Number(depth.value)*2;
    const h=plan?Number(depth.value)*Math.max(w,d)/160:w*img.height/img.width;
    function point(x,y,z) {return [(x-w/2)*c+(y-d/2)*s,(-(x-w/2)*s+(y-d/2)*c)*.5-z*.87];}
    const corners=[];
    for(const x of [0,w]) for(const y of [0,d]) for(const z of [0,h]) corners.push(point(x,y,z));
    const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
    const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const zoom=Math.min(850/(xmax-xmin),510/(ymax-ymin));
    g.setTransform(zoom,0,0,zoom,500-zoom*(xmin+xmax)/2,325-zoom*(ymin+ymax)/2);
    function face(points,color) {
      g.fillStyle=color;g.beginPath();
      points.forEach(([x,y,z],i)=>{const [a,b]=point(x,y,z);if(i)g.lineTo(a,b);else g.moveTo(a,b);});
      g.closePath();g.fill();
    }
    function texture(x,y,z,horizontal,vertical) {
      const p=point(x,y,z), q=point(...horizontal), r=point(...vertical);
      g.save();g.transform((q[0]-p[0])/img.width,(q[1]-p[1])/img.width,(r[0]-p[0])/img.height,(r[1]-p[1])/img.height,...p);
      g.drawImage(img,0,0);g.restore();
    }
    face([[-3,-3,0],[w+3,-3,0],[w+3,d+3,0],[-3,d+3,0]],colors[3]);
    el('ref-save').disabled=plan && !grid.footprint.some(Boolean);
    if(plan && layout.value==='exterior' && (!sketch || grid.rooms.length)){
      const rendered=desenharExterior(grid,h,colors,s,c,face);
      if(rendered){
        status.textContent=sketch?'Vista externa do seu esboço. Portas e janelas seguem as posições marcadas.':(uploaded?'':'Planta de exemplo. ')+'Vista externa sugerida a partir do contorno da planta. Cobertura, portas e janelas são ilustrativas.';
      }else{
        g.resetTransform(); g.fillStyle="#f6f5f0"; g.fillRect(0,0,canvas.width,canvas.height);
        g.fillStyle="#343737"; g.font="24px system-ui"; g.fillText("Contorno insuficiente para gerar o 3D",48,310);
        status.textContent='Não foi possível fechar o contorno da casa. Recorte a planta de um pavimento, vista de cima, e envie novamente.';
      }
    }else if(plan) {
      const occupied=(x,y)=>x>=0&&y>=0&&x<w&&y<d&&grid.mask[y*w+x];
      const objects=[];
      function paintBox(x,y,bw,bd,z,bh,color) {
        const right=x+bw, front=y+bd, top=z+bh, side=s>=0?x:right;
        const shade=factor=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*factor)).join(',')+')';
        face([[side,y,z],[side,front,z],[side,front,top],[side,y,top]],shade(.76));
        face([[x,front,z],[right,front,z],[right,front,top],[x,front,top]],shade(.88));
        face([[x,y,top],[right,y,top],[right,front,top],[x,front,top]],color);
      }

      const roomFloor=['#dfcbb0','#e8d7bd','#d9c6aa','#e6d8c5'];
      grid.rooms.forEach((room,index)=>{
        // Paint horizontal runs so the flooring follows the outline of each room.
        for(let i=0;i<room.cells.length;) {
          const first=room.cells[i++], row=Math.floor(first/w); let last=first;
          while(i<room.cells.length && room.cells[i]===last+1 && Math.floor(room.cells[i]/w)===row)last=room.cells[i++];
          const x=first%w, right=last%w+1;
          face([[x,row,0],[right,row,0],[right,row+1.12,0],[x,row+1.12,0]],roomFloor[(Math.floor(row/4)+index)%4]);
        }
        if(layout.value==='furnished')mobiliarAmbiente(room,index,h,(x,y,bw,bd,z,bh,color)=>{
          objects.push({order:-(x+bw/2)*s+(y+bd/2)*c+z*.02,paint:()=>paintBox(x,y,bw,bd,z,bh,color)});
        });
      });
      let walls=0;
      const wallH=h*.48;
      for(let y=0;y<d;y++)for(let x=0;x<w;x++){
        if(!occupied(x,y))continue;
        walls++;
        objects.push({order:-(x+.5)*s+(y+.5)*c,paint:()=>{
          const side=s>=0?x:x+1;
          if(!occupied(s>=0?x-1:x+1,y))face([[side,y,0],[side,y+1,0],[side,y+1,wallH],[side,y,wallH]],colors[2]);
          if(!occupied(x,y+1))face([[x,y+1,0],[x+1,y+1,0],[x+1,y+1,wallH],[x,y+1,wallH]],colors[1]);
          if(grid.fittings){
            pintarEsquadria(grid.fittings[y*w+x],wallH,(z,top,color)=>{
              if(!occupied(s>=0?x-1:x+1,y))face([[side,y,z],[side,y+1,z],[side,y+1,top],[side,y,top]],color);
              if(!occupied(x,y+1))face([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,top],[x,y+1,top]],color);
            });
          }
          face([[x,y,wallH],[x+1.08,y,wallH],[x+1.08,y+1.08,wallH],[x,y+1.08,wallH]],colors[0]);
        }});
      }
      objects.sort((a,b)=>a.order-b.order).forEach(o=>o.paint());
      if(sketch)status.textContent=grid.rooms.length?'Maquete do seu esboço. Altere o ângulo para explorar os ambientes.':'Paredes do seu esboço em 3D. Feche um cômodo no desenho para visualizar o piso e a cobertura.';
      else if(uploaded)status.textContent=!walls?'A imagem tem poucos contornos legíveis. Experimente uma foto de cima, bem iluminada e recortada na planta.':!grid.rooms.length?'Paredes em perspectiva. Para sugerir móveis, precisamos de ambientes com contornos mais definidos.':layout.value==='furnished'?'Sua planta em perspectiva, com pisos e uma sugestão de mobiliário.':'Sua planta em perspectiva, com pisos e paredes.';
    } else {
      const side=s>=0?0:w;
      face([[side,0,0],[side,d,0],[side,d,h],[side,0,h]],colors[1]);
      face([[0,0,h],[w,0,h],[w,d,h],[0,d,h]],colors[0]);
      texture(0,d,h,[w,d,h],[0,d,0]);
    }
    g.resetTransform();g.fillStyle='#525454';g.font='17px system-ui';g.fillText('FORZ ENGENHARIA  /  ESTUDO CONCEITUAL',32,630);
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
  function refresh(){
    const plan=sketch || type.value==='plan';
    if(sketch&&!sketchGrid)return;
    if(plan)grid=sketch?sketchGrid:scan(source());
    el('ref-tip').textContent=plan?'Anexe uma foto da planta vista de cima. Veja a casa por fora e selecione Interior mobiliado para explorar os ambientes.':'Recorte a foto nos limites da fachada. Ela será aplicada à frente de um volume com profundidade ajustável.';
    el('dimension-label').textContent=plan?'Altura das paredes':'Profundidade do volume';
    el('layout-label').hidden=!plan;
    status.textContent=uploaded?'Perspectiva criada com a sua referência.':(plan?'Planta':'Fachada')+' de exemplo. Selecione uma imagem para ver seu projeto.';
    const ref=plan?'planta baixa':'fachada';
    prompt.value='Use a imagem de '+ref+' que anexei como referência para criar uma perspectiva arquitetônica fotorrealista. '+(plan?'Respeite a distribuição dos ambientes e as aberturas visíveis.':'Preserve os vãos e as proporções visíveis da fachada.')+' Use a paleta '+style.selectedOptions[0].textContent.toLowerCase()+' e iluminação natural. Trate as dimensões não informadas como aproximadas.';
    schedule();
  }
  type.addEventListener('change',refresh);style.addEventListener('change',refresh);
  for(const control of [angle,depth,layout])control.addEventListener('input',schedule);
  file.addEventListener('change',async()=>{
    const token=++version, selection=file.files[0];if(!selection)return;
    if(!['image/png','image/jpeg','image/webp'].includes(selection.type)||selection.size>15*1024*1024){
      file.value='';status.textContent='Selecione uma imagem JPG, PNG ou WebP de até 15 MB.';return;
    }
    const url=URL.createObjectURL(selection), img=new Image();
    try{
      img.src=url;await img.decode();if(token!==version)return;
      const scaled=document.createElement('canvas'), ratio=Math.min(1,1600/Math.max(img.width,img.height));
      scaled.width=Math.max(1,Math.round(img.width*ratio));scaled.height=Math.max(1,Math.round(img.height*ratio));
      scaled.getContext('2d').drawImage(img,0,0,scaled.width,scaled.height);uploaded=scaled;if(type.value==='plan')layout.value='exterior';refresh();
    }catch{if(token===version){file.value='';status.textContent='Não foi possível abrir essa imagem. Escolha outro arquivo.';}}
    finally{URL.revokeObjectURL(url);}
  });
  el('ref-save').onclick=()=>{draw();const a=document.createElement('a');a.download='forz-estudo-conceitual.png';a.href=canvas.toDataURL();a.click();};
  el('ref-copy').onclick=async()=>{try{await navigator.clipboard.writeText(prompt.value);status.textContent='Pedido copiado. Anexe a referência ao abrir o ChatGPT.';}catch{prompt.focus();prompt.select();status.textContent='Selecione e copie o pedido.';}};
  el('ref-quote').onclick=()=>{
    const field=document.querySelector('#briefing [name="scope"]');
    const message='Tenho interesse em um estudo a partir de '+(sketch?'um esboço desenhado no Estúdio 3D':type.selectedOptions[0].textContent.toLowerCase())+', com acabamento '+style.selectedOptions[0].textContent.toLowerCase()+'.';
    if(!field.value.includes(message)&&field.value.length+message.length+1<=field.maxLength)field.value=[field.value,message].filter(Boolean).join('\n');
    field.dispatchEvent(new Event('input',{bubbles:true}));
  };
  refresh();
})();
