'use strict';
const $=s=>document.querySelector(s),KEY='carte-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!S||!Array.isArray(S.cards))S={cards:[],cur:0};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}};
const COL=['#4f46e5,#7c3aed','#0ea5e9,#2563eb','#10b981,#047857','#f43f5e,#be123c','#334155,#0f172a'];
const year=()=>{const d=new Date(),y=d.getFullYear(),s=d.getMonth()>=7?y:y-1;return s+'–'+(s+1)};

/* ===== 1. Encodeurs : largeurs en modules, barre/espace en alternance ===== */
const CODABAR={0:'0000011',1:'0000110',2:'0001001',3:'1100000',4:'0010010',5:'1000010',6:'0100001',7:'0100100',8:'0110000',9:'1001000','-':'0001100',$:'0011000',':':'1000101','/':'1010001','.':'1010100','+':'0010101',A:'0011010',B:'0101001',C:'0001011',D:'0001110'};
const P39='nnnwwnwnn wnnwnnnnw nnwwnnnnw wnwwnnnnn nnnwwnnnw wnnwwnnnn nnwwwnnnn nnnwnnwnw wnnwnnwnn nnwwnnwnn wnnnnwnnw nnwnnwnnw wnwnnwnnn nnnnwwnnw wnnnwwnnn nnwnwwnnn nnnnnwwnw wnnnnwwnn nnwnnwwnn nnnnwwwnn wnnnnnnww nnwnnnnww wnwnnnnwn nnnnwnnww wnnnwnnwn nnwnwnnwn nnnnnnwww wnnnnnwwn nnwnnnwwn nnnnwnwwn wwnnnnnnw nwwnnnnnw wwwnnnnnn nwnnwnnnw wwnnwnnnn nwwnwnnnn nwnnnnwnw wwnnnnwnn nwwnnnwnn nwnwnwnnn nwnwnnnwn nwnnnwnwn nnnwnwnwn nwnnwnwnn'.split(' '),C39={};
'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*'.split('').forEach((c,i)=>C39[c]=P39[i]);
const P128='212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');

function elems(t,v){
  v=String(v).trim();if(!v)throw Error('Code vide');
  const o=[],nw=(P,s)=>[...s].forEach((c,i)=>{const p=P[c];if(!p)throw Error('Caractère « '+c+' » non accepté par ce format');if(i)o.push(1);[...p].forEach(b=>o.push(b==='1'||b==='w'?3:1))});
  if(t==='codabar'){v=v.toUpperCase();nw(CODABAR,/^[A-D].+[A-D]$/.test(v)?v:'A'+v+'B')}
  else if(t==='code39')nw(C39,'*'+v.toUpperCase()+'*');
  else{
    const d=/^\d{2,}$/.test(v)&&v.length%2===0,k=[d?105:104];
    if(d)for(let i=0;i<v.length;i+=2)k.push(+v.slice(i,i+2));
    else for(const ch of v){const n=ch.charCodeAt(0)-32;if(n<0||n>94)throw Error('Caractère « '+ch+' » non accepté par ce format');k.push(n)}
    k.push(k.reduce((s,c,i)=>s+(i?c*i:c),0)%103,106);
    k.forEach(c=>[...P128[c]].forEach(x=>o.push(+x)));
  }
  return o;
}
function svg(t,v){
  const e=elems(t,v),q=10;let x=q,d='';
  e.forEach((w,i)=>{if(i%2===0)d+='M'+x+' 0h'+w+'v1h-'+w+'z';x+=w});
  return '<svg viewBox="0 0 '+(x+q)+' 1" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="'+d+'"/></svg>';
}
const bcHTML=c=>{try{return svg(c.type,c.code)}catch(e){return '<p class="err">'+esc(e.message)+'</p>'}};

/* ===== 2. Affichage de la carte ===== */
function render(){
  const c=S.cards[S.cur];
  $('#tabs').innerHTML=S.cards.length>1?S.cards.map((k,i)=>`<button data-a="tab" data-i="${i}" class="${i===S.cur?'on':''}">${esc(k.school||'Carte')}</button>`).join(''):'';
  $('#main').innerHTML=c?`<article class="card" style="background:linear-gradient(135deg,${COL[c.col]||COL[0]})"><i class="shine"></i><div class="top"><b>${esc(c.school)}</b><span>${esc(c.profile||'Étudiant')}</span></div><div class="identity">${c.photo?`<img class="profile-photo" src="${esc(c.photo)}" alt="Photo de profil">`:''}<div><h2>${esc(c.nom)}</h2><p>${esc([c.year,c.section].filter(Boolean).join(' · '))}</p></div></div><small>${c.num?'N° '+esc(c.num):'&nbsp;'}</small></article><button class="bc" data-a="full">${bcHTML(c)}<span>${esc(c.num||c.code)}</span><em>Touchez pour agrandir</em></button><button class="ghost" data-a="edit">Modifier la carte</button>`
  :`<div class="empty"><h2>Aucune carte</h2><p>Scanne ta carte ou saisis son code-barres.</p><button data-a="add">Ajouter ma carte</button></div>`;
}

/* ===== 3. Plein écran : fond blanc + écran maintenu allumé ===== */
let wl;const lock=async()=>{try{wl=await navigator.wakeLock.request('screen')}catch{}};
function openFS(){
  const c=S.cards[S.cur];if(!c)return;
  $('#fb').innerHTML=bcHTML(c);$('#ft').textContent=c.num||c.code;
  const m=$('#fs');m.hidden=false;requestAnimationFrame(()=>m.classList.add('on'));
  lock();document.documentElement.requestFullscreen?.().catch(()=>{});
}
function closeFS(){
  const m=$('#fs');m.classList.remove('on');setTimeout(()=>m.hidden=true,250);
  wl?.release().catch(()=>{});wl=null;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#fs').hidden)lock()});

/* ===== 4. Formulaire de carte ===== */
const f=$('#f'),FIELDS=['school','nom','profile','section','year','num','code','type'];
$('#sw').innerHTML=COL.map((c,i)=>`<label style="background:linear-gradient(135deg,${c})"><input type="radio" name="col" value="${i}"></label>`).join('');
function openEd(i){
  const c=i==null?{year:year(),type:'codabar',col:0}:S.cards[i];
  f.dataset.i=i??'';$('#et').textContent=i==null?'Nouvelle carte':'Modifier la carte';
  FIELDS.forEach(k=>f[k].value=c[k]??'');f.col.value=c.col??0;
  f.dataset.photo=c.photo||'';updatePhotoPreview(c.photo||'');
  $('#dl').hidden=i==null;$('#ed').showModal();
}
function updatePhotoPreview(photo){
  const preview=$('#profilePhotoPreview');
  preview.src=photo;preview.classList.toggle('visible',!!photo);
  $('#profilePhoto').value='';
}
async function resizeProfilePhoto(file){
  if(!file.type.startsWith('image/'))throw Error('Choisis une image.');
  if(file.type==='image/gif'){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(Error('GIF illisible.'));
      reader.readAsDataURL(file);
    });
  }
  let bitmap,width,height;
  if('createImageBitmap' in window){
    bitmap=await createImageBitmap(file);
    width=bitmap.width;height=bitmap.height;
  }else{
    bitmap=await new Promise((resolve,reject)=>{
      const image=new Image(),url=URL.createObjectURL(file);
      image.onload=()=>resolve({image,url});
      image.onerror=()=>reject(Error('Image illisible.'));
      image.src=url;
    });
    width=bitmap.image.naturalWidth;height=bitmap.image.naturalHeight;
  }
  const size=512,scale=Math.min(size/width,size/height,1);
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  canvas.getContext('2d').drawImage(bitmap.image||bitmap,0,0,canvas.width,canvas.height);
  if(bitmap.url)URL.revokeObjectURL(bitmap.url);
  return canvas.toDataURL('image/jpeg',.82);
}
let profilePhotoPending=Promise.resolve();
f.addEventListener('submit',async e=>{
  if(e.submitter?.value!=='ok')return;
  e.preventDefault();
  const c={};FIELDS.forEach(k=>c[k]=f[k].value.trim());c.col=+f.col.value;
  try{await profilePhotoPending}catch(error){return alert(error.message||'Photo illisible.')}
  c.photo=f.dataset.photo||'';
  try{elems(c.type,c.code)}catch(x){e.preventDefault();return alert(x.message)}
  if(f.dataset.i==='')S.cur=S.cards.push(c)-1;else S.cards[+f.dataset.i]=c;
  if(!persist())return alert('Stockage plein : utilise une photo ou un GIF plus léger.');
  render();$('#ed').close();
});

