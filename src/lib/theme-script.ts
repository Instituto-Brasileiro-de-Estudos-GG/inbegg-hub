// Roda antes da pintura para evitar flash de tema errado.
// Preferências pedidas pelo usuário ficam em localStorage (não são cookies):
//  - inbegg-theme: "light" | "dark"
//  - inbegg-motion: "full" | "reduced" (sobrepõe o "reduzir movimento" do sistema)
export const themeScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('inbegg-theme');if(t==='light'||t==='dark'){d.setAttribute('data-theme',t);}var m=localStorage.getItem('inbegg-motion');if(m==='full'||m==='reduced'){d.setAttribute('data-motion',m);}}catch(e){}})();`;
