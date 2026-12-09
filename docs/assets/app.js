(() => {
"use strict";
const cfg=window.APP_CONFIG||{},$=id=>document.getElementById(id);
const views=["loginView","connectingView","appView"];let sb=null,session=null,localBase="";
function show(id){views.forEach(v=>$(v).classList.toggle("hidden",v!==id))}
function msg(id,t,error=false){const e=$(id);e.textContent=t;e.classList.toggle("error",error)}
function init(){if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY){msg("loginMessage","Configuração de autenticação indisponível.",true);return false}sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});return true}
async function validarPerfil(s){const {data,error}=await sb.from("user_profiles").select("user_id,status").eq("user_id",s.user.id).maybeSingle();if(error)throw error;if(!data||data.status!=="ACTIVE")throw Error("USUÁRIO BLOQUEADO OU SEM PERFIL ATIVO.")}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function localizarServidor(){for(let p=5001;p<=5020;p++){const base="http://127.0.0.1:"+p;try{const r=await fetch(base+"/auth/health",{mode:"cors",cache:"no-store",signal:AbortSignal.timeout(900)});if(r.ok){const d=await r.json();if(d.service==="SOLICITACAO_MATERIAIS")return base}}catch{} }return ""}
async function conectar(){show("connectingView");$("connectStatus").textContent="Procurando servidor local nas portas 5001 a 5020...";$("connectTitle").textContent="CONECTANDO AO COMPUTADOR";$("connectMessage").textContent="O sistema usa o servidor Flask que já está instalado. Nenhum instalador será executado.";
try{await validarPerfil(session);localBase=await localizarServidor();if(!localBase)throw Error("Não encontrei o servidor SOLICITAÇÃO DE MATERIAIS. Inicie o sistema pelo atalho que você já utiliza e tente novamente.");
$("connectStatus").textContent="Servidor encontrado. Validando sua sessão...";
const r=await fetch(localBase+"/auth/authorize",{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify({access_token:session.access_token})});const d=await r.json();if(!r.ok||!d.authorized)throw Error(d.message||"O servidor recusou a sessão.");
$("localApp").src=localBase+"/#access_token="+encodeURIComponent(session.access_token);show("appView");
}catch(e){$("connectTitle").textContent="SERVIDOR LOCAL NÃO CONECTADO";$("connectMessage").textContent=e.message;msg("connectStatus","Aguardando o servidor local.",true)}}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!init())return;const b=$("loginButton");b.disabled=true;b.textContent="VALIDANDO...";msg("loginMessage","");try{const {data,error}=await sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)throw error;session=data.session;await conectar()}catch(x){await sb.auth.signOut();session=null;msg("loginMessage",x.message||"Falha no acesso.",true)}finally{b.disabled=false;b.textContent="ENTRAR"}});
async function sair(){if(sb)await sb.auth.signOut();session=null;localBase="";$("localApp").src="about:blank";show("loginView")}
$("retryConnect").addEventListener("click",conectar);$("logoutConnect").addEventListener("click",sair);$("logoutApp").addEventListener("click",sair);
if(init())sb.auth.getSession().then(async({data})=>{if(data.session){session=data.session;try{await conectar()}catch{show("loginView")}}});
})();