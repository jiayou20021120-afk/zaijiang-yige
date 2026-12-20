// Each plate reuses the story engine's seeded distance field to reveal the painting.
const StoryWash=(()=>{
  const width=320,height=180;
  function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  const images={jungle:'assets/guard/story-jungle.webp',ocean:'assets/guard/story-ocean.webp',space:'assets/guard/story-space.webp',candy:'assets/guard/story-candy.webp'};
  const layers=new Map(Object.entries(images).map(([key,src])=>{
    const art=new Image();art.src=src;
    const sheet=surface(960,540),mask=surface(width,height),ink=mask.getContext('2d');
    return [key,{art,sheet,mask,ink,pixels:ink.createImageData(width,height),step:-1}];
  }));
  const ready=Promise.all([...layers.values()].map(layer=>layer.art.decode()));
  const foreground=surface(width,height),cut=foreground.getContext('2d');
  // Preserve the family and bedding in all four lighting states.
  cut.filter='blur(2px)';cut.fillStyle='#fff';cut.beginPath();cut.moveTo(184,136);
  cut.bezierCurveTo(188,113,195,86,208,71);cut.quadraticCurveTo(214,56,225,55);
  cut.bezierCurveTo(218,28,252,22,255,40);cut.lineTo(256,55);
  cut.bezierCurveTo(268,37,287,37,297,56);cut.lineTo(320,50);
  cut.lineTo(320,140);cut.lineTo(212,137);cut.closePath();cut.fill();
  const protectedPixels=cut.getImageData(0,0,width,height).data;
  function reveal(layer,state,step){
    const progress=step/64,rgba=layer.pixels.data;
    for(let i=0;i<state.V.length;i++){
      const reach=Math.min(1,Math.max(0,(1.32*progress-state.V[i]+.10)/.22));
      rgba[4*i+3]=Math.round(255*reach*reach*(3-2*reach)*(1-protectedPixels[4*i+3]/255));
    }
    layer.ink.putImageData(layer.pixels,0,0);
    const g=layer.sheet.getContext('2d');g.globalCompositeOperation='copy';
    g.drawImage(layer.art,0,0,layer.sheet.width,layer.sheet.height);
    g.globalCompositeOperation='destination-in';g.drawImage(layer.mask,0,0,layer.sheet.width,layer.sheet.height);
    g.globalCompositeOperation='source-over';layer.step=step;
  }
  const mixed=surface(960,540),previous=surface(960,540);
  const wash=surface(960,540),blend=wash.getContext('2d');
  let order='',fade=1;
  function blendWash(){
    blend.clearRect(0,0,wash.width,wash.height);
    blend.globalAlpha=1-fade;blend.drawImage(previous,0,0);
    // Add premultiplied colors so overlapping paint retains its coverage at mid-fade.
    blend.globalCompositeOperation='lighter';blend.globalAlpha=fade;blend.drawImage(mixed,0,0);
    blend.globalAlpha=1;blend.globalCompositeOperation='source-over';
  }
  function draw(g,states,dt,opacity,quiet){
    const active=Object.keys(images).filter(id=>states[id].target>0).sort((a,b)=>states[a].lastMention-states[b].lastMention);
    if(!active.length){order='';fade=1;return;}
    const signature=active.join(','),changed=signature!==order;
    if(changed&&order){
      const p=previous.getContext('2d');p.globalCompositeOperation='copy';p.drawImage(fade<1?wash:mixed,0,0);fade=quiet?1:0;
    }
    order=signature;let dirty=changed;
    for(const key of active){
      const state=states[key],layer=layers.get(key);
      state.shown=Math.min(state.target,state.shown+dt*(quiet?1.2:.32));
      const step=Math.round(state.shown*64);
      if(layer.art.naturalWidth&&layer.step!==step){reveal(layer,state,step);dirty=true;}
    }
    if(dirty){
      const ink=mixed.getContext('2d');ink.clearRect(0,0,mixed.width,mixed.height);
      for(const key of active)ink.drawImage(layers.get(key).sheet,0,0);
    }
    fade=Math.min(1,fade+dt*1.6);
    if(fade<1)blendWash();
    g.save();g.globalAlpha=opacity;g.drawImage(fade<1?wash:mixed,0,0,width,height);g.restore();
  }
  function paintLetter(paper, theme) {
    const g=paper.getContext('2d'), w=paper.width, h=paper.height;
    g.clearRect(0,0,w,h);
    if (!theme) return;
    g.drawImage(layers.get(theme).art,0,0,w,h);
    const edge=g.createLinearGradient(0,h,w*.26,h*.25);
    edge.addColorStop(0,'rgba(0,0,0,.9)');
    edge.addColorStop(.43,'rgba(0,0,0,.55)');
    edge.addColorStop(1,'transparent');
    g.globalCompositeOperation='destination-in';
    g.fillStyle=edge;g.fillRect(0,0,w,h);
    g.globalCompositeOperation='source-over';
  }
  return {ready,draw,paintLetter};
})();
