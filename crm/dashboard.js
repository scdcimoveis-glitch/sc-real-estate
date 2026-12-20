import { supabase, supabaseConfigured } from "../js/supabase.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let currentUser=null, currentProfile=null;
const money=v=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(v||0);
async function start(){
 if(!supabaseConfigured){$("user-label").textContent="Configuração Supabase em falta.";return;}
 const {data:{session}}=await supabase.auth.getSession();
 if(!session){location.href="index.html";return;}
 currentUser=session.user;
 const {data:profile,error}=await supabase.from("profiles").select("id,full_name,email,role").eq("id",currentUser.id).single();
 if(error||!profile){$("user-label").textContent="Perfil não encontrado. Contacte a administração.";return;}
 currentProfile=profile;$("user-label").textContent=`Sessão: ${profile.full_name||profile.email} · Perfil: ${profile.role}`;
 await Promise.all([loadLeads(),loadProperties()]);
}
async function loadLeads(){
 const box=$("leads-container");const {data,error}=await supabase.from("leads").select("id,created_at,name,phone,email,interest,message,status").order("created_at",{ascending:false}).limit(250);
 if(error){box.innerHTML='<p class="error">Não foi possível carregar contactos. Verifique as políticas de acesso.</p>';return;}
 if(!data?.length){box.innerHTML='<div class="empty-state">Ainda não existem contactos atribuídos a esta conta.</div>';return;}
 box.innerHTML=`<table><thead><tr><th>Data</th><th>Contacto</th><th>Interesse / Mensagem</th><th>Estado</th><th></th></tr></thead><tbody>${data.map(l=>`<tr><td>${new Date(l.created_at).toLocaleDateString("pt-PT")}</td><td><strong>${esc(l.name)}</strong><br>${esc(l.phone)}<br>${esc(l.email||"")}</td><td>${esc(l.interest)}<br><span class="muted">${esc(l.message||"")}</span></td><td><select class="status-select" data-lead-status="${l.id}"><option value="novo" ${l.status==="novo"?"selected":""}>Novo</option><option value="em_acompanhamento" ${l.status==="em_acompanhamento"?"selected":""}>Em acompanhamento</option><option value="fechado" ${l.status==="fechado"?"selected":""}>Fechado</option><option value="sem_conversao" ${l.status==="sem_conversao"?"selected":""}>Sem conversão</option></select></td><td><button class="button button-dark" data-save-lead="${l.id}">Guardar</button></td></tr>`).join("")}</tbody></table>`;
 box.querySelectorAll("[data-save-lead]").forEach(btn=>btn.addEventListener("click",async()=>{
   const id=btn.dataset.saveLead;const status=box.querySelector(`[data-lead-status="${id}"]`).value;btn.disabled=true;
   const {error}=await supabase.from("leads").update({status}).eq("id",id);
   btn.disabled=false;btn.textContent=error?"Erro":"Guardado";if(!error)setTimeout(()=>btn.textContent="Guardar",1200);
 }));
}
async function loadProperties(){
 const box=$("properties-container");const {data,error}=await supabase.from("properties").select("id,title,purpose,municipality,price,is_published").order("created_at",{ascending:false}).limit(250);
 if(error){box.innerHTML='<p class="error">Não foi possível carregar imóveis.</p>';return;}
 if(!data?.length){box.innerHTML='<div class="empty-state">Ainda não existem imóveis registados.</div>';return;}
 box.innerHTML=`<table><thead><tr><th>Imóvel</th><th>Localização</th><th>Preço</th><th>Site</th><th>Ação</th></tr></thead><tbody>${data.map(p=>`<tr><td><strong>${esc(p.title)}</strong><br><span class="muted">${esc(p.purpose)}</span></td><td>${esc(p.municipality)}</td><td>${money(p.price)}</td><td>${p.is_published?"Publicado":"Privado"}</td><td><button class="button button-dark" data-publish="${p.id}" data-state="${p.is_published}">${p.is_published?"Retirar":"Publicar"}</button></td></tr>`).join("")}</tbody></table>`;
 box.querySelectorAll("[data-publish]").forEach(btn=>btn.addEventListener("click",async()=>{
   const next=btn.dataset.state!=="true";btn.disabled=true;
   const {error}=await supabase.from("properties").update({is_published:next}).eq("id",btn.dataset.publish);
   btn.disabled=false;if(error){btn.textContent="Sem permissão";return;}await loadProperties();
 }));
}
$("property-form").addEventListener("submit",async e=>{
 e.preventDefault();const form=e.currentTarget,fd=new FormData(form),msg=$("property-feedback");
 const record={title:fd.get("title"),purpose:fd.get("purpose"),municipality:fd.get("municipality"),typology:fd.get("typology")||null,price:Number(fd.get("price")),area_m2:fd.get("area_m2")?Number(fd.get("area_m2")):null,energy_certificate:fd.get("energy_certificate")||null,photo_url:fd.get("photo_url")||null,description:fd.get("description")||null};
 const {error}=await supabase.from("properties").insert(record);msg.textContent=error?"Não foi possível guardar. Verifique as permissões.":"Imóvel guardado como privado.";msg.className=error?"error":"success";if(!error){form.reset();await loadProperties();}
});
$("logout-button").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="index.html";});
start();
