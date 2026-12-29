"use client";
import { useEffect } from "react";

export function AgentLoader({target,token}:{target:string;token?:string|null}) {
  useEffect(()=>{
    if(!target)return;
    const local=["localhost","127.0.0.1","[::1]"].includes(location.hostname);
    const demo=["demo.sellerslogin.com","dev.sellerslogin.com","demoshow.sellerslogin.com"].includes(location.hostname);
    const base=(process.env.NEXT_PUBLIC_AI_AGENT_API_URL || (local?"http://localhost:8081/api/v1":demo?"https://demoapi.sellerslogin.com/api/v1":"https://api.sellerslogin.com/api/v1")).replace(/\/+$/,"").replace(/\/api$/,"/api/v1")+"/ai-agents";
    const mount=crypto.randomUUID();
    const script=document.createElement("script");
    script.dataset.aiAgentLoader=mount;
    script.referrerPolicy="origin";
    script.src=base+"/site.js?target="+encodeURIComponent(target);
    script.async=true;
    let cancelled=false;
    async function load(){
      if(token){
        try{
          const r=await fetch(base+"/identity",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({target})});
          if(r.ok){const d=await r.json();script.dataset.proof=d.proof||"";}
        }catch{/* Anonymous fallback if identity is unavailable. */}
      }
      if(!cancelled)document.head.append(script);
    }
    void load();
    return ()=>{cancelled=true;script.remove();document.querySelectorAll('[data-ai-agent-mount="'+mount+'"]').forEach(el=>el.remove());};
  },[target,token]);
  return null;
}
