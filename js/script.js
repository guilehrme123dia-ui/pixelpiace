// PixelZone: funcionalidades JS usadas nas quatro páginas.
'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
// Exibe mensagens temporárias (manipulação dinâmica do DOM).
let toastTimeout;
function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 2800);
}
// 1. Alternância de tema; preferência guardada no navegador.
const themeButton = $('#theme-toggle');
const savedTheme = localStorage.getItem('pixelzone-theme');
if (savedTheme === 'light') document.body.classList.add('light');
function updateThemeButton() {
  if (themeButton) themeButton.textContent = document.body.classList.contains('light') ? '☾' : '☀';
}
updateThemeButton();
themeButton?.addEventListener('click', () => {
  document.body.classList.toggle('light');
  const theme = document.body.classList.contains('light') ? 'light' : 'dark';
  localStorage.setItem('pixelzone-theme', theme);
  updateThemeButton();
  showToast(theme === 'light' ? 'Tema claro ativado!' : 'Tema escuro ativado!');
});
// Menu adaptativo para celulares.
$('#menu-toggle')?.addEventListener('click', () => {
  const nav = $('#main-nav');
  const opened = nav.classList.toggle('open');
  $('#menu-toggle').setAttribute('aria-expanded', String(opened));
});
// 2. Filtro por nome/categoria (busca instantânea).
function filterGames() {
  const term = ($('#game-search')?.value || '').trim().toLocaleLowerCase('pt-BR');
  const category = $('#category-filter')?.value || 'todos';
  let count = 0;
  $$('#game-list .card').forEach(card => {
    const matchingName = card.dataset.name.toLocaleLowerCase('pt-BR').includes(term);
    const matchingCategory = category === 'todos' || card.dataset.category === category;
    card.hidden = !(matchingName && matchingCategory);
    if (!card.hidden) count++;
  });
  if ($('#results-count')) $('#results-count').textContent = `${count} jogo${count === 1 ? '' : 's'} encontrado${count === 1 ? '' : 's'}`;
  if ($('#no-results')) $('#no-results').hidden = count !== 0;
}
$('#game-search')?.addEventListener('input', filterGames);
$('#category-filter')?.addEventListener('change', filterGames);
// 3. Favoritos locais (interação por clique e persistência).
function getFavorites() {
  try { return JSON.parse(localStorage.getItem('pixelzone-favorites') || '[]'); }
  catch { return []; }
}
function updateFavorites() {
  const favs = getFavorites();
  $$('.favorite').forEach(btn => {
    const selected = favs.includes(btn.dataset.game);
    btn.setAttribute('aria-pressed', String(selected));
    btn.textContent = selected ? '♥ Favorito' : '♡ Favoritar';
  });
}
$$('.favorite').forEach(btn => btn.addEventListener('click', () => {
  const favs = getFavorites();
  const game = btn.dataset.game;
  const next = favs.includes(game) ? favs.filter(x => x !== game) : [...favs, game];
  localStorage.setItem('pixelzone-favorites', JSON.stringify(next));
  updateFavorites();
  showToast(next.includes(game) ? `${game} adicionado aos favoritos!` : `${game} removido dos favoritos.`);
}));
updateFavorites();
// 4. Expansão de notícias (alteração de conteúdo no DOM).
$$('.read-more').forEach(btn => btn.addEventListener('click', () => {
  const details = btn.parentElement.querySelector('.details');
  details.hidden = !details.hidden;
  btn.setAttribute('aria-expanded', String(!details.hidden));
  btn.textContent = details.hidden ? 'Ler mais ↓' : 'Ler menos ↑';
}));
// 5. Validação do formulário (simulação de envio, sem servidor).
$('#contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#name').value.trim();
  const email = $('#email').value.trim();
  const message = $('#message').value.trim();
  const feedback = $('#form-message');
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  let error = '';
  if (name.length < 2) error = 'Digite um nome com pelo menos 2 caracteres.';
  else if (!emailValid) error = 'Informe um e-mail válido.';
  else if (message.length < 10) error = 'Sua mensagem deve ter pelo menos 10 caracteres.';
  feedback.className = `form-message visible ${error ? 'error' : 'success'}`;
  feedback.textContent = error || `Obrigado, ${name}! Mensagem validada com sucesso (envio demonstrativo).`;
  if (!error) event.target.reset();
});

