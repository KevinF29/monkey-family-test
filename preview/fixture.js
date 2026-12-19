/* Démonstration isolée : aucune identité, aucun réseau, aucune écriture persistante. */
(() => {
  document.documentElement.classList.add("mf-in");
  Object.defineProperty(navigator,"serviceWorker",{value:undefined});
  for (const key of ["localStorage","sessionStorage"]) {
    const data = new Map();
    Object.defineProperty(window,key,{value:{
      getItem:k=>data.get(String(k))??null,setItem:(k,v)=>data.set(String(k),String(v)),
      removeItem:k=>data.delete(String(k)),clear:()=>data.clear(),key:i=>Array.from(data.keys())[i]??null,
      get length(){return data.size;}
    }});
  }
  const rarities=["rare","super-rare","ultra-rare","epique","legendaire","secret","ultime-secrete"];
  const anims=Object.fromEntries(rarities.map((r,i)=>[r,["Commune","Pop:levelup","Pop:succes","Pop:arcade","Pop:aura","Pop:hyper","Pop:hyper"][i]]));
  const names=["Explorateur","Pilote stellaire","Gardien du portail","Maître des flammes","Souverain solaire","Esprit cosmique","Cristal primordial"];
  const docs=Array.from({length:500},(_,i)=>{
    const id="PC-"+String(i+1).padStart(3,"0");
    const v=i<7?{name:names[i],perso:names[i],pote:"Démo",cat:"Jeux vidéo",sub:"Carte fictive",rarity:rarities[i],asset:"demo",fx:0,fy:0,zoom:1}:{del:true};
    return {id,data:()=>v};
  });
  const denied=()=>Promise.reject(new Error("Écriture interdite dans la démonstration"));
  const db={
    collection:name=>({onSnapshot(fn){queueMicrotask(()=>fn({docs:name==="popcards"?docs:[]}));return ()=>{};}}),
    doc:path=>({get:async()=>({exists:path==="popconfig/anim",data:()=>anims}),set:denied,update:denied,delete:denied,onSnapshot(fn){queueMicrotask(()=>fn({exists:false,data:()=>null}));return ()=>{};}})
  };
  window.claude={use:async name=>name==="db"?db:name==="user"?{isOwner:async()=>true,id:async()=>null,me:async()=>({name:"Démo"})}:null};
  window.MF_MEDIA={url:async()=>"packs/pop-singe.webp",thumb:async()=>"packs/pop-singe.webp"};
  document.addEventListener("DOMContentLoaded",()=>{
    const bar=document.createElement("section");
    bar.style.cssText="position:sticky;top:0;z-index:10000;background:#21113b;color:white;padding:10px;text-align:center;border-bottom:1px solid #7957aa;font:14px system-ui";
    bar.innerHTML='<strong>TEST POP-CULTURE V4.2 · cartes fictives · hors Supabase</strong><div style="display:flex;justify-content:center;gap:8px;margin-top:8px"><button type="button" class="btn" data-demo="A">Booster A</button><button type="button" class="btn" data-demo="B">Booster B</button></div><div id="demo-message" role="status"></div>';
    document.body.prepend(bar);
    let selected=false;
    bar.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>{
      selected=true;
      const ok=window.MF_TEST_POP_PACK?.(b.dataset.demo);
      document.getElementById("demo-message").textContent=ok?"":"Attends la fin de l’ouverture, ou recharge la page.";

    });
    // Montrer d’emblée le booster de démonstration, sans ouvrir ni tirer de carte.
    let attempts=0;
    const initial=()=>{if(selected)return;if(window.MF_TEST_POP_PACK?.("A")){selected=true;return;}if(++attempts<60)setTimeout(initial,150);};
    setTimeout(initial,150);
  });
})();
