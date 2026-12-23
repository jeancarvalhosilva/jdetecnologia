/* Tema antes da primeira pintura (arquivo próprio para a CSP não precisar liberar script embutido) */
(function(){
  var t = null;
  try{ t = localStorage.getItem('jde-tema'); }catch(e){}
  if(t !== 'dark' && t !== 'light'){
    t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-tema', t);
})();
