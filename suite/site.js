// The bar at the top of every page, and the list of pages that are open.
const SITE=(()=>{
const root=new URL('../',document.currentScript.src).href;
const PAGES=[['','Home'],['map/','Map'],['country/','Countries'],['companion/','Companion'],['rush/','Rail Rush'],['wiki/','Wiki'],['builder/','Rail Builder']];
// Name a page here to leave it out of every menu and of the home page.
const CLOSED=['companion/','rush/','wiki/','builder/'];
const open=u=>!CLOSED.includes(u),url=(u,h='')=>root+u+'index.html'+(h?'#'+h:'');
const LOGO='<svg viewBox="0 0 64 40" width="42" height="26" aria-hidden="true"><path d="M2 5h12c11 0 11 15 22 15"/><path d="M2 20h60"/><path d="M2 35h12c11 0 11-15 22-15"/></svg>';
function bar(title,sub,here,extra=''){const h=document.querySelector('header'),links=PAGES.filter(p=>open(p[0])).map(([u,n])=>`<a href="${url(u)}"${u===here?' aria-current="page"':''}>${n}</a>`).join('');
 h.innerHTML=`<button id="brand">${LOGO}<span><h1>${title}</h1><small>${sub}</small></span></button><nav id="site" aria-label="Pages">${links}</nav><details id="menu"><summary>Menu</summary><nav>${links}${extra}</nav></details>`;
 document.addEventListener('click',e=>{const m=document.getElementById('menu');if(m&&!e.target.closest('#menu'))m.open=false})}
return{open,url,bar}})();
