// ==================== CONFIGURATION ====================
const API_URL = "api.php";
let annonces = [];
let currentUser = null;
let map = null;
let markers = [];

const cityCoords = {
    'Alger': [36.7538, 3.0588],
    'Oran': [35.6969, -0.6331],
    'Tizi Ouzou': [36.7068, 4.0459],
    'Bejaia': [36.7558, 5.0843]
};

// ==================== NAVIGATION ====================
function scrollToHome() {
    document.getElementById('home').scrollIntoView({ behavior: 'smooth', block: 'start' });
    chargerAnnonces();
    document.getElementById('catalogue-title').innerText = 'Nos Biens Récents';
    document.getElementById('search-category').value = '';
    document.getElementById('search-typology').value = '';
    document.getElementById('search-city').value = '';
    closeMenu();
}

function scrollToVentes() {
    const filtered = annonces.filter(a => a.categorie === 'vente');
    afficherAnnonces(filtered);
    document.getElementById('catalogue-title').innerText = 'Nos Biens à Vendre';
    document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    closeMenu();
}

function scrollToLocations() {
    const filtered = annonces.filter(a => a.categorie === 'location');
    afficherAnnonces(filtered);
    document.getElementById('catalogue-title').innerText = 'Nos Biens à Louer';
    document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    closeMenu();
}

function scrollToContact() {
    document.getElementById('contact-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    closeMenu();
}

function closeMenu() {
    const navbar = document.getElementById('navbar');
    if (navbar) navbar.classList.remove('active');
}

function toggleMenu() {
    document.getElementById('navbar').classList.toggle('active');
}

// ==================== ANNONCES ====================
async function chargerAnnonces() {
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        annonces = data.map(a => ({
            id: a.id,
            categorie: a.categorie,
            typology: a.typology,
            ville: a.ville,
            prix: parseInt(a.prix).toLocaleString('fr-FR') + (a.categorie === 'location' ? ' DA/mois' : ' DA'),
            prix_raw: parseInt(a.prix),
            pieces: a.pieces,
            surface: a.surface,
            image: a.image,
            description: a.description
        }));
        afficherAnnonces(annonces);
        initMap();
    } catch(e) {
        console.error('Erreur:', e);
        showToast('Erreur de chargement');
    }
}

function afficherAnnonces(liste) {
    const container = document.getElementById('listings-container');
    if (!container) return;
    container.innerHTML = '';
    if (liste.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:2rem;">Aucun bien disponible</p>';
        return;
    }
    liste.forEach(a => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-img">
                <img src="${a.image}" onerror="this.src='https://placehold.co/600x400/0A332F/D4B275?text=Smart+Immo'">
                <div class="badge ${a.categorie === 'vente' ? 'badge-vente' : 'badge-loc'}">${a.categorie === 'vente' ? 'VENTE' : 'LOCATION'}</div>
            </div>
            <div class="card-body">
                <div class="card-price">${a.prix}</div>
                <div class="card-loc"><i class="fa-solid fa-location-dot"></i> ${a.ville}</div>
                <div class="card-meta">
                    <span><i class="fa-regular fa-building"></i> ${a.typology}</span>
                    <span><i class="fa-regular fa-square"></i> ${a.surface} m²</span>
                    <span><i class="fa-regular fa-bed"></i> ${a.pieces} p.</span>
                </div>
                <button class="btn btn-primary" onclick='ouvrirDetails(${JSON.stringify(a).replace(/'/g, "\\'")})'>Voir les détails</button>
            </div>
        `;
        container.appendChild(card);
    });
    if (map) updateMapMarkers(liste);
}

function ouvrirDetails(annonce) {
    const a = typeof annonce === 'string' ? JSON.parse(annonce) : annonce;
    if (!a) return;
    document.getElementById('detail-title').innerText = a.typology;
    document.getElementById('detail-img').src = a.image;
    document.getElementById('detail-description').innerHTML = a.description || 'Aucune description';
    document.getElementById('visite-bien-id').value = a.id;
    document.getElementById('detail-specs').innerHTML = `
        <span><i class="fa-solid fa-tag"></i> ${a.categorie === 'vente' ? 'Vente' : 'Location'}</span> | 
        <span><i class="fa-solid fa-location-dot"></i> ${a.ville}</span> | 
        <span><i class="fa-solid fa-coins"></i> ${a.prix}</span> | 
        <span><i class="fa-regular fa-square"></i> ${a.surface} m²</span> | 
        <span><i class="fa-regular fa-bed"></i> ${a.pieces} pièces</span>
    `;
    openModal('details');
}

function ouvrirDetailsCarte(id) {
    const annonce = annonces.find(a => a.id === id);
    if (annonce) ouvrirDetails(annonce);
}

// ==================== MODALES ====================
function openModal(type) {
    const modal = document.getElementById(`modal-${type}`);
    if (modal) modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    closeMenu();
}

function closeModal(type) {
    const modal = document.getElementById(`modal-${type}`);
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function switchModal(from, to) {
    closeModal(from);
    openModal(to);
}

// ==================== AUTHENTIFICATION ====================
document.getElementById('form-register')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwd = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    if (pwd !== confirm) {
        showToast('Les mots de passe ne correspondent pas');
        return;
    }
    try {
        const res = await fetch(`${API_URL}?action=register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('reg-username').value,
                email: document.getElementById('reg-email').value,
                password: pwd
            })
        });
        const data = await res.json();
        if (data.success) {
            showToast('Inscription réussie !');
            closeModal('register');
            openModal('login');
            document.getElementById('form-register').reset();
        } else {
            showToast(data.message || 'Erreur');
        }
    } catch(e) {
        showToast('Erreur de connexion');
    }
});

document.getElementById('form-login')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}?action=login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: document.getElementById('login-username').value,
                password: document.getElementById('login-password').value
            })
        });
        const data = await res.json();
        if (data.success) {
            currentUser = { username: data.username, email: data.email };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            document.getElementById('auth-guest-buttons').style.display = 'none';
            document.getElementById('auth-user-buttons').style.display = 'flex';
            closeModal('login');
            showToast(`Bienvenue ${data.username}`);
            chargerAnnonces();
            document.getElementById('form-login').reset();
        } else {
            showToast('Identifiants incorrects');
        }
    } catch(e) {
        showToast('Erreur de connexion');
    }
});

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('auth-guest-buttons').style.display = 'flex';
    document.getElementById('auth-user-buttons').style.display = 'none';
    chargerAnnonces();
    showToast('Déconnecté');
}

// ==================== PUBLICATION ====================
document.getElementById('form-publish')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) {
        showToast('Connectez-vous d\'abord');
        return;
    }
    const file = document.getElementById('pub-image-file').files[0];
    if (!file) {
        showToast('Choisissez une image');
        return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
        const data = {
            categorie: document.getElementById('pub-category').value,
            typology: document.getElementById('pub-typology').value,
            ville: document.getElementById('pub-city').value,
            prix: parseInt(document.getElementById('pub-price').value),
            pieces: parseInt(document.getElementById('pub-rooms').value),
            surface: parseInt(document.getElementById('pub-area').value),
            image: reader.result,
            description: document.getElementById('pub-description').value
        };
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        showToast('Bien publié !');
        closeModal('publish');
        chargerAnnonces();
        document.getElementById('form-publish').reset();
    };
    reader.readAsDataURL(file);
});

// ==================== RECHERCHE ====================
function handleSearch() {
    const ville = document.getElementById('search-city').value;
    const categorie = document.getElementById('search-category').value;
    const typology = document.getElementById('search-typology').value;
    let results = annonces;
    if (ville) results = results.filter(a => a.ville === ville);
    if (categorie) results = results.filter(a => a.categorie === categorie);
    if (typology) results = results.filter(a => a.typology === typology);
    afficherAnnonces(results);
    const count = results.length;
    document.getElementById('catalogue-title').innerText = count > 0 ? `${count} bien${count > 1 ? 's' : ''} trouvé${count > 1 ? 's' : ''}` : 'Aucun bien trouvé';
    document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==================== CONTACT ====================
document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}?action=message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nom: document.getElementById('contact-name').value,
                email: document.getElementById('contact-email').value,
                message: document.getElementById('contact-message').value
            })
        });
        const data = await res.json();
        if (data.success) {
            showToast('Message envoyé !');
            e.target.reset();
        } else {
            showToast('Erreur lors de l\'envoi');
        }
    } catch(e) {
        showToast('Erreur de connexion');
    }
});

// ==================== VISITE ====================
document.getElementById('form-visite')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API_URL}?action=visite`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_nom: document.getElementById('visite-nom').value,
                bien_id: document.getElementById('visite-bien-id').value,
                date_visite: document.getElementById('visite-date').value
            })
        });
        const data = await res.json();
        if (data.success) {
            showToast('Demande de visite envoyée !');
            closeModal('details');
            e.target.reset();
        } else {
            showToast('Erreur lors de l\'envoi');
        }
    } catch(e) {
        showToast('Erreur de connexion');
    }
});

// ==================== CARTE ====================
function initMap() {
    if (map) return;
    const mapElement = document.getElementById('map');
    if (!mapElement) return;
    map = L.map('map').setView([36.5, 3.0], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 5
    }).addTo(map);
    if (annonces.length > 0) updateMapMarkers(annonces);
}

function updateMapMarkers(liste) {
    if (!map) return;
    markers.forEach(m => map.removeLayer(m));
    markers = [];
    if (!liste || liste.length === 0) return;
    liste.forEach(annonce => {
        const pos = cityCoords[annonce.ville];
        if (pos) {
            const marker = L.marker(pos).addTo(map);
            const popupDiv = document.createElement('div');
            popupDiv.innerHTML = `
                <img src="${annonce.image}" style="width:100%; height:100px; object-fit:cover; border-radius:8px; margin-bottom:8px;" onerror="this.src='https://placehold.co/400x200/0A332F/D4B275?text=Smart+Immo'">
                <h3 style="color:#D4B275; margin:5px 0;">${annonce.typology}</h3>
                <p><i class="fa-solid fa-location-dot"></i> ${annonce.ville}</p>
                <p style="color:#D4B275; font-weight:bold;">${annonce.prix}</p>
                <button onclick="ouvrirDetailsCarte(${annonce.id})" style="width:100%; padding:5px; background:#D4B275; color:#000; border:none; border-radius:5px; cursor:pointer;">Voir</button>
            `;
            marker.bindPopup(popupDiv.innerHTML);
            markers.push(marker);
        }
    });
}

function filterMapByCategory() {
    const filter = document.getElementById('mapFilter').value;
    const filtered = filter === 'all' ? annonces : annonces.filter(a => a.categorie === filter);
    updateMapMarkers(filtered);
}

function resetMapView() {
    if (map) map.setView([36.5, 3.0], 6);
}

// ==================== UTILITAIRES ====================
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.style.opacity = '1';
    setTimeout(() => toast.style.opacity = '0', 3000);
}

// ==================== INITIALISATION ====================
document.addEventListener('DOMContentLoaded', () => {
    chargerAnnonces();
    const saved = localStorage.getItem('currentUser');
    if (saved) {
        try {
            currentUser = JSON.parse(saved);
            document.getElementById('auth-guest-buttons').style.display = 'none';
            document.getElementById('auth-user-buttons').style.display = 'flex';
        } catch(e) {}
    }
    document.querySelectorAll('.modal-bg').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });
    });
});
