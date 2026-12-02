const fs=require('fs'),path=require('path');const dir=process.argv[2];
const once=(h,a,b,f)=>{const n=h.split(a).length-1;if(n!==1)throw new Error(f+': expected 1 match, got '+n+' for '+a.slice(0,60));return h.replace(a,()=>b);};
// --- Family A: chip/master reports: robust copy with fallback + visible failure
const COPY_OLD='(navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { cp.textContent = "Copied"; setTimeout(() => cp.textContent = "Copy", 1200); }).catch(() => {});';
const COPY_NEW='copyText(t).then(ok => { cp.textContent = ok ? "Copied" : "Copy failed"; setTimeout(() => cp.textContent = "Copy", 1400); });';
const COPY_FN='const copyText = t => { const legacy = () => { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); return ok; }; return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(t).then(() => true, () => legacy()) : Promise.resolve(legacy()); };\n';
const ESC_ANCHOR='const esc = s =>';
// --- Family B: wire()-based retest reports: empty-state row + guard + broken-screenshot notice
const WIRE_OLD=`function wire(barId,tblId,attr,q){const bar=document.getElementById(barId);let f="all";const rows=[...document.querySelectorAll("#"+tblId+" tbody tr")];const inp=q?document.getElementById(q):null;
const apply=()=>{const t=inp?inp.value.toLowerCase():"";rows.forEach(r=>{const okf=f==="all"||attr.some(a=>r.dataset[a]===f);const okq=!t||r.textContent.toLowerCase().includes(t);r.style.display=okf&&okq?"":"none";});};`;
const WIRE_NEW=`function wire(barId,tblId,attr,q){const bar=document.getElementById(barId);const tb=document.querySelector("#"+tblId+" tbody");if(!bar||!tb)return;let f="all";const rows=[...tb.querySelectorAll("tr")];const inp=q?document.getElementById(q):null;
const cols=Math.max(1,...rows.map(r=>[...r.cells].reduce((n,c)=>n+c.colSpan,0)));const empty=document.createElement("tr");empty.className="empty-note";empty.style.display="none";empty.innerHTML='<td colspan="'+cols+'" style="text-align:center;color:var(--mut);padding:14px">No rows match the current filter.</td>';tb.appendChild(empty);
const apply=()=>{const t=inp?inp.value.trim().toLowerCase():"";let n=0;rows.forEach(r=>{const okf=f==="all"||attr.some(a=>r.dataset[a]===f);const okq=!t||r.textContent.toLowerCase().includes(t);const show=okf&&okq;r.style.display=show?"":"none";if(show)n++;});empty.style.display=n?"none":"";};`;
const WIRE_CALL='wire("fb","bt",["v","s"]);wire("rb","rt",["st"],"rq");';
const IMG_FIX=WIRE_CALL+`
function imgMissing(img){if(img.dataset.missing)return;img.dataset.missing="1";const host=img.closest("a")||img;host.style.display="none";const n=document.createElement("div");n.className="img-missing";n.style.cssText="margin-top:6px;padding:8px 10px;border:1px dashed var(--line);border-radius:6px;color:var(--mut);font-size:12px";n.textContent="Screenshot not found: "+img.getAttribute("src");host.insertAdjacentElement("afterend",n);}
document.addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG")imgMissing(e.target);},true);
document.querySelectorAll("img").forEach(i=>{if(i.complete&&i.naturalWidth===0&&i.getAttribute("src"))imgMissing(i);});`;
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){
  const p=path.join(dir,f);let h=fs.readFileSync(p,'utf8');const orig=h;const did=[];
  if(h.includes(COPY_OLD)){h=once(h,COPY_OLD,COPY_NEW,f);h=once(h,ESC_ANCHOR,COPY_FN+ESC_ANCHOR,f);did.push('copy-fallback');}
  if(h.includes('function wire(')){h=once(h,WIRE_OLD,WIRE_NEW,f);h=once(h,WIRE_CALL,IMG_FIX,f);did.push('empty-state','img-missing');}
  if(h!==orig){fs.writeFileSync(p,h);}
  console.log(f.padEnd(48),did.join(',')||'(no change)');
}
