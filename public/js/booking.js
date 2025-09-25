
// booking.js - booking form handling
async function fetchToursForBooking(){
  const sel = document.getElementById('tourSelect');
  sel.innerHTML = '<option>Loading...</option>';
  try{
    const res = await fetch('/api/tours');
    const tours = await res.json();
    sel.innerHTML = '<option value="">-- Select --</option>';
    tours.forEach(t=>{
      const o=document.createElement('option');
      o.value=t.id; o.textContent = t.name+' - '+t.location+' - $'+t.price; o.dataset.price=t.price; o.dataset.location=t.location;
      sel.appendChild(o);
    });
  }catch(e){ sel.innerHTML = '<option>Failed to load</option>'; }
}

function calcTotalBooking(){
  const sel = document.getElementById('tourSelect');
  const opt = sel.selectedOptions[0];
  if(!opt || !opt.value) return null;
  const price = Number(opt.dataset.price||0);
  const guests = Number(document.getElementById('guests').value||1);
  const ci = document.getElementById('checkIn').value;
  const co = document.getElementById('checkOut').value;
  if(!ci || !co) return null;
  const nights = Math.max(1, Math.round((new Date(co)-new Date(ci))/(1000*60*60*24)));
  const total = price * guests * nights;
  document.getElementById('sumTour').textContent = opt.textContent;
  document.getElementById('sumPrice').textContent = '$'+price;
  document.getElementById('sumNights').textContent = nights;
  document.getElementById('sumGuests').textContent = guests;
  document.getElementById('sumTotal').textContent = '$'+total.toLocaleString();
  document.getElementById('destination').value = opt.dataset.location || '';
  return {nights,price,total};
}

document.addEventListener('DOMContentLoaded', ()=>{
  if(document.getElementById('tourSelect')) fetchToursForBooking();
  const calcBtn = document.getElementById('calcBtn');
  if(calcBtn) calcBtn.addEventListener('click', ()=> { const r = calcTotalBooking(); document.getElementById('calcStatus').textContent = r ? 'Calculated' : 'Error'; });
  const form = document.getElementById('bookingForm');
  if(form) form.addEventListener('submit', async function(e){ e.preventDefault(); const calc = calcTotalBooking(); if(!calc) return alert('Please complete form and calculate total'); const data = Object.fromEntries(new FormData(this).entries()); data.nights = calc.nights; try{ const res = await fetch('/api/booking', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) }); const j = await res.json(); if(res.ok){ const q = new URLSearchParams({ ref: j.booking.bookingReference, name: j.booking.name, dest: j.booking.destination, checkIn: j.booking.checkIn, checkOut: j.booking.checkOut, guests: j.booking.guests, total: calc.total }); window.location.href = '/booking-confirmation?' + q.toString(); } else { alert('Booking failed: '+(j.error||'unknown')); } }catch(err){ alert('Network error'); } }); 
});
