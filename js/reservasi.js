const currentUser = JSON.parse(localStorage.getItem(DB_KEYS.CURRENT_USER));
if (!currentUser) {
  window.location.href = 'login.html';
}

function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

document.getElementById('user-badge').innerHTML = `<i data-lucide="user" class="w-3.5 h-3.5 text-[#A85334]"></i><span>${currentUser.nama}</span>`;

(function setDefaultDateTime() {
  const now = new Date(Date.now() + 30 * 60000);
  const tzOffset = now.getTimezoneOffset() * 60000;
  document.getElementById('rsv-waktu').value = new Date(now - tzOffset).toISOString().slice(0, 16);
})();

// Master Daftar Meja Bistro (Kapasitas terintegrasi per meja)
const BISTRO_TABLES = [
  {
    value: 'Meja 01 (Indoor - 2 Orang)',
    label: 'Meja 01',
    zone: 'Indoor Bar',
    icon: 'coffee',
    kapasitas: 2,
    desc: '2 Kursi • Dekat Coffee Bar'
  },
  {
    value: 'Meja 02 (Indoor - 4 Orang)',
    label: 'Meja 02',
    zone: 'Main Hall',
    icon: 'laptop',
    kapasitas: 4,
    desc: '4 Kursi • AC & Stop Kontak'
  },
  {
    value: 'Meja 03 (VIP Sofa - 6 Orang)',
    label: 'Meja 03 VIP',
    zone: 'Private Sofa',
    icon: 'crown',
    kapasitas: 6,
    desc: '6 Kursi • Ruang Tenang'
  },
  {
    value: 'Meja 04 (Outdoor - 4 Orang)',
    label: 'Meja 04',
    zone: 'Garden',
    icon: 'trees',
    kapasitas: 4,
    desc: '4 Kursi • Taman Terbuka'
  }
];

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bg = type === 'warning' ? 'bg-[#7A351E] border-[#A85334]' : 'bg-[#1C1917] border-white/15';
  const icon = type === 'warning' ? 'alert-circle' : 'check-circle-2';

  toast.className = `${bg} border text-[#F9F6F0] text-xs font-medium px-4 py-3 rounded-full shadow-xl flex items-center gap-2.5 transition-all duration-300`;
  toast.innerHTML = `<i data-lucide="${icon}" class="w-4 h-4 text-[#E6A188] shrink-0"></i><span>${message}</span>`;
  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function logoutUser() {
  localStorage.removeItem(DB_KEYS.CURRENT_USER);
  window.location.href = 'index.html';
}

let selectedTableValue = '';

function getActiveReservations() {
  return getData(DB_KEYS.RESERVATIONS).filter(
    r => r.status === 'Menunggu ACC' || r.status === 'Disetujui'
  );
}

