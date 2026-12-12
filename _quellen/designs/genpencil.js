window.genPencil=function(){const OUT={};
  /* Buntstift-Rahmen, -Kreise und -Schraffuren einmalig als Bilder erzeugen (statt Live-Filter, schont das iPhone) */
  const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296;};};
  const wobF=R=>{const ph=[R()*6.28,R()*6.28,R()*6.28],f=[.6+R()*.8,2+R()*1.5,5+R()*3];return t=>1.1*Math.sin(f[0]*t*6.283+ph[0])+.5*Math.sin(f[1]*t*6.283+ph[1])+.25*Math.sin(f[2]*t*6.283+ph[2])+(R()-.5)*.3;};
  const line=(g,p,d)=>{g.setLineDash(d||[]);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
  const put=(name,c)=>{OUT[name]=c.toDataURL('image/png');};
  const S=2;
  /* Körnungs-Textur einmal berechnen (256×256, drei Oktaven Wertrauschen), dann nur noch nachschlagen */
  const NT=(()=>{const R=rng(4242),G=64,T=new Float32Array(G*G);for(let i=0;i<T.length;i++)T[i]=R();
    const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,a=T[(yi&63)*G+(xi&63)],b=T[(yi&63)*G+((xi+1)&63)],c2=T[((yi+1)&63)*G+(xi&63)],e=T[((yi+1)&63)*G+((xi+1)&63)];return (a*(1-fx)+b*fx)*(1-fy)+(c2*(1-fx)+e*fx)*fy;};
    const N=new Float32Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const n=.55*vn(x*.45,y*.45)+.3*vn(x*.9+17,y*.9+5)+.15*vn(x*.1875+3,y*.1875+9);N[y*256+x]=Math.max(0,Math.min(1,1.5-1.55*n));}return N;})();
  const NC=document.createElement('canvas');NC.width=NC.height=256;{const g=NC.getContext('2d'),im=g.createImageData(256,256);for(let k=0;k<65536;k++)im.data[k*4+3]=NT[k]*255;g.putImageData(im,0,0);}
  /* Körnung: Deckkraft mit der Rausch-Textur multiplizieren (Grafikkarte, ohne Pixel-Schleife) */
  const grain=(c,seed)=>{const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,-((seed*37)&255),-((seed*91)&255));g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.fillStyle=g.createPattern(NC,'repeat');g.fillRect(0,0,c.width+256,c.height+256);g.restore();return c;};
  const frame=(col,seed,dashed,small)=>{const W=small?120:200,H=small?44:100,m=small?4:5,rad=small?2.2:6,R=rng(seed),c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d');g.scale(S,S);g.lineJoin=g.lineCap='round';g.strokeStyle=col;
    const p=[],edge=(x0,y0,x1,y1,nx,ny)=>{const w=wobF(R),N=Math.max(12,Math.round(Math.hypot(x1-x0,y1-y0)/2));for(let i=0;i<=N;i++){const t=i/N,o=w(t)*(small?.32:1.3)+(R()-.5)*(small?.14:.45);p.push([x0+(x1-x0)*t+nx*o,y0+(y1-y0)*t+ny*o]);}};
    const k=()=>rad*(small?.85+R()*.3:.6+R()*.8),tl=k(),tr=k(),br=k(),bl=k();
    edge(m+tl,m,W-m-tr,m,0,1);p.push([W-m-tr*.29,m+tr*.29]);edge(W-m,m+tr,W-m,H-m-br,1,0);p.push([W-m-br*.29,H-m-br*.29]);
    edge(W-m-br,H-m,m+bl,H-m,0,1);p.push([m+bl*.29,H-m-bl*.29]);edge(m,H-m-bl,m,m+tl,1,0);p.push([m+tl*.29,m+tl*.29]);p.push(p[0]);
    const dm=[];for(let i=0;i<60;i++)dm.push(i%2?.2+R()*.5:6+R()*20);g.globalAlpha=.85;g.lineWidth=small?1.7:2.2;line(g,p,dashed?[7,4]:dm);
    const da=[];for(let i=0;i<40;i++)da.push(i%2?.6+R()*1.6:2+R()*12);g.globalAlpha=small?.3:.4;g.lineWidth=small?.8:1;line(g,p.map(([x,y])=>small?[x+(R()-.5)*.4,y+(R()-.5)*.4]:[x+R()-.5,y+R()-.5]),da);return grain(c,seed);};
  const circ=(col,seed)=>{const Z=40,R=rng(seed),w=wobF(R),c=document.createElement('canvas');c.width=c.height=Z*S;const g=c.getContext('2d');g.scale(S,S);g.lineCap='round';g.strokeStyle=col;g.globalAlpha=.9;g.lineWidth=1.8;
    const p=[];for(let i=0;i<=43;i++){const t=i/40,r=Z/2-3.2+w(t)*.55;p.push([Z/2+r*Math.cos(t*6.283-1.2),Z/2+r*Math.sin(t*6.283-1.2)]);}line(g,p);return grain(c,seed);};
  const hatch=(col,seed)=>{const W=120,H=60,R=rng(seed),c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d');g.scale(S,S);g.lineCap='round';g.strokeStyle=col;
    for(let i=0;i<130;i++){const x=R()*W,y=R()*H,l=28+R()*24,a=(-66+R()*12)*Math.PI/180,dx=l/2*Math.cos(a),dy=l/2*Math.sin(a);g.lineWidth=1.2+R()*.9;g.globalAlpha=.3+R()*.32;
      const da=[];for(const ox of [-W,0,W])for(const oy of [-H,0,H]){const X=x+ox,Y=y+oy;if(X+Math.abs(dx)<-2||X-Math.abs(dx)>W+2||Y+Math.abs(dy)<-2||Y-Math.abs(dy)>H+2)continue;line(g,[[X-dx,Y-dy],[X+dx,Y+dy]],da);}}return grain(c,seed);};
  const C={blau:'#3d6fc9',gruen:'#2f8f5b',rot:'#d0463b',gelb:'#e2b200',grau:'#7b8496',lila:'#7b4fc9'},HC={blau:'#3d6fc9',rot:'#d0463b',gelb:'#e8b400',gruen:'#2f8f5b',lila:'#7b4fc9',grau:'#7b8496'};
  const BIG={blau:[0,1],gruen:[0,1],rot:[0,1],gelb:[0,1],grau:[0,1]};
  Object.entries(C).forEach(([n,col],i)=>{(BIG[n]||[]).forEach(j=>put(`--fr-${n}-${j}`,frame(col,i*17+3+j*13)));if(n==='grau')put('--frd-'+n,frame(col,i*17+8,true));put('--frs-'+n,frame(col,i*17+9,false,true));if(['grau','rot','gruen'].includes(n))put('--ci-'+n,circ(col,i*17+3));});
  Object.entries(HC).forEach(([n,col],i)=>put('--h-'+n,hatch(col,i*12+11)));return OUT;}
