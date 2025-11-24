// Simple Student Help Desk - localStorage powered
const form = document.getElementById('ticketForm');
const ticketsList = document.getElementById('ticketsList');
const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const clearBtn = document.getElementById('clearBtn');

let tickets = JSON.parse(localStorage.getItem('tickets') || '[]');

function save() {
  localStorage.setItem('tickets', JSON.stringify(tickets));
}

function uid() {
  return 't_' + Date.now() + '_' + Math.floor(Math.random()*1000);
}

function render() {
  const q = (searchInput.value || '').toLowerCase();
  const status = filterStatus.value;
  const priority = filterPriority.value;

  ticketsList.innerHTML = '';
  const filtered = tickets.filter(t => {
    if(status !== 'All' && t.status !== status) return false;
    if(priority !== 'All' && t.priority !== priority) return false;
    if(q) {
      return t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    }
    return true;
  }).sort((a,b) => {
    // high priority first, then newest
    const pOrder = {High: 0, Normal: 1, Low: 2};
    if(pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
    return b.created - a.created;
  });

  if(filtered.length === 0) {
    ticketsList.innerHTML = '<p style="color:#6b7280">No tickets found.</p>';
    return;
  }

  filtered.forEach(t => {
    const wrap = document.createElement('div');
    wrap.className = 'ticket';
    wrap.innerHTML = `
      <div style="flex:1">
        <h3>${escapeHtml(t.subject)}</h3>
        <div class="meta">By ${escapeHtml(t.name)} • ${new Date(t.created).toLocaleString()} • <strong>${escapeHtml(t.priority)}</strong></div>
        <p style="margin-top:8px">${escapeHtml(t.description)}</p>
      </div>
      <div class="actions">
        <div class="meta">${escapeHtml(t.email)}</div>
        <div style="margin-top:8px">
          <div class="badge ${t.status === 'Open' ? 'open' : 'resolved'}">${t.status}</div>
        </div>
        <div style="margin-top:8px">
          ${t.status === 'Open' ? `<button class="small-btn resolve" data-id="${t.id}">Mark Resolved</button>` : ''}
          <button class="small-btn delete" data-id="${t.id}">Delete</button>
        </div>
      </div>
    `;
    ticketsList.appendChild(wrap);
  });

  // attach events
  document.querySelectorAll('.small-btn.resolve').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-id');
      const idx = tickets.findIndex(x => x.id === id);
      if(idx >= 0) {
        tickets[idx].status = 'Resolved';
        save();
        render();
      }
    }
  });
  document.querySelectorAll('.small-btn.delete').forEach(b => {
    b.onclick = () => {
      const id = b.getAttribute('data-id');
      if(confirm('Delete this ticket?')) {
        tickets = tickets.filter(x => x.id !== id);
        save();
        render();
      }
    }
  });
}

form.onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const description = document.getElementById('description').value.trim();
  const priority = document.getElementById('priority').value;

  if(!name || !email || !subject || !description) {
    alert('Please fill all fields.');
    return;
  }

  const ticket = {
    id: uid(),
    name, email, subject, description, priority,
    status: 'Open',
    created: Date.now()
  };
  tickets.push(ticket);
  save();
  form.reset();
  render();
};

searchInput.oninput = render;
filterStatus.onchange = render;
filterPriority.onchange = render;
clearBtn.onclick = () => {
  if(confirm('Clear ALL tickets from this browser?')) {
    tickets = [];
    save();
    render();
  }
};

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]});
}

// initial render
render();