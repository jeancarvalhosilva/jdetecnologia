/* JDE Tecnologia: abertura em camadas (dados, integrações, VaptPet), com Motion.
   As placas caem e se separam; depois cada uma tem a sua vez, de baixo para cima, e a pilha se fecha.
   Tocar numa placa ou etiqueta escolhe a camada. Com "reduzir movimento", a pilha fica parada. */
(function(){
  var M=window.Motion,reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q=function(s,r){return (r||document).querySelector(s)},qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var s=q('.c-b'),pl=qs('.pl',s),tags=qs('.cx',s).reverse(),fx=qs('.fx',s),bt=q('.pausa',s),anda=M&&!reduz;   /* índice 0 = dados, 1 = integrações, 2 = VaptPet */
  function marca(k){tags.forEach(function(t,n){t.setAttribute('aria-pressed',n===k)});pl.forEach(function(p,n){p.classList.toggle('fora',k>=0&&n!==k)})}
  if(!anda){tags.forEach(function(t,k){t.addEventListener('click',function(){marca(t.getAttribute('aria-pressed')==='true'?-1:k)})});pl.forEach(function(p,k){p.addEventListener('click',function(){marca(k)})});return}

  var A=M.animate,mola={type:'spring',stiffness:150,damping:15},pop={type:'spring',stiffness:320,damping:13};
  var visto=true,parado=false,sai=0,off=[150,0,-150].map(function(v,k){return [-150,0,150][k]}),flut=[0,0,0],voo=[],vez=0,barra=null;
  new IntersectionObserver(function(e){visto=e[0].isIntersecting}).observe(s);
  bt.addEventListener('click',function(){parado=!parado;bt.setAttribute('aria-pressed',parado);bt.setAttribute('aria-label',(parado?'Continuar':'Pausar')+' animação da abertura');if(barra)parado?barra.pause():barra.play()});
  function vivo(){return visto&&!parado&&!document.hidden}
  function espera(ms,id){return new Promise(function(ok){var r=ms,a=performance.now();(function f(){var n=performance.now();if(vivo())r-=Math.min(n-a,250);a=n;if(id!==vez)return;r<=0?ok():setTimeout(f,60)})()})}

  /* cada placa tem um deslocamento próprio, movido por mola */
  function leva(k,y,o){voo[k]&&voo[k].stop();voo[k]=A(off[k],y,Object.assign({onUpdate:function(v){off[k]=v}},mola,o))}
  function abre(k){leva(0,k<0?14:k===0?8:28);leva(1,k===0?-18:k===2?32:0);leva(2,k<0?-6:-26)}

  /* o que acontece em cima de cada placa quando chega a vez dela */
  var cel=qs('.cel rect',s),cab=qs('.pl:first-of-type .tampa>g>g:first-child rect',s),fio=qs('.fio',s),nos=qs('.pl .tampa circle:not(.onda)',pl[1]).filter(function(c){return !c.closest('.sin')}),sin=qs('.sin circle',s),dedo=qs('.dedo',s),palma=q('.palma',s);
  var cena=[
    function(){cel.forEach(function(r,k){A(r,{opacity:[.15,1,.5],scale:[.4,1.12,1]},{duration:.7,delay:.12+(k%3)*.08+Math.floor(k/3)*.16})})},
    function(){fio.forEach(function(p,k){var n=p.getTotalLength();p.style.strokeDasharray=n+' '+(n+30);A(n,0,{duration:.55,delay:.25+k*.18,ease:'easeInOut',onUpdate:function(v){p.style.strokeDashoffset=v}})});
      nos.forEach(function(c,k){A(c,{scale:[.2,1]},Object.assign({delay:[.05,.2,.65][k]},pop))});
      sin.forEach(function(c,k){var p=fio[k],n=p.getTotalLength();A(0,n,{duration:.8,delay:1.1+k*.35,repeat:1,repeatDelay:.45,ease:'easeInOut',onUpdate:function(v){var z=p.getPointAtLength(v);c.setAttribute('cx',z.x);c.setAttribute('cy',z.y);c.setAttribute('opacity',v>1&&v<n-1?1:0)}})})},
    function(){A(palma,{scale:[.3,1]},Object.assign({delay:.1},pop));dedo.forEach(function(d,k){A(d,{scale:[0,1]},Object.assign({delay:.28+k*.1},pop))})}
  ];
  function destaca(k){
    marca(k);abre(k);cena[k]();
    var p=pl[k];A(q('.brilho',p),{x:[-190,240],opacity:[0,1,0]},{duration:1,ease:'easeInOut',delay:.1});A(q('.onda',p),{scale:[.3,2.9],opacity:[.9,0]},{duration:1.1,ease:'easeOut',delay:.15});
    tags.forEach(function(t,n){A(t,{scale:n===k?1.07:1},{type:'spring',stiffness:260,damping:16})});
    zera();barra=A(q('i',tags[k]),{scaleX:[0,1]},{duration:3.2,ease:'linear'});if(parado)barra.pause();
  }
  function zera(){barra&&barra.stop();tags.forEach(function(t){var i=q('i',t);A(i,{scaleX:0},{duration:0})})}
  async function roda(k){
    var id=++vez;
    for(;;){
      for(;k<3;k++){destaca(k);await espera(3200,id)}
      /* as três se juntam, com o impacto subindo pela pilha, e voltam a se separar */
      zera();marca(-1);tags.forEach(function(t){A(t,{scale:1},{duration:.3})});
      leva(0,-62,{delay:.12,stiffness:210});leva(1,0);leva(2,62,{delay:.12,stiffness:210});await espera(620,id);
      pl.forEach(function(p,n){A(q('.onda',p),{scale:[.3,3],opacity:[1,0]},{duration:.9,delay:n*.1})});await espera(620,id);
      abre(-1);await espera(700,id);k=0;
    }
  }
  /* escolha da pessoa: mostra a camada e retoma a sequência dali */
  tags.forEach(function(t,k){t.addEventListener('click',function(){roda(k)})});pl.forEach(function(p,k){p.addEventListener('click',function(){roda(k)})});

  /* luzes que sobem de uma placa para a outra */
  var luz=[];fx.forEach(function(g,k){[[-128,0],[-46,46],[46,46],[128,0],[0,8]].forEach(function(o,n){var l=document.createElementNS('http://www.w3.org/2000/svg','rect');l.setAttribute('x',277+o[0]);l.setAttribute('width',6);l.setAttribute('rx',3);l.setAttribute('fill',n%2?'#FF8A6E':'#5CC8FF');l.setAttribute('opacity',0);g.append(l);luz.push({e:l,k:k,y:o[1],v:-1.2-n*.21-k*.45})})});
  var BASE=[440,290,140],ant=null,t=0;
  requestAnimationFrame(function g(a){
    if(visto&&!document.hidden){
      var dt=ant===null?16:Math.min(a-ant,50);ant=a;if(!parado)t+=dt;
      pl.forEach(function(p,k){flut[k]=Math.sin(t*.0012-k*.9)*(3+k*1.6);p.style.transform='translateY('+(off[k]+flut[k]+sai*[-58,0,58][k])+'px)'});
      luz.forEach(function(l){if(!parado)l.v+=dt*.0006;if(l.v>1.35)l.v=0;var de=BASE[l.k]+off[l.k]+flut[l.k]-sai*58*(l.k?0:1)+l.y,ate=BASE[l.k+1]+18+off[l.k+1]+flut[l.k+1]+l.y,c=Math.max(0,de-ate),v=Math.max(0,Math.min(1,l.v));l.e.setAttribute('height',Math.min(34,c*.4));l.e.setAttribute('y',de-Math.min(34,c*.4)-v*c*.8);l.e.setAttribute('opacity',l.v<0||l.v>1||c<20?0:Math.sin(v*Math.PI))});
    }else ant=null;
    requestAnimationFrame(g);
  });

  /* a pilha se fecha quando a pessoa rola para a próxima seção */
  M.scroll(function(v){sai=v},{target:q('.hero'),offset:['start start','end 0.25']});
  /* e acompanha o mouse, em profundidade */
  if(matchMedia('(hover:hover)').matches)q('.hero').addEventListener('pointermove',function(e){var r=s.getBoundingClientRect(),l=function(v){return Math.max(-1,Math.min(1,v))},x=l((e.clientX-r.left)/r.width-.5),y=l((e.clientY-r.top)/r.height-.5);
    [[pl[0],-8],[pl[1],7],[pl[2],22],[tags[2],-14],[tags[1],-10],[tags[0],-8]].forEach(function(c){c[0].style.transitionProperty='translate,border-color,box-shadow';c[0].style.transitionDuration='.5s';c[0].style.translate=x*c[1]+'px '+y*c[1]*.6+'px'})},{passive:true});

  /* entrada: caem juntas, como uma pilha só, e se abrem */
  pl.forEach(function(p,k){p.style.opacity=0});tags.forEach(function(t){t.style.opacity=0});
  off=[-62,0,62];
  (async function(){
    var id=++vez;pl.forEach(function(p,k){var fim=off[k];off[k]=fim-330;A(p,{opacity:[0,1]},{duration:.25,delay:k*.16});leva(k,fim,{delay:k*.16,stiffness:170,damping:17})});
    await espera(1150,id);pl.forEach(function(p,n){A(q('.onda',p),{scale:[.3,3],opacity:[1,0]},{duration:.9,delay:n*.08})});abre(-1);
    tags.forEach(function(g,k){A(g,{opacity:[0,1],scale:[.6,1]},Object.assign({delay:.15+k*.13},mola))});
    await espera(1100,id);roda(0);
  })();
  /* se escolherem uma camada antes do fim da entrada, tudo já aparece */
  tags.concat(pl).forEach(function(e){e.addEventListener('click',function(){tags.concat(pl).forEach(function(z){z.style.opacity=1})})});
})();
