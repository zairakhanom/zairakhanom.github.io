
(function(){
  var src=document.getElementById('source');
  var map={};
  src.querySelectorAll('[data-page]').forEach(function(s){map[s.dataset.id]=s.innerHTML;});
  var spreads=['home','contents','curiosity','app','food','puncs','about','contact'];
  var flat=[];spreads.forEach(function(id){flat.push(id+'-l',id+'-r');});
  var pageL=document.getElementById('pageL'),pageR=document.getElementById('pageR'),leaf=document.getElementById('leaf');
  var prev=document.getElementById('prev'),next=document.getElementById('next'),counter=document.getElementById('counter');
  var innerL=pageL.querySelector('.inner'),innerR=pageR.querySelector('.inner');
  var front=leaf.querySelector('.front .inner'),back=leaf.querySelector('.back .inner');
  var mq=window.matchMedia('(max-width:820px)');
  var cur=0,busy=false;
  function html(i){return map[flat[i]]||'';}
  function sectionOf(id){
    var s=flat[cur].split('-')[0];
    return s;
  }
  function paint(){
    var mobile=mq.matches;
    pageL.classList.toggle('hide',mobile);
    if(mobile){innerR.innerHTML=html(cur);innerL.innerHTML='';}
    else{innerL.innerHTML=html(cur);innerR.innerHTML=html(cur+1);}
    innerL.scrollTop=0;innerR.scrollTop=0;
    var step=mobile?1:2, last=mobile?flat.length-1:flat.length-2;
    prev.disabled=cur<=0;next.disabled=cur>=last;
    var name=flat[cur].split('-')[0];
    document.querySelectorAll('.bookmarks a').forEach(function(a){
      a.classList.toggle('on',a.dataset.for.split(',').indexOf(name)>-1);
    });
    var n=mobile?cur+1:cur/2+1,t=mobile?flat.length:flat.length/2;
    counter.textContent=(mobile?'page ':'spread ')+n+' of '+t;
    history.replaceState(null,'','#'+name);
  }
  function go(to,dir){
    if(busy)return;
    var mobile=mq.matches,step=mobile?1:2;
    var last=mobile?flat.length-1:flat.length-2;
    to=Math.max(0,Math.min(last,to));
    if(!mobile&&to%2)to-=1;
    if(to===cur)return;
    dir=dir||(to>cur?1:-1);
    if(mobile||window.matchMedia('(prefers-reduced-motion:reduce)').matches){cur=to;paint();return;}
    busy=true;
    if(dir>0){
      leaf.classList.remove('flip-prev');
      front.innerHTML=html(cur+1);back.innerHTML=html(to);
      innerR.innerHTML=html(to+1);
      leaf.classList.add('go');
      leaf.addEventListener('animationend',function done(){
        leaf.removeEventListener('animationend',done);
        leaf.classList.remove('go');cur=to;busy=false;paint();
      });
    }else{
      leaf.classList.add('flip-prev');
      front.innerHTML=html(cur);back.innerHTML=html(to+1);
      innerL.innerHTML=html(to);
      leaf.classList.add('go');
      leaf.addEventListener('animationend',function done(){
        leaf.removeEventListener('animationend',done);
        leaf.classList.remove('go');cur=to;busy=false;paint();
      });
    }
  }
  function goName(name){
    var i=spreads.indexOf(name);if(i<0)return;
    go(mq.matches?i*2:i*2);
  }
  var stepSize=function(){return mq.matches?1:2;};
  next.addEventListener('click',function(){go(cur+stepSize(),1);});
  prev.addEventListener('click',function(){go(cur-stepSize(),-1);});
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-go]');
    if(a){e.preventDefault();goName(a.dataset.go);}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight')go(cur+stepSize(),1);
    if(e.key==='ArrowLeft')go(cur-stepSize(),-1);
  });
  var x0=null;
  document.getElementById('book').addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  document.getElementById('book').addEventListener('touchend',function(e){
    if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;
    if(dx<-50)go(cur+stepSize(),1);else if(dx>50)go(cur-stepSize(),-1);
  });
  mq.addEventListener('change',function(){if(!mq.matches&&cur%2)cur-=1;paint();});
  var h=location.hash.replace('#','');
  var i=spreads.indexOf(h);
  cur=i>-1?i*2:0;
  paint();
})();

(function(){
  var c=document.getElementById('trail');
  if(!c||!window.matchMedia('(pointer:fine)').matches||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var ctx=c.getContext('2d'),pts=[],raf=null,LIFE=650;
  function size(){c.width=innerWidth;c.height=innerHeight;}
  size();addEventListener('resize',size);
  addEventListener('mousemove',function(e){
    pts.push({x:e.clientX-1,y:e.clientY+1,t:performance.now()});
    if(pts.length>60)pts.shift();
    if(!raf)raf=requestAnimationFrame(draw);
  });
  function draw(now){
    ctx.clearRect(0,0,c.width,c.height);
    pts=pts.filter(function(p){return now-p.t<LIFE;});
    ctx.lineCap='round';ctx.lineJoin='round';
    for(var i=1;i<pts.length;i++){
      var a=1-(now-pts[i].t)/LIFE;
      ctx.strokeStyle='rgba(29,43,74,'+(a*.45).toFixed(3)+')';
      ctx.lineWidth=1.2+a*2;
      ctx.beginPath();ctx.moveTo(pts[i-1].x,pts[i-1].y);ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke();
    }
    raf=pts.length?requestAnimationFrame(draw):null;
  }
})();