function renderTableGrid() {
  const activeRsv = getActiveReservations();
  const userActiveRsv = activeRsv.find(r => r.pemesan === currentUser.nama);
  const grid = document.getElementById('table-cards-grid');
  const submitBtn = document.querySelector('#form-reservasi button[type="submit"]');
  const waktuInput = document.getElementById('rsv-waktu');

  if (userActiveRsv) {
    selectedTableValue = userActiveRsv.meja;
  } else {
    const isStillAvailable = selectedTableValue && !activeRsv.some(r => r.meja === selectedTableValue);
    if (!isStillAvailable) {
      const firstFree = BISTRO_TABLES.find(t => !activeRsv.some(r => r.meja === t.value));
      selectedTableValue = firstFree ? firstFree.value : '';
    }
  }

  document.getElementById('rsv-meja').value = selectedTableValue;

  grid.innerHTML = BISTRO_TABLES.map(t => {
    const occupiedBy = activeRsv.find(r => r.meja === t.value);
    const isMine = occupiedBy && occupiedBy.pemesan === currentUser.nama;
    const isOccupiedByOther = occupiedBy && !isMine;
    const isSelected = selectedTableValue === t.value;

    // 1. Meja dipakai pelanggan lain
    if (isOccupiedByOther) {
      return `
        <div class="border border-[#E7E0D6] bg-[#EFECE6]/70 rounded-2xl p-4 text-left opacity-65 cursor-not-allowed select-none space-y-2.5">
          <div class="flex justify-between items-start">
            <div class="w-8 h-8 rounded-xl bg-white/80 text-[#78716C] flex items-center justify-center">
              <i data-lucide="${t.icon}" class="w-4 h-4"></i>
            </div>
            <span class="text-[10px] font-bold uppercase tracking-wider bg-[#9E2A2B]/15 text-[#9E2A2B] px-2.5 py-0.5 rounded-full">Terpakai</span>
          </div>
          <div>
            <h3 class="font-serif text-xl font-bold text-[#78716C] line-through">${t.label}</h3>
            <p class="text-[11px] text-[#78716C] mt-0.5">${t.desc}</p>
          </div>
        </div>
      `;
    }

    // 2. Meja sedang dipakai/dipesan oleh user ini sendiri (terkunci otomatis)
    if (isMine) {
      return `
        <div class="border-2 border-[#2F5D46] bg-[#2F5D46]/10 rounded-2xl p-4 text-left cursor-default space-y-2.5">
          <div class="flex justify-between items-start">
            <div class="w-8 h-8 rounded-xl bg-[#2F5D46] text-white flex items-center justify-center">
              <i data-lucide="lock" class="w-4 h-4"></i>
            </div>
            <span class="text-[10px] font-bold uppercase tracking-wider bg-[#2F5D46] text-white px-2.5 py-0.5 rounded-full">Mejaku</span>
          </div>
          <div>
            <h3 class="font-serif text-xl font-bold text-[#1C1917]">${t.label}</h3>
            <p class="text-[11px] text-[#2F5D46] font-semibold mt-0.5">${t.desc}</p>
          </div>
        </div>
      `;
    }

    // 3. User sudah punya meja aktif lain -> meja sisa terkunci
    if (userActiveRsv) {
      return `
        <div class="border border-[#E7E0D6] bg-white/50 rounded-2xl p-4 text-left opacity-45 cursor-not-allowed select-none space-y-2.5">
          <div class="flex justify-between items-start">
            <div class="w-8 h-8 rounded-xl bg-[#F9F6F0] text-[#78716C] flex items-center justify-center">
              <i data-lucide="${t.icon}" class="w-4 h-4"></i>
            </div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#78716C]">${t.zone}</span>
          </div>
          <div>
            <h3 class="font-serif text-xl font-bold text-[#78716C]">${t.label}</h3>
            <p class="text-[11px] text-[#78716C] mt-0.5">${t.desc}</p>
          </div>
        </div>
      `;
    }

    // 4. Meja tersedia dan bisa dipilih
    const activeStyle = isSelected
      ? 'border-2 border-[#A85334] bg-[#F9F6F0] shadow-xs'
      : 'border border-[#E7E0D6] bg-white hover:border-[#A85334]';

    const iconBg = isSelected
      ? 'bg-[#A85334] text-white'
      : 'bg-[#F9F6F0] text-[#57534E]';

    return `
      <button type="button" onclick="selectTableCard('${t.value}')" class="${activeStyle} rounded-2xl p-4 text-left transition cursor-pointer space-y-2.5">
        <div class="flex justify-between items-start">
          <div class="w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center transition-colors">
            <i data-lucide="${t.icon}" class="w-4 h-4"></i>
          </div>
          <span class="text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-[#A85334]' : 'text-[#78716C]'}">${t.zone}</span>
        </div>
        <div>
          <h3 class="font-serif text-xl font-bold text-[#1C1917]">${t.label}</h3>
          <p class="text-[11px] text-[#57534E] mt-0.5">${t.desc}</p>
        </div>
      </button>
    `;
  }).join('');

  if (userActiveRsv) {
    waktuInput.disabled = true;
    submitBtn.disabled = true;
    submitBtn.className = 'w-full bg-[#EFECE6] text-[#78716C] font-semibold py-4 rounded-full text-sm cursor-not-allowed inline-flex items-center justify-center gap-2';
    submitBtn.innerHTML = `<i data-lucide="lock" class="w-4 h-4"></i><span>Terkunci pada ${userActiveRsv.meja.split(' (')[0]} (${userActiveRsv.status})</span>`;
  } else if (!selectedTableValue) {
    waktuInput.disabled = true;
    submitBtn.disabled = true;
    submitBtn.className = 'w-full bg-[#EFECE6] text-[#78716C] font-semibold py-4 rounded-full text-sm cursor-not-allowed inline-flex items-center justify-center gap-2';
    submitBtn.innerHTML = `<span>Semua Meja Sedang Terpakai</span>`;
  } else {
    waktuInput.disabled = false;
    submitBtn.disabled = false;
    submitBtn.className = 'w-full bg-[#1C1917] hover:bg-[#A85334] text-[#F9F6F0] font-semibold py-4 rounded-full text-sm transition cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm';
    submitBtn.innerHTML = `<span>Ajukan Reservasi Meja</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`;
  }

  refreshIcons();
}

