(async function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const fail=m=>$("main").innerHTML='<div class="empty">'+m+'</div>';
let key=location.hash.slice(1), d;
try{ if(key) localStorage.setItem("planner-key",key); else key=localStorage.getItem("planner-key")||""; }catch(e){}
if(!key) return fail("Open this page with your full private link.");
try{
  const raw=b64((await (await fetch("data.enc?t="+Date.now(),{cache:"no-store"})).text()).trim());
  const k=await crypto.subtle.importKey("raw",b64(key),"AES-GCM",false,["decrypt"]);
  d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},k,raw.slice(12))));
}catch(e){ return fail("Couldn't open the board. Check that you used the full link."); }
const day=s=>new Date(s+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const money=n=>n==null?"":"$"+Number(n).toFixed(2);
let tab="Board", who="Everyone";
document.title=d.title; $("title").textContent=d.title;
$("foot").textContent="To add or move something, text Instinct. Updated "+day(d.updated)+".";
function render(){
  const cards=d.cards.filter(c=>who==="Everyone"||c.for===who);
  const spent=cards.filter(c=>["Purchased","Wrapped","Done"].includes(c.stage)).reduce((a,c)=>a+(c.price||0),0);
  $("sub").textContent=cards.length+" gift"+(cards.length===1?"":"s")+" \u00b7 $"+spent.toFixed(2)+" bought so far \u00b7 kickoff Nov 1";
  const people=["Everyone",...new Set(d.cards.map(c=>c.for))];
  let h="<nav>"+["Board","Timeline","By person"].map(t=>'<button data-tab="'+t+'" class="'+(t===tab?"on":"")+'">'+t+"</button>").join("")+"</nav>";
  if(tab==="Board"){
    h+='<div class="bar"><select id="who" aria-label="Who it is for">'+people.map(p=>"<option"+(p===who?" selected":"")+">"+esc(p)+"</option>").join("")+"</select>"+
      d.stages.map((s,i)=>'<button data-col="'+i+'">'+esc(s)+" "+cards.filter(c=>c.stage===s).length+"</button>").join("")+'</div><div class="board">';
    h+=d.stages.map((s,i)=>{const l=cards.filter(c=>c.stage===s);return '<section class="col" id="col'+i+'"><h2><span>'+esc(s)+"</span><span>"+l.length+"</span></h2>"+
      (l.map(c=>'<div class="card"><div class="item">'+esc(c.item)+'</div><div class="meta"><span>For '+esc(c.for)+"</span><span>"+money(c.price)+"</span></div>"+
      (c.notes?'<div class="meta"><span>'+esc(c.notes)+"</span></div>":"")+'<div class="meta"><span>'+(s==="Ideas"?"Added ":"Moved ")+day(c.moved)+"</span></div></div>").join("")||'<div class="empty">Nothing here yet</div>')+"</section>"}).join("")+"</div>";
  }else if(tab==="Timeline"){
    h+='<div class="wrap">'+d.timeline.map(m=>'<div class="box"><div class="d">'+day(m.date)+"</div><h3>"+esc(m.name)+"</h3><ul>"+m.tasks.map(t=>"<li>"+esc(t)+"</li>").join("")+"</ul></div>").join("")+"</div>";
  }else{
    h+='<div class="wrap"><div class="box"><table><tr><th>Person</th><th>Gifts</th><th>Bought</th><th>Spent</th></tr>'+people.slice(1).map(p=>{const l=d.cards.filter(c=>c.for===p),b=l.filter(c=>["Purchased","Wrapped","Done"].includes(c.stage));
      return "<tr><td>"+esc(p)+"</td><td>"+l.length+"</td><td>"+b.length+"</td><td>$"+b.reduce((a,c)=>a+(c.price||0),0).toFixed(2)+"</td></tr>"}).join("")+"</table></div></div>";
  }
  $("main").innerHTML=h;
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
  document.querySelectorAll("[data-col]").forEach(b=>b.onclick=()=>$("col"+b.dataset.col).scrollIntoView({behavior:"smooth",inline:"start",block:"nearest"}));
  if($("who")) $("who").onchange=e=>{who=e.target.value;render()};
}
render();
})();
