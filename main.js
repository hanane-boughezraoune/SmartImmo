const API_URL = "api.php";
let annonces = [];
let currentUser = null;
let map = null;
let markers = [];

// Coordonnées des villes
const cityCoords = {
    'Alger': [36.7538, 3.0588],
    'Oran': [35.6969, -0.6331],
    'Tizi Ouzou': [36.7068, 4.0459],
    'Bejaia': [36.7558, 5.0843]
};

// Navigation
function scrollToSection(sectionName) {
    const navbar = document.getElementById('navbar');
    if (navbar && navbar.classList.contains('active')) {
        navbar.classList.remove('active');
    }
   
    
    if (sectionName === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        chargerAnnonces();
        const title = document.getElementById('catalogue-title');
        if (title) title.textContent = 'Nos Biens Récents';
        document.getElementById('search-category').value = '';
        document.getElementById('search-typology').value = '';
        document.getElementById('search-city').value = '';
    } 
    else if (sectionName === 'ventes') {
        const filtered = annonces.filter(a => a.categorie === 'vente');
        afficherAnnonces(filtered);
        const title = document.getElementById('catalogue-title');
        if (title) title.textContent = 'Nos Biens à Vendre';
        document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth' });
    }
    else if (sectionName === 'locations') {
        const filtered = annonces.filter(a => a.categorie === 'location');
        afficherAnnonces(filtered);
        const title = document.getElementById('catalogue-title');
        if (title) title.textContent = 'Nos Biens à Louer';
        document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth' });
    }
    else if (sectionName === 'contact') {
        document.getElementById('contact-section').scrollIntoView({ behavior: 'smooth' });
    }
}
// Fonctions de navigation
function scrollToHome() {
    scrollToSection('home');
}

function scrollToVentes() {
    scrollToSection('ventes');
}

function scrollToLocations() {
    scrollToSection('locations');
}

function scrollToContact() {
    scrollToSection('contact');
}

// Chargement des annonces
async function chargerAnnonces() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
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

