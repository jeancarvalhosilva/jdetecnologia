/* JDE Tecnologia: comportamento do site. Animações com Motion (assets/motion.min.js).
   Sem a biblioteca, ou com "reduzir movimento", a página fica no quadro final do HTML. */
(function(){
  var $=function(i){return document.getElementById(i)},q=function(s,r){return (r||document).querySelector(s)},qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches,raiz=document.documentElement,M=window.Motion,anda=M&&!reduz;
  var mola={type:'spring',stiffness:240,damping:22};

  /* voltar ao topo e sombra do cabeçalho */
  var tb=$('topo-btn'),tp=$('topo-prog'),marcado=false;
  function rolar(){marcado=false;var max=raiz.scrollHeight-innerHeight;tb.classList.toggle('on',scrollY>innerHeight*.8);$('topo').classList.toggle('rolou',scrollY>8);tp.style.strokeDashoffset=(150.8*(1-(max>0?Math.min(scrollY/max,1):0))).toFixed(1)}
  addEventListener('scroll',function(){if(!marcado){marcado=true;requestAnimationFrame(rolar)}},{passive:true});addEventListener('resize',rolar);rolar();
  tb.addEventListener('click',function(){scrollTo({top:0,behavior:reduz?'auto':'smooth'});q('.marca').focus({preventScroll:true})});

  /* contatos pelo WhatsApp no Google Analytics (o formulário já registra o dele) */
  qs('[data-lead]').forEach(function(a){a.addEventListener('click',function(){try{gtag('event','generate_lead',{method:a.dataset.lead})}catch(e){}})});

  /* cena em laço: só roda na tela, para no botão */
  function roteiro(el,preparar,passos){
    var visto=false,parado=false,btn=q('.pausa',el);
    btn.addEventListener('click',function(){parado=!parado;btn.setAttribute('aria-pressed',parado);btn.setAttribute('aria-label',btn.getAttribute('aria-label').replace(parado?'Pausar':'Continuar',parado?'Continuar':'Pausar'))});
    new IntersectionObserver(function(e){visto=e[0].isIntersecting},{threshold:.2}).observe(el);
    function dorme(ms){return new Promise(function(r){setTimeout(r,ms)})}
    async function pausa(ms){await dorme(ms);while(!visto||parado||document.hidden)await dorme(160)}
    preparar(false);
    (async function(){for(;;){await pausa(200);await passos(pausa);preparar(true);await pausa(500)}})();
  }
  if(anda){
    var A=M.animate,some=function(e){A(e,{opacity:0,y:-10},{duration:.35})},entra=function(e,x,y){return A(e,{opacity:[0,1],x:[x||0,0],y:[y||0,0],scale:[.9,1]},mola)};
    var desenha=function(p,o){var n=p.getTotalLength();p.style.strokeDasharray=n+' '+(n+40);return A(n,0,Object.assign({onUpdate:function(v){p.style.strokeDashoffset=v}},o))};

    /* logo: os nós aparecem e se ligam */
    var lg=q('.topo .marca svg'),lp=qs('path',lg),lc=qs('circle',lg);
    lp.forEach(function(p,k){p.style.opacity=0;setTimeout(function(){p.style.opacity=1;desenha(p,{duration:.45,ease:'easeOut'})},420+k*160)});
    lc.forEach(function(c,k){c.style.transformBox='fill-box';c.style.transformOrigin='center';A(c,{scale:[0,1]},{type:'spring',stiffness:320,damping:15,delay:[.15,.3,.85][k]})});

    /* abertura: o símbolo se monta uma vez; depois os sinais correm até o pet */
    var s=$('simb'),la=$('la'),lb=$('lb'),k1=q('.k1',s),k2=q('.k2',s),k3=q('.k3',s),pago=q('em',k3),valor=$('valor'),hub=q('.hub',s);
    A(q('.na',s),{scale:[0,1]},Object.assign({delay:.1},mola));A(q('.nb',s),{scale:[0,1]},Object.assign({delay:.25},mola));A(hub,{scale:[.6,1],opacity:[0,1]},{type:'spring',stiffness:130,damping:17,delay:.45});
    desenha(la,{duration:.7,ease:'easeInOut'});desenha(lb,{duration:.7,ease:'easeInOut',delay:.15});
    var corre=function(linha,ponto){var n=linha.getTotalLength();return A(60,n*.42,{duration:.75,ease:'easeInOut',onUpdate:function(v){var p=linha.getPointAtLength(v);ponto.setAttribute('cx',p.x);ponto.setAttribute('cy',p.y);ponto.setAttribute('opacity',1)},onComplete:function(){ponto.setAttribute('opacity',0);A(hub,{scale:[1,1.025,1]},{duration:.4})}})};
    roteiro(s,function(sai){if(sai)[k1,k2,k3].forEach(some);else [k1,k2,k3].forEach(function(e){e.style.opacity=0})},async function(p){
      valor.textContent='R$ 0';pago.style.opacity=0;await p(700);
      entra(k1,-24,0);await p(450);corre(la,$('pa'));await p(1250);
      entra(k2,-24,0);await p(450);corre(lb,$('pb'));await p(1150);
      entra(k3,34,14);A(0,85,{duration:.9,ease:'easeOut',onUpdate:function(v){valor.textContent='R$ '+Math.round(v)}});await p(1050);
      A(pago,{opacity:[0,1],scale:[.3,1]},{type:'spring',stiffness:420,damping:14});await p(4200);
    });

    /* integração: um pedido passa, o outro falha, é registrado e reenviado */
    var pt=$('ponte'),log=qs('.log li',pt),novo=q('.novo',pt),deitado=function(){return $('v1').offsetWidth>$('v1').offsetHeight};
    var viaja=function(id,ate){var v=$(id),u=q('u',v),eixo=deitado()?'x':'y',t=(deitado()?v.offsetWidth:v.offsetHeight)*ate,o={opacity:[0,1,1,ate<1?1:0]};o[eixo]=[0,t];u.style.transform='none';return A(u,o,{duration:.7,ease:'easeInOut'})};
    roteiro(pt,function(sai){log.forEach(function(l){sai?A(l,{opacity:0},{duration:.3}):l.style.opacity=0})},async function(p){
      var chega=function(k){A(log[k],{opacity:[0,1],x:[-18,0]},{type:'spring',stiffness:220,damping:22})},recebe=function(){A(novo,{scale:[1,1.035,1]},{duration:.4})};
      viaja('v1',1);await p(750);chega(0);await p(450);viaja('v2',1);await p(700);recebe();await p(800);
      viaja('v1',1);await p(750);await p(150);viaja('v2',.5);await p(650);var u=q('#v2 u');u.style.background='#FF8469';A(u,{scale:[1,1.5,0]},{duration:.5});chega(1);await p(1300);
      u.style.background='';u.style.scale='';A(u,{scale:1},{duration:0});chega(2);await p(500);viaja('v2',1);await p(700);recebe();await p(3600);
    });

    /* pequenas cenas: rodam ao entrar na tela e recomeçam se saírem e voltarem */
    var S={type:'spring',stiffness:300,damping:18},de=function(t,o){return Object.assign({delay:t},o||S)};
    var ARTE={
      lembrete:function(e){var c=q('.pc',e);A(c,{opacity:[0,1],x:[70,0]},de(.15));A(c,{rotate:[0,-2.5,2.5,-1.5,0]},{duration:.55,delay:.8})},
      mensagem:function(e){A(q('.pc',e),{opacity:[0,1],scale:[.6,1],y:[26,0]},de(.25))},
      pix:function(e){A(q('svg',e),{clipPath:['inset(0% 0% 100% 0%)','inset(0% 0% 0% 0%)']},{duration:.9,delay:.15});var b=q('b',e);A(0,85,{duration:.9,delay:.3,onUpdate:function(v){b.textContent='R$ '+Math.round(v)}});A(q('em',e),{opacity:[0,1],scale:[.3,1]},de(1.3))},
      sumidos:function(e){A(qs('.pc',e),{opacity:[0,1],x:[-34,0]},{type:'spring',stiffness:170,damping:20,delay:M.stagger(.2,{startDelay:.1})});A(qs('i',e),{scale:[0,1]},{type:'spring',stiffness:320,damping:13,delay:M.stagger(.2,{startDelay:.8})})},
      codigo:function(e){A(qs('i',e),{scaleX:[0,1]},{duration:.45,ease:'easeOut',delay:M.stagger(.24,{startDelay:.15})})},
      nos:function(e){qs('circle',e).forEach(function(c,k){c.style.transformBox='fill-box';c.style.transformOrigin='center';A(c,{scale:[0,1]},de([.1,.25,1][k]))});qs('path',e).forEach(function(p,k){desenha(p,{duration:.5,delay:.45+k*.15})})},
      migra:function(e){qs('i',e).forEach(function(i,k){A(i,{backgroundColor:['#93A4C2','#93A4C2',k%3===2?'#8B5CF6':'#3B82F6'],rotateY:[0,90,0]},{duration:.5,delay:.3+k*.22})})},
      esteira:function(e){A(qs('b',e),{scale:[0,1]},{type:'spring',stiffness:300,damping:14,delay:M.stagger(.45,{startDelay:.2})});A(qs('u',e),{scaleX:[0,1]},{duration:.3,delay:M.stagger(.45,{startDelay:.45})})}
    };
    qs('[data-arte]').forEach(function(e){M.inView(e,function(){ARTE[e.dataset.arte](e);return function(){}},{amount:.6})});

    /* blocos entram em sequência; só o que ainda não foi visto */
    [['.vp-g>li'],['.nums li','.nums'],['.srv>li'],['.novo-l>*','.novo-l'],['.dois>div','.dois']].forEach(function(g){
      var its=qs(g[0]).filter(function(e){return e.getBoundingClientRect().top>innerHeight});its.forEach(function(e){e.style.opacity=0});
      var mostra=function(l){A(l,{opacity:[0,1],y:[28,0]},{type:'spring',stiffness:120,damping:20,delay:M.stagger(.09)})};
      if(!its.length)return;if(g[1])M.inView(g[1],function(){mostra(its)},{amount:.15});else its.forEach(function(e){M.inView(e,function(){mostra([e])},{amount:.12})});
    });
    /* fio de nós da consultoria: cresce com a rolagem e acende cada serviço ao passar por ele */
    var sc=$('srv-c'),pts=qs('.pt',sc),cor=[],aceso=[];
    pts.forEach(function(e,k){cor[k]=k===3?'#8B5CF6':'#3B82F6';aceso[k]=true});
    var acende=function(k,on){if(aceso[k]===on)return;aceso[k]=on;var c=on?cor[k]:'#93A4C2';A(pts[k],{backgroundColor:c,boxShadow:'0 0 0 3px '+c,scale:on?[.8,1.5,1.15]:1},{duration:on?.45:.2})};
    var linha=q('.linha',sc);
    M.scroll(function(v){linha.style.transform='scaleY('+v+')';var y=linha.offsetTop+linha.offsetHeight*v,topo=sc.getBoundingClientRect().top;pts.forEach(function(e,k){var r=e.getBoundingClientRect();acende(k,r.top-topo<=y+(k===0?20:2)&&v>0||v>=.995)})},{target:sc,offset:['start 0.65','end 0.75']});

    /* o símbolo da abertura acompanha o mouse, em camadas */
    if(matchMedia('(hover:hover)').matches){var camadas=[[hub,10],[k1,-16],[k2,-16],[k3,-24]];
      q('.hero').addEventListener('pointermove',function(ev){var r=s.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;camadas.forEach(function(c){c[0].style.transition='translate .5s cubic-bezier(.2,.75,.15,1)';c[0].style.translate=Math.max(-1,Math.min(1,x))*c[1]+'px '+Math.max(-1,Math.min(1,y))*c[1]+'px'})},{passive:true})}

    var foto=q('.com>img');M.scroll(A(foto,{y:[-46,46]},{ease:'linear'}),{target:foto.parentNode,offset:['start end','end start']});
    M.hover('.btn,.carr a',function(e){A(e,{scale:1.025},{type:'spring',stiffness:400,damping:20});return function(){A(e,{scale:1},{type:'spring',stiffness:400,damping:20})}});
    M.press('.btn,.setas button',function(e){A(e,{scale:.96},{duration:.12});return function(){A(e,{scale:1},{type:'spring',stiffness:420,damping:16})}});
  }

  /* carrossel das redes: esteira lenta e sem fim. Cópias só visuais; para com o toque e volta sozinha */
  (function(){
    var carr=$('carr'),orig=[].slice.call(carr.children),btn=$('r-pausa'),pos=0,ant=null,visivel=false,parado=reduz,livre=0,puxa=null;
    for(var k=0;k<2;k++)orig.forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelector('a').tabIndex=-1;carr.append(c)});
    var volta=function(){return carr.children[orig.length].offsetLeft-carr.children[0].offsetLeft},passo=function(){return carr.children[1].offsetLeft-carr.children[0].offsetLeft};
    var ajusta=function(){var L=volta();while(pos>=L*2)pos-=L;while(pos<L*.5)pos+=L};
    pos=volta()-Math.max(20,(innerWidth-1072)/2);ajusta();carr.scrollLeft=pos;
    if(reduz)btn.hidden=true;
    function quadro(t){
      if(!visivel){ant=null;return}
      if(ant!==null&&!parado&&!puxa&&t>livre){pos+=Math.min(t-ant,60)*.03;ajusta();carr.scrollLeft=pos}
      ant=t;requestAnimationFrame(quadro);
    }
    new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!visivel){visivel=true;requestAnimationFrame(quadro)}visivel=v}).observe(carr);
    function segura(ms){livre=performance.now()+ms}
    ['pointerdown','touchstart','touchmove','wheel'].forEach(function(n){carr.addEventListener(n,function(){segura(2600)},{passive:true})});
    carr.addEventListener('scroll',function(){if(performance.now()<livre&&!puxa){pos=carr.scrollLeft;if(Math.abs(livre-performance.now())<1200)segura(1200)}},{passive:true});
    carr.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')livre=Infinity});carr.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){pos=carr.scrollLeft;segura(500)}});
    carr.addEventListener('focusin',function(){livre=Infinity});carr.addEventListener('focusout',function(){pos=carr.scrollLeft;segura(500)});
    function gira(s){
      pos=carr.scrollLeft;ajusta();var de=pos,ate=pos+s*passo();puxa&&puxa.stop&&puxa.stop();
      if(!M||reduz){pos=ate;ajusta();carr.scrollLeft=pos;return}
      puxa=M.animate(de,ate,{duration:.6,ease:[.2,.75,.15,1],onUpdate:function(v){carr.scrollLeft=v},onComplete:function(){pos=ate;ajusta();carr.scrollLeft=pos;puxa=null;segura(1500)}});
    }
    $('r-ant').addEventListener('click',function(){gira(-1)});$('r-prox').addEventListener('click',function(){gira(1)});
    btn.addEventListener('click',function(){parado=!parado;btn.setAttribute('aria-pressed',parado);btn.setAttribute('aria-label',parado?'Continuar carrossel':'Pausar carrossel')});
  })();
})();

