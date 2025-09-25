
// admin.js - fetch bookings and update status
async function fetchBookingsAdmin(){
  const res = await fetch('/api/bookings');
  if(!res.ok){ alert('Unauthorized'); location.href='/admin-login'; return []; }
  return await res.json();
}
function renderBookings(rows){
  const tbody = document.querySelector('#bookingsTable tbody');
  tbody.innerHTML='';
  rows.forEach(b=>{
    const tr = document.createElement('tr');
    const statusClass = b.status==='Approved' ? 'approved' : (b.status==='Cancelled' ? 'cancelled' : 'pending');
    tr.innerHTML = `<td>${b.bookingReference}</td><td>${b.name}</td><td>${b.email}</td><td>${b.destination}</td><td>${b.checkIn} → ${b.checkOut}</td><td>${b.guests}</td><td><span class="badge ${statusClass.toLowerCase()}">${b.status}</span></td><td><button class="btn primary" data-id="${b.id}" data-action="approve">Approve</button> <button class="btn danger" data-id="${b.id}" data-action="cancel">Cancel</button></td>`;
    tbody.appendChild(tr);
  });
}
async function loadAdmin(){
  const rows = await fetchBookingsAdmin();
  const q = document.getElementById('search').value.toLowerCase();
  const status = document.getElementById('filterStatus').value;
  let filtered = rows;
  if(q) filtered = filtered.filter(r => (r.name + ' ' + r.destination).toLowerCase().includes(q));
  if(status) filtered = filtered.filter(r => r.status === status);
  renderBookings(filtered);
}
document.addEventListener('DOMContentLoaded', ()=>{
  const refresh = document.getElementById('refresh');
  if(refresh) refresh.addEventListener('click', loadAdmin);
  const search = document.getElementById('search');
  if(search) search.addEventListener('input', loadAdmin);
  const filter = document.getElementById('filterStatus');
  if(filter) filter.addEventListener('change', loadAdmin);
  const tbody = document.querySelector('#bookingsTable tbody');
  if(tbody) tbody.addEventListener('click', async (e)=>{
    if(e.target.tagName !== 'BUTTON') return;
    const id = e.target.dataset.id; const action = e.target.dataset.action;
    const status = action === 'approve' ? 'Approved' : 'Cancelled';
    if(!confirm('Change status to '+status+'?')) return;
    const res = await fetch('/api/bookings/'+id+'/status', { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ status }) });
    if(res.ok) loadAdmin(); else alert('Failed to update');
  });
  const logout = document.getElementById('logoutBtn');
  if(logout) logout.addEventListener('click', async ()=>{ await fetch('/api/admin-logout',{method:'POST'}); location.href='/'; });
  loadAdmin();
});