/* ===== 5. Scan (BarcodeDetector : Chrome Android) ===== */
let st;const FM={codabar:'codabar',code_39:'code39',code_128:'code128'};
const canScan=()=>'BarcodeDetector' in window||(alert('Scan automatique indisponible sur ce navigateur (iPhone, Firefox). Utilise Chrome sur Android ou saisis le code à la main.'),false);
function found(r){stopScan();f.code.value=r.rawValue;if(FM[r.format])f.type.value=FM[r.format];else alert('Format « '+r.format+' » lu, mais non pris en charge pour l’affichage.')}
function stopScan(){const d=$('#sc');if(d.open)d.close()}
$('#sc').addEventListener('close',()=>{st?.getTracks().forEach(t=>t.stop());st=null});
async function scan(){
  if(!canScan())return;
  const d=new BarcodeDetector();
  try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920}}})}catch{return alert('Accès à la caméra refusé.')}
  const v=$('#v');v.srcObject=st;await v.play();$('#sc').showModal();
  (async()=>{while(st){try{const r=await d.detect(v);if(r[0])return found(r[0])}catch{}await new Promise(r=>setTimeout(r,150))}})();
}
$('#barcodePhoto').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file||!canScan())return;
  try{const r=await new BarcodeDetector().detect(await createImageBitmap(file));r[0]?found(r[0]):alert('Aucun code détecté. Cadre le code-barres de plus près, bien net.')}catch{alert('Image illisible.')}
};
$('#profilePhoto').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>2*1024*1024){e.target.value='';return alert('Choisis une photo ou un GIF de moins de 2 Mo.')}
  profilePhotoPending=(async()=>{
    const photo=await resizeProfilePhoto(file);
    f.dataset.photo=photo;
    updatePhotoPreview(photo);
  })();
  try{await profilePhotoPending}catch(error){alert(error.message||'Image illisible.')}
};

/* ===== 6. Événements, installation, hors-ligne ===== */
let ip;
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  ({add:()=>openEd(),edit:()=>openEd(S.cur),tab:()=>{S.cur=+b.dataset.i;persist();render()},full:openFS,close:closeFS,scan,sx:stopScan,removePhoto:()=>{profilePhotoPending=Promise.resolve();f.dataset.photo='';updatePhotoPreview('')},
    del:()=>{if(confirm('Supprimer cette carte ?')){S.cards.splice(+f.dataset.i,1);S.cur=0;persist();$('#ed').close();render()}},
    inst:()=>ip?.prompt()})[b.dataset.a]?.();
});
document.addEventListener('pointermove',e=>{const c=e.target.closest?.('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*14+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*14+'deg')});
document.addEventListener('pointerout',e=>{const c=e.target.closest?.('.card');if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('#inst').innerHTML='<button data-a="inst">Installer l’app</button>'});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

render();
if(new URLSearchParams(location.search).get('open')==='full')openFS();