// 6. Pesquisa instantânea e filtro de matérias por categoria.
function filterNews(){
 const term=($('#news-search')?.value||'').trim().toLocaleLowerCase('pt-BR');
 const category=$('#news-filter')?.value||'todos';let visible=0;
 $$('[data-news-item]').forEach(item=>{
  const ok=item.dataset.title.includes(term)&&(category==='todos'||item.dataset.category===category);
  item.hidden=!ok;if(ok)visible++;
 });
 if($('#news-count'))$('#news-count').textContent=visible+' notícias';
 if($('#news-empty'))$('#news-empty').hidden=visible!==0;
}
$('#news-search')?.addEventListener('input',filterNews);
$('#news-filter')?.addEventListener('change',filterNews);filterNews();
// 7. Leitura de artigo específico com dados locais (sem API nem servidor).
if($('#article-title')){
 const params=new URLSearchParams(window.location.search);
 const isGuide=params.has('guia');const idx=Number(params.get(isGuide?'guia':'id'));
 const set=isGuide?GUIDE_ARTICLES:NEWS_ARTICLES;
 const article=Number.isInteger(idx)&&idx>=0?set[idx]:null;
 if(article){
  document.title=article.title+' | PixelZone';
  $('#article-title').textContent=article.title;$('#article-intro').textContent=article.intro;
  $('#article-text').textContent=article.body;$('#article-category').textContent=article.category;
  $('#article-date').textContent=article.type+' • '+article.date;
  $('#article-back').href=isGuide?'guias.html':'noticias.html';
  $('#article-back').textContent=isGuide?'← Voltar aos guias':'← Voltar às notícias';
  if(article.image&&$('#article-image')){
   $('#article-media').hidden=false;
   $('#article-image').src=article.image;
   $('#article-image').alt=article.imageAlt||('Imagem de '+article.title);
   $('#article-caption').textContent=article.caption||'';
  }
  if(article.source){const link=document.createElement('a');link.href=article.source;
   link.target='_blank';link.rel='noopener noreferrer';link.textContent='Consultar publicação original ↗';
   $('#article-source').append('Fonte: ',link);
  } else $('#article-source').textContent='Guia editorial escrito para o projeto acadêmico PixelZone.';
 }else{$('#article-title').textContent='Matéria não encontrada';$('#article-intro').textContent='Selecione outro conteúdo no portal.';}
}


