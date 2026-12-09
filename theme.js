// Light by default; a toggle in the top bar switches to dark. The choice is saved in the browser.
(()=>{const K='fp10theme',r=document.documentElement;let t='light';try{t=localStorage.getItem(K)||'light'}catch(e){}
r.dataset.theme=t;
addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('themebtn');if(!b)return;
  const lab=()=>{b.textContent=r.dataset.theme==='dark'?'light mode':'dark mode'};lab();
  b.onclick=e=>{e.preventDefault();r.dataset.theme=r.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(K,r.dataset.theme)}catch(e){}lab();dispatchEvent(new Event('resize'))}})})();
