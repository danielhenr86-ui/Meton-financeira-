import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

function patchMetonStable() {
  return {
    name: "patch-meton-stable",
    enforce: "pre",
    transform(code, id) {
      if (!id.replace(/\\/g, "/").endsWith("/src/MetonStable.jsx")) return null;
      let next = code.replace("import React,{useEffect,useMemo,useState}from'react';","import React,{useEffect,useState}from'react';");
      next = next.replace("const ctrl=useMemo(()=>calcController(data,balance,income,expense,result),[data,balance,income,expense,result]);","const ctrl=calcController(data,balance,income,expense,result);");
      next = next.replace("if(!session)return <Auth/>;","if(!session)return <Auth/>;if(new URLSearchParams(window.location.search).has('qr_approve'))return <QRApproval session={session}/>;");
      next = next.replace("</button></form></div>}","</button><QRLogin/></form></div>}");

      next = next.replace("import'./stable.css';","import'./stable.css';\nimport ReceiptCapture from'./ReceiptCapture.jsx';\nimport{Camera}from'lucide-react';\nimport{QRLogin,QRApproval}from'./QRLogin.jsx';\nimport{TransactionsV2,RemindersPage,ReportsV2,ReminderWatcher}from'./MetonControls.jsx';\nimport{CardsPageV2,LoansPage}from'./FinanceLiabilities.jsx';\nimport ImportPageV2 from'./ImportPageV2.jsx';\nimport RadarExecutive from'./RadarExecutive.jsx';\nimport AppQuickNav from'./AppQuickNav.jsx';\nimport AuditCompliance from'./AuditCompliance.jsx';\nimport ProfessionalReport from'./ProfessionalReport.jsx';\nimport AccountingPage from'./AccountingPage.jsx';");
      // Insert menu entries at a stable anchor; the original menu includes conditional Growth items.
      next = next.replace("['controller',Bot,'Centro de Decisão'],", "['captura',Camera,'Captura inteligente'],['controller',Bot,'Centro de Decisão'],");
      next = next.replace("['controller',Bot,'Centro de Decisão'],...(growthAdmin?", "['contabilidade',FileSpreadsheet,'Contabilidade'],['cartoes',WalletCards,'Cartões'],['emprestimos',CircleDollarSign,'Empréstimos'],['auditoria',FileSpreadsheet,'Auditoria & conciliação'],['lembretes',AlertCircle,'Lembretes'],['controller',Bot,'Centro de Decisão'],...(growthAdmin?");
      next = next.replace("<div className=\"mn-app\"><ToastStack items={toasts}/>","<div className=\"mn-app\"><ReminderWatcher session={session}/><ToastStack items={toasts}/>");
      // Route replacements are independent of the conditional Growth page in the original JSX.
      next = next.replace("{page==='lancamentos'&&<Transactions session={session}data={data}reload={load}toast={toast}/>}","{page==='captura'&&<ReceiptCapture session={session}data={data}reload={load}toast={toast}/>} {page==='lancamentos'&&<TransactionsV2 session={session}data={data}reload={load}toast={toast}/>}"); 
      next = next.replace("{page==='controller'&&<Controller d={ctrl}/>}","{page==='contabilidade'&&<AccountingPage tx={data.tx||[]}/>} {page==='cartoes'&&<CardsPageV2 session={session}data={data}toast={toast}/>} {page==='emprestimos'&&<LoansPage session={session}toast={toast}/>} {page==='auditoria'&&<AuditCompliance session={session}data={data}reload={load}toast={toast}/>} {page==='lembretes'&&<RemindersPage session={session}toast={toast}/>} {page==='controller'&&<Controller d={ctrl}/>}"); 
      next = next.replace("{page==='importar'&&<ImportPage session={session}reload={load}toast={toast}/>}","{page==='importar'&&<ImportPageV2 session={session}reload={load}toast={toast}/>}"); 
      next = next.replace("{page==='relatorios'&&<Reports d={ctrl}/>}","{page==='relatorios'&&<ProfessionalReport d={ctrl}data={data}/>}");
      next = next.replace("<div className=\"mn-kpis\"><Kpi t=\"Saldo disponível\"v={money(balance)}i={<Landmark/>}/><Kpi t=\"Entradas no mês\"v={money(income)}i={<ArrowUpRight/>}good/><Kpi t=\"Saídas no mês\"v={money(expense)}i={<ArrowDownRight/>}/><Kpi t=\"Resultado\"v={money(result)}s={income?`Margem ${(result/income*100).toFixed(1)}%`:'Sem receita'}i={<CircleDollarSign/>}good={result>=0}/></div>","");
      next = next.replace("<div className=\"mn-decision\"onClick={()=>setPage('controller')}","<RadarExecutive tx={tx} balance={balance}/><div className=\"mn-decision\"onClick={()=>setPage('controller')}");
      next = next.replace("<small>{x.severity.toUpperCase()}</small>","<small>{{critical:'CRÍTICO',attention:'ATENÇÃO',info:'INFORMAÇÃO',opportunity:'OPORTUNIDADE'}[x.severity]||String(x.severity||'').toUpperCase()}</small>");
      next = next.replace("</header>{page==='radar'&&<Radar","</header><AppQuickNav page={page}setPage={setPage}/>{page==='radar'&&<Radar");
      const required=["<AccountingPage tx={data.tx||[]}/>","<QRLogin/>","<QRApproval session={session}/>","{page==='cartoes'&&<CardsPageV2","{page==='emprestimos'&&<LoansPage","{page==='auditoria'&&<AuditCompliance","{page==='lembretes'&&<RemindersPage","['cartoes',WalletCards,'Cartões']","TransactionsV2","CardsPageV2","LoansPage","AuditCompliance","RemindersPage","ProfessionalReport","ReminderWatcher","ImportPageV2","RadarExecutive","AppQuickNav","<AppQuickNav page={page}setPage={setPage}/>","<RadarExecutive tx={tx} balance={balance}/>","const ctrl=calcController","CRÍTICO","ATENÇÃO"];
      const missing=required.filter(token=>!next.includes(token));
      if(missing.length) throw new Error(`Meton production patch incomplete: ${missing.join(", ")}`);
      return {code:next,map:null};
    },
  };
}

export default defineConfig({
  plugins: [
    patchMetonStable(),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "icon.svg"],
      manifest: {name:"Meton Financeira",short_name:"Meton",description:"Sua visão panorâmica das finanças pessoais e da empresa.",theme_color:"#14532d",background_color:"#14532d",display:"standalone",orientation:"portrait",scope:"/",start_url:"/",lang:"pt-BR",categories:["finance","productivity"],icons:[{src:"pwa-192x192.png",sizes:"192x192",type:"image/png"},{src:"pwa-512x512.png",sizes:"512x512",type:"image/png"},{src:"pwa-512x512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]},
      workbox:{maximumFileSizeToCacheInBytes:4*1024*1024,globPatterns:["**/*.{js,css,html,ico,png,svg,woff,woff2}"],cleanupOutdatedCaches:true,skipWaiting:true,clientsClaim:true,runtimeCaching:[{urlPattern:/^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,handler:"CacheFirst",options:{cacheName:"google-fonts",expiration:{maxEntries:20,maxAgeSeconds:60*60*24*365},cacheableResponse:{statuses:[0,200]}}}]}
    }),
  ],
});