// Affichage des annonces
function afficherAnnonces(liste) {
    const container = document.getElementById('listings-container');
    if (!container) return;
    container.innerHTML = '';
    
    if (liste.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding: 4rem;">Aucun bien disponible</p>';
        return;
    }
    
    liste.forEach(a => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-img">
                <img src="${a.image}" alt="${a.typology}" onerror="this.src='https://placehold.co/600x400/0A332F/D4B275?text=Smart+Immo'">
                <div class="badge ${a.categorie === 'vente' ? 'badge-vente' : 'badge-loc'}">
                    ${a.categorie === 'vente' ? 'À VENDRE' : 'À LOUER'}
                </div>
            </div>
            <div class="card-body">
                <div class="card-price">${a.prix}</div>
                <div class="card-loc"><i class="fa-solid fa-location-dot"></i> ${a.ville}</div>
                <div class="card-meta">
                    <span><i class="fa-regular fa-building"></i> ${a.typology}</span>
                    <span><i class="fa-regular fa-square"></i> ${a.surface} m²</span>
                    <span><i class="fa-regular fa-bed"></i> ${a.pieces} pièces</span>
                </div>
                <button class="btn btn-primary" style="width: 100%;" onclick='ouvrirDetails(${JSON.stringify(a).replace(/'/g, "\\'")})'>
                    Voir les détails
                </button>
            </div>
        `;
        container.appendChild(card);
    });
    
    if (map) {
        updateMapMarkers(liste);
    }
}

// Ouvrir les détails
function ouvrirDetails(annonce) {
    const a = typeof annonce === 'string' ? JSON.parse(annonce) : annonce;
    if (!a) return;
    
    document.getElementById('detail-title').innerText = a.typology;
    document.getElementById('detail-img').src = a.image;
    document.getElementById('detail-description').innerHTML = a.description || 'Aucune description disponible';
    document.getElementById('visite-bien-id').value = a.id;
    
    const specsDiv = document.getElementById('detail-specs');
    specsDiv.innerHTML = `
        <span><i class="fa-solid fa-tag"></i> ${a.categorie === 'vente' ? 'Vente' : 'Location'}</span>
        <span><i class="fa-solid fa-location-dot"></i> ${a.ville}</span>
        <span><i class="fa-solid fa-coins"></i> ${a.prix}</span>
        <span><i class="fa-regular fa-square"></i> ${a.surface} m²</span>
        <span><i class="fa-regular fa-bed"></i> ${a.pieces} pièces</span>
    `;
    
    openModal('details');
}

// Ouvrir détails depuis la carte
function ouvrirDetailsCarte(id) {
    const annonce = annonces.find(a => a.id === id);
    if (annonce) {
        ouvrirDetails(annonce);
    }
}

// Modales
function openModal(type) {
    const modal = document.getElementById(`modal-${type}`);
    if (modal) modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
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

// Inscription avec connexion automatique
async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    
    if (password !== confirm) { 
        showToast("Les mots de passe ne correspondent pas"); 
        return; 
    }
    
    try {
        // 1. Inscription
        const res = await fetch(`${API_URL}?action=register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();
        
        if (data.success) {
            // 2. Connexion automatique
            const loginRes = await fetch(`${API_URL}?action=login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const loginData = await loginRes.json();
            
            if (loginData.success) {
                // 3. Connecter l'utilisateur
                currentUser = { username: loginData.username, email: loginData.email };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                document.getElementById('auth-guest-buttons').style.display = 'none';
                document.getElementById('auth-user-buttons').style.display = 'flex';
                closeModal('register');
                showToast(`Bienvenue ${loginData.username}`);
                chargerAnnonces();
                document.getElementById('form-register').reset();
            } else {
                // Si la connexion échoue, rediriger vers login
                showToast("Inscription réussie ! Veuillez vous connecter");
                closeModal('register');
                openModal('login');
                document.getElementById('form-register').reset();
            }
        } else {
            showToast(data.message);
        }
    } catch(e) {
        showToast("Erreur de connexion");
    }
}

// Connexion
async function handleLogin(e) {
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
            showToast("Identifiants incorrects");
        }
    } catch(e) {
        showToast("Erreur de connexion");
    }
}

// Déconnexion
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('auth-guest-buttons').style.display = 'flex';
    document.getElementById('auth-user-buttons').style.display = 'none';
    chargerAnnonces();
    showToast("Déconnecté");
}

// Publication d'annonce
async function handlePublish(e) {
    e.preventDefault();
    if (!currentUser) { 
        showToast("Connectez-vous d'abord"); 
        return; 
    }
    
    const file = document.getElementById('pub-image-file').files[0];
    if (!file) { 
        showToast("Choisissez une image"); 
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
        
        try {
            await fetch(API_URL, { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify(data) 
            });
            showToast("Bien publié !");
            closeModal('publish');
            document.getElementById('form-publish').reset();
            chargerAnnonces();
        } catch(e) {
            showToast("Erreur lors de la publication");
        }
    };
    reader.readAsDataURL(file);
}

// Recherche
function handleSearch(e) {
    if (e) e.preventDefault();
    const ville = document.getElementById('search-city').value;
    const categorie = document.getElementById('search-category').value;
    const typology = document.getElementById('search-typology').value;
    
    let results = [...annonces];
    if (ville && ville !== '') results = results.filter(a => a.ville === ville);
    if (categorie && categorie !== '') results = results.filter(a => a.categorie === categorie);
    if (typology && typology !== '') results = results.filter(a => a.typology === typology);
    
    afficherAnnonces(results);
    
    const title = document.getElementById('catalogue-title');
    if (title) {
        title.textContent = results.length > 0 ? `${results.length} bien${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}` : 'Aucun bien trouvé';
    }
    
    document.getElementById('listings-section').scrollIntoView({ behavior: 'smooth' });
}

// Contact
async function handleContactSubmit(e) {
    e.preventDefault();
    const nom = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;
    
    try {
        const res = await fetch(`${API_URL}?action=message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nom, email, message })
        });
        const data = await res.json();
        if (data.success) {
            showToast("Message envoyé !");
            e.target.reset();
        } else {
            showToast("Erreur lors de l'envoi");
        }
    } catch(e) {
        showToast("Erreur de connexion");
    }
}

