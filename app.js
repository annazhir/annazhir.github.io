(() => {
const portrait=document.querySelector('.hero-portrait');
const ring=document.createElementNS('http://www.w3.org/2000/svg','svg');ring.setAttribute('viewBox','0 0 120 120');ring.setAttribute('aria-hidden','true');ring.classList.add('portrait-wave');
for(let j=0;j<4;j++){let d='';for(let i=0;i<=180;i++){const a=i/180*Math.PI*2,r=51+Math.sin(a*3+j*1.6)*1.8+Math.cos(a*5+j)*.8;d+=(i?'L':'M')+(60+Math.cos(a)*r).toFixed(2)+' '+(60+Math.sin(a)*r).toFixed(2)}const p=document.createElementNS(ring.namespaceURI,'path');p.setAttribute('d',d+'Z');p.style.setProperty('--ring',j);ring.appendChild(p)}portrait.appendChild(ring);
const slides=[
 ['Проектирую web-<br> и mobile-сервисы','С 2022 года создаю интерфейсы<br> для бизнеса и пользователей.'],
 ['Веду проекты<br> от задачи до реализации','Разбираюсь в требованиях, предлагаю решения<br> и проверяю, как они работают в разработке.'],
 ['Замечаю то,<br> что стоит переосмыслить','В процессе редизайна нахожу проблемы в сценариях<br> и предлагаю, как их исправить.'],
 ['Думаю об экранах<br> как о единой системе','Работаю с компонентами и переменными,<br> развиваю и поддерживаю дизайн-системы.']
];
const hero=document.querySelector('.hero'),story=hero.querySelector('.hero-story'),copy=hero.querySelector('.hero-copy'),dots=[...hero.querySelectorAll('.hero-dot')],reduced=matchMedia('(prefers-reduced-motion:reduce)');let current=0,timer;
function select(index){const next=(index+slides.length)%slides.length;if(next===current)return;current=next;dots.forEach((b,i)=>{b.classList.toggle('active',i===current);if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});window.setWaveScene?.(current);copy.classList.add('changing');clearTimeout(timer);timer=setTimeout(()=>{hero.querySelector('#hero-title').innerHTML=slides[current][0];hero.querySelector('#hero-description').innerHTML=slides[current][1];copy.classList.remove('changing')},reduced.matches?0:220)}
dots.forEach((b,i)=>b.addEventListener('click',()=>select(i)));hero.querySelector('#previous').addEventListener('click',()=>select(current-1));hero.querySelector('#next').addEventListener('click',()=>select(current+1));hero.querySelector('.hero-brand').addEventListener('click',()=>select(0));
hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1))}});let x=0;hero.addEventListener('touchstart',e=>{x=e.changedTouches[0].clientX},{passive:true});hero.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-x;if(Math.abs(delta)>65)select(current+(delta<0?1:-1))},{passive:true});document.addEventListener('touchstart',()=>{},{passive:true});
})();
