const NightMail = (() => {
 const art = Object.fromEntries(['room','rabbit','postman','slipper','train','moth','mouse','box'].map(k=>[k,'assets/nightmail/'+k+'.webp']));
 const title='衣柜里的晚班邮差';
 const places={
  door:['衣柜',13,52,'门里有人用指甲轻轻敲了三下。'],
  drawer:['小抽屉',30,61,'抽屉只肯开一指宽，里面有个圆东西在滚。'],
  shelf:['书架',30,33,'最薄的小书倒扣着，书缝里传来火车的汽笛。'],
  sill:['窗台',52,32,'月亮挂在玻璃上。一只灰扑扑的蛾子，把自己当成了窗花。'],
  bed:['被角',83,49,'小满的一只脚伸出了被子，床沿垂着一截蓝线。'],
  rug:['地毯车站',43,83,'两条磨亮的毯纹通向衣柜。小火车一直在等末班客。']
 };
 // Each errand sends the player back into the room; its last step changes play or scenery.
 const errands=[
  {id:'eye',name:'少了一只眼睛',steps:[['drawer','接住滚出来的纽扣','一颗蜂蜜色纽扣落进手心。被角上刚好垂着蓝线。'],['bed','穿好蓝线','线穿过纽扣的两个小孔。布兔在衣柜门口等你。'],['door','给布兔缝上眼睛','布兔眨了眨眼。现在连远一点的脚步，它也能提早拦住。']],keepsake:'蜂蜜色的纽扣'},
  {id:'moth',name:'把月亮还给蛾子',steps:[['sill','听窗蛾扑翅','“我把邮票认成了月亮。”它指指书架里那张银纸。'],['shelf','揭下月牙邮票','你揭下银邮票，纸页上留下弯弯的印。拿去窗台试试。'],['sill','贴一轮纸月亮','窗蛾停上了纸月亮。守夜时，它会把一只飞影引回窗边。']],keepsake:'窗上的纸月亮'},
  {id:'train',name:'地毯末班车',steps:[['rug','摇响车站小铃','铁轨断了一小截。乘务员在车窗里举起一把尺子的画。'],['drawer','取出木尺当桥','尺子的长度正好。乘客已经从窗里探出脑袋了。'],['rug','把木尺架上断轨','末班车开了！每班守夜，它会载走第一只贴地的影子。']],keepsake:'一张打过孔的车票'},
  {id:'song',name:'走调的八音盒',steps:[['shelf','拧半圈发条','八音盒只会唱头两个音。门后有人正哼第三个。'],['door','学邮差哼最后一声','他哼了个很低很低的“咚”。书架那头的簧片跟着颤了一下。'],['shelf','替八音盒接一句','整段晚安曲响了。影子听见曲子，会走得慢一点。']],keepsake:'晚安曲的第三个音'},
  {id:'nest',name:'袜子里的房客',steps:[['bed','掀开空袜口','一只小绒鼠探出头：“风一来，我的家就要滚下床。”'],['rug','抽出一段软毯边','软毯边正好能卷成小窝。小绒鼠还在被角等你。'],['bed','给绒鼠垫一个窝','它把袜口折成小枕头。下一次影子扑向被子，它会替小满掖住一次。']],keepsake:'一枚小小的鼠爪印'},
  {id:'mint',name:'薄荷的夜班',steps:[['sill','摸摸垂下来的薄荷叶','叶背干干的。衣柜铜把手上，正挂着一滴夜露。'],['door','用信纸边接住露珠','露珠在纸槽里晃来晃去。把它带回窗边吧。'],['sill','把露珠喂给薄荷','薄荷抬起头。风穿过叶子，拖鞋船划过的路变得更宽。']],keepsake:'一片舒展开的叶子'},
  {id:'star',name:'被面上的星座',steps:[['bed','沿着被面的针脚数星星','三颗星只绣了两颗半。窗框刚好把天上的第三颗围了起来。'],['sill','记下第三颗星的位置','原来缺的那一针，在月亮的右下角。'],['bed','把银线搭回针脚','被面上亮起一个小勺子。守夜时它的勺柄会指向下一阵脚步。']],keepsake:'被面上的三颗星'},
  {id:'ticket',name:'没有地址的明信片',steps:[['door','捡起空白明信片','收件人写着“还醒着的那个”。窗蛾和列车员都还没睡。']],keepsake:'一张有了地址的明信片'}
 ];
 const resultName={boat:'布兔自己捡回了信',lamp:'邮差把信送到了枕边'};
 const laneName=['靠衣柜的毯纹','靠床脚的毯纹'];
 const scores=[[0,1,0,1],[1,0,1,0,1]];
 function open(host,record){
  const dlg=document.createElement('dialog');dlg.className='night-mail';dlg.setAttribute('aria-label',title);
  const fresh=()=>({phase:'arrival',round:0,hearts:3,lane:null,steps:{},destination:'',rows:0,pulses:[],usedNest:false,friend:host.friend||null,ending:null});
  const s=record?structuredClone(record):host.read()||fresh();
  if(!record&&host.friend)s.friend=host.friend;
  let site=null,note='',walking=null,puzzle=null,letterOpen=false,sequence=0,battle=null,raf=0,travel=0,held=null,down=null,squelch=false,logOpen=false;
  const ended=()=>s.phase==='end',done=q=>q.id==='ticket'?!!s.destination:(s.steps[q.id]||0)===q.steps.length;
  const has=id=>done(errands.find(q=>q.id===id));
  const button=(id,label,secondary=false)=>'<button type="button" data-do="'+id+'"'+(secondary?' class="secondary"':'')+'>'+label+'</button>';
  dlg.innerHTML='<main class="nm-spread"><header><span>再讲一个 <i>／</i> 玩具守夜</span><button data-do="leave">回到目录</button></header><div class="nm-layout"><div class="nm-scene"><div class="nm-world"><img class="nm-room" alt="夜里的小满卧室，衣柜在左，窗台在中间，床在右"><div class="nm-decor"></div><div class="nm-trails"></div><div class="nm-actors"></div><div class="nm-shadows"></div><div class="nm-spots"></div></div><button class="nm-back" data-do="back" hidden>‹ 回到房间</button></div><section class="nm-page"><p class="nm-folio">第一夜 · 小满的卧室</p><h1 tabindex="-1"></h1><p class="nm-status"></p><p class="nm-copy" aria-live="polite"></p><div class="nm-actions"></div><details class="nm-notes"><summary>翻看夜巡手记</summary><div></div></details></section></div></main>';
  document.body.append(dlg);const el=q=>dlg.querySelector(q),world=el('.nm-world'),actors=el('.nm-actors'),spots=el('.nm-spots'),trails=el('.nm-trails'),foes=el('.nm-shadows');
  el('.nm-room').src=art.room;dlg.showModal();
  const save=()=>{
   if(record||ended())return;
   host.write(battle?{...s,phase:s.round?'between':'place',hearts:battle.hearts,usedNest:battle.usedNest}:s);
  };
  function leave(){cancelAnimationFrame(raf);clearTimeout(travel);dlg.close();dlg.remove();host.leave(!!record||ended());}
  function actor(key,asset,x,y,h,action,label){
   const tag=action?'button':'div';return '<'+tag+' class="nm-actor nm-'+key+'" style="left:'+x+'%;top:'+y+'%;height:'+h+'%" '+(action?'type="button" data-do="'+action+'" aria-label="'+label+'"':'aria-hidden="true"')+'><img draggable="false" src="'+art[asset]+'" alt=""></'+tag+'>';
  }
  function stamp(symbol,x,y,cls=''){return '<span aria-hidden="true" class="nm-token '+cls+'" style="left:'+x+'%;top:'+y+'%">'+symbol+'</span>';}
  function paint(){
   const oldRabbit=el('.nm-bunny'),last=oldRabbit&&[oldRabbit.style.left,oldRabbit.style.top];
   const exploring=['arrival','place','between','letter'].includes(s.phase),r=s.lane===null?[78,76]:[58,s.lane?93:82];
   if(ended()){r[0]=s.ending==='boat'?72:86;r[1]=s.ending==='boat'?73:57;}
   if(walking&&exploring&&!site){r[0]=walking[0];r[1]=walking[1];}
   if(site){r[0]=places[site][1];r[1]=Math.max(77,places[site][2]+8);}
   if(s.phase==='letter'&&s.rows){r[0]=72-19*s.rows;r[1]=88;}
   dlg.dataset.phase=s.phase;world.style.transformOrigin=site?places[site][1]+'% '+places[site][2]+'%':'50% 60%';world.style.transform=site?'scale(1.38)':'none';
   el('.nm-back').hidden=!site;
   const rabbitAction=s.phase==='place'||s.phase==='battle'?'rabbit':null;
   actors.innerHTML=actor('bunny','rabbit',r[0],r[1],22,rabbitAction,'移动布兔')+
    (s.phase==='letter'||ended()?actor('carrier','postman',ended()?(s.ending==='lamp'?72:23):19+s.pulses.length*20,77,40):'')+
    (s.phase==='battle'||s.phase==='letter'?actor('boat','slipper',s.phase==='letter'?73-19*s.rows:46,s.phase==='letter'?94:(s.lane?95:84),14,'row','划拖鞋船'):'');
   if(last&&(last[0]!==r[0]+'%'||last[1]!==r[1]+'%')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    el('.nm-bunny').animate([{left:last[0],top:last[1]},{left:r[0]+'%',top:r[1]+'%'}],{duration:490,easing:'ease-out'});
   }
   if(has('eye'))el('.nm-bunny').classList.add('mended');
   if(s.phase==='letter')actors.insertAdjacentHTML('beforeend','<button class="nm-lamp" aria-label="按住小灯，松开发光" data-do="flash">✧</button>');
   if(s.phase==='arrival')actors.insertAdjacentHTML('beforeend',stamp('✉',16,73,'nm-letter'));
   if(s.phase==='letter'||ended())actors.insertAdjacentHTML('beforeend',stamp('✉',ended()?(s.ending==='boat'?69:89):35,ended()?(s.ending==='boat'?69:44):83,'nm-letter'));
   if(s.phase==='letter'&&s.rows<2)actors.insertAdjacentHTML('beforeend',stamp(' ',48,86,'nm-huddle')+(s.rows===0?stamp(' ',60,88,'nm-huddle'):''));
   trails.innerHTML=['place','battle'].includes(s.phase)?[0,1].map((v)=>'<button type="button" class="nm-lane" style="top:'+(v?91:79)+'%" aria-pressed="'+(v===s.lane)+'" data-do="lane'+v+'">'+laneName[v]+'</button>').join(''):'';
   spots.innerHTML=exploring&&!site&&s.phase!=='place'?Object.entries(places).map(([id,[name,x,y]])=>'<button class="nm-place" style="left:'+x+'%;top:'+y+'%" data-do="visit-'+id+'">'+name+'</button>').join(''):'';
   if(puzzle){
    const points=puzzle==='star'?[[52,62],[68,53],[84,62]]:[[17,51],[33,48],[49,51]];
    const labels=puzzle==='star'?['第一颗星','第二颗星','第三颗星']:['低音','中音','高音'];
    spots.innerHTML=points.map(([x,y],i)=>'<button class="nm-piece" data-do="piece-'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+labels[i]+'">'+(puzzle==='star'?'✦':['低','中','高'][i])+'</button>').join('');
    spots.dataset.progress=String(sequence);
   }else delete spots.dataset.progress;
   const prop=(key,x,y,h,cls='')=>'<img class="nm-prop '+cls+'" alt="" src="'+art[key]+'" style="left:'+x+'%;top:'+y+'%;height:'+h+'%">';
   el('.nm-decor').innerHTML=prop('train',39,86,has('train')?12:8,has('train')?'nm-train':'')+
    prop('moth',s.nightTrain?39:57,s.nightTrain?77:30,has('moth')?8:5,s.nightTrain?'nm-train':'nm-flutter')+
    prop('mouse',89,73,has('nest')?11:6)+prop('box',30,59,has('song')?10:6)+
    (has('star')?stamp('✧ · ✧',80,57):'')+(has('mint')?stamp('❧',48,36):'')+
    (s.destination?stamp('✉',s.destination==='窗台'?50:40,s.destination==='窗台'?47:82):'');
   el('.nm-folio').textContent=ended()?'天亮了 · 小满的收信簿':'第一夜 · 小满的卧室';
   el('h1').textContent=site?places[site][0]:ended()?resultName[s.ending]:title;
   el('.nm-status').textContent=s.phase==='battle'?'第 '+(s.round+1)+' 班脚步　被角 '+ '♥'.repeat(s.hearts):'';
   let copy='',actions='';
   if(site){copy=note||places[site][3];for(const q of errands){const step=q.steps[s.steps[q.id]||0];if(!done(q)&&step?.[0]===site)actions+=button('err-'+q.id,step[1],!!actions);}
    if(s.steps.ticket&&!s.destination&&['sill','rug'].includes(site))actions+=button('address','把明信片送给'+(site==='sill'?'窗蛾':'列车员'));
    const trailsTo=new Set();
    for(const q of errands){const i=s.steps[q.id]||0;if(i&&!done(q)&&q.steps[i-1][0]===site&&q.steps[i])trailsTo.add(q.steps[i][0]);}
    for(const to of trailsTo)actions+=button('visit-'+to,'去'+places[to][0],true);
    if(has('train')&&has('moth')&&!s.nightTrain&&site==='rug')actions+=button('nightTrain','请窗蛾当列车的前灯');
    if(has('nest')&&has('mint')&&!s.pillow&&site==='bed')actions+=button('pillow','给绒鼠装一只薄荷枕');
    if(puzzle){actions='';copy=note;}
    actions+=button('back','回到地毯',true);
   }else if(ended()){
    copy=s.ending==='boat'?'布兔抱住信，拖鞋船在枕边靠了岸。它用爪子压平信角，念给小满听：“今晚换我陪你睡。”':'第二道光亮起来，邮差终于认出门牌。他踮起脚，把信放在小满和布兔的枕头中间。';
    if(letterOpen){
     copy='布兔：那年你把唯一的纽扣给我，扣住了我漏信的口袋。今天我顺着蓝线找到了你的家。等我下班，给我留一点枕头好吗？';
     copy+=s.ending==='boat'?'　布兔在信背画了一只拖鞋：“下次我去接你。”':'　小满在信角画了两点光：“看见这两下，就敲门。”';
    }
    actions=button('letter',letterOpen?'把信折好':'展开这封信')+button('leave','回家庭书架',true)+button('again','再走一趟',true);
   }else if(s.phase==='arrival'){copy='笃，笃。半封信从衣柜底下滑了出来。缺了一只纽扣眼的布兔从枕边坐起：“咦，是寄给我的。”';if(s.friend)copy+=(s.friend==='cat'?'橘猫':'霸王龙')+'也从河边跟来了。';actions=button('prepare','抱布兔去听脚步');}
   else if(s.phase==='place'){copy=s.lane===null?'把布兔拖到一条毯纹上，也可以点毯纹摆好。两条路都通向小满的床。':'布兔把耳朵贴在毯纹上。脚步从另一条路来时，可以把它换过去。';actions=s.lane===null?'':button('watch','听第一班脚步');}
   else if(s.phase==='between'){copy='布兔听见硬底鞋的声音：“刚才那些是影子。这一回，有人提着包来了。”趁门还没开，可以去房间里转转。';actions=button('watch','听下一班脚步');}
   else if(s.phase==='battle'){copy=note||'留心哪条毯纹先亮。点它让布兔拦住脚步，划一下拖鞋船也能把影子送回去。';actions=button('row','向左划一桨');}
   else if(s.phase==='lost'){copy='被角滑到了地上。布兔听清了上一班的脚步，等你重新把耳朵摆好。';actions=button('retry','掖好被角，再守这班');}
   else if(s.phase==='letter'){copy=s.pulses.length?'邮差停在第一道光底下。再给他亮一下，他就能找到枕头。':s.rows===2?'毯纹露出来了！信就在船头，伸手够得着。':s.rows?'第一团影子散开了。再划一桨，布兔就够得着信。':'长影子的邮包开了，那半封信落在地毯上。划船拨开影子，让布兔捡信；或按两下小灯，领邮差去枕边。';
    actions=(s.rows===2?button('pick','让布兔捡起信'):button('row','划船拨开影子'))+button('flash','点亮小灯',true);
   }
   if(!site&&note&&!['end','battle'].includes(s.phase))copy=note;
   el('.nm-copy').textContent=copy;el('.nm-actions').innerHTML=actions;
   const list=errands.filter(q=>s.steps[q.id]);el('.nm-notes').open=logOpen;
   el('.nm-notes>div').innerHTML=(s.nightTrain?'<p><b>窗蛾号夜车</b>　蛾子提着月牙邮票，替末班车照过断轨。</p>':'')+(s.pillow?'<p><b>绒鼠的薄荷枕</b>　绒鼠把枕头分给布兔一半。</p>':'')+(list.length?list.map(q=>'<p><b>'+q.name+'</b>　'+(done(q)?(q.id==='ticket'?'寄给了'+s.destination:q.keepsake):q.steps[s.steps[q.id]-1][2])+'</p>').join(''):'<p>去窗台、抽屉或被角看看。碰见的朋友会记在这里。</p>');
  }
  el('.nm-notes').ontoggle=e=>{logOpen=e.target.open;};
  function moveLane(n){s.lane=n;note='';host.tone(n?293:246);save();paint();markLane();}
  function markLane(){if(!battle)return;
   trails.querySelector('.nm-rustle')?.remove();trails.querySelector('.nm-forecast')?.remove();
   if(battle.next>=scores[s.round].length){trails.querySelectorAll('button').forEach(b=>b.classList.remove('listening'));return;}
   const index=Math.min(battle.next,scores[s.round].length-1);
   const lane=scores[s.round][index];trails.insertAdjacentHTML('beforeend',stamp('',20,lane?91:79,'nm-rustle'));
   if(has('star')&&index+1<scores[s.round].length)trails.insertAdjacentHTML('beforeend',stamp(scores[s.round][index+1]?'↘':'↗',80,53,'nm-forecast'));
   trails.querySelectorAll('button').forEach((v,i)=>v.classList.toggle('listening',i===lane));}
  function watch(){walking=null;s.phase='battle';site=null;note='';battle={hearts:s.hearts,usedNest:s.usedNest,friendHelp:false,t:0,next:0,shadows:[],last:0,train:0,moth:false};paint();markLane();raf=requestAnimationFrame(tick);}
  function tick(now){
   if(!battle)return;const dt=battle.last&&!document.hidden&&!host.paused()?Math.min(.08,(now-battle.last)/1000):0;battle.last=now;battle.t+=dt;
   const pattern=scores[s.round],b=battle;
   if(s.round===1&&b.next>=2&&!el('.nm-carrier'))actors.insertAdjacentHTML('beforeend',actor('carrier','postman',17,76,37));
   if(b.next<pattern.length&&b.t>=1.8+b.next*2.45){
    const lane=pattern[b.next],moth=b.next%3===1,node=document.createElement('i');node.className='nm-foe'+(moth?' moth':'');foes.append(node);
    b.shadows.push({x:14,lane,moth,node});b.next++;host.tone(lane?293:246);markLane();
   }
   for(const f of b.shadows){if(f.out)continue;f.x+=dt*(has('song')?8:10);
    f.node.style.left=f.x+'%';f.node.style.top=(f.lane?91:79)+(f.moth?-6:0)+'%';
    if(s.friend&&!b.friendHelp&&((s.friend==='cat')===f.moth)&&f.x>31){
     b.friendHelp=true;f.out=true;f.node.remove();el('.nm-copy').textContent=s.friend==='cat'?'河岸来的橘猫一跃，前头的飞影散开了。':'河岸来的霸王龙跺跺脚，毯子抖走了一只影子。';continue;
    }
    if((s.lane===f.lane&&f.x>=(has('eye')?42:58))||(has('train')&&!f.moth&&b.train<(s.nightTrain?2:1)&&f.x>36)||(has('moth')&&f.moth&&!b.moth&&f.x>36)){
     if(f.x<42){if(f.moth)b.moth=true;else b.train++;}
     f.out=true;f.node.remove();host.tone(392);
    }else if(f.x>=88){f.out=true;f.node.remove();if(has('nest')&&!s.usedNest){s.usedNest=true;}else{s.hearts--;}
     el('.nm-status').textContent='第 '+(s.round+1)+' 班脚步　被角 '+'♥'.repeat(s.hearts);if(!s.hearts){endWatch(false);return;}}
   }
   if(b.next===pattern.length&&b.shadows.every(f=>f.out)){endWatch(true);return;}
   raf=requestAnimationFrame(tick);
  }
  function endWatch(won){battle=null;foes.replaceChildren();note='';if(!won)s.phase='lost';else if(++s.round===2)s.phase='letter';else s.phase='between';save();paint();
   if(s.phase==='letter'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    el('.nm-letter').animate([{left:'18%',top:'57%',rotate:'-18deg'},{left:'29%',top:'61%',rotate:'14deg'},{left:'35%',top:'83%',rotate:'0deg'}],{duration:900,easing:'ease-in-out'});
   }
  }
  function row(){
   if(site)return;
   if(battle){const reach=has('mint')?80:63;for(const f of battle.shadows)if(!f.out&&f.lane===s.lane&&f.x<reach){f.out=true;f.node.remove();}
    note='船头掀起一道毯浪，把这条路上的影子推远了。';}
   else if(s.phase==='letter'){s.rows=Math.min(2,s.rows+1);s.pulses=[];note='';save();}else return;
   paint();markLane();host.tone(262);el('.nm-boat')?.animate([{translate:'0 0'},{translate:'-24px -5px'},{translate:'0 0'}],{duration:300});
  }
  function finish(route){
   if(ended()||s.phase==='delivery')return;
   s.phase='delivery';s.ending=route;host.tone(523);el('.nm-copy').textContent=route==='boat'?'布兔探出半个身子，把那封信揽进怀里。':'邮差跟着光，一步一步走向床头。';el('.nm-actions').replaceChildren();spots.replaceChildren();
   const actor=el(route==='boat'?'.nm-bunny':'.nm-carrier');actor.style.left=(route==='boat'?36:77)+'%';
   travel=setTimeout(()=>{s.phase='end';host.archive(structuredClone(s));site=null;logOpen=false;paint();},850);
  }
  function flash(duration){if(s.phase!=='letter'||site)return;s.rows=0;s.pulses.push(duration);note='';
   if(s.pulses.length===2){finish('lamp');return;}host.tone(523);save();paint();el('.nm-lamp').animate([{opacity:1},{opacity:.5}],{duration:250});}
  function act(id){
   if(id==='letter'&&ended()){letterOpen=!letterOpen;paint();return;}
   if(id==='leave'){if(s.phase!=='delivery')leave();return;}
   if(id==='again'){dlg.close();dlg.remove();host.replay();return;}
   if(id==='back'){site=null;puzzle=null;walking=null;note='';paint();return;}
   if(id.startsWith('visit-')){site=id.slice(6);walking=null;puzzle=null;note='';paint();return;}
   if(id==='nightTrain'||id==='pillow'){
    s[id]=true;note=id==='nightTrain'?'纸月亮挂上车头。火车又加开一班，能多接走一只影子。':'绒鼠把枕头分给了布兔。小满拉了拉被子，又盖严一角。';
    if(id==='pillow')s.hearts=Math.min(3,s.hearts+1);save();paint();return;
   }
   if(id.startsWith('err-')){
    const q=errands.find(q=>q.id===id.slice(4)),i=s.steps[q.id]||0;
    if(i===2&&['star','song'].includes(q.id)){
     puzzle=q.id;sequence=0;note=puzzle==='star'?'沿针脚从左到右，依次点亮被面上的三颗星。':'门后的邮差哼的是“咚”。试试书架上的音片，接上最低的那一声。';paint();return;
    }
    note=q.steps[i][2];s.steps[q.id]=i+1;host.tone(392);save();paint();return;
   }
   if(id.startsWith('piece-')){
    const pitch=Number(id.at(-1));host.tone([220,330,440][pitch]);
    if(puzzle==='star'&&pitch!==sequence){note='从最左边的星星起针，接着刚才亮起的那颗。';paint();return;}
    if(puzzle==='song'&&pitch!==0){note='听，还要再低一点。';paint();return;}
    if(puzzle==='star'&&++sequence<3){note='银线搭上了，再点右边那一颗。';paint();return;}
    const q=errands.find(q=>q.id===puzzle);s.steps[q.id]=3;note=q.steps[2][2];puzzle=null;save();paint();return;
   }
   if(id==='address'){s.destination=site==='sill'?'窗台':'地毯车站';note=s.destination==='窗台'?'窗蛾把明信片贴在玻璃上。':'列车员把明信片插上了最后一节车厢。';save();paint();return;}
   if(id==='lane0'||id==='lane1'){moveLane(Number(id.at(-1)));return;}
   if(id==='rabbit'){moveLane(s.lane===0?1:0);return;}
   if(id==='prepare'){s.phase='place';walking=null;note='';save();paint();return;}
   if(id==='retry'){s.hearts=3;s.usedNest=false;s.phase=s.round?'between':'place';note='';save();paint();return;}
   if(id==='watch'){watch();return;}if(id==='row'){row();return;}if(id==='pick'&&s.rows===2){finish('boat');return;}if(id==='flash')flash(.15);
  }
  dlg.onclick=e=>{const target=e.target.closest('[data-do]');
   if(!target){
    if(!site&&['arrival','between','letter'].includes(s.phase)&&e.target.closest('.nm-scene')){
     const bounds=world.getBoundingClientRect(),y=(e.clientY-bounds.top)*100/bounds.height;
     if(y>72){walking=[Math.max(7,Math.min(94,(e.clientX-bounds.left)*100/bounds.width)),Math.min(97,y)];paint();}
    }
    return;
   }
   if(squelch&&e.detail){squelch=false;return;}act(target.dataset.do);};
  dlg.onpointerdown=e=>{
   squelch=false;if(!e.isPrimary||e.button!==0)return;
   const target=e.target.closest('[data-do]'),id=target?.dataset.do;
   if(!['rabbit','row','flash'].includes(id))return;
   if(id==='flash'){held=performance.now();dlg.classList.add('nm-lit');host.tone(494);}
   down={id,x:e.clientX,y:e.clientY,pointer:e.pointerId,target};target.setPointerCapture(e.pointerId);
  };
  dlg.onpointerup=e=>{if(down?.pointer!==e.pointerId)return;const d=down;down=null;
   if(d.id==='flash'){dlg.classList.remove('nm-lit');squelch=true;flash((performance.now()-held)/1000);held=null;}
   else if(d.id==='row'&&d.x-e.clientX>10){squelch=true;row();}
   else if(d.id==='rabbit'&&Math.hypot(d.x-e.clientX,d.y-e.clientY)>8){
    squelch=true;const r=world.getBoundingClientRect();moveLane((e.clientY-r.top)/r.height>.85?1:0);
   }
  };
  dlg.onpointercancel=()=>{down=null;held=null;dlg.classList.remove('nm-lit');};
  dlg.oncancel=e=>{e.preventDefault();if(s.phase!=='delivery')leave();};
  paint();el('h1').focus({preventScroll:true});
 }
 return {open,title,resultName,art};
})();
