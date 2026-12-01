// Draw the joinery along a visible wall face in both model views.
function pintarEsquadria(code,height,panel){
  if(!code)return;
  if(code<=2){
    panel(0,height*.82,code===2?'#594035':'#996b4d');
    panel(height*.78,height*.82,'#594035');
  }else{
    panel(height*.31,height*.77,code===4?'#3d535a':'#a0cdd8');
    panel(height*.30,height*.34,'#3d535a');
    panel(height*.74,height*.78,'#3d535a');
  }
}
// Extrude the detected footprint, including setbacks. Merge collinear perimeter
// edges so architectural details belong to a facade rather than a raster cell.
function desenharExterior(grid,height,colors,sine,cosine,face){
  const {w,h,footprint}=grid, walls=[],roof=[];
  const inside=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&footprint[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;){
    if(!inside(x,y)){x++;continue;}
    const start=x;
    while(inside(x,y))x++;
    const previous=roof[roof.length-1];
    if(previous && previous[0]===start && previous[2]===x && previous[3]===y)previous[3]=y+1;
    else roof.push([start,y,x,y+1]);
  }
  if(!roof.length)return false;
  function scanEdges(rows,cols,horizontal){
    for(let row=0;row<rows;row++)for(let col=0;col<cols;){
      const edge=i=>{
        if(i>=cols)return false;
        return horizontal?inside(i,row)&&!inside(i,row+1):
          inside(row,i)&&!inside(row+(sine>=0?-1:1),i);
      };
      if(!edge(col)){col++;continue;}
      const start=col;while(edge(col))col++;
      const x=horizontal?start:row+(sine>=0?0:1),y=horizontal?row+1:start;
      walls.push({x,y,len:col-start,horizontal,order:-(x+(horizontal?(col-start)/2:0))*sine+(y+(horizontal?0:(col-start)/2))*cosine});
    }
  }
  scanEdges(h,w,true);scanEdges(w,h,false);
  const front=walls.filter(a=>a.horizontal).sort((a,b)=>b.len-a.len)[0];
  walls.sort((a,b)=>a.order-b.order);
  // Ground shadow follows the same footprint as the roof.
  for(const [x,y,r,b] of roof)face([[x+3,y+4,0],[r+3,y+4,0],[r+3,b+4.12,0],[x+3,b+4.12,0]],'#b8b9a7');
  for(const wall of walls){
    const {x,y,len,horizontal}=wall;
    const at=(u,z)=>[x+(horizontal?u:0),y+(horizontal?0:u),z];
    const panel=(left,right,bottom,top,color)=>face([at(left,bottom),at(right,bottom),at(right,top),at(left,top)],color);
    panel(0,len,0,height,horizontal?colors[3]:colors[1]);
    panel(0,len,0,height*.055,'#91877b');
    panel(0,len,height*.84,height*.93,colors[2]);
    panel(0,len,height*.93,height,colors[0]);
    if(grid.fittings){
      for(let i=0;i<len;i++){
        const cx=horizontal?x+i:x-(sine<0?1:0),cy=horizontal?y-1:y+i;
        pintarEsquadria(grid.fittings[cy*w+cx],height,(z,top,color)=>panel(i,i+1.015,z,top,color));
      }
      continue;
    }
    if(len<height*.56)continue;
    const entry=wall===front;
    let start=len*.10;
    if(entry){
      const end=start+Math.min(len*.24,height*.50);
      panel(start,end,.01,height*.78,'#69503c');
      panel(start+(end-start)*.76,start+(end-start)*.80,height*.25,height*.54,'#d8cbb6');
      start=end+len*.09;
    }
    const space=len*.91-start;
    if(space<height*.30)continue;
    const bays=Math.min(5,Math.max(1,Math.round(space/(height*1.25))));
    for(let i=0;i<bays;i++){
      const a=start+i*space/bays,b=a+space/bays*.82;
      panel(a,b,height*.25,height*.73,'#384244');
      const t=Math.min(height*.025,(b-a)*.07);
      panel(a+t,b-t,height*.25+t,height*.73-t,horizontal?'#a5bcc1':'#889fa4');
      panel((a+b)/2-t*.5,(a+b)/2+t*.5,height*.25,height*.73,'#475355');
    }
  }
  for(const [x,y,r,b] of roof)face([[x,y,height],[r,y,height],[r,b+.09,height],[x,b+.09,height]],'#dedbd3');
  return true;
}
