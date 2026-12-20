import { supabase, supabaseConfigured } from "../js/supabase.js";
const form=document.getElementById("login-form");
const msg=document.getElementById("login-feedback");
if(!supabaseConfigured){msg.textContent="Configuração Supabase em falta. Consulte o guia de instalação.";msg.className="error";form.querySelector("button").disabled=true;}
form.addEventListener("submit",async e=>{
  e.preventDefault(); if(!supabase) return;
  const fd=new FormData(form); const button=form.querySelector("button");button.disabled=true;msg.textContent="A autenticar…";
  const {error}=await supabase.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});
  if(error){msg.textContent="Não foi possível iniciar sessão. Verifique os dados ou contacte a administração.";msg.className="error";button.disabled=false;return;}
  window.location.href="dashboard.html";
});
