// app.js

// 1. Inisialisasi Peta (Koordinat pusat Jakarta)
const map = L.map('map', {
    zoomControl: false // Mematikan zoom control default agar UI bersih
}).setView([-6.200000, 106.816666], 13);

// 2. Tambahkan Tile Layer (CartoDB Light untuk gaya profesional)
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors © CARTO'
}).addTo(map);

// 3. Ikon Bus Khusus menggunakan CSS & HTML (L.divIcon)
const busIcon = L.divIcon({
    className: 'custom-marker-wrapper',
    html: `
        <div class="marker-pulse"></div>
        <div class="marker-pin">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 6v6"></path>
                <path d="M15 6v6"></path>
                <path d="M2 12h19.6"></path>
                <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"></path>
                <circle cx="7" cy="18" r="2"></circle>
                <circle cx="17" cy="18" r="2"></circle>
            </svg>
        </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
});

// 4. Data Rute Simulasi (Koridor 1: Blok M -> Kota)
const routeData = [
    { name: "Terminal Blok M", coords: [-6.2435, 106.8016] },
    { name: "Masjid Agung", coords: [-6.2346, 106.8041] },
    { name: "Polda Metro Jaya", coords: [-6.2238, 106.8078] },
    { name: "Bendungan Hilir", coords: [-6.2162, 106.8123] },
    { name: "Bundaran HI", coords: [-6.1947, 106.8228] },
    { name: "Sarinah", coords: [-6.1834, 106.8239] },
    { name: "Monumen Nasional", coords: [-6.1754, 106.8271] },
    { name: "Harmoni Sentral", coords: [-6.1643, 106.8242] },
    { name: "Stasiun Kota", coords: [-6.1364, 106.8143] }
];

// Gambar garis rute (Polyline)
const routeLine = L.polyline(routeData.map(s => s.coords), {
    color: '#2563eb', 
    weight: 5,
    opacity: 0.8,
    lineCap: 'round',
    lineJoin: 'round',
    dashArray: '10, 10'
}).addTo(map);

// Paskan tampilan peta
map.fitBounds(routeLine.getBounds(), {
    paddingTopLeft: [340, 50],
    paddingBottomRight: [50, 100]
});

// 5. Setup Armada Simulasi (Banyak Bus)
const armadaBuses = [
    { id: "TJ-0492", speed: 45, currentStep: 0, marker: null },
    { id: "TJ-1102", speed: 52, currentStep: 2, marker: null }, // Bus di depan
    { id: "TJ-0855", speed: 40, currentStep: 4, marker: null },
    { id: "TJ-2201", speed: 48, currentStep: 7, marker: null }  // Bus hampir sampai
];

let activeBusId = armadaBuses[0].id; // Default bus yang dipantau

// Elemen UI
const nameBadgeEl = document.querySelector('.badge-blue');
const speedEl = document.querySelector('.speed-indicator');
const nextStopEl = document.getElementById('next-stop-name');
const progressFillEl = document.querySelector('.progress-fill');

function getNextStopName(step) {
    if (step + 1 < routeData.length) {
        return routeData[step + 1].name;
    }
    return "Tiba di Tujuan Akhir";
}

// Render awal marker armada ke peta
armadaBuses.forEach(bus => {
    bus.marker = L.marker(routeData[bus.currentStep].coords, {icon: busIcon}).addTo(map);
    
    // Popup ketika hover/click marker
    bus.marker.bindPopup(`<b>Bus #${bus.id}</b><br>Menuju: ${getNextStopName(bus.currentStep)}`);
    
    // Logika ketika pengguna mengklik bus di peta
    bus.marker.on('click', () => {
        activeBusId = bus.id;
        updateUIPanel();
    });
});

// Fungsi Update Info UI Panel untuk Bus Aktif (yang sedang di-klik/dipantau)
function updateUIPanel() {
    const activeBus = armadaBuses.find(b => b.id === activeBusId);
    if(!activeBus) return;

    nameBadgeEl.textContent = `Bus #${activeBus.id}`;
    speedEl.textContent = `${activeBus.speed} km/h`;
    
    nextStopEl.textContent = getNextStopName(activeBus.currentStep);
    
    // Update persentase bar
    const progressPercent = (activeBus.currentStep / (routeData.length - 1)) * 100;
    progressFillEl.style.width = `${progressPercent}%`;
}

// Inisialisasi text pertama kali
updateUIPanel();

// 6. Logika Simulasi Pergerakan Semua Bus
function moveBuses() {
    armadaBuses.forEach(bus => {
        bus.currentStep++;
        
        // Loop kembali ke awal rute jika sampai tujuan
        if (bus.currentStep >= routeData.length) {
            bus.currentStep = 0;
            // Variasi kecepatan simulasi acak 35 - 55 km/h
            bus.speed = Math.floor(Math.random() * (55 - 35 + 1) + 35); 
        }
        
        const newPos = routeData[bus.currentStep];
        
        // Pindahkan posisi marker di peta
        bus.marker.setLatLng(newPos.coords);
        bus.marker.getPopup().setContent(`<b>Bus #${bus.id}</b><br>Menuju: ${getNextStopName(bus.currentStep)}`);
    });
    
    // Update live panel (khusus bus yang aktif) setelah semua bergerak
    updateUIPanel();
}

// Jalankan pergerakan setiap 3.5 detik
setInterval(moveBuses, 3500);