// 8. Metadados editoriais de catálogo: preços-base são referências estimadas em reais,
// não cotações atuais. Plataformas são marcadas apenas quando há indicação editorial.
const platformFilter = $('#platform-filter');
const platformInfo = {
 'elden ring':{p:['ps4','ps5','xbox','pc'],price:'R$ 249,90',score:'9,5/10'},
 'cyberpunk 2077':{p:['ps4','ps5','xbox','pc'],price:'R$ 199,90',score:'9,0/10'},
 'baldur’s gate 3':{p:['ps5','xbox','pc'],price:'R$ 249,90',score:'9,7/10'},
 'red dead redemption 2':{p:['ps4','xbox','pc'],price:'R$ 299,90',score:'9,6/10'},
 'hogwarts legacy':{p:['ps4','ps5','xbox','pc','switch'],price:'R$ 299,90',score:'8,4/10'},
 'forza horizon 5':{p:['xbox','pc'],price:'R$ 249,00',score:'9,0/10'},
 'stardew valley':{p:['ps4','xbox','pc','switch'],price:'R$ 24,99',score:'9,2/10'},
 'hollow knight':{p:['ps4','xbox','pc','switch'],price:'R$ 46,99',score:'9,3/10'},
 'hades':{p:['ps4','ps5','xbox','pc','switch'],price:'R$ 73,99',score:'9,3/10'},
 'the last of us part i':{p:['ps5','pc'],price:'R$ 299,90',score:'9,0/10',exclusive:true},
 'ghost of tsushima director’s cut':{p:['ps4','ps5','pc'],price:'R$ 299,90',score:'9,2/10'},
 'marvel’s spider-man 2':{p:['ps5','pc'],price:'R$ 349,90',score:'9,0/10',exclusive:true},
 'ratchet & clank: rift apart':{p:['ps5','pc'],price:'R$ 249,90',score:'8,8/10',exclusive:true},
 'super mario odyssey':{p:['switch'],price:'R$ 299,00',score:'9,7/10',exclusive:true},
 'the legend of zelda: tears of the kingdom':{p:['switch'],price:'R$ 299,00',score:'9,6/10',exclusive:true}
};
const platformNames={ps4:'PS4',ps5:'PS5',xbox:'Xbox',pc:'PC',switch:'Switch'};
function addGameMeta(){
 $$('#game-list .card').forEach(card=>{
  const name=(card.dataset.name||'').toLocaleLowerCase('pt-BR');
  const info=platformInfo[name]||{p:['pc'],price:'',score:'Sem nota'};
  if(!info.p.includes('pc'))info.p.push('pc');card.dataset.platforms=info.p.join(' ');card.dataset.exclusive=info.exclusive?'sim':'nao';
  if(card.querySelector('.game-meta'))return;
  const meta=document.createElement('div');meta.className='game-meta';
  const platforms=(info.p.length?info.p.map(x=>platformNames[x]).join(' · '):'Não catalogado')+(info.exclusive?' · Destaque PlayStation':'');
  meta.innerHTML=`<span>Nota PixelZone<strong>${info.score}</strong></span><span>Preço Steam<strong class="steam-live-price" data-steam-price>Carregando preço…</strong></span><span style="grid-column:1/-1">Plataformas<strong>${platforms}</strong></span>`;
  const body=card.querySelector('.card-body');const bottom=body?.querySelector('.card-bottom');if(bottom)body.insertBefore(meta,bottom);
 });
}
addGameMeta();
const originalFilterGames=filterGames;
function filterGames(){
 const term=($('#game-search')?.value||'').trim().toLocaleLowerCase('pt-BR');
 const category=$('#category-filter')?.value||'todos';const platform=platformFilter?.value||'todos';let count=0;
 $$('#game-list .card').forEach(card=>{const name=(card.dataset.name||'').toLocaleLowerCase('pt-BR');const ok=name.includes(term)&&(category==='todos'||card.dataset.category===category)&&(platform==='todos'||(platform==='exclusivo-ps'?((card.dataset.platforms||'').split(' ').some(x=>x==='ps4'||x==='ps5')):(card.dataset.platforms||'').split(' ').includes(platform)));card.hidden=!ok;if(ok)count++;});
 if($('#results-count'))$('#results-count').textContent=`${count} jogo${count===1?'':'s'} encontrado${count===1?'':'s'}`;if($('#no-results'))$('#no-results').hidden=count!==0;
}
$('#game-search')?.removeEventListener('input',originalFilterGames);$('#category-filter')?.removeEventListener('change',originalFilterGames);
$('#game-search')?.addEventListener('input',filterGames);$('#category-filter')?.addEventListener('change',filterGames);platformFilter?.addEventListener('change',filterGames);filterGames();