// Demande de visite
async function handleVisiteSubmit(e) {
    e.preventDefault();
    const client_nom = document.getElementById('visite-nom').value;
    const bien_id = document.getElementById('visite-bien-id').value;
    const date_visite = document.getElementById('visite-date').value;
    
    if (!client_nom || !date_visite) {
        showToast("Veuillez remplir tous les champs");
        return;
    }
    
    try {
        const res = await fetch(`${API_URL}?action=visite`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_nom, bien_id, date_visite })
        });
        const data = await res.json();
        if (data.success) {
            showToast(`Demande de visite envoyée !`);
            closeModal('details');
            e.target.reset();
        } else {
            showToast("Erreur lors de l'envoi");
        }
    } catch(e) {
        showToast("Erreur de connexion");
    }
}

// Menu mobile
function toggleMenu() {
    const navbar = document.getElementById('navbar');
    if (navbar) navbar.classList.toggle('active');
}

// Toast
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.opacity = '1';
    toast.style.pointerEvents = 'auto';
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.pointerEvents = 'none';
    }, 3000);
}

// Carte
function initMap() {
    if (map) return;
    
    const mapElement = document.getElementById('map');
    if (!mapElement) return;
    
    map = L.map('map').setView([28.0, 3.0], 5);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
        minZoom: 5
    }).addTo(map);
    
    if (annonces.length > 0) {
        updateMapMarkers(annonces);
    }
}

function updateMapMarkers(liste) {
    if (!map) return;
    
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    if (!liste || liste.length === 0) return;
    
    liste.forEach(annonce => {
        const position = cityCoords[annonce.ville];
        if (position) {
            const marker = L.marker(position).addTo(map);
            
            const popupDiv = document.createElement('div');
            popupDiv.style.minWidth = '250px';
            popupDiv.innerHTML = `
                <img src="${annonce.image}" style="width:100%; height:120px; object-fit:cover; border-radius:8px; margin-bottom:10px;" onerror="this.src='https://placehold.co/400x200/0A332F/D4B275?text=Smart+Immo'">
                <h3 style="color:#D4B275; margin:5px 0; font-size:16px;">${annonce.typology}</h3>
                <p style="margin:5px 0;"><i class="fa-solid fa-location-dot"></i> ${annonce.ville}</p>
                <p style="color:#D4B275; font-weight:bold; margin:5px 0;">${annonce.prix}</p>
                <div style="display:flex; gap:10px; margin:10px 0;">
                    <span><i class="fa-regular fa-square"></i> ${annonce.surface} m²</span>
                    <span><i class="fa-regular fa-bed"></i> ${annonce.pieces} p.</span>
                </div>
                <button onclick="ouvrirDetailsCarte(${annonce.id})" style="width:100%; padding:8px; background:#D4B275; color:#000; border:none; border-radius:5px; cursor:pointer; font-weight:bold;">
                    Voir les détails
                </button>
            `;
            
            marker.bindPopup(popupDiv.innerHTML);
            markers.push(marker);
        }
    });
}

function filterMapByCategory() {
    const filter = document.getElementById('mapFilter').value;
    let filtered = annonces;
    if (filter !== 'all') {
        filtered = annonces.filter(a => a.categorie === filter);
    }
    updateMapMarkers(filtered);
    showToast(filter === 'all' ? 'Tous les biens' : (filter === 'vente' ? 'Ventes uniquement' : 'Locations uniquement'));
}

function resetMapView() {
    if (map) {
        map.setView([28.0, 3.0], 5);
        showToast("Carte recentrée");
    }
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
    
    // Fermer les modales
    document.querySelectorAll('.modal-bg').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Attacher les événements des formulaires
    const formRegister = document.getElementById('form-register');
    if (formRegister) formRegister.addEventListener('submit', handleRegister);
    
    const formLogin = document.getElementById('form-login');
    if (formLogin) formLogin.addEventListener('submit', handleLogin);
    
    const formPublish = document.getElementById('form-publish');
    if (formPublish) formPublish.addEventListener('submit', handlePublish);
    
    const formContact = document.getElementById('contactForm');
    if (formContact) formContact.addEventListener('submit', handleContactSubmit);
    
    const formVisite = document.getElementById('form-visite');
    if (formVisite) formVisite.addEventListener('submit', handleVisiteSubmit);
});
