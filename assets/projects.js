(()=>{
const projects=[
 ['bellwether','Bellwether','Concept design, Graphic design','#61cfd7',.72,.541,.34,.948],
 ['cantonese','Can you speak Cantonese?','Book design','#ffa454',.766,.558,.35,.95],
 ['between-courses','Between Courses','Game Design','#c8ab68',.74,.50,.365,.948],
 ['sight-unseen','Sight Unseen','Game Design','#b0a0e8',.59,.45,.36,.929],
 ['lullabie','Lullabie','App design','#3b8cdd',.566,.424,.315,.929],
 ['strings-speak','Strings Speak','Web design, database development','#d73d1e',.618,.48,.325,.956]
];
const $=id=>document.getElementById(id),main=document.querySelector('main');
function deferImages(root){
 const images=[...root.querySelectorAll('img[data-src]')];
 if(!images.length)return;
 const load=image=>{image.src=image.dataset.src;image.removeAttribute('data-src');image.decoding='async'};
 if(!('IntersectionObserver' in window)){images.forEach(load);return}
 const observer=new IntersectionObserver((entries,obs)=>entries.forEach(entry=>{
  if(entry.isIntersecting){load(entry.target);obs.unobserve(entry.target)}
 }),{rootMargin:'500px 0px'});
 images.forEach(image=>observer.observe(image));
}
const mod=x=>(x%6+6)%6, reduced=matchMedia('(prefers-reduced-motion:reduce)');
let index=projects.findIndex(p=>p[0]===location.hash.slice(1).split("/")[0]);
if(index<0)index=0;
let angle=index,goal=index,frame,opened=0,busy=false,anim=0;
const items=projects.map(([dir,name],i)=>{
 const item=document.createElement('div');
 item.className='item';item.dataset.i=i+1;
 item.innerHTML='<img class="logo" alt="" src="assets/projects/'+(i+1)+'.png"><img class="box" alt="" src="'+dir+'/preview.png"><button class="hit" aria-label="'+name+'"></button>';
 item.lastElementChild.onclick=()=>{const d=mod(i-index+3)-3;if(d)step(d);else if(!busy&&angle===goal)openModel()};
 $('wheel').append(item);return item;
});
function caption(i){
 index=mod(i);
 const p=projects[index];
 $('caption').innerHTML=p[2]+'<b>0'+(index+1)+'</b>';
 $('caption').style.color=p[3];$('caption').setAttribute('aria-label',p[1]+', '+p[2]);
}
// Horizontal anchors use visible artwork bounds, excluding transparent PNG padding.
const anchors=[541/1089,657.5/1326,658.5/1263,538/1065,550/1149,578/1158];
const counts=[6,5,6,6,6,4];
function bellResearch(){
 const section=document.createElement('section');
 section.className='bell-research';
 const art=(area,label)=>`<svg viewBox="${area}" role="img" aria-label="${label}"><image href="assets/bell-original-1.jpg" width="600" height="300"/></svg>`;
 section.innerHTML=`
   <span class="bell-number">01</span>
   <div class="bell-columns">
     <div>
       <h2>Inspiration</h2>
       <p>A trip to Yanjiao to interview people about long commutes revealed some unexpected insights.</p>
       ${art('221 36 180 74','Interview with Ms. Zhao on commuting from Yanjiao to Beijing and household registration')}
       <p>This pattern of surrounding regions supporting major cities is common in China. The hukou system has long shaped everyday life. Before this research, I had never fully understood how it could limit where people live and work. Seeing these geographic boundaries mapped out was eye-opening.</p>
       <h2>Research</h2>
       <h3>What is hukou?</h3>
       <p>China’s hukou system links a person’s household registration to a specific location. People can move elsewhere, but transferring their hukou is subject to local requirements. This can affect access to education, social benefits, and public services.</p>
       <h3>Why does the hukou system exist?</h3>
       <p>The hukou system was created to track the population. Over time, it also became a tool for allocating public resources and regulating migration.</p>
       <h3>Historical Origins</h3>
       <dl>
         <dt>1951</dt><dd><strong>Early Development of the Hukou System</strong>The first household registration regulations were introduced for urban residents.</dd>
         <dt>1958</dt><dd><strong>Household Registration Regulations</strong>The national hukou system was formalized, linking registration to urban or rural status.</dd>
         <dt>1978</dt><dd><strong>Reform and Opening-Up</strong>Many rural residents moved to cities for work without changing their hukou status.</dd>
         <dt>2014</dt><dd><strong>Urban–Rural Hukou Reform</strong>A unified urban–rural household registration system was introduced, removing the distinction between agricultural and non-agricultural categories.</dd>
       </dl>
     </div>
     <div>
       <h2>Background</h2>
       <p>Major cities attract people from surrounding areas with better living conditions and opportunities, but hukou-based inequalities often persist.</p>
       ${art('403 36.6 181 77','Map of China and comparisons with Vietnam and America')}
       <div class="bell-features"><h3>Key Features</h3>
       ${art('405 118 173 26','Identity and registration, urban–rural divide, mobility, resource gaps and urban integration')}</div>
       <p>A local hukou can make a significant difference to life in the same city.</p>
       <h2>Project concept</h2>
       ${art('402 171 178 76','How do individuals find their place within rigid social boundaries? How do institutions divide people into different groups?')}
       <p class="bell-statement">Inspired by China’s hukou system, this project builds a fictional identification system and society to explore how registration shapes identity, mobility, access to resources, and everyday life.</p>
     </div>
   </div>`;
 return section;
}
function renderCantonese(){
 const pages=$('pages');
 pages.innerHTML=`
   <section class="project-intro cantonese-intro" tabindex="-1">
     <h1>Can You Speak Cantonese?</h1>
     <div class="project-model"></div>
     <div class="cantonese-copy">
       <h2>A Second-Generation Internal Migrant’s Journey</h2>
       <p>I grew up in Guangdong, where my parents had moved from other parts of China. Mandarin is my first language, not Cantonese. After leaving Guangdong, I was often asked, "Can you speak Cantonese?" This made me question where I belonged.</p>
       <p>Using the chair as a central symbol, the book explores how we understand our hometown and ourselves through three stages: Touch, Words, and Society. The chair represents both my personal journey and a shared experience.</p>
     </div>
   </section>
   <section class="cantonese-research">
     <div class="cantonese-notes">
       <h2>Inspiration</h2>
       <p>China’s regional identities are often shaped by local dialects. In Guangdong, Cantonese is an important marker of regional identity.</p>
       <blockquote>“Ain’t you from Guangdong? Can you speak a bit of Cantonese?” After leaving Guangdong, I get asked the most.</blockquote>
       <p>Cantonese is a marker of belonging in Guangdong. If someone from Guangdong cannot speak it, are they still considered local? This question resonates with me and many other young people from internal migrant families.</p>
       <div class="dialects"><span>Dialects can bring people closer together.</span><span>But they can also create a sense of exclusion.</span><em>“fellow townsman,”</em></div>
       <h3>The Loss of Identity – Caught Between Cultures</h3>
       <p>In The Last Gift, Hanna feels caught between her Irish home and her desire to belong in British society. Her cultural traditions and the lack of acceptance she faces leave her feeling like an outsider.</p>
       <p>For us, home is shaped not only by where we grew up, but also by the society around us. Caught between the place we left and the place we moved to, we must find our own sense of belonging.</p>
       <h3>Cultural Divide – The Marginalization of “Outsiders”</h3>
       <p>Society often sees us as outsiders. Differences in language, culture, and appearance can make us feel excluded, even where we were born. Both the place we left and the place we moved to can draw us in while pushing us away, deepening our struggle with identity.</p>
     </div>
     <svg class="cantonese-analysis" viewBox="432 5 368 232" role="img" aria-label="Deeper analysis and creative influences">
       <clipPath id="analysis-area"><path d="M432 5H800V230H710V236H660V232H572V237H439V95H432Z"/></clipPath>
       <image href="assets/cantonese-1.png" width="800" height="400" clip-path="url(#analysis-area)"/>
     </svg>
     <svg class="cantonese-city" viewBox="227 231 573 169" role="img" aria-label="Identity, place of origin and upbringing above a panoramic collage of Guangdong">
       <clipPath id="city-area"><path d="M227 294H238V240H558V248H571V233H633V231H660V242H718V231H800V400H227Z"/></clipPath>
       <image href="assets/cantonese-1.png" width="800" height="400" clip-path="url(#city-area)"/>
     </svg>
   </section>
   <img loading="lazy" width="4800" height="2400" data-src="assets/cantonese-2.png" alt="Interview research, literature review and narrative design">
   <img loading="lazy" width="4800" height="2400" data-src="assets/cantonese-3.png" alt="Visual development, typography and interior page design">
   <img loading="lazy" width="4800" height="2400" data-src="assets/cantonese-4.png" alt="Book dimensions, binding, cover and interior pages">
   <footer class="cantonese-end"><button aria-label="Back to Top"></button></footer>`;
 const intro=pages.querySelector('.project-intro');
 intro.querySelector('.project-model').append(frame);
 pages.querySelector('footer button').onclick=()=>{
   scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   intro.focus({preventScroll:true});
 };
}
function renderCourses(){
 const pages=$('pages');
 pages.innerHTML=`
   <section class="project-intro courses-intro" tabindex="-1">
     <h1>席间之人 · Between Courses</h1>
     <div class="project-model"></div>
     <span>Narrative Puzzles</span><span>Fragmented Narrative</span>
     <p><strong>“Between people. Between courses. Between words.”</strong> Between Courses is a story-driven puzzle game inspired by Chinese dining culture. At family meals, work dinners, and casual gatherings, players collect fragments of conversation and clues from everyday objects. By piecing together the characters’ stories, they uncover new details and reconsider their first impressions. The game explores how the same person can appear different depending on who tells the story, and how what we hear shapes the way we see others.</p>
   </section>
   <section class="courses-study" aria-label="03 · Research">
     <div class="courses-table" aria-hidden="true">
       <div class="courses-dish"></div><div class="courses-saucer"></div>
       <div class="courses-sticks"></div><span>03</span>
     </div>
     <svg viewBox="336 13 701 506" role="img" aria-label="Public · Inspiration, Chinese dining culture and the role of gossip">
       <defs>
         <image id="courses-board" href="assets/courses-1.png" width="1038" height="519"/>
         <clipPath id="courses-main"><path d="M435 13H1038V519H384V231H435Z"/></clipPath>
         <clipPath id="courses-copy"><path d="M397.77 34.15H400V30H435V47H397.77Z M388.21 53.63H435V231H387.9V55.5H388.43Z"/></clipPath>
         <filter id="courses-clear" color-interpolation-filters="sRGB">
           <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  3 3 3 0 -2.25"/>
         </filter>
       </defs>
       <use href="#courses-board" clip-path="url(#courses-main)"/>
       <g clip-path="url(#courses-copy)"><use href="#courses-board" filter="url(#courses-clear)"/></g>
       <path d="M389.05 40.23H397.85" stroke="#f2c4d7" stroke-width="4.325" stroke-linecap="butt"/>
       <circle cx="389.05" cy="40.23" r="2.1625" fill="#f2c4d7"/>
       <circle cx="395.41" cy="32.98" r="1.17" fill="white"/>
       <path d="M395.41 35.74V40.37" stroke="white" stroke-width="2.27" stroke-linecap="round"/><circle cx="362" cy="56.7" r="22.2" fill="#F2C4D7"/>
       <text x="362" y="59.5" text-anchor="middle" fill="#30210e" style="font:italic 800 7.8px Gilroy,Arial,sans-serif">public</text>
     </svg>
   </section>
   ${['Game concept and character design','Game mechanics and scoring','Scene design and colour palettes','Interface and item design'].map((alt,i)=>`<img loading="lazy" data-src="assets/courses-${i+2}.png" width="4800" height="2400" alt="${alt}">`).join('')}
   <footer class="courses-end" aria-label="UI display, game screens and final prototype"><button aria-label="Back to Top"></button></footer>`;
 addDemo(pages,'courses','Between Courses',pages.querySelector('.courses-study'));
 const intro=pages.querySelector('.project-intro');
 intro.querySelector('.project-model').append(frame);
 pages.querySelector('footer button').onclick=()=>{
   scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   intro.focus({preventScroll:true});
 };
}
function addDemo(pages,name,title,research){
 const youtubeIds={courses:'lrT_agIkE9s',lullabie:'33KkOMwbHds',quanzhou:'1qgtTZW66FE'};
 const youtubeId=youtubeIds[name];
 const mediaMarkup=youtubeId
   ? `<iframe class="demo-iframe" data-src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" src="about:blank" title="${title} demo video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
   : `<video playsinline preload="none" poster="assets/${name}-first.png" src="assets/${name}.mp4" aria-label="${title}"></video>`;
 if(!research){
 const sheet=pages.querySelector('img');
 research=document.createElement('section');
 research.className='strings-research';
 sheet.before(research);
 research.append(sheet);
 }
 research.insertAdjacentHTML('beforeend',`
   <div class="strings-media">
     <button class="demo-open" aria-haspopup="dialog" aria-label="Play ${title} demo video"><span></span>Demo Video</button>
     <div class="strings-pdf" title="PDF coming soon">
       <button disabled>Download PDF</button>
       <button disabled>Full-screen view</button>
     </div>
   </div>
   <dialog class="demo-lightbox" aria-label="${title} demo video">
     <div class="demo-stage">${mediaMarkup}
     <button class="demo-close" aria-label="Close video">×</button>
     <div class="demo-controls">
       <button class="demo-toggle" aria-label="Pause">Ⅱ</button>
       <input type="range" min="0" max="0" step="0.1" value="0" aria-label="Video progress">
       <output>0:00 / –:––</output>
       <button class="demo-sound">Mute</button>
       <button class="demo-full" title="Full screen" aria-label="Full screen"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/></svg></button>
     </div>
     </div>
   </dialog>`);
 const modal=research.querySelector('dialog');
 const opener=research.querySelector('.demo-open');
 const iframe=modal.querySelector('.demo-iframe');
 if(iframe){
   modal.classList.add('demo-youtube');
   opener.onclick=()=>{modal.showModal();iframe.src=iframe.dataset.src};
   modal.onclick=e=>{if(e.target===modal||e.target.closest('.demo-close'))modal.close()};
   modal.onclose=()=>{iframe.src='about:blank';opener.focus({preventScroll:true})};
   return;
 }
 const video=modal.querySelector('video'),toggle=modal.querySelector('.demo-toggle');
 const sound=modal.querySelector('.demo-sound'), seek=modal.querySelector('input');
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function updatePlayer(){
   const duration=video.duration||0;
   seek.max=duration;
   seek.value=video.currentTime;
   modal.querySelector('output').textContent=stamp(video.currentTime)+' / '+stamp(duration);
   toggle.textContent=video.paused?'▶':'Ⅱ';
   toggle.setAttribute('aria-label',video.paused?'Play':'Pause');
 }
 function playDemo(){video.play().catch(updatePlayer)}
 opener.onclick=()=>{
   modal.showModal();
   playDemo();
 };
 modal.onclick=e=>{if(e.target===modal||e.target===video||e.target.closest('.demo-close'))modal.close()};
 const stage=modal.querySelector('.demo-stage'), full=modal.querySelector('.demo-full');
 function updateFull(){
   const active=document.fullscreenElement===stage||stage.classList.contains('expanded');
   full.title=active?'Exit full screen':'Full screen';
   full.setAttribute('aria-label',full.title);
   full.querySelector('path').setAttribute('d',active?'M3 9H9V3 M15 3V9H21 M21 15H15V21 M9 21V15H3':'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15');
 }
 stage.onfullscreenchange=updateFull;
 full.onclick=async()=>{
   if(document.fullscreenElement===stage){await document.exitFullscreen();return}
   if(stage.classList.contains('expanded'))stage.classList.remove('expanded');
   else if(stage.requestFullscreen&&document.fullscreenEnabled){
     try{await stage.requestFullscreen()}catch{stage.classList.add('expanded')}
   }else if(video.webkitEnterFullscreen){video.webkitEnterFullscreen();return}
   else stage.classList.add('expanded');
   updateFull();
 };
 modal.oncancel=e=>{
   if(stage.classList.contains('expanded')){e.preventDefault();full.click()}
 };
 modal.onclose=()=>{
   if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
   stage.classList.remove('expanded');
   updateFull();
   video.pause();
   if(video.readyState)video.currentTime=0;
   opener.focus({preventScroll:true});
 };
 toggle.onclick=()=>video.paused?playDemo():video.pause();
 sound.onclick=()=>{video.muted=!video.muted;sound.textContent=video.muted?'Unmute':'Mute'};
 seek.oninput=()=>{if(video.readyState)video.currentTime=Number(seek.value)};
 for(const event of ['loadedmetadata','timeupdate','pause','play','ended'])video.addEventListener(event,updatePlayer);
 modal.onkeydown=e=>{
   e.stopPropagation();
   if(e.code==='Space'&&e.target===modal){e.preventDefault();toggle.click()}
 };
}
function renderStrings(){
 const pages=$('pages');
 const boards=[
 [1040,'06 · Digital heritage challenges, fieldwork and interviews in Quanzhou'],
 [910,'Puppet Charm, character design, visual signs and performance history'],
 [890,'Character database, semantic search and interactive stage reconstruction'],
 [960,'Website, cultural merchandise and business roadmap']
 ];
 pages.innerHTML=`
 <section class="project-intro strings-intro" tabindex="-1">
 <h1>Strings Speak · Quanzhou String Puppetry</h1>
 <div class="strings-credit" role="img" aria-label="06 Team Project. Individual contribution: research, paper writing (contributor), motif development and UI design."></div>
 <div class="project-model"></div>
 <div class="strings-tags"><span>Heritage Revitalization</span><span>Symbol Translation</span></div>
 <div class="strings-sub" role="img" aria-label="A Semiotic Approach to the Visual Translation and Digital Reconstruction of Quanzhou String Puppetry"></div>
 <p>Strings Speak is a digital heritage design project exploring Quanzhou string puppetry. Through a literature review, fieldwork, and in-depth interviews, it examines the visual symbols found in character designs, costume patterns, props, and movements. Using a semiotic framework of semantics, syntactics, and pragmatics, the project aims to build a structured, interactive symbol database to support digital preservation, public engagement, and creative applications.</p>
 </section>
 ${boards.map(([h,alt],i)=>`<img data-src="assets/strings-${i+1}.png" width="1896" height="${h}" loading="${i?'lazy':'eager'}" alt="${alt}">`).join('')}
 <footer class="strings-end"><button aria-label="Back to Top"></button></footer>`;
 addDemo(pages,'quanzhou','Strings Speak');
 const intro=pages.querySelector('.project-intro');
 intro.querySelector('.project-model').append(frame);
 pages.querySelector('footer button').onclick=()=>{
   scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   intro.focus({preventScroll:true});
 };
}
function renderLullabie(){
 const pages=$('pages');
 const boards=[
 [956,704,'Inspiration, infant sleep challenges and parent interviews'],
 [1536,750,'Sound options, competitive analysis and observed reactions'],
 [1476,740,'Design concept, service blueprint and information architecture'],
 [1436,750,'Low- and high-fidelity prototypes'],
 [1484,764,'Additional screens, icons and design guidelines']
 ];
 pages.innerHTML=`
 <section class="project-intro lull-intro" tabindex="-1">
 <h1>Lullabie</h1>
 <div class="project-model"></div>
 <div class="lull-tags"><span>Infant Sleep Assistance</span><span>Sound Comfort</span><span>Establishing sleep habits</span></div>
 <p><strong>Lullabie</strong> is a sound companion and sleep-support app for families with children aged 0–3. It combines context-based sound recommendations with tools to observe a baby’s responses, record each experience, and track changes over time. This helps parents find suitable sounds and develop a personalized approach to supporting their baby's sleep.</p>
 </section>
 ${boards.map(([w,h,alt],i)=>`<img data-src="assets/lull-${i+1}.png" width="${w}" height="${h}" style="--board:${w/15.96}%" loading="${i?'lazy':'eager'}" alt="${alt}">`).join('')}
 <footer class="lull-end" aria-label="Integrated communications campaign and promotional mock-ups"><button aria-label="Back to Top"></button></footer>`;
 addDemo(pages,'lullabie','Lullabie');
 const intro=pages.querySelector('.project-intro');
 intro.querySelector('.project-model').append(frame);
 pages.querySelector('footer button').onclick=()=>{
   scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   intro.focus({preventScroll:true});
 };
}
function renderSight(){
 const pages=$('pages');
 const boards=[
   [926,706,'Background research, stereotypes and the intended audience'],
   [1480,740,'Why a game? Worldbuilding and cooperative game flow'],
   [1490,792,'Game mechanics, level map and two endings'],
   [1480,748,'Sensory puzzles, monsters, Light and Heart character designs'],
   [1484,697,'Scene models, controller inputs, interface and icons']
 ];
 pages.innerHTML=`
   <section class="project-intro sight-intro" tabindex="-1">
     <h1>Sight Unseen · Team Project. Individual contribution: preliminary research, character design, UI and 3D modeling support.</h1>
     <div class="project-model"></div>
     <h2>A two-player cooperative game that lets the public experience the daily challenges faced by visually impaired people.</h2>
     <p>We designed a two-player cooperative role-playing game to address public misunderstanding of people with visual impairments. Players use their different strengths to overcome challenges together. The project highlights the often-overlooked abilities of visually impaired people, promotes mutual understanding, and supports a more inclusive society.</p>
   </section>
   ${boards.map(([w,h,alt],i)=>`<img data-src="assets/sight-${i+1}.png" width="${w}" height="${h}" loading="${i?'lazy':'eager'}" alt="${alt}">`).join('')}
   <footer class="sight-end" aria-label="UI display and ending screens"><button aria-label="Back to Top"></button></footer>`;
 const intro=pages.querySelector('.project-intro');
 intro.querySelector('.project-model').append(frame);
 pages.querySelector('footer button').onclick=()=>{
   scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
   intro.focus({preventScroll:true});
 };
}
function scaleProjectModel(){
 const intro=$('pages').querySelector('.project-intro');
 if(!intro)return;
 const bounds=intro.getBoundingClientRect();
 const start=Math.max(0,bounds.height-innerHeight);
 const distance=Math.max(1,Math.min(innerHeight,bounds.height)*.38);
 const progress=Math.min(1,Math.max(0,(-bounds.top-start)/distance));
 const eased=progress*progress*(3-2*progress);
 intro.querySelector('.project-model').style.transform='scale('+(1-.34*eased)+')';
}
function renderPages(){
 const name=projects[index][1];
 document.body.dataset.project=projects[index][0];
 document.title=name+' · Muyao Tang';
 $('pages').setAttribute('aria-label',name);
 {
   addEventListener('scroll',scaleProjectModel,{passive:true});
   addEventListener('resize',scaleProjectModel);
 }
 if(index>=1){
   [renderCantonese,renderCourses,renderSight,renderLullabie,renderStrings][index-1]();
    deferImages($('pages'));
   scaleProjectModel();
   return;
 }
 if(index===0){
   const intro=document.createElement('section');intro.className='project-intro';
   intro.innerHTML='<h1>Bellwether</h1><div class="project-model"></div><div class="project-tags"><span>Household Registration System</span><span>Population Mobility</span><span>Resource Allocation</span></div><p>Bellwether is a fictional society of sheep inspired by China’s household registration (hukou) system. It explores how registration status shapes where sheep can live and work, as well as their access to public services such as education and healthcare. Through regional maps, resident profiles, identity documents, propaganda posters, and interactive interfaces, the project shows how social boundaries shape everyday life and opportunities.</p></section>';
   $('pages').append(intro);
   const model=intro.querySelector('.project-model');
   model.append(frame);
   const descriptions=['Inspiration, research and background','Worldbuilding and regional map','Production process','Visual display and materials','Printed pieces','Visual extension and website design'];
   const heights=[790,775,785,780,810,850];
   descriptions.forEach((description,position)=>{
     if(position===0){
       $('pages').append(bellResearch());
       return;
     }
     const sheet=new Image(1596,heights[position]);
     sheet.alt=description;
     sheet.loading=position?'lazy':'eager';
      sheet.dataset.src=position<4?'assets/bell-original-'+(position+1)+'.jpg':'assets/bell-'+(position+1)+'.png';
     const spread=document.createElement('section');
     spread.className='bell-spread';
     spread.style.aspectRatio='1596 / '+heights[position];
     spread.append(sheet);
     $('pages').append(spread);
   });
   const footer=document.createElement('footer');
   footer.innerHTML='<button aria-label="Back to Top"></button>';
   footer.firstElementChild.onclick=()=>{
     scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
     intro.focus({preventScroll:true});
   };
   intro.tabIndex=-1;
   $('pages').append(footer);
    deferImages($('pages'));
   scaleProjectModel();
   return;
 }

}
function paint(){
 const w=main.clientWidth,h=main.clientHeight,mobile=w/h<1.04;
 const size=mobile?Math.min(w*1.02,h*.86):Math.min(w*.484,h*.935);
 const cy=h*(mobile?.46:.501),dx=w*(mobile?.405:.309),dy=h*(mobile?.414:.451);
 const radius=(dx*dx+dy*dy)/(2*dy),stepAngle=Math.atan2(dx,radius-dy);
 const cr=mobile?w*.86:Math.max(w*.37,h*.65);
 const capY=cy+size*.655*.451+h*.014;
 Object.assign($('circle').style,{width:cr*2+'px',height:cr*2+'px',left:w/2-cr+'px',top:(mobile?capY-h*.094:h*.61)+'px',opacity:1-opened});
 const base=Math.min(mobile?w*.049:w*.0204,h*.04);
 document.querySelector('#caption b').style.fontSize=(base*1.34+2)+'px';
 const fade=Math.max(0,1-Math.abs(angle-Math.round(angle))*2.3)*(1-opened);
 Object.assign($('caption').style,{top:capY+'px',fontSize:Math.max(13,base-4)+'px',opacity:fade});
 for(const [i,item] of items.entries()){
   const d=mod(i-angle+3)-3,ad=Math.abs(d),p=projects[i],center=ad<.001;
   item.hidden=ad>=1.6;
   if(item.hidden)continue;
   const f=Math.min(1,ad),theta=d*stepAngle;
   const x=w/2+radius*Math.sin(theta),y=cy+radius*(1-Math.cos(theta))+(center?opened*(h*.5-cy):0);
   const scale=(1-(mobile?.42:.284)*f)+(center?opened*(Math.min(w*1.22,h*1.28)/size-1):0);
   const offset=(.93-p[7])*.655*size;
   Object.assign(item.style,{width:size+'px',left:x+'px',top:y+offset*scale+'px',transform:'translate(-50%,-50%) scale('+scale+')',opacity:(1-.13*f)*Math.min(1,(1.6-ad)/.6)*(center?1:1-opened),zIndex:Math.round(6-3*ad)});
   const [logo,img,hit]=item.children;
   const titleY=mobile?cy-size*.304:h*(i===0||i===4?.231:.24);
   const progress=center?opened:0;
   const wide=Math.min(w*[1.01,1.34,1.13,1.02,1.03,1.09][i],h*2.13);
   const logoWidth=size*p[4]*1.1*(1-progress)+wide*progress/scale;
   const logoY=(titleY-cy-offset)*(1-progress)+progress*((h*(mobile?.31:.335)-y)/scale-offset);
   Object.assign(logo.style,{width:logoWidth+'px',top:'calc(50% + '+logoY+'px)',transform:'translate(-'+anchors[i]*100+'%,-'+p[5]*100+'%)',opacity:Math.max(0,1-ad*1.8)});
   hit.disabled=busy||ad>1.001||opened>0;
   hit.tabIndex=center?0:-1;
   hit.style.pointerEvents=hit.disabled?'none':'auto';
 }
 $('prev').hidden=$('next').hidden=opened>0;
 $('back').hidden=opened===0;
 document.getElementById('reset').hidden=opened>0;
}
function tween(ms,update,finish){
 cancelAnimationFrame(anim);const start=performance.now();
 function tick(t){
   const u=reduced.matches?1:Math.max(0,Math.min(1,(t-start)/ms));
   update(u*u*(3-2*u));paint();
   if(u<1)anim=requestAnimationFrame(tick);else finish();
 }
 anim=requestAnimationFrame(tick)
}
function step(dir){
 if(opened||busy||frame)return;
 goal+=dir;const start=angle;
 tween(870,t=>{angle=start+(goal-start)*t;if(mod(Math.round(angle))!==index)caption(Math.round(angle))},()=>{
   history.replaceState(null,'','#'+projects[index][0]);
 });
}
function openModel(push=true){
 busy=true;
 if(push)history.replaceState(null,'','#'+projects[index][0]);
 if(push)history.pushState({model:index},'','#'+projects[index][0]+'/view');
 frame=document.createElement('iframe');frame.title=projects[index][1]+' · 360°';
 frame.style.visibility='hidden';frame.src='model.html?'+index;
 
 document.body.classList.add('detail');
 renderPages();
 tween(1250,t=>opened=t,()=>{
   busy=false;
   
 });
}
function closeModel(){
 if(!frame)return;
 removeEventListener('scroll',scaleProjectModel);
 removeEventListener('resize',scaleProjectModel);
 $('pages').replaceChildren();
 document.body.classList.remove('detail');
 document.title='My projects · Muyao Tang';
 scrollTo(0,0);
 frame.remove();frame=null;
 items[index].children[1].style.visibility='';
 busy=true;const start=opened;
 tween(850,t=>opened=start*(1-t),()=>{busy=false;paint();items[index].querySelector('button').focus({preventScroll:true})});
}
addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow)return;
 if(e.data==='close')history.back();
 if(e.data==='ready'){
   frame.style.visibility='visible';
   frame.parentElement.classList.add('rendered');
   items[index].children[1].style.visibility='hidden';
 }
});
addEventListener('popstate',e=>{
 if(frame)closeModel();
 else if(Number.isInteger(e.state?.model)){angle=goal=e.state.model;caption(angle);openModel(false)}
});
$('back').onclick=()=>history.back();
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
document.getElementById('reset').onclick=()=>step(Math.round(angle/6)*6-goal);
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(frame)history.back();else location.href='index.html'}
 if(e.key==='ArrowRight')step(1);
 if(e.key==='ArrowLeft')step(-1);
});
let touch;
main.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true});
main.addEventListener('touchend',e=>{
 const delta=touch-e.changedTouches[0].clientX;
 if(Math.abs(delta)>45)step(Math.sign(delta))
});
addEventListener('resize',paint);caption(index);paint();if(location.hash.endsWith("/view"))openModel(history.state?.model!==index);
})();


