/* tema e formulário de contato (Formspree): envio igual ao do site anterior */
(function(){
  var raiz = document.documentElement;

  /* tema claro/escuro */
  var btnTema = document.getElementById('tema');
  btnTema.addEventListener('click', function(){
    var novo = raiz.getAttribute('data-tema') === 'dark' ? 'light' : 'dark';
    raiz.setAttribute('data-tema', novo);
    try{ localStorage.setItem('jde-tema', novo); }catch(e){}
  });

  /* modal */
  var modal = document.getElementById('modal-contato');
  var form = document.getElementById('formulario-contato');
  var erro = document.getElementById('form-erro');
  var btn = document.getElementById('btn-enviar');
  var blocoForm = document.getElementById('bloco-form');
  var sucesso = document.getElementById('form-sucesso');
  var ultimoFoco = null;

  function mostrarErro(msg){ erro.textContent = msg; erro.classList.add('ativo'); }
  function limparErro(){ erro.textContent = ''; erro.classList.remove('ativo'); }

  function abrir(){
    ultimoFoco = document.activeElement;
    form.reset();
    limparErro();
    blocoForm.style.display = 'block';
    sucesso.classList.remove('ativo');
    btn.disabled = false;
    btn.textContent = 'Enviar mensagem';
    modal.classList.add('aberto');
    document.getElementById('pagina').inert = true;
    document.body.style.overflow = 'hidden';
    setTimeout(function(){ document.getElementById('nome').focus(); }, 60);
  }
  function fechar(){
    modal.classList.remove('aberto');
    document.getElementById('pagina').inert = false;
    document.body.style.overflow = '';
    if(ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  document.querySelectorAll('[data-abrir-form]').forEach(function(b){
    b.addEventListener('click', abrir);
  });
  document.querySelector('[data-fechar-form]').addEventListener('click', fechar);
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('aberto')) fechar();
  });

  /* validação simples e segura */
  var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var padraoPerigoso = /<script|javascript:|onerror=|onload=|<iframe/i;

  function validar(){
    var nome = form.nome.value.trim();
    var email = form.email.value.trim();
    var empresa = form.empresa.value.trim();
    var mensagem = form.mensagem.value.trim();

    if(!nome || !email || !mensagem) return 'Preencha nome, e-mail e mensagem.';
    if(!emailOk.test(email)) return 'Informe um e-mail válido.';
    if(padraoPerigoso.test(nome + email + empresa + mensagem)) return 'Algum campo contém conteúdo não permitido.';
    return null;
  }

  /* envio para o Formspree sem recarregar a página */
  form.addEventListener('submit', function(e){
    e.preventDefault();
    limparErro();

    var problema = validar();
    if(problema){ mostrarErro(problema); return; }

    btn.disabled = true;
    btn.textContent = 'Enviando...';

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
    .then(function(r){
      if(!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().catch(function(){ return {}; });
    })
    .then(function(){
      try{ gtag('event', 'generate_lead', { method: 'formulario_site' }); }catch(e){}
      blocoForm.style.display = 'none';
      sucesso.classList.add('ativo');
      form.reset();
      setTimeout(fechar, 2500);
      setTimeout(function(){
        blocoForm.style.display = 'block';
        sucesso.classList.remove('ativo');
        btn.disabled = false;
        btn.textContent = 'Enviar mensagem';
      }, 2700);
    })
    .catch(function(){
      btn.disabled = false;
      btn.textContent = 'Enviar mensagem';
      mostrarErro('Não foi possível enviar agora. Tente de novo ou chame no WhatsApp (43) 99951-1143.');
    });
  });
})();
