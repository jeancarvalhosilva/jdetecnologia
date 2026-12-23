/* Consentimento de cookies (LGPD). O Google Analytics só é baixado depois de "Aceitar".
   A escolha fica em localStorage "jde-cookies": "sim" ou "nao". Qualquer [data-cookies] reabre o aviso. */
(function(){
  var ID = 'G-GFCHZHEJ7S', CHAVE = 'jde-cookies', carregado = false, aviso = null, voltar = null;
  function escolha(){ try{ return localStorage.getItem(CHAVE); }catch(e){ return null; } }
  var atual = escolha();

  function carrega(){
    window['ga-disable-' + ID] = false;
    if(carregado){ window.gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    carregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', ID);
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function desliga(){
    window['ga-disable-' + ID] = true;
    if(carregado) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    /* apaga os cookies que o Analytics já tenha gravado */
    document.cookie.split(';').forEach(function(c){
      var n = c.split('=')[0].trim();
      if(!/^_ga/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function(d){
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  /* única porta para eventos: sem consentimento, nada é enviado */
  window.jdeMede = function(evento, dados){
    if(atual === 'sim' && carregado) try{ window.gtag('event', evento, dados); }catch(e){}
  };

  function decide(v){
    atual = v;
    try{ localStorage.setItem(CHAVE, v); }catch(e){}
    if(v === 'sim') carrega(); else desliga();
    fecha();
  }
  function fecha(){
    aviso.hidden = true; document.body.classList.remove('com-aviso');
    if(voltar && voltar.focus) voltar.focus();
    voltar = null;
  }
  function abre(quem){
    voltar = quem || null;
    aviso.hidden = false; document.body.classList.add('com-aviso');
    if(quem) aviso.querySelector('h2').focus();
  }

  aviso = document.createElement('section');
  aviso.className = 'aviso-ck'; aviso.hidden = true;
  aviso.setAttribute('aria-labelledby', 'ck-t');
  aviso.innerHTML = '<div><h2 id="ck-t" tabindex="-1">Cookies de medição</h2><p>Com a sua permissão, usamos o Google Analytics para saber como o site é usado. Os dados são processados pelo Google, inclusive fora do Brasil. <a href="/privacidade/">Política de privacidade</a></p></div><div class="ck-b"><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>';
  document.body.appendChild(aviso);
  aviso.addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if(b) decide(b.dataset.v); });
  document.querySelectorAll('[data-cookies]').forEach(function(b){ b.addEventListener('click', function(){ abre(b); }); });

  if(atual === 'sim') carrega();
  else if(atual !== 'nao') abre();
})();
