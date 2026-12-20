const GuardJournal = (() => {
  const dawn=new Image();
  dawn.src='assets/guard/dawn.webp';
  const finishingHit=new WeakMap(), shotEntries=new WeakMap(), victims=new WeakMap();

  function remember(n,toy,e,action,x=e.x) {
    const old=n.journal.guard;
    if(!old || x>old.x || (x===old.x && action==='dispersed')) {
      n.journal.guard={toy,type:e.type,wave:n.wave+1,action,x};
    }
  }
  function damage(e,p,previousHp) {
    if(previousHp>0 && e.hp<=0) finishingHit.set(e,p?p.id:'lamp');
  }
  function dispersed(n,e) {remember(n,finishingHit.get(e),e,'dispersed');}
  function snapshot(n) {
    return {
      enemies:n.en.filter(e=>!e.dead && e.hp>0).map(e=>({e,x:e.x,hp:e.hp,stun:e.stun,glue:e.glue,slow:e.slowT})),
      friends:n.placed.filter(p=>p.alive).map(p=>({p,hp:p.hp,boost:p.boost})),
      hearts:n.hearts,units:n.placed.length,shots:n.pr.length,waves:n.waves.length
    };
  }
  function hit(entry,e) {
    const seen=victims.get(entry);
    if(!seen.has(e)) {seen.add(e);entry.hits++;}
  }
  function impact(projectile,e) {
    const entry=shotEntries.get(projectile);
    if(entry && e.hp>0) hit(entry,e);
  }
  function afterCast(n,p,before,bedsideEnemy) {
    const entry={toy:p.id,wave:n.wave+1,hits:0,pushed:0,held:0,slowed:0,
      hearts:n.hearts-before.hearts,repaired:0,boosted:0,hatched:n.placed.length>before.units,launched:0};
    victims.set(entry,new Set());
    for(const {e,x,hp,stun,glue,slow} of before.enemies) {
      if(e.hp<hp) hit(entry,e);
      if(e.x<x){
        entry.pushed++;
        if(e===bedsideEnemy) entry.pushedAtBed=e.type;
        remember(n,p.id,e,'pushed',x);
      }
      if(e.hp>0 && (e.stun>stun || e.glue>glue)){entry.held++;remember(n,p.id,e,'held',x);}
      if(e.hp>0 && e.slowT>slow) {entry.slowed++;remember(n,p.id,e,'slowed',x);}
    }
    for(const {p:friend,hp,boost} of before.friends) {
      if(friend.hp>hp) entry.repaired++;
      if(friend.boost>boost) entry.boosted++;
    }
    for(const pr of [...n.pr.slice(before.shots),...n.waves.slice(before.waves)]) {
      shotEntries.set(pr,entry);entry.launched++;
    }
    n.journal.casts.push(entry);
    return entry;
  }
  function effect(c) {
    const text=[];
    if(c.hearts>0) text.push('把滑开的一角被子重新盖好了');
    if(c.hatched) text.push('小满二号破壳出来帮忙了');
    if(c.pushed) text.push('把'+c.pushed+'只影子往衣柜推远了');
    if(c.held) text.push((c.toy==='cloud'?'黏住了':'定住了')+c.held+'只影子');
    if(c.slowed) text.push('让'+c.slowed+'只影子的脚步慢下来');
    if(c.hits && !c.pushed && !c.held && !c.slowed) text.push('打中了'+c.hits+'只影子');
    if(c.boosted) text.push('给'+c.boosted+'位伙伴加了把劲');
    if(c.repaired) text.push(c.toy==='musicbox'?'帮'+c.repaired+'位伙伴补好了伤处':'补好了自己的伤处');
    if(!text.length) return c.launched?'飞出去了，这回没有打中影子。':'本领用过了，这一回影子和伙伴都还跟刚才一样。';
    return text.join('，')+'。';
  }
  return {dawn,remember,damage,dispersed,snapshot,afterCast,impact,effect};
})();
