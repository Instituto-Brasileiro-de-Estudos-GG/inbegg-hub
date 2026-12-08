// Roda antes da pintura para evitar flash de tema errado.
// Preferência pedida pelo usuário: fica em localStorage (não é cookie).
export const themeScript = `(function(){try{var t=localStorage.getItem('inbegg-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;