function selectTableCard(tableValue) {
  selectedTableValue = tableValue;
  renderTableGrid();
}

document.getElementById('form-reservasi').addEventListener('submit', function(e) {
  e.preventDefault();
  const activeRsv = getActiveReservations();

  if (activeRsv.some(r => r.pemesan === currentUser.nama)) {
    showToast('Kamu sudah memiliki reservasi meja yang aktif.', 'warning');
    return;
  }
  if (!selectedTableValue || activeRsv.some(r => r.meja === selectedTableValue)) {
    showToast('Maaf, meja ini baru saja terpakai oleh pelanggan lain.', 'warning');
    renderTableGrid();
    return;
  }

  const selectedTableObj = BISTRO_TABLES.find(t => t.value === selectedTableValue);
  const reservations = getData(DB_KEYS.RESERVATIONS);
  const newRsv = {
    id: 'RSV-' + Math.floor(10 + Math.random() * 90),
    pemesan: currentUser.nama,
    meja: selectedTableValue,
    waktu: document.getElementById('rsv-waktu').value.replace('T', ' '),
    jumlahOrang: selectedTableObj ? selectedTableObj.kapasitas : 2,
    status: 'Menunggu ACC'
  };

  reservations.unshift(newRsv);
  saveData(DB_KEYS.RESERVATIONS, reservations);

  showToast(`${newRsv.meja.split(' (')[0]} berhasil dipesan & terkunci untukmu.`);
  refreshAll();
});

function renderMyReservations() {
  const myRsv = getData(DB_KEYS.RESERVATIONS).filter(r => r.pemesan === currentUser.nama);
  const container = document.getElementById('my-reservations-list');
  const approvedCta = document.getElementById('approved-cta-card');

  const hasApproved = myRsv.some(r => r.status === 'Disetujui');
  approvedCta.classList.toggle('hidden', !hasApproved);

  if (myRsv.length === 0) {
    container.innerHTML = `<p class="text-xs text-[#78716C] text-center py-6 bg-[#F9F6F0] rounded-2xl">Belum ada pengajuan reservasi meja.</p>`;
  } else {
    container.innerHTML = myRsv.map(r => {
      let badgeClass = 'bg-[#A85334]/15 text-[#A85334]';
      if (r.status === 'Disetujui') badgeClass = 'bg-[#2F5D46]/15 text-[#2F5D46]';
      if (r.status === 'Ditolak') badgeClass = 'bg-[#9E2A2B]/15 text-[#9E2A2B]';
      if (r.status === 'Selesai') badgeClass = 'bg-[#EFECE6] text-[#57534E]';

      const statusLabel = r.status === 'Selesai' ? 'Selesai (Pulang)' : r.status;

      return `
        <div class="border border-[#E7E0D6] rounded-2xl p-4 text-xs bg-[#F9F6F0]/60 space-y-1.5">
          <div class="flex justify-between items-center gap-2">
            <span class="font-bold text-sm text-[#1C1917]">${r.meja}</span>
            <span class="px-2.5 py-0.5 rounded-full font-bold text-[10px] shrink-0 ${badgeClass}">${statusLabel}</span>
          </div>
          <div class="flex items-center gap-3 text-[#78716C] text-[11px]">
            <span class="inline-flex items-center gap-1"><i data-lucide="hash" class="w-3 h-3"></i>${r.id}</span>
            <span class="inline-flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i>${r.waktu}</span>
          </div>
        </div>
      `;
    }).join('');
  }
  refreshIcons();
}

function refreshAll() {
  renderTableGrid();
  renderMyReservations();
}

window.addEventListener('storage', function(e) {
  if (e.key === DB_KEYS.RESERVATIONS) {
    refreshAll();
    showToast('Status ketersediaan meja diperbarui.');
  }
});

refreshAll();