import { supabase, supabaseConfigured } from "./supabase.js";

const $ = (id) => document.getElementById(id);
if ($("year")) $("year").textContent = new Date().getFullYear();

function feedback(id, message, error=false) {
  const el=$(id); if (!el) return;
  el.textContent=message; el.style.color=error?"#a33131":"#315d45";
}
function esc(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function money(value) {
  return new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(value||0);
}
async function loadProperties() {
  const targets = [
    {id:"property-list", purpose:null},
    {id:"development-list", purpose:"Empreendimentos Exclusivos"}
  ];
  for (const target of targets) {
    const box=$(target.id); if(!box) continue;
    if(!supabaseConfigured){box.innerHTML='<div class="empty-state">A ligação à base de dados ainda não foi configurada. Consulte o guia de instalação.</div>';continue;}
    let query=supabase.from("properties").select("id,title,purpose,municipality,typology,price,area_m2,photo_url,description").eq("is_published",true).order("created_at",{ascending:false});
    if(target.purpose) query=query.eq("purpose",target.purpose); else query=query.neq("purpose","Empreendimentos Exclusivos");
    const {data,error}=await query;
    if(error){box.innerHTML='<p class="muted">Não foi possível carregar os imóveis de momento.</p>';continue;}
    if(!data?.length){box.innerHTML='<div class="empty-state">Ainda não existem imóveis publicados nesta secção.</div>';continue;}
    box.innerHTML=data.map(p=>`<article class="property-card">${p.photo_url?`<img src="${esc(p.photo_url)}" alt="${esc(p.title)}" loading="lazy">`:'<div class="property-image-placeholder"></div>'}<div class="property-body"><span class="tag">${esc(p.purpose)}</span><h3>${esc(p.title)}</h3><p class="property-meta">${esc(p.municipality)} · ${esc(p.typology||"")}${p.area_m2?` · ${esc(p.area_m2)} m²`:""}</p><p>${esc(p.description||"")}</p><div class="property-price">${money(p.price)}${p.purpose==="Arrendamento"?" / mês":""}</div></div></article>`).join("");
  }
}
async function submitLead(form, feedbackId, source, interestOverride=null) {
  const fd=new FormData(form);
  if(!fd.get("consent")){feedback(feedbackId,"É necessário aceitar a informação de privacidade.",true);return;}
  if(!supabaseConfigured){feedback(feedbackId,"O formulário ainda não está ligado à base de dados. Não foram enviados dados.",true);return;}
  const record={
    name:String(fd.get("name")||"").trim(),
    phone:String(fd.get("phone")||"").trim(),
    email:String(fd.get("email")||"").trim()||null,
    interest:interestOverride||String(fd.get("interest")||"Parceria / empreendimento"),
    message:[fd.get("location")?`Localização: ${fd.get("location")}`:"",String(fd.get("message")||"")].filter(Boolean).join("\n")||null,
    source, consent:true, consent_at:new Date().toISOString()
  };
  const {error}=await supabase.from("leads").insert(record);
  if(error){feedback(feedbackId,"Não foi possível enviar o pedido. Tente novamente mais tarde.",true);return;}
  form.reset();feedback(feedbackId,"Pedido recebido. Obrigado pelo seu contacto.");
}
const leadForm=$("lead-form");
if(leadForm) leadForm.addEventListener("submit",e=>{e.preventDefault();submitLead(leadForm,"lead-feedback","website");});
const partnerForm=$("partner-form");
if(partnerForm) partnerForm.addEventListener("submit",e=>{e.preventDefault();submitLead(partnerForm,"partner-feedback","empreendimentos","Parceria / empreendimento");});
loadProperties();
