'use strict';
const content=document.querySelector('#content'), modal=document.querySelector('#modal'), modalContent=document.querySelector('#modal-content');
const message=document.querySelector('#message');
const names={dashboard:'Visão geral',search:'Pesquisar',monitors:'Monitoramentos',favorites:'Favoritos',notifications:'Notificações',settings:'Configurações'};
const money=v=>v==null?'Não informado':Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const date=v=>v?new Date(v).toLocaleString('pt-BR'):'Sem atualização';
let session, pageVersion=0, searchState={query:'',exact:false,brands:'',stores:'',min:'',max:'',mode:'live',category:'',specs:''};
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=String(txt);return n;}
function add(parent,...nodes){nodes.filter(Boolean).forEach(n=>parent.append(n));return parent;}
function button(text,handler,cls=''){const b=el('button',cls,text);b.type='button';b.addEventListener('click',()=>busy(b,handler));return b;}
function notice(text,error=false){message.hidden=!text;message.className=error?'error':'';message.textContent=text||'';}
async function busy(b,task){if(b.disabled)return;b.disabled=true;try{await task();}catch(e){notice(e.message||'Falha na operação.',true);}finally{b.disabled=false;}}
async function api(path,method='GET',body){
 const headers={Accept:'application/json'};if(body!==undefined)headers['Content-Type']='application/json';
 if(method!=='GET'&&session)headers[session.csrfHeader]=session.csrfToken;
 const r=await fetch(path,{method,headers,credentials:'same-origin',body:body===undefined?undefined:JSON.stringify(body)});
 if(r.status===401){location.assign('/login');throw Error('Sessão expirada.');}
 if(!r.ok){let detail='Falha na operação (HTTP '+r.status+').';try{const data=await r.json();if(data.detail)detail=data.detail;}catch{}throw Error(detail);}
 return r.status===204?null:r.json();
}
function heading(title,desc){return add(el('div','heading'),el('h1','',title),el('p','',desc));}
function empty(text){return el('div','empty',text);}
function panel(...nodes){return add(el('section','panel'),...nodes);}
function field(label,control){return add(el('label','field'),el('span','',label),control);}
function input(value='',type='text'){const n=el('input');n.type=type;n.value=value??'';if(type==='number'){n.min='0';n.step='0.01';}return n;}
function select(options,value){const n=el('select');for(const [v,t] of options){const o=el('option','',t);o.value=v;n.append(o);}n.value=value;return n;}
function link(url,text){try{const u=new URL(url);if(u.protocol!=='https:')return null;const a=el('a','',text);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}catch{return null;}}
function img(url){try{const u=new URL(url);if(u.protocol!=='https:')return null;const n=el('img','thumb');n.alt='';n.loading='lazy';n.referrerPolicy='no-referrer';n.src=u.href;n.addEventListener('error',()=>n.remove());return n;}catch{return null;}}
function modalOpen(title){modalContent.replaceChildren(add(el('div','modal-head'),el('h2','',title),button('Fechar',()=>modal.close(),'quiet')));if(!modal.open)modal.showModal();return modalContent;}
function route(){return names[location.hash.slice(1)]?location.hash.slice(1):'dashboard';}
function go(p){if(route()===p)render();else location.hash=p;}
function tags(p){return [p.brand,p.model,p.variant,p.category].filter(Boolean).join(' · ');}
function productCard(p,actions=[]){
 const header=add(el('div','product-head'),img(p.imageUrl),add(el('div','product-info'),el('small','',tags(p)),el('h3','',p.name),el('span','price',money(p.lowestPrice))),...actions);
 const row=el('div','offers');for(const o of p.offers||[]){
  row.append(add(el('article','offer'),el('h3','',o.store),el('strong','price',money(o.price)),el('small','',o.shipping==null?'Frete não informado':'Frete: '+money(o.shipping)),el('small','',o.stockStatus==='UNKNOWN'?'Estoque não confirmado':o.available?'Disponibilidade informada':'Indisponível'),el('small','',date(o.checkedAt)),link(o.url,'Abrir oferta ↗')));
 }
 return panel(header,row.childElementCount?row:el('small','','Nenhuma oferta cadastrada.'));
}
function productActions(p){return [button('Histórico',()=>history(p)),button('Favoritar',async()=>{await api('/api/v1/favorites/'+p.id,'PUT');notice('Produto salvo nos favoritos.');}),button('Monitorar',()=>editMonitor(p,null),'primary')];}
async function history(p){
 const m=modalOpen('Histórico — '+p.name);const rows=await api('/api/v1/products/'+p.id+'/history');
 if(!rows.length){m.append(empty('Ainda não há observações registradas.'));return;}
 m.append(historyChart(p,rows));
 const table=el('table');const head=el('tr');['Data','Loja','Preço','Frete','Disponibilidade'].forEach(x=>head.append(el('th','',x)));table.append(add(el('thead'),head));const body=el('tbody');
 for(const r of rows){const store=p.offers.find(o=>o.id===r.offerId)?.store||'Oferta';const tr=el('tr');[date(r.observedAt),store,money(r.price),money(r.shipping),r.available?'Anúncio observado':'Indisponível'].forEach(x=>tr.append(el('td','',x)));body.append(tr);}
 table.append(body);m.append(add(el('div','table-wrap'),table));
}
function historyChart(product,rows){
 const wrapper=el('section','history-chart'), ids=[...new Set(rows.map(r=>r.offerId))];
 const offer=select(ids.map(id=>[id,product.offers.find(o=>o.id===id)?.store||'Oferta '+id.slice(0,8)]),ids[0]);
 const range=select([['7','7 dias'],['30','30 dias'],['90','90 dias'],['0','Todos os registros']], '30');
 const plot=el('div','plot');wrapper.append(add(el('div','filters'),field('Oferta',offer),field('Período',range)),plot);
 function draw(){
  const days=Number(range.value),cutoff=days?Date.now()-days*86400000:0;
  const points=rows.filter(r=>r.offerId===offer.value&&Date.parse(r.observedAt)>=cutoff).sort((a,b)=>Date.parse(a.observedAt)-Date.parse(b.observedAt));
  const valid=points.filter(r=>r.available&&Number.isFinite(Number(r.price)));
  plot.replaceChildren();
  if(!valid.length){plot.append(empty('Sem observações de preço disponíveis nesse período.'));return;}
  const prices=valid.map(r=>Number(r.price)),lo=Math.min(...prices),hi=Math.max(...prices),start=Date.parse(points[0].observedAt),end=Date.parse(points.at(-1).observedAt);
  plot.append(add(el('div','grid'),metric('Último valor observado',money(valid.at(-1).price)),metric('Menor observado',money(lo)),metric('Maior observado',money(hi))));
  const ns='http://www.w3.org/2000/svg';
  function svgNode(tag,attrs){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n;}
  const svg=svgNode('svg',{viewBox:'0 0 600 210',role:'img','aria-label':'Histórico de preços da oferta selecionada'});
  const x=r=>start===end?300:20+560*(Date.parse(r.observedAt)-start)/(end-start);
  const y=r=>hi===lo?100:20+160*(hi-Number(r.price))/(hi-lo);
  for(let i=0;i<5;i++)svg.append(svgNode('line',{x1:20,x2:580,y1:20+i*40,y2:20+i*40,stroke:'#2c2c30','stroke-dasharray':'4 4'}));
  let previous=null;
  for(const r of points){
   if(!r.available||!Number.isFinite(Number(r.price))){previous=null;continue;}
   if(previous)svg.append(svgNode('line',{x1:x(previous),y1:y(previous),x2:x(r),y2:y(r),stroke:'#fafafa','stroke-width':2}));
   const dot=svgNode('circle',{cx:x(r),cy:y(r),r:3.5,fill:'#fafafa'}),title=svgNode('title',{});title.textContent=date(r.observedAt)+' — '+money(r.price);dot.append(title);svg.append(dot);previous=r;
  }
  plot.append(svg,add(el('div','toolbar'),el('small','',date(points[0].observedAt)),el('small','right',date(points.at(-1).observedAt))),el('small','','Somente observações registradas (até 500 alterações no histórico); intervalos sem coleta não confirmam preços.'));
 }
 offer.addEventListener('change',draw);range.addEventListener('change',draw);draw();return wrapper;
}
async function editMonitor(p,current){
 const m=modalOpen(current?'Editar monitoramento':'Novo monitoramento');
 const group=input(current?.groupName||p.category||'Geral'),target=input(current?.targetPrice??'','number');
 const active=select([['true','Ativo'],['false','Pausado']],String(current?.active??true));
 m.append(el('p','',p.name),add(el('div','stack'),field('Grupo',group),field('Preço-alvo (opcional)',target),current?field('Situação',active):null,
 button('Salvar',async()=>{
  if(!group.value.trim())throw Error('Informe o nome do grupo.');
  const data={groupName:group.value.trim(),targetPrice:target.value===''?null:Number(target.value)};
  if(current){data.active=active.value==='true';await api('/api/v1/monitors/'+current.id,'PUT',data);}
  else{data.productId=p.id;await api('/api/v1/monitors','POST',data);}
  modal.close();notice('Monitoramento salvo.');go('monitors');
 },'primary')));
}
function metric(label,value){return panel(add(el('div','metric'),el('small','',label),el('strong','',value)));}
async function dashboard(root){
 const d=await api('/api/v1/dashboard');root.append(heading('Visão geral','Acompanhe seu workspace e as últimas observações de preço.'));
 const grid=el('div','grid');[['Monitoramentos ativos',d.activeMonitors],['Produtos',d.products],['Ofertas registradas',d.offers],['Alertas não lidos',d.unreadNotifications]].forEach(([a,b])=>grid.append(metric(a,b)));
 root.append(grid,el('p','', 'Última coleta registrada: '+date(d.lastObservation)),el('h2','','Monitoramentos recentes'));
 if(!d.recentMonitors.length)root.append(empty('Nenhum monitoramento ativo. Pesquise e selecione os produtos desejados.'));
 for(const r of d.recentMonitors)root.append(productCard(r.product,[button('Histórico',()=>history(r.product)),button('Editar',()=>editMonitor(r.product,r.monitor))]));
 root.append(el('h2','','Alertas recentes'));if(!d.recentNotifications.length)root.append(empty('Nenhuma alteração registrada.'));
 for(const n of d.recentNotifications)root.append(panel(el('p','',n.message),el('small','',date(n.createdAt))));
}
function specMap(text){const out=Object.create(null);for(const row of text.split(';').map(s=>s.trim()).filter(Boolean)){const i=row.indexOf('=');if(i<1||!row.slice(i+1).trim())throw Error('Use especificações no formato chave=valor; chave=valor.');out[row.slice(0,i).trim()]=row.slice(i+1).trim();}return out;}
function searchPage(root){
 root.append(heading('Pesquisar produtos','Compare ofertas externas ou explore seu catálogo. Nenhum resultado é monitorado automaticamente.'));
 const query=input(searchState.query),mode=select([['live','Fontes externas'],['local','Catálogo salvo']],searchState.mode),exact=select([['false','Pesquisa ampla'],['true','Modelo específico']],String(searchState.exact));
 const category=select([['auto','Automática'],...Object.entries(taxonomy).map(([k,v])=>[k,v[0]])],searchState.categoryChoice||'auto');
 query.placeholder='Ex.: Mouse, teclado mecânico, RTX 4060';
 const min=input(searchState.min,'number'),max=input(searchState.max,'number');min.placeholder='R$ 0';max.placeholder='Sem limite';
 const order=select([['asc','Menor preço'],['desc','Maior preço'],['name','Nome A–Z']],'asc');
 const facets=el('div','facet-list'),results=el('div','list'),summary=el('div','result-summary'),selected=new Map(),warnings=el('div','stack'),categoryHint=el('small');
 let items=[],loaded=false,currentKind='other',lastMode=mode.value,runId=0;
 const submit=button('Pesquisar',run,'primary'),form=el('form','stack');
 form.append(add(el('div','searchrow'),query,submit),add(el('div','filters search-controls'),field('Fonte',mode),field('Modo',exact),field('Categoria',category)));
 form.addEventListener('submit',e=>{e.preventDefault();busy(submit,run);});
 function kind(){const k=category.value==='auto'?categoryOf(query.value):category.value;if(category.value==='auto'&&k==='other'&&items.length){const ks=[...new Set(items.map(itemCategory).filter(x=>x!=='other'))];if(ks.length===1)return ks[0];}return k;}
 function valuesFor(item,key){
  if(key==='brand')return [item.brand||brandOf(item.title||item.name)].filter(Boolean);
  if(key==='store')return item.offers?item.offers.map(o=>storeName(o.store)).filter(Boolean):[storeName(item.store)].filter(Boolean);
  return facetValues(itemSpecs(item,currentKind)[key]);
 }
 function group(key,label,options){
  if(!options.length)return null;const node=el('details','facet-group');node.open=true;node.append(el('summary','',label));
  const rows=el('div','facet-options');for(const value of options){
   const check=input('','checkbox');check.checked=selected.get(key)?.has(value)||false;
   check.addEventListener('change',()=>{const set=selected.get(key)||new Set();if(check.checked)set.add(value);else set.delete(value);selected.set(key,set);draw();});
   rows.append(add(el('label','facet-option'),check,el('span','',value)));
  }node.append(rows);return node;
 }
 function rebuild(){
  const next=kind();if(next!==currentKind){for(const k of [...selected.keys()])if(!['brand','store'].includes(k))selected.delete(k);currentKind=next;}
  categoryHint.textContent='Categoria: '+(currentKind==='other'&&category.value==='auto'?'Automática':taxonomy[currentKind][0]);facets.replaceChildren();
  const available=items.filter(x=>currentKind==='other'||itemCategory(x)===currentKind);
  for(const key of ['brand','store',...taxonomy[currentKind][2]]){
   const observed=available.flatMap(x=>valuesFor(x,key)),defaults=loaded?[]:(key==='store'?['KaBuM!','Pichau','TerabyteShop','Mercado Livre','Amazon']:presets[key]||[]);
   const options=[...new Set([...observed,...defaults,...(selected.get(key)||[])])].sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true}));
   const g=group(key,key==='brand'?'Marca':key==='store'?'Loja':labels[key],options);if(g)facets.append(g);
  }
  if(!facets.childElementCount)facets.append(el('small','','As opções aparecem de acordo com os dados encontrados.'));
 }
 function filtered(){
  return items.filter(x=>{
   if(currentKind!=='other'&&itemCategory(x)!==currentKind)return false;
   const price=Number(x.price??x.lowestPrice);if(x.price==null&&x.lowestPrice==null&&(min.value||max.value))return false;
   if(min.value&&price<Number(min.value)||max.value&&price>Number(max.value))return false;
   return [...selected].every(([key,values])=>!values.size||valuesFor(x,key).some(v=>[...values].some(s=>normal(s)===normal(v))));
  }).sort((a,b)=>order.value==='name'?String(a.title||a.name).localeCompare(String(b.title||b.name),'pt-BR'):order.value==='desc'?Number(b.price??b.lowestPrice??0)-Number(a.price??a.lowestPrice??0):Number(a.price??a.lowestPrice??0)-Number(b.price??b.lowestPrice??0));
 }
 function draw(){
  if(!loaded){summary.textContent='Pesquise para ver produtos';results.replaceChildren(empty('Digite o nome de um produto ou selecione uma categoria.'));return;}
  const visible=filtered();summary.textContent=visible.length+' de '+items.length+' resultados retornados';results.replaceChildren();
  if(!visible.length){results.append(empty('Nenhum resultado com estes filtros. Dados não informados não são considerados correspondências.'));return;}
  for(const c of visible){
   if(lastMode==='local'){results.append(productCard(c,productActions(c)));continue;}
   const details=Object.values(itemSpecs(c,itemCategory(c))).slice(0,4).join(' · ');
   results.append(panel(add(el('div','product-head'),img(c.imageUrl),add(el('div','product-info'),el('small','',c.source.replaceAll('_',' ')+' · '+(c.store||'Loja não informada')),el('h3','',c.title),details?el('small','',details):null,el('span','price',money(c.price))),button('Ver ofertas',()=>preview(c),'primary'))));
  }
 }
 function clear(){selected.clear();min.value='';max.value='';rebuild();draw();}
 const filterPanel=add(el('aside','catalog-filters'),add(el('div','toolbar'),el('h2','','Filtros'),button('Limpar',clear,'quiet')),categoryHint,add(el('div','price-filter'),field('Preço mínimo',min),field('Preço máximo',max)),facets,el('small','facet-note','Filtros técnicos usam atributos salvos ou informações explícitas no título. Aplicam-se aos resultados retornados, não a todo o estoque das lojas.'));
 root.append(panel(form),add(el('div','catalog-layout'),filterPanel,add(el('section','catalog-results'),add(el('div','result-bar'),summary,field('Ordenar',order)),warnings,results)));
 query.addEventListener('input',()=>{rebuild();draw();});category.addEventListener('change',()=>{rebuild();draw();});
 mode.addEventListener('change',()=>{runId++;loaded=false;items=[];selected.clear();warnings.replaceChildren();rebuild();draw();});
 [min,max].forEach(n=>n.addEventListener('input',draw));order.addEventListener('change',draw);rebuild();draw();
 async function run(){
  if(min.value&&max.value&&Number(min.value)>Number(max.value))throw Error('Preço mínimo maior que o máximo.');
  const q=query.value.trim()||(category.value!=='auto'?taxonomy[category.value][0]:'');if(mode.value==='live'&&!q)throw Error('Digite um produto ou selecione uma categoria.');
  const id=++runId,source=mode.value;loaded=false;items=[];warnings.replaceChildren();results.replaceChildren(empty('Consultando fontes...'));summary.textContent='Consultando...';
  Object.assign(searchState,{query:query.value,exact:exact.value==='true',min:min.value,max:max.value,mode:source,categoryChoice:category.value});
  const payload={query:source==='local'?query.value.trim():q,exact:exact.value==='true',brands:[],stores:[],minPrice:null,maxPrice:null};
  try{
   const data=source==='local'?await api('/api/v1/products/search','POST',{...payload,category:null,specifications:{},limit:100}):await api('/api/v1/live/search','POST',payload);
   if(id!==runId)return;lastMode=source;items=source==='local'?data:data.products;loaded=true;
   for(const w of source==='local'?[]:data.warnings||[])warnings.append(el('p','warn',w.replaceAll('_',' ')));
   rebuild();draw();
  }catch(e){if(id===runId){summary.textContent='Falha na consulta';results.replaceChildren(empty('Não foi possível concluir a pesquisa.'));throw e;}}
 }
}
async function preview(candidate){
 const m=modalOpen('Ofertas encontradas');m.append(el('p','','Consultando detalhes...'));
 const data=await api('/api/v1/live/products/'+encodeURIComponent(candidate.source)+'/'+encodeURIComponent(candidate.remoteId));
 const p=data.product,auto=autofill(p,candidate);
 m.replaceChildren(add(el('div','modal-head'),el('h2','',p.title),button('Fechar',()=>modal.close(),'quiet')),el('p','','Dados preenchidos a partir da fonte e do título. Confira as sugestões; estoque, frete e características não informadas podem não estar confirmados.'));
 if(!p.offers.length){m.append(empty('Nenhuma oferta válida retornada pela fonte.'));return;}
 const list=el('div','list'),checked=[];
 for(const o of p.offers){
  const box=input('','checkbox');box.disabled=o.stockStatus==='UNAVAILABLE';checked.push({box,key:o.key});
  list.append(add(el('label','quote-select'),box,add(el('span'),el('strong','',o.store+' — '+money(o.price)),el('p','',o.title||p.title),el('small','',o.stockStatus==='UNAVAILABLE'?'Indisponível':'Estoque não confirmado')),link(o.url,'Ver loja ↗')));
 }
 const available=checked.filter(x=>!x.box.disabled);if(available.length===1)available[0].box.checked=true;
 const name=input(auto.name),brand=input(auto.brand),model=input(auto.model),category=select(Object.values(taxonomy).map(x=>[x[0],x[0]]),auto.category),variant=input(auto.variant);
 name.maxLength=200;brand.maxLength=100;model.maxLength=120;variant.maxLength=120;
 const specs=el('div','filters');let controls={},values={...auto.specs};
 function drawSpecs(){
  for(const [key,n] of Object.entries(controls))values[key]=n.value;
  controls={};specs.replaceChildren();const kind=Object.keys(taxonomy).find(k=>taxonomy[k][0]===category.value)||'other';
  for(const key of taxonomy[kind][2]){const n=input(values[key]||'');n.placeholder='Não informado';n.maxLength=200;controls[key]=n;specs.append(field(labels[key],n));}
 }
 category.addEventListener('change',drawSpecs);drawSpecs();
 const detail=el('details','facet-group');detail.append(el('summary','','Especificações opcionais'),specs);
 const identity=el('details','facet-group');identity.append(el('summary','','Revisar dados preenchidos'),add(el('div','filters'),field('Nome',name),field('Marca',brand),field('Modelo sugerido pelo título',model),field('Categoria',category),field('Variante / identificação da fonte (opcional)',variant)),el('small','','O identificador da fonte evita unir automaticamente variantes não verificadas. Edite somente se tiver certeza de que são o mesmo modelo e variante.'));
 const top=add(el('div','product-head'),img(p.imageUrl),add(el('div','product-info'),el('small','',auto.category+' · '+auto.brand),el('h3','',auto.name),el('small','','Modelo sugerido: '+auto.model)));
 m.append(top,el('div','divider'),list,el('div','divider'),identity,detail,button('Salvar ofertas selecionadas',async()=>{
  const keys=checked.filter(x=>x.box.checked).map(x=>x.key);if(!keys.length)throw Error('Selecione pelo menos uma oferta.');
  const specifications={};for(const [key,n] of Object.entries(controls)){if(n.value.trim())specifications[key]=n.value.trim();}
  const product=await api('/api/v1/live/previews/'+data.previewId+'/confirm','POST',{product:{name:name.value.trim()||auto.name,brand:brand.value.trim()||auto.brand,model:model.value.trim()||auto.model,category:category.value,variant:variant.value.trim()||auto.variant,imageUrl:p.imageUrl,specifications},offerKeys:keys});
  const next=modalOpen('Produto salvo');next.append(productCard(product,productActions(product)),el('small','','O produto foi salvo no catálogo. Para acompanhar preços, escolha Monitorar.'));
 },'primary'));
}
async function monitorsPage(root){
 root.append(heading('Monitoramentos','Gerencie grupos, preços-alvo e produtos selecionados.'));
 const entries=await api('/api/v1/monitors/details');const rows=entries.map(e=>e.monitor),byProduct=new Map(entries.map(e=>[e.product.id,e.product]));if(!rows.length){root.append(empty('Nenhum produto monitorado.'));return;}
 const groups=new Map();for(const row of rows){if(!groups.has(row.groupName))groups.set(row.groupName,[]);groups.get(row.groupName).push(row);}
 for(const [name,items] of groups){
  root.append(el('h2','group-title',name));
  for(const r of items){
   try{const p=byProduct.get(r.productId);const card=productCard(p,[button('Histórico',()=>history(p)),button('Editar',()=>editMonitor(p,r)),button(r.active?'Pausar':'Retomar',async()=>{await api('/api/v1/monitors/'+r.id,'PUT',{groupName:r.groupName,targetPrice:r.targetPrice,active:!r.active});render();}),button('Excluir',async()=>{if(confirm('Excluir este monitoramento?')){await api('/api/v1/monitors/'+r.id,'DELETE');render();}},'danger')]);card.prepend(el('small',r.active?'good':'warn',(r.active?'Ativo':'Pausado')+' · Preço-alvo: '+money(r.targetPrice)));root.append(card);}catch(e){root.append(el('p','warn',e.message));}
  }
 }
}
async function favoritesPage(root){
 root.append(heading('Favoritos','Produtos salvos sem monitoramento obrigatório.'));
 const ps=await api('/api/v1/favorites');if(!ps.length)root.append(empty('Nenhum favorito.'));
 for(const p of ps)root.append(productCard(p,[button('Histórico',()=>history(p)),button('Monitorar',()=>editMonitor(p,null),'primary'),button('Remover',async()=>{await api('/api/v1/favorites/'+p.id,'DELETE');render();})]));
}
async function notificationsPage(root){
 root.append(heading('Notificações','Alterações de preço e alertas de preço-alvo.'));
 const ns=await api('/api/v1/notifications');if(!ns.length)root.append(empty('Nenhuma notificação.'));
 for(const n of ns)root.append(panel(add(el('div','notification'),add(el('div','stack'),el('p','',n.message),el('small','',date(n.createdAt))),n.readAt?el('small','','Lida'):button('Marcar como lida',async()=>{await api('/api/v1/notifications/'+n.id+'/read','PATCH');render();}))));
}
async function settingsPage(root){
 root.append(heading('Configurações','Status das fontes e limites de consultas. Credenciais são configuradas no servidor.'));
 const sources=await api('/api/v1/live/sources');for(const s of sources)root.append(panel(el('h3','',s.source.replaceAll('_',' ')),el('p',s.configured?'good':'warn',s.configured?'Configurada':'Não configurada'),el('small','','Chamadas neste mês: '+s.used+' / '+s.monthlyLimit)));
 const refresh=await api('/api/v1/live/refresh/status');root.append(panel(el('h3','','Atualização de ofertas externas'),el('small','',refresh.lastRun?refresh.lastRun.status+' · '+date(refresh.lastRun.finishedAt):'Nenhuma execução registrada'),el('p','','Atualiza vínculos ativos elegíveis (24 horas entre tentativas, até três grupos por execução).'),button('Verificar atualizações',async()=>{const r=await api('/api/v1/live/refresh','POST');notice(r.status+' · '+r.updated+' ofertas atualizadas');render();})));
 const status=await api('/api/v1/integrations/status');root.append(panel(el('h3','','Feeds autorizados'),el('p','',status.configuredStores.join(', ')||'Nenhuma fonte configurada'),el('small','',status.lastRun?status.lastRun.status+' · '+date(status.lastRun.finishedAt):'Nenhuma execução registrada'),button('Atualizar monitorados',async()=>{const r=await api('/api/v1/integrations/refresh','POST');notice('Resultado: '+r.status);render();})));
}
const pages={dashboard,search:searchPage,monitors:monitorsPage,favorites:favoritesPage,notifications:notificationsPage,settings:settingsPage};
async function render(){
 const version=++pageVersion,p=route();document.querySelector('#crumb').textContent=names[p];
 document.querySelectorAll('nav button').forEach(b=>{if(b.dataset.page===p)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 content.setAttribute('aria-busy','true');const root=el('div','stack');content.replaceChildren(root);root.append(empty('Carregando...'));
 const next=el('div','stack');try{await pages[p](next);if(version===pageVersion)root.replaceWith(next);}catch(e){if(version===pageVersion)root.replaceChildren(empty(e.message));}finally{if(version===pageVersion)content.setAttribute('aria-busy','false');}
}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
document.querySelector('#nav-toggle').addEventListener('click',()=>document.body.classList.toggle('collapsed'));
document.querySelector('#logout').addEventListener('click',()=>{const f=el('form');f.method='post';f.action='/logout';const csrf=input(session.csrfToken,'hidden');csrf.name='_csrf';f.append(csrf);document.body.append(f);f.submit();});
window.addEventListener('hashchange',render);document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();go('search');}});
(async()=>{try{session=await api('/api/v1/session');document.querySelector('#owner').textContent=session.username;await render();}catch(e){notice(e.message,true);}})();
