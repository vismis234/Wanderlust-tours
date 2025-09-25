
// main.js - load tours and basic interactions
async function loadTours(){
  try{
    const res = await fetch('/api/tours');
    const tours = await res.json();
    const root = document.getElementById('tours-container');
    if(!tours.length) root.innerHTML = '<p>No tours available.</p>';
    tours.forEach(t=>{
      const d=document.createElement('div');
      d.className='tour-card fade-up';
      d.innerHTML = `<img src="${t.image}" alt="${t.name}"><h3>${t.name}</h3><p style="color:#6b7280">${t.location} • ${t.duration}</p><p style='font-weight:700'>$${t.price}</p><p style="margin:.6rem 0">${t.description}</p><div style='margin-top:.6rem'><a href='/booking' class='btn primary'>Book now</a></div>`;
      root.appendChild(d);
    });
  }catch(e){ console.error(e); }
}
window.addEventListener('load', ()=>{ loadTours(); });
