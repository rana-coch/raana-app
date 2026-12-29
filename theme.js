// Day or night, chosen on this device. Runs first, so the page never flashes the wrong one.
self.look=(v)=>{try{if(v)localStorage.setItem('raana-look',v);v=localStorage.getItem('raana-look')||'day'}catch{v=v||'day'}document.documentElement.dataset.theme=v==='night'||v==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';return v};
look();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{look();self.lookBar?.()});