// 9. Lista local de jogos para acompanhar em promoções (sem alertas remotos).
function renderPromoList(){const host=$('#promo-watchlist');if(!host)return;let list=[];try{list=JSON.parse(localStorage.getItem('pixelzone-promo-watch')||'[]')}catch{}host.replaceChildren();list.forEach((name,i)=>{const chip=document.createElement('span');chip.className='watch-chip';chip.textContent=name;const remove=document.createElement('button');remove.type='button';remove.textContent='Remover';remove.setAttribute('aria-label','Remover '+name);remove.addEventListener('click',()=>{list.splice(i,1);localStorage.setItem('pixelzone-promo-watch',JSON.stringify(list));renderPromoList()});chip.append(remove);host.append(chip)});if(!list.length)host.textContent='Sua lista de acompanhamento está vazia.'}
$('#promo-form')?.addEventListener('submit',e=>{e.preventDefault();const field=$('#promo-game');const name=field.value.trim();if(!name)return;let list=[];try{list=JSON.parse(localStorage.getItem('pixelzone-promo-watch')||'[]')}catch{}if(!list.some(x=>x.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR')))list.push(name);localStorage.setItem('pixelzone-promo-watch',JSON.stringify(list));field.value='';renderPromoList();showToast('Jogo adicionado à sua lista!')});renderPromoList();


// 10. Preços atuais da Steam Brasil (BRL) para todos os jogos do catálogo.
// Consulta em lotes à Store API, com cache local de 6 horas para evitar excesso de chamadas.
(async function loadSteamBrazilPrices(){
 const cards=$$('#game-list .card');
 const cacheKey='pixelzone-steam-prices-br-v1';
 const cacheHours=6;
 let cached={};
 try{cached=JSON.parse(localStorage.getItem(cacheKey)||'{}')}catch{}
 const now=Date.now();
 const ids=[];
 const byId=new Map();
 cards.forEach(card=>{
  const link=card.querySelector('a.store-link[href*="/app/"]');
  const match=link?.href.match(/\/app\/(\d+)/);
  if(!match)return;
  const id=match[1];card.dataset.steamAppid=id;byId.set(id,card);
  const node=card.querySelector('[data-steam-price]');
  const saved=cached[id];
  if(saved&&saved.updated&&now-saved.updated<cacheHours*3600000){renderPrice(node,saved);}
  else {ids.push(id);if(node)node.textContent='Consultando Steam…';}
 });
 function renderPrice(node,item){
  if(!node)return;
  node.replaceChildren();
  if(item.free){node.textContent='Gratuito';return;}
  if(item.final_formatted){
   if(item.discount_percent>0&&item.initial_formatted){
    const old=document.createElement('del');old.className='steam-old-price';old.textContent=item.initial_formatted;node.append(old);
    const current=document.createElement('strong');current.className='steam-current-price';current.textContent=item.final_formatted;node.append(current);
    const discount=document.createElement('small');discount.className='steam-discount';discount.textContent='-'+item.discount_percent+'%';node.append(discount);
   }else{node.textContent=item.final_formatted;}
  }else{node.textContent=item.label||'Consultar na Steam';}
 }
 // O endpoint aceita múltiplos appids quando price_overview é solicitado.
 for(let i=0;i<ids.length;i+=20){
  const batch=ids.slice(i,i+20);
  const target='https://store.steampowered.com/api/appdetails?appids='+batch.join(',')+'&cc=br&l=brazilian&filters=price_overview';
  try{
   const response=await fetch('https://proxy.cors.dev/'+target,{credentials:'omit',headers:{'Accept':'application/json'}});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const data=await response.json();
   batch.forEach(id=>{
    const entry=data[id];let item;
    if(entry?.success&&entry.data?.price_overview){
     const p=entry.data.price_overview;
     item={final_formatted:p.final_formatted,initial_formatted:p.initial_formatted,discount_percent:Number(p.discount_percent)||0,updated:Date.now()};
    }else if(entry?.success&&entry.data?.is_free){item={free:true,updated:Date.now()};}
    else{item={label:'Preço indisponível',updated:Date.now()};}
    cached[id]=item;renderPrice(byId.get(id)?.querySelector('[data-steam-price]'),item);
   });
  }catch(error){
   batch.forEach(id=>{const node=byId.get(id)?.querySelector('[data-steam-price]');if(node)node.textContent='Não foi possível carregar';});
  }
 }
 try{localStorage.setItem(cacheKey,JSON.stringify(cached));}catch{}
 const status=document.createElement('p');status.className='steam-update-note';
 status.textContent='Preços consultados na Steam Brasil. Valores sujeitos a alteração; última consulta: '+new Date().toLocaleString('pt-BR');
 const note=document.querySelector('.source-note');if(note)note.insertAdjacentElement('afterend',status);
})();
