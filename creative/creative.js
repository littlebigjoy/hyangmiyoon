// 분류별 필터. 등록된 자료가 없으면 실제 빈 상태를 표시.
document.addEventListener('DOMContentLoaded',()=>{
 const filters=[...document.querySelectorAll('[data-creative-filter]')];
 const cards=[...document.querySelectorAll('[data-creative-category]')];
 const empty=document.getElementById('creative-empty');
 if(!filters.length||!empty)return;
 filters.forEach(button=>button.addEventListener('click',()=>{
  const value=button.dataset.creativeFilter;
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  let count=0;
  cards.forEach(card=>{const show=value==='all'||card.dataset.creativeCategory===value;card.hidden=!show;if(show)count++;});
  empty.hidden=count!==0;
 }));
});
