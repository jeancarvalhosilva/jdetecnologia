/* JDE v5: projeto guiado, fios entre as escolhas e seção atual no menu */
(function(){
  var q=function(s,r){return (r||document).querySelector(s)},qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var sec=q('#projeto'),rede=q('.rede',sec),svg=q('svg',rede),msg=q('#pj-msg'),zap=q('#pj-zap'),carta=q('.carta',sec),anterior='';
  var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches,NS='http://www.w3.org/2000/svg';

  function texto(){
    var a=q('[name=pj-tem]:checked',sec),b=q('[name=pj-quer]:checked',sec);
    msg.textContent='Olá! Vim pelo site da JDE Tecnologia e quero conversar sobre um projeto.';
    [[a,' Hoje trabalhamos com '],[b,' Precisamos ']].forEach(function(p){if(!p[0])return;var m=document.createElement('mark');m.textContent=p[0].value;msg.append(p[1],m,'.')});
    zap.href='https://wa.me/5543999511143?text='+encodeURIComponent(msg.textContent);
  }

  /* fios: das opções da esquerda a um nó, dele às da direita, e das escolhidas até a mensagem */
  function el(n,at){var e=document.createElementNS(NS,n);for(var k in at)e.setAttribute(k,at[k]);return e}
  function fios(){
    qs('.fr,.ft,.hub,.pulso',svg).forEach(function(e){e.remove()});
    if(getComputedStyle(svg).display==='none')return;
    var R=rede.getBoundingClientRect(),cx=function(e){var r=e.getBoundingClientRect();return {l:r.left-R.left,r:r.right-R.left,y:r.top-R.top+r.height/2}};
    var A=qs('.b1 label',sec),B=qs('.b2 label',sec),a0=cx(A[0]),b0=cx(B[0]),c=cx(carta);
    var my=(a0.y+cx(A[A.length-1]).y)/2,h1={x:(a0.r+b0.l)/2,y:my},h2={x:(b0.r+c.l)/2,y:my};
    var curva=function(x1,y1,x2,y2){var m=(x1+x2)/2;return 'M'+x1+' '+y1+'C'+m+' '+y1+' '+m+' '+y2+' '+x2+' '+y2};
    var ea=null,eb=null;
    A.forEach(function(l){var p=cx(l);svg.append(el('path',{'class':'fr',d:curva(p.r,p.y,h1.x,h1.y)}));if(q('input',l).checked)ea=p});
    B.forEach(function(l){var p=cx(l);svg.append(el('path',{'class':'fr',d:curva(h1.x,h1.y,p.l,p.y)}),el('path',{'class':'fr',d:curva(p.r,p.y,h2.x,h2.y)}));if(q('input',l).checked)eb=p});
    svg.append(el('path',{'class':'fr',d:curva(h2.x,h2.y,c.l,h2.y)}));
    var ds=[];if(ea)ds.push(curva(ea.r,ea.y,h1.x,h1.y));if(eb){ds.push(curva(h1.x,h1.y,eb.l,eb.y),curva(eb.r,eb.y,h2.x,h2.y),curva(h2.x,h2.y,c.l,h2.y))}
    var novo=ds.join('|')!==anterior;anterior=ds.join('|');
    ds.forEach(function(d,k){var p=el('path',{'class':'ft'+(novo?' novo':''),d:d,pathLength:1,'stroke-dasharray':1});p.style.animationDelay=k*.12+'s';svg.append(p)});
    svg.append(el('circle',{'class':'hub'+(ea||eb?' on':''),cx:h1.x,cy:h1.y,r:9}),el('circle',{'class':'hub'+(eb?' on':''),cx:h2.x,cy:h2.y,r:9}));
    if(eb)svg.append(el('circle',{'class':'pulso',cx:c.l,cy:h2.y,r:7}));
  }
  function muda(){texto();fios()}
  sec.addEventListener('change',muda);texto();
  new ResizeObserver(fios).observe(rede);if(document.fonts)document.fonts.ready.then(fios);

  /* serviço clicado: marca a necessidade e leva ao projeto */
  qs('[data-quer]').forEach(function(a){a.addEventListener('click',function(){q('#'+a.dataset.quer).checked=true;muda()})});
  /* o formulário abre com a mensagem pronta (site.js abre e limpa os campos antes) */
  q('#pj-mail').addEventListener('click',function(){q('#mensagem').value=msg.textContent});

  /* seção atual no menu */
  var links=qs('#menu a[href^="#"]'),alvos=links.map(function(l){var h=l.getAttribute('href');return q(h==='#consultoria'?'#conexao':h)}),pede=false;
  function onde(){pede=false;var at=-1,y=innerHeight*.4;alvos.forEach(function(s,k){if(s&&s.getBoundingClientRect().top<=y&&(at<0||s.offsetTop>=alvos[at].offsetTop))at=k});links.forEach(function(l,k){k===at?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current')})}
  addEventListener('scroll',function(){if(!pede){pede=true;requestAnimationFrame(onde)}},{passive:true});onde();
})();
