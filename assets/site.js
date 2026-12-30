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
  qs('[data-lead]').forEach(function(a){a.addEventListener('click',function(){window.jdeMede&&jdeMede('generate_lead',{method:a.dataset.lead})})});

  /* rodapé: a luz dos cartões acompanha o ponteiro; copiar e-mail */
  qs('#fale>div,#btn-vp,.bx').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')},{passive:true})});
  $('cop').addEventListener('click',function(){var b=this,foi=function(ok){b.classList.toggle('foi',ok);b.setAttribute('aria-label',ok?'E-mail copiado':'Não foi possível copiar');setTimeout(function(){b.classList.remove('foi');b.setAttribute('aria-label','Copiar e-mail')},2200)};
    if(navigator.clipboard)navigator.clipboard.writeText('contato@jdetecnologia.com.br').then(function(){foi(true)},function(){foi(false)});else foi(false)});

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
    [['.vp-g>li'],['.nums li','.nums'],['.srv>li'],['.novo-l>*','.novo-l'],['#fale>div','#fale'],['.dois>div','.dois']].forEach(function(g){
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

    /* logo do VaptPet: surge da direita correndo e deixa o rastro (a mesma lógica do vaptpet.com.br).
       Quem é observado é a moldura parada: o próprio logo sai da tela durante a corrida. */
    var vm=$('vp-m'),vi=qs('.ras i',vm),vu=qs('.ras u',vm),vc=[];vm.style.opacity=0;
    M.inView('#vp-w',function(){
      vc=[A(vm,{opacity:[0,1]},{duration:.1,delay:.1}),A(vm,{x:[$('vp-w').offsetWidth*.85,0],skewX:[18,0]},{type:'spring',stiffness:85,damping:15,delay:.1}),
        A(vi,{scaleX:[.3,3,2.4,1],opacity:[0,1,1,.9]},{duration:1.7,times:[0,.3,.6,1],ease:'easeOut',delay:M.stagger(.06,{startDelay:.1})}),
        A(vu,{x:[-40,320],opacity:[0,1,0]},{duration:1.3,ease:'easeOut',delay:M.stagger(.16,{startDelay:2.6}),repeat:Infinity,repeatDelay:3})];
      return function(){vc.forEach(function(c){c.stop()});vm.style.opacity=0};
    },{margin:'0px 0px -20% 0px',amount:.8});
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
  document.querySelectorAll('#tema,[data-tema-troca]').forEach(function(b){
    b.addEventListener('click', function(){
      var novo = raiz.getAttribute('data-tema') === 'dark' ? 'light' : 'dark';
      try{ localStorage.setItem('jde-tema', novo); }catch(e){}
      var troca = function(){ raiz.setAttribute('data-tema', novo); };
      if(!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches){ troca(); return; }
      /* o tema novo se abre em círculo a partir do botão */
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(troca).ready.then(function(){
        raiz.animate({clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + raio + 'px at ' + x + 'px ' + y + 'px)']}, {duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)'});
      }).catch(function(){});
    });
  });

  /* menu do celular */
  var bm = document.getElementById('abre-menu'), menu = document.getElementById('menu');
  function abreMenu(on){ menu.classList.toggle('aberto', on); bm.setAttribute('aria-expanded', on); bm.setAttribute('aria-label', on ? 'Fechar menu' : 'Menu'); }
  bm.addEventListener('click', function(){ abreMenu(bm.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function(e){ if(e.target.closest('a')) abreMenu(false); });
  document.addEventListener('click', function(e){ if(!e.target.closest('#topo')) abreMenu(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu.classList.contains('aberto')){ abreMenu(false); bm.focus(); } });
  document.getElementById('topo').addEventListener('focusout', function(e){ if(e.relatedTarget && !e.relatedTarget.closest('#topo')) abreMenu(false); });

  /* modal */
  var modal = document.getElementById('modal-contato');
  var form = document.getElementById('formulario-contato');
  var erro = document.getElementById('form-erro');
  var btn = document.getElementById('btn-enviar');
  var blocoForm = document.getElementById('bloco-form');
  var sucesso = document.getElementById('form-sucesso');
  var ultimoFoco = null;

  function mostrarErro(msg){ erro.textContent = msg; erro.classList.add('ativo'); }
  var campos = ['nome', 'email', 'empresa', 'mensagem'];
  function erroCampo(nome, msg){
    var c = form[nome];
    document.getElementById('erro-' + nome).textContent = msg || '';
    if(msg){ c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', 'erro-' + nome); }
    else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
  }
  function limparErro(){ erro.textContent = ''; erro.classList.remove('ativo'); campos.forEach(function(n){ erroCampo(n); }); }
  campos.forEach(function(n){ form[n].addEventListener('input', function(){ if(form[n].hasAttribute('aria-invalid')) erroCampo(n); }); });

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

  /* marca cada campo com o próprio erro e devolve o primeiro inválido */
  function validar(){
    var v = {}, primeiro = null;
    campos.forEach(function(n){ v[n] = form[n].value.trim(); });
    var e = {
      nome: !v.nome && 'Escreva o seu nome.',
      email: !v.email ? 'Escreva o seu e-mail.' : !emailOk.test(v.email) && 'Confira o e-mail. Exemplo: nome@empresa.com',
      mensagem: !v.mensagem && 'Escreva a sua mensagem.'
    };
    campos.forEach(function(n){
      var msg = e[n] || (padraoPerigoso.test(v[n]) && 'Este campo contém conteúdo não permitido.');
      if(msg){ erroCampo(n, msg); primeiro = primeiro || form[n]; }
    });
    return primeiro;
  }

  /* envio para o Formspree sem recarregar a página */
  form.addEventListener('submit', function(e){
    e.preventDefault();
    limparErro();

    var problema = validar();
    if(problema){ problema.focus(); return; }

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
      if(window.jdeMede) jdeMede('generate_lead', { method: 'formulario_site' });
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
