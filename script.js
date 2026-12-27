const $=s=>document.querySelector(s)
function menu(open){$('#toggle').setAttribute('aria-expanded',open);$('#nav').classList.toggle('show',open)}
$('#toggle').onclick=()=>menu(!$('#nav').classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false);let a=e.target.closest('[data-topic]');if(a)$('#topic').value=a.dataset.topic})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const times=[
'0~4분 주문 상황 살펴보기','4~12분 주문 순서 시연','12~22분 메뉴판 사진 찍기','22~30분 사진을 확대해 가격 읽기','30~40분 포장 · 유자차 · 따뜻하게 선택','40~48분 2잔을 1잔으로 바꾸고 3,000원 확인','48~57분 혼자 주문하고 사진과 합계 비교','57~60분 확인한 내용 나누기']
function rows(id,list){$(id).innerHTML=list.map(s=>'<div class="row"><b>'+s.slice(0,s.indexOf(' '))+'</b>'+s.slice(s.indexOf(' ')+1)+'</div>').join('')}
rows('#times',times)
rows('#history',["2026.09 인천 연수구청 · AI 활용 교육", "2025.09~12·2026 인천동구노인복지관 · 시니어 스마트폰·키오스크·AI 활용", "2025.11 인천도화초등학교 · 어린이 언플러그드 코딩", "2025.08 강화미래교육지원센터 학부모배움터 · 학부모 대상 AI 활용 교육", "2025.07 함박종합복지관 · 어린이 언플러그드 코딩", "2025.05~12 인천장애인발달센터 외 · 스마트폰·AI 활용, 디지털 기초와 ITQ 실습", "2025.03~11 안산 이호초등학교 병설유치원 · 유아 언플러그드 코딩", "2025 시흥시 배곧동 노인정 · 시니어 스마트폰 활용", "2025.01~02 시흥시 담쟁이 · 시니어 스마트폰 활용", "2024.09 승지초등학교 · 캡컷을 활용한 영상 편집", "2024~2025 KACE 시흥 · 시니어·아동 디지털 기초 교육 및 운영 지원", "2003~2010 에듀박스·조이넷스쿨 · 초등 방과후 컴퓨터 교육 운영·관리"])
const pics=['스마트폰으로 증명사진 찍기','생성형 AI로 사진 편집하기','키오스크로 유자차 한 잔 주문하기','스마트폰과 키오스크 그림 짝 맞추기']
function img(i){return '<img src="assets/images/p-00'+(i+1)*2+'.jpg" alt="'+pics[i]+'">'}
const courses=[
[0,'스마트폰 활용 교육','찍은 사진을 카카오톡으로 보내요.','스마트폰 기초 및 환경 설정','카카오톡과 생활 편의 앱','사진 및 동영상 촬영','생활 속 디지털 서비스'],
[2,'키오스크 활용 교육','음료를 고르고 수량을 확인해요.','무인기기 기본 사용법','카페 및 음식점 주문','영화관 좌석 선택','병원 및 공공기관 무인기기 활용'],
[1,'AI 활용 교육','모임 안내 문자를 함께 다듬어요.','생성형 AI 기초','ChatGPT 및 Gemini 활용','AI 글쓰기와 이미지 제작','생활 속 AI 활용','강사를 위한 강의계획서 및 PPT 제작']]
$('#cards').innerHTML=courses.map(([i,t,s,...a])=>`<article>${img(i)}<div class="pad"><h3>${t}</h3>${s}<details><summary>자세히 보기</summary><ul>${a.map(x=>'<li>'+x+'</li>').join('')}</ul></details><a href="#contact" data-topic="${t}">강의 문의 ↗</a></div></article>`).join('')
$('#photos').innerHTML=pics.map((t,i)=>`<button>${img(i)}<span>${t} ＋</span></button>`).join('')
const dialog=$('dialog')
document.querySelectorAll('#photos button').forEach((el,i)=>el.onclick=()=>{let im=$('dialog img');im.src=el.querySelector('img').src;im.alt=pics[i];dialog.showModal()})
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#play').innerHTML=['밀어서 충전완료','치킨차차','다빈치코드','그림 이름 스피드 퀴즈','할리갈리','슬리핑 퀸즈'].map((t,i)=>`<a href="games/${i}.html" target="_blank" rel="noopener"><img src="assets/images/game${i}.jpg" alt=""><span>${t} ↗</span></a>`).join('')
const inquiry=$('#inquiry');
inquiry.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!inquiry.reportValidity())return;
 const btn=inquiry.querySelector('button[type="submit"]'),msg=$('#msg');
 if(btn.disabled)return;
 btn.disabled=true;btn.textContent='전송 중…';msg.textContent='문의 내용을 전송하고 있습니다.';msg.dataset.state='pending';
 try{
  const data=Object.fromEntries(new FormData(inquiry));
  const response=await fetch(inquiry.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});
  const result=await response.json();
  const detail=String(result.message||'');
  if(/activat|confirm|verif/i.test(detail)){
   msg.textContent='메일 수신 인증이 필요합니다. 강사에게 인증 완료 후 다시 문의해 주세요.';msg.dataset.state='error';return;
  }
  if(!response.ok||!(result.success===true||result.success==='true'))throw new Error('submission failed');
  msg.textContent='전송 요청이 접수되었습니다. 감사합니다. 강사가 확인 후 회신드리겠습니다.';msg.dataset.state='success';inquiry.reset();
 }catch(error){msg.textContent='전송 결과를 확인하지 못했습니다. 입력 내용은 유지됩니다. 잠시 후 다시 시도하거나 kkoma2040@naver.com으로 문의해 주세요.';msg.dataset.state='error';}
 finally{btn.disabled=false;btn.textContent='강의 문의 접수하기';}
});

$("#play").insertAdjacentHTML("beforeend", `<a href="아기돼지_삼형제_민들레_기억탐험.html" target="_blank" rel="noopener"><img src="assets/images/pig-memory.webp" alt=""><span>아기돼지 삼 형제 · 민들레 기억탐험 ↗</span></a>`);

$("#play").insertAdjacentHTML("beforeend", `<a href="토토의_당근밭_농장길.html" target="_blank" rel="noopener"><img src="assets/images/toto-carrot.webp" alt=""><span>토토의 당근밭 · 농장길 ↗</span></a>`);

// 복사만 하는 버튼은 외부 서비스에 내용을 전송하지 않습니다.
const copyButton=document.getElementById('copy-inquiry');
if(copyButton)copyButton.addEventListener('click',async()=>{
 const f=document.getElementById('inquiry'),data=new FormData(f),fields=['기관명','교육 대상','희망 강의','예상 인원','희망 일정','담당자 연락처','email','문의 내용'];
 const value='[윤쌤클래스 출강 문의]\n'+fields.map(k=>(k==='email'?'회신 이메일':k)+': '+(data.get(k)||'')).join('\n');
 const manual=document.getElementById('copy-manual'),msg=document.getElementById('msg');
 try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw Error('clipboard');await navigator.clipboard.writeText(value);manual.hidden=true;msg.textContent='복사되었습니다. 카카오톡이나 이메일에 붙여넣어 주세요. 자동 전송하지 않았습니다.';msg.dataset.state='success'}
 catch(e){manual.hidden=false;manual.value=value;manual.focus();manual.select();msg.textContent='자동 복사가 지원되지 않아 내용을 선택했습니다. 복사 메뉴 또는 Ctrl+C를 이용해 주세요.';msg.dataset.state=''}
});
