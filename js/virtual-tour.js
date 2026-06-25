/*
  virtual-tour.js - Panoramic dragging & hotspot interaction
  Langlang App Prototype
*/

document.addEventListener("DOMContentLoaded", function() {
  initVirtualTour();
});

function initVirtualTour() {
  const urlParams = new URLSearchParams(window.location.search);
  const destId = urlParams.get("id") || "cikaso";
  
  const dest = window.LanglangData.getDestinationById(destId);
  if (!dest) {
    window.location.href = "explore.html";
    return;
  }

  // Populate Panel Info
  document.getElementById("vt-dest-name").textContent = dest.name;
  document.getElementById("vt-dest-loc").querySelector("span").textContent = dest.location;
  document.getElementById("vt-panel-temp").textContent = `${dest.weather.temp}°C`;
  document.getElementById("vt-order-ticket-btn").href = `destination.html?id=${dest.id}`;

  // DOM Elements
  const dragArea = document.getElementById("vt-drag-area");
  const canvas = document.getElementById("vt-canvas");
  const bgLayer = document.getElementById("vt-bg-layer");
  const thumbsContainer = document.getElementById("vt-scenes-thumbs");
  const tutorial = document.getElementById("vt-tutorial");
  
  // Tooltip
  const tooltip = document.getElementById("vt-tooltip");
  const tooltipTitle = document.getElementById("vt-tooltip-title");
  const tooltipDesc = document.getElementById("vt-tooltip-desc");
  const tooltipClose = document.getElementById("vt-tooltip-close");

  // Scene Definitions & Hotspots Mock Data (specific to scene types)
  const sceneHotspots = {
    // 1. Entrance scene
    entrance: [
      { left: 25, top: 40, icon: "📋", title: "Papan Informasi Tiket", desc: "Harga tiket resmi masuk Curug Cikaso adalah Rp15.000 per orang. Tercatat digital bebas calo!" },
      { left: 55, top: 55, icon: "⛵", title: "Dermaga Sampan", desc: "Titik sewa perahu tradisional menyusuri Sungai Cikaso. Biaya perahu Rp65.000 pulang-pergi untuk maksimal 10 orang." },
      { left: 80, top: 45, icon: "🌳", title: "Pohon Kiara Purba", desc: "Pohon Kiara raksasa berusia ratusan tahun yang menaungi dermaga masuk, habitat burung pipit lokal." }
    ],
    // 2. River scene
    river: [
      { left: 30, top: 60, icon: "🛶", title: "Sewa Perahu Tradisional", desc: "Sampan kayu bertenaga mesin tempel dikemudikan oleh nelayan lokal bersertifikat keamanan Langlang." },
      { left: 65, top: 30, icon: "🦅", title: "Elang Bondol Jawa", desc: "Elang Bondol (Haliastur indus) terlihat terbang rendah berburu ikan sungai. Dilindungi ketat oleh peraturan desa." },
      { left: 85, top: 50, icon: "🌿", title: "Tanaman Pakis Hias", desc: "Vegetasi liar tebing sungai didominasi tumbuhan paku purba yang menjaga kelembapan tanah tebing." }
    ],
    // 3. Waterfall scene (Curug Cikaso Main)
    waterfall: [
      { left: 20, top: 65, icon: "🏊", title: "Batas Berenang Aman", desc: "Kolam toska dangkal di pinggir tebing aman untuk bermain air. Dilarang berenang mendekati pancuran utama!" },
      { left: 50, top: 35, icon: "💦", title: "Tiga Curug Sejajar", desc: "Aliran Curug Asepan (kiri), Curug Meong (tengah), dan Curug Cikaso (kanan) menjulang setinggi 80 meter." },
      { left: 75, top: 58, icon: "🗑️", title: "Smart Eco-Bin", desc: "Tempat sampah IoT Langlang. Scan botol plastik Anda di sini untuk ditukar dengan 25 Koin Poin Traveler!" }
    ],
    // 4. Picnic scene
    picnic: [
      { left: 35, top: 62, icon: "⛺", title: "Camping Area", desc: "Lahan datar berumput hijau untuk mendirikan tenda dome kapasitas 4 orang. Lokasi terbaik mendengar gemuruh air terjun malam hari." },
      { left: 70, top: 50, icon: "🥥", title: "Warung Es Kelapa Muda", desc: "Dikelola oleh Ibu Minah, menyajikan kelapa muda segar langsung dari pohon kelapa kebun desa Cikaso seharga Rp10.000." },
      { left: 88, top: 48, icon: "🚽", title: "Fasilitas Toilet Langlang Care", desc: "Pembangunan bilik sanitasi higienis baru yang didanai dari program donasi Langlang Care." }
    ],
    // Fallback/Generic Scenes
    pier: [
      { left: 30, top: 50, icon: "📍", title: "Dermaga Samosir", desc: "Pintu masuk utama Samosir sisi Barat. Melayani penyeberangan kano wisata." }
    ],
    hill: [
      { left: 50, top: 40, icon: "⛰️", title: "Puncak Holbung", desc: "Garis sabuk perbukitan hijau menghadap langsung ke kaldera raksasa." }
    ],
    shore: [
      { left: 45, top: 60, icon: "🐠", title: "Biota Danau Toba", desc: "Habitat ikan mas pora lokal khas danau vulkanik." }
    ],
    platform: [
      { left: 50, top: 45, icon: "🌲", title: "Hutan Pinus Djuanda", desc: "Paru-paru kota Bandung memproduksi oksigen bersih dan meredam kebisingan." }
    ],
    forest: [
      { left: 35, top: 50, icon: "🐦", title: "Burung Kutilang Hutan", desc: "Suara kicauannya menemani pendakian sepanjang tebing pagi hari." }
    ],
    peak: [
      { left: 50, top: 35, icon: "🌅", title: "Puncak Khatulistiwa", desc: "Pemandangan matahari terbit dengan sudut pandang 360 derajat." }
    ],
    cottage: [
      { left: 40, top: 55, icon: "🏡", title: "Water Cottage", desc: "Cottage terapung ramah lingkungan menggunakan struktur kayu besi Maluku." }
    ],
    coral: [
      { left: 50, top: 65, icon: "🪸", title: "Sarang Karang Sawai", desc: "Terumbu karang lunak jenis Acropora yang tumbuh sehat bebas polusi kapal." }
    ],
    viewpoint: [
      { left: 50, top: 40, icon: "💧", title: "Sipiso-piso Vertikal", desc: "Air terjun jatuh bebas setinggi 120 meter menembus lapisan bebatuan andesit purba." }
    ],
    bottom: [
      { left: 45, top: 65, icon: "⚠️", title: "Zona Angin Kencang", desc: "Hembusan angin kencang membawa uap air dingin tebal, pastikan kamera terlindung." }
    ],
    gate: [
      { left: 50, top: 45, icon: "⛩️", title: "Angkul-angkul Adat", desc: "Pintu gerbang tradisional khas arsitektur Bali seragam terbuat dari tanah liat." }
    ],
    street: [
      { left: 40, top: 55, icon: "🧹", title: "Sistem Pengolahan Sampah", desc: "Setiap hari warga menyapu area pekarangan secara sukarela demi melestarikan status desa terbersih." }
    ],
    bamboo: [
      { left: 50, top: 40, icon: "🎋", title: "Konservasi Bambu", desc: "Lahan bambu seluas 45 hektar yang disakralkan untuk menjaga resapan mata air bawah tanah." }
    ],
    canyon: [
      { left: 45, top: 50, icon: "🧗", title: "Tebing Harau", desc: "Tebing vertikal raksasa favorit pemanjat tebing pemula maupun profesional dari mancanegara." }
    ],
    ricefield: [
      { left: 50, top: 60, icon: "🌾", title: "Pertanian Organik", desc: "Sawah lembah yang memanfaatkan irigasi alami limpahan air terjun tebing." }
    ],
    beach: [
      { left: 35, top: 55, icon: "🥥", title: "Pantai Hundano", desc: "Pantai berpasir putih bersih dengan lambaian nyiur kelapa yang teduh." }
    ],
    reef: [
      { left: 50, top: 60, icon: "🐢", title: "Penyu Hijau", desc: "Lokasi konservasi sarang penyu hijau bertelur secara alami." }
    ],
    paltuding: [
      { left: 50, top: 50, icon: "⛺", title: "Pos Kehutanan Paltuding", desc: "Gerbang tiket pendakian dan tempat menyewa pemandu lokal Kawah Ijen." }
    ],
    bluefire: [
      { left: 48, top: 40, icon: "🔥", title: "Reaksi Gas Belerang", desc: "Gas belerang bersuhu 600°C terbakar saat bersentuhan dengan udara, menghasilkan lidah api biru." }
    ],
    crater: [
      { left: 50, top: 55, icon: "🧪", title: "Danau Asam Pekat", desc: "Air kawah bersuhu hangat dengan keasaman mendekati pH 0, mampu melarutkan logam secara cepat." }
    ],
    jungle: [
      { left: 40, top: 50, icon: "🎒", title: "Tracking Hutan Lembab", desc: "Jalur setapak berbatu menembus hutan tropis pegunungan NTT." }
    ],
    village: [
      { left: 50, top: 45, icon: "🛖", title: "Rumah Mbaru Niang", desc: "Struktur atap rumbia melingkar 5 tingkat. Tiap tingkat memiliki fungsi adat sakral yang berbeda." }
    ],
    cave_entrance: [
      { left: 50, top: 55, icon: "🦇", title: "Koloni Kelelawar Gua", desc: "Ratusan kelelawar pemakan serangga bergelantungan di atap gua masuk." }
    ],
    stalactite: [
      { left: 48, top: 38, icon: "💎", title: "Stalaktit Soko Guru", desc: "Stalaktit terbesar di Gua Pindul yang menyatukan atap dengan dasar gua, berusia ribuan tahun." }
    ]
  };

  // 1. Render Scene Selector Thumbnails
  let currentSceneIndex = 0;
  const scenes = dest.virtualTourScenes || [
    { id: "waterfall", name: "Titik Utama", bgGradient: "linear-gradient(135deg, #1b6b3a, #6fcf3d)" }
  ];

  function renderThumbnails() {
    thumbsContainer.innerHTML = "";
    scenes.forEach((sc, index) => {
      const btn = document.createElement("button");
      btn.className = `scene-thumb ${index === 0 ? 'active' : ''}`;
      btn.setAttribute("data-scene-id", sc.id);
      btn.textContent = sc.name;
      
      btn.addEventListener("click", () => {
        // Remove active class
        thumbsContainer.querySelectorAll(".scene-thumb").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        currentSceneIndex = index;
        loadScene(sc);
      });

      thumbsContainer.appendChild(btn);
    });
  }

  // 2. Load Scene Canvas & Hotspots
  function loadScene(scene) {
    // Fade out canvas background
    canvas.style.opacity = "0.3";
    
    setTimeout(() => {
      // Set background gradient
      bgLayer.style.background = scene.bgGradient;
      bgLayer.innerHTML = ""; // Clear old elements

      // Add a landscape simulator title in center
      const titleSpan = document.createElement("div");
      titleSpan.style.cssText = "font-family: var(--font-accent); font-size: 5rem; color: rgba(255,255,255,0.05); text-align: center; user-select: none; pointer-events: none;";
      titleSpan.textContent = scene.name;
      bgLayer.appendChild(titleSpan);

      // Inject Hotspots
      const spots = sceneHotspots[scene.id] || [];
      spots.forEach(sp => {
        const spot = document.createElement("div");
        spot.className = "vt-hotspot";
        spot.style.left = `${sp.left}%`;
        spot.style.top = `${sp.top}%`;
        spot.innerHTML = `
          <div class="pulse-ring-element"></div>
          <span style="font-size: 1.15rem; z-index: 2; line-height: 1;">${sp.icon}</span>
        `;

        // Click on hotspot show tooltip
        spot.addEventListener("click", (e) => {
          e.stopPropagation(); // Stop drag trigger
          
          tooltipTitle.textContent = sp.title;
          tooltipDesc.textContent = sp.desc;
          
          // Position tooltip relative to dragArea
          const rect = dragArea.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickY = e.clientY - rect.top;
          
          tooltip.style.left = `${Math.min(clickX, rect.width - 250)}px`;
          tooltip.style.top = `${Math.min(clickY, rect.height - 180)}px`;
          tooltip.style.display = "block";
          
          window.showToast(`Info dibuka: ${sp.title}`, "info");
        });

        bgLayer.appendChild(spot);
      });

      // Fade canvas back in
      canvas.style.opacity = "1";
    }, 150);
  }

  // Close Tooltip
  tooltipClose.addEventListener("click", (e) => {
    e.stopPropagation();
    tooltip.style.display = "none";
  });

  // 3. Drag Viewport Interaction
  let isDragging = false;
  let startX = 0;
  let currentTranslateX = -33; // Centered percentage (canvas is 300% width, viewport is 100%, center is -100px relative to left, so -33% overall)
  let initialTranslateX = -33;

  function handleStart(e) {
    isDragging = true;
    startX = e.clientX || e.touches[0].clientX;
    initialTranslateX = currentTranslateX;
    tooltip.style.display = "none"; // Hide tooltip on drag
    
    // Fade out tutorial overlay on interaction
    if (tutorial && tutorial.style.opacity !== "0") {
      tutorial.style.opacity = "0";
      setTimeout(() => {
        tutorial.style.display = "none";
      }, 800);
    }
  }

  function handleMove(e) {
    if (!isDragging) return;
    const x = e.clientX || e.touches[0].clientX;
    const deltaX = x - startX;
    
    // Scale deltaX to percentage of viewer width
    const percentage = (deltaX / dragArea.clientWidth) * 100;
    
    // New translation
    let newTranslate = initialTranslateX + percentage;
    
    // Restrict drag boundaries (canvas is 300% width. Visual offset should stay within viewport.
    // Left boundary: -66.6% (showing right end)
    // Right boundary: 0% (showing left end)
    if (newTranslate > 0) newTranslate = 0;
    if (newTranslate < -66.6) newTranslate = -66.6;

    currentTranslateX = newTranslate;
    canvas.style.transform = `translateX(${currentTranslateX}%)`;
  }

  function handleEnd() {
    isDragging = false;
  }

  // Mouse Listeners
  dragArea.addEventListener("mousedown", handleStart);
  window.addEventListener("mousemove", handleMove);
  window.addEventListener("mouseup", handleEnd);

  // Touch Listeners
  dragArea.addEventListener("touchstart", handleStart);
  window.addEventListener("touchmove", handleMove);
  window.addEventListener("touchend", handleEnd);

  // Auto-fade tutorial after 4 seconds if no interaction
  setTimeout(() => {
    if (tutorial && tutorial.style.opacity !== "0") {
      tutorial.style.opacity = "0";
      setTimeout(() => {
        tutorial.style.display = "none";
      }, 800);
    }
  }, 4000);

  // Init Actions
  renderThumbnails();
  loadScene(scenes[0]);
}
