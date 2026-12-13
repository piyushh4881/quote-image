const G='"EB Garamond", Georgia, serif', S='Spectral, Georgia, serif', F='"IM Fell English", Georgia, serif';
const STYLES={
 dark:{name:'Night reader',bg:'#161718',card:'#1e1e1e',ink:'#eee',font:S,align:'left',fade:true},
 clean:{name:'Clean white',bg:'#fff',ink:'#333',font:G,align:'left',quote:true,ulAuthor:true},
 minimal:{name:'Quiet grey',bg:'#ebeae8',ink:'#161616',font:G,align:'left',quote:true,italicAuthor:true,small:.85},
 book:{name:'Typed page',bg:'#dedbd3',ink:'#181715',font:F,align:'left',grain:true},
 mark:{name:'Highlighted',bg:'#e8dcc3',ink:'#1d1a16',font:G,align:'center',quote:true,grain:true,autoMark:true,mark:'#b98e6870'},
 vintage:{name:'Old parchment',bg:'#dfc596',ink:'#221a10',font:'"IM Fell English SC", Georgia, serif',align:'left',quote:true,grain:true,track:2}
};
const $=id=>document.getElementById(id);
let images=[];
for(const [k,v] of Object.entries(STYLES)) $('style').add(new Option(v.name,k));
$('style').value='minimal';

// Split "a *b* __c__" into words that carry highlight / underline flags
function words(line){
  const out=[];let hl=false,ul=false;
  for(const part of line.split(/(\*|__|\s+)/)){
    if(part==='*')hl=!hl;
    else if(part==='__')ul=!ul;
    else if(/^\s+$/.test(part)){ if(out.length)out[out.length-1].space=true; }
    else if(part)out.push({t:part,hl,ul,space:false});
  }
  return out;
}
function parse(block){
  const body=[];let author='';
  for(const l of block.trim().split('\n')){
    if(/^\s*(—|–|-{1,2}\s)/.test(l)) author=l.replace(/^\s*[—–-]+\s*/,'');
    else body.push(l.trim());
  }
  return {body,author};
}
// Typed line breaks are kept; long lines wrap. Words with no space between them stay together.
function wrap(ctx,body,max){
  const lines=[];
  for(const src of body){
    let line=[],w=0,group=[],gw=0;
    const flush=()=>{
      if(!group.length)return;
      if(line.length&&w+gw>max){lines.push(line);line=[];w=0;}
      line.push(...group);
      const last=group[group.length-1];
      w+=gw+(last.space?ctx.measureText(' ').width:0);
      group=[];gw=0;
    };
    for(const word of words(src)){
      group.push(word);gw+=ctx.measureText(word.t).width;
      if(word.space)flush();
    }
    flush();lines.push(line);
  }
  return lines;
}
function grain(ctx,W,H){
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<W*H/180;i++){
    ctx.fillStyle=r()>.5?'#ffffff22':'#5a3c1418';
    ctx.fillRect(r()*W,r()*H,1+r()*3,1+r()*2);
  }
}
const pick={bg:'',ink:''};
const isDark=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000<140;};
// The chosen style, with any color or font choices laid on top
function look(){
  const s={...STYLES[$('style').value]};
  if(pick.bg){s.bg=pick.bg;s.card=null;s.fade=false;s.ink=isDark(pick.bg)?'#f4f2ec':'#181715';}
  if(pick.ink)s.ink=pick.ink;
  if($('font').value)s.font=$('font').value;
  return s;
}
function preview(){
  const box=$('text').value.split(/^\s*---\s*$/m)[0].trim(),last=quotes.length-1;
  const n=box?quotes.length:last;
  const img=images.length?images[(!box&&quotes[last]?.img!=null)?quotes[last].img:Math.max(n,0)%images.length]:undefined;
  draw($('preview'),box||quotes[last]?.t||'Your words appear here.',img);
  $('goCards').textContent=`My cards (${quotes.length})`;
  $('tabCount').textContent=quotes.length?`Cards (${quotes.length})`:'Cards';
}
function draw(canvas,text,img){
  const s=look(),W=1080,H=+$('ratio').value,ctx=canvas.getContext('2d');
  canvas.width=W;canvas.height=H;
  const parsed=parse(text),body=parsed.body,author=parsed.author||$('author').value.trim();
  let ink=s.ink;
  ctx.fillStyle=s.bg;ctx.fillRect(0,0,W,H);
  if(img){
    const k=Math.max(W/img.width,H/img.height);
    ctx.drawImage(img,(W-img.width*k)/2,(H-img.height*k)/2,img.width*k,img.height*k);
    const light=['clean','mark','vintage','book','minimal'].includes($('style').value);
    ctx.globalAlpha=$('dim').value/100;ctx.fillStyle=light?s.bg:'#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
    if(!light&&!pick.ink)ink='#fff';
  } else if(s.card){
    ctx.fillStyle=s.card;ctx.beginPath();ctx.roundRect(40,40,W-80,H-80,36);ctx.fill();
  }
  if(s.grain&&!img)grain(ctx,W,H);
  if(s.quote&&body.length){body[0]='“'+body[0];body[body.length-1]+='”';}

  const pad=110,max=W-pad*2;
  let size=Math.round($('size').value*(s.small||1)),lines,lh,total;
  ctx.letterSpacing=(s.track||0)+'px';
  do{ // shrink until the block fits
    ctx.font=`${size}px ${s.font}`;
    lines=wrap(ctx,body,max);lh=size*1.5;
    total=lines.length*lh+(author?lh*2:0);
    size-=2;
  }while((total>H-pad*2||lines.some(l=>ctx.measureText(l.map(w=>w.t).join(' ')).width>max))&&size>14);
  size+=2;

  let y=pad+Math.max(0,H-pad*2-total)*$('pos').value/100+lh/2;
  ctx.textBaseline='middle';
  const space=ctx.measureText(' ').width;
  // If nothing is marked by hand, the Highlighted style marks alternate lines
  const manual=body.some(l=>/\*|__/.test(l));
  lines.forEach((line,i)=>{
    const width=line.reduce((a,w,j)=>a+ctx.measureText(w.t).width+(w.space&&j<line.length-1?space:0),0);
    let x=s.align==='center'?(W-width)/2:pad;
    line.forEach((w,j)=>{
      const ww=ctx.measureText(w.t).width,gap=w.space&&j<line.length-1?space:0;
      const auto=s.autoMark&&!manual;
      if(w.hl||(auto&&i%2===0)){ctx.fillStyle=s.mark||'#d9b45a66';ctx.fillRect(x,y-size*.55,ww+gap,size*1.1);}
      ctx.fillStyle=ink;ctx.fillText(w.t,x,y);
      if(w.ul||(auto&&i%2===1))ctx.fillRect(x,y+size*.55,ww+gap,2.5);
      x+=ww+gap;
    });
    y+=lh;
  });
  if(author){
    ctx.font=`${s.italicAuthor?'italic ':''}${size*.85}px ${s.font}`;
    const label='— '+author,aw=ctx.measureText(label).width;
    const x=s.align==='center'?(W-aw)/2:pad+(s.italicAuthor?60:0);
    ctx.fillStyle=ink;ctx.fillText(label,x,y+lh*.7);
    if(s.ulAuthor)ctx.fillRect(x,y+lh*.7+size*.5,aw,2);
  }
  if(s.fade&&!img){
    const g=ctx.createLinearGradient(0,H*.72,0,H-42);
    g.addColorStop(0,'#1e1e1e00');g.addColorStop(1,'#1e1e1ecc');
    ctx.fillStyle=g;ctx.fillRect(44,H*.72,W-88,H*.28-60);
  }
}
let quotes=[],swapFrom=null;
try{quotes=JSON.parse(localStorage.getItem('quotes')||'[]').map(t=>({t,img:null}));
  const a=localStorage.getItem('author');if(a!==null)$('author').value=a;}catch(e){}
const say=m=>$('status').textContent=m;
function keep(){try{localStorage.setItem('quotes',JSON.stringify(quotes.map(q=>q.t)));localStorage.setItem('author',$('author').value);}catch(e){}}
// A card without its own choice takes images in order, repeating as needed
const imageOf=n=>images.length?(quotes[n].img??n%images.length):null;
function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b;}
function render(){
  preview();
  const out=$('out');
  out.textContent=quotes.length?'':'Cards you add appear here.';
  quotes.forEach((q,n)=>{
    const fig=document.createElement('figure'),c=document.createElement('canvas');
    c.setAttribute('role','img');c.setAttribute('aria-label',q.t);
    fig.append(c,button('Download PNG',()=>save(c,n)),button('Copy and open Substack',()=>toSubstack(c,n)));
    if(images.length>1) fig.append(
      button('Next image',()=>{q.img=(imageOf(n)+1)%images.length;render();}),
      button(swapFrom===n?'Cancel swap':swapFrom===null?'Swap image':'Swap with this',()=>swap(n)));
    fig.append(button('Remove quote',()=>{quotes.splice(n,1);swapFrom=null;keep();render();}));
    out.append(fig);
    draw(c,q.t,images.length?images[imageOf(n)]:undefined);
  });
}
function swap(n){
  if(swapFrom===null){swapFrom=n;say('Now choose the card to swap with.');}
  else{
    if(swapFrom!==n){const a=imageOf(swapFrom),b=imageOf(n);quotes[swapFrom].img=b;quotes[n].img=a;}
    swapFrom=null;say('');
  }
  render();
}
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
async function save(c,n){
  const a=document.createElement('a');a.href=URL.createObjectURL(await toBlob(c));
  a.download=`quote-${String(n+1).padStart(2,'0')}.png`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
async function toSubstack(c,n){
  try{
    await navigator.clipboard.write([new ClipboardItem({'image/png':toBlob(c)})]);
    say('Image copied. Start a Note and paste it (Ctrl+V or Cmd+V).');
  }catch(e){
    await save(c,n);say('Copy was blocked, so the image was downloaded. Attach it to your Note.');
  }
  window.open('https://substack.com/home','_blank','noopener');
}
function add(){
  const parts=$('text').value.split(/^\s*---\s*$/m).map(t=>t.trim()).filter(Boolean);
  if(!parts.length)return say('Type or paste a quote first.');
  parts.forEach(t=>quotes.push({t,img:null}));
  $('text').value='';$('text').focus();say('Added to your cards.');keep();render();
}
$('add').onclick=add;
$('text').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))add();};
$('all').onclick=async()=>{
  const all=[...document.querySelectorAll('#out canvas')];
  if(!all.length)return say('Add a quote first.');
  for(const [n,c] of all.entries()){
    say(`Downloading ${n+1} of ${all.length}`);await save(c,n);
    await new Promise(r=>setTimeout(r,400));
  }
  say('Done. If only one file arrived, allow multiple downloads in your browser.');
};
$('shuffle').onclick=()=>{
  if(images.length<2)return say('Add at least two images to shuffle.');
  const order=quotes.map((q,n)=>imageOf(n));
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  quotes.forEach((q,n)=>q.img=order[n]);render();
};
$('clearImg').onclick=()=>{images=[];swapFrom=null;quotes.forEach(q=>q.img=null);thumbs();say('Images removed.');render();};
$('clearQ').onclick=e=>{
  const b=e.target;
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Click again to remove all';setTimeout(()=>{delete b.dataset.sure;b.textContent='Remove all quotes';},3000);return;}
  quotes=[];swapFrom=null;keep();render();
};
// createImageBitmap first, then an <img> element as a second try
async function load(file){
  try{return await createImageBitmap(file);}catch(e){}
  const url=URL.createObjectURL(file),img=new Image();img.src=url;
  try{await img.decode();return img;}finally{URL.revokeObjectURL(url);}
}
function thumbs(){
  $('thumbs').textContent='';
  images.forEach((img,i)=>{
    const c=document.createElement('canvas');c.width=c.height=112;c.title='Image '+(i+1);
    const k=Math.max(112/img.width,112/img.height);
    c.getContext('2d').drawImage(img,(112-img.width*k)/2,(112-img.height*k)/2,img.width*k,img.height*k);
    $('thumbs').append(c);
  });
  $('count').textContent=images.length?images.length+' images added.':'No images yet. Your background color is used.';
}
async function addFiles(files){
  if(!files.length)return;
  $('count').textContent='Loading images…';
  const results=await Promise.allSettled(files.map(load));
  const good=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
  images.push(...good);thumbs();
  const failed=files.filter((f,i)=>results[i].status==='rejected').map(f=>f.name);
  if(failed.length)$('count').textContent+=' Could not read '+failed.join(', ')+'. Use JPG, PNG or WebP.';
  render();
}
$('files').onchange=e=>{const files=[...e.target.files];e.target.value='';addFiles(files);};
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();addFiles([...e.dataTransfer.files]);});
let timer;
document.querySelector('aside').addEventListener('input',e=>{
  if(e.target.id==='files'||e.target.id==='text')return;
  clearTimeout(timer);timer=setTimeout(()=>{keep();render();},200);
});
document.addEventListener('input',e=>{
  if(e.target.type==='color'){choose(e.target.dataset.group,e.target.value,e.target);}
  preview();
});
function choose(group,color,el){
  pick[group]=color;
  document.querySelectorAll(`.sw[data-group="${group}"] > *`).forEach(x=>x.setAttribute('aria-pressed',x===el));
}
document.querySelectorAll('.sw button').forEach(b=>b.onclick=()=>{choose(b.parentElement.dataset.group,b.dataset.c,b);render();});
$('font').onchange=()=>document.fonts.load('40px '+($('font').value||'serif')).finally(render);
$('dl').onclick=()=>save($('preview'),Math.max(0,quotes.length-1));
render();
Promise.allSettled(['40px "EB Garamond"','italic 40px "EB Garamond"','40px Spectral','40px "IM Fell English"','40px "IM Fell English SC"'].map(f=>document.fonts.load(f))).then(render);

function showTab(name){
  document.body.dataset.tab=name;
  document.querySelectorAll('[data-go]').forEach(b=>b.toggleAttribute('aria-current',b.dataset.go===name));
  document.querySelector('aside').scrollTop=0;
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>showTab(b.dataset.go));
