// ============================================================================
// EXOPLANET HUNTER - SCRIPT PRINCIPAL
// ============================================================================
// Ce script gère la communication avec le backend FastAPI et met à jour
// l'interface utilisateur avec les données de prédiction d'exoplanètes.
// ============================================================================

// --- 1. RÉFÉRENCES AUX ÉLÉMENTS DOM ---
const launchButton = document.getElementById('launch-button');
const skySectorSelect = document.getElementById('sky-sector');
const displayContent = document.getElementById('display-content');
const centralPlaceholder = document.getElementById('central-placeholder');
const chartCanvas = document.getElementById('lightCurveChart');
const ctx = chartCanvas.getContext('2d');
let lightCurveChart = null;

const resultsCard = document.getElementById('results-card');
const noResultsText = document.getElementById('no-results-text');

const resultName = document.getElementById('result-name');
const resultDistance = document.getElementById('result-distance');
const resultPeriod = document.getElementById('result-period');
const resultSize = document.getElementById('result-size');
const resultHabitability = document.getElementById('result-habitability');

// --- 2. CONFIGURATION DU BACKEND ---
const BACKEND_URL = 'http://127.0.0.1:8000/predict';
const REQUEST_TIMEOUT = 30000; // 30 secondes

// --- 3. DONNÉES DES ÉTOILES/SECTEURS ---
// Chaque secteur a des caractéristiques réalistes basées sur des systèmes connus
const STAR_SYSTEMS = {
    'trappist-1': {
        name: 'TRAPPIST-1',
        ra: 346.6223,
        dec: -5.0413,
        koi_period: 1.51087,
        koi_prad: 1.127,
        koi_smass: 0.0898,
        koi_srad: 0.1192,
        koi_dor: 4.5,
        koi_teq: 400.5,
        koi_insol: 4.65,
        koi_score: 0.951,
        koi_pdisposition: 0.912
    },
    'kepler-62': {
        name: 'Kepler-62',
        ra: 283.7850,
        dec: 45.3477,
        koi_period: 122.387,
        koi_prad: 1.610,
        koi_smass: 0.690,
        koi_srad: 0.640,
        koi_dor: 12.8,
        koi_teq: 270.0,
        koi_insol: 1.195,
        koi_score: 0.923,
        koi_pdisposition: 0.874
    },
    'tess-14': {
        name: 'TESS-14',
        ra: 65.3214,
        dec: -20.4356,
        koi_period: 3.1267,
        koi_prad: 1.201,
        koi_smass: 1.032,
        koi_srad: 0.989,
        koi_dor: 6.2,
        koi_teq: 915.3,
        koi_insol: 5.120,
        koi_score: 0.881,
        koi_pdisposition: 0.853
    },
    'proxima-centauri': {
        name: 'Proxima Centauri',
        ra: 217.4289,
        dec: -62.6795,
        koi_period: 11.186,
        koi_prad: 1.070,
        koi_smass: 0.123,
        koi_srad: 0.154,
        koi_dor: 8.9,
        koi_teq: 234.0,
        koi_insol: 0.650,
        koi_score: 0.896,
        koi_pdisposition: 0.889
    }
};

// --- 4. FONCTION : CRÉER OU METTRE À JOUR LE GRAPHIQUE ---
/**
 * Crée ou met à jour le graphique de courbe de lumière
 * @param {Array<number>} lightCurveData - Tableau de 100 valeurs de luminosité (0.0 à 1.0)
 * @param {boolean} showTransit - Si true, colore la zone de transit
 */
function createOrUpdateChart(lightCurveData = null, showTransit = false) {
    chartCanvas.style.display = 'block';
    centralPlaceholder.style.opacity = '0';

    let labels = [];
    let dataPoints = [];
    let backgroundColors = [];
    
    const baseColor = 'rgba(254, 143, 5, 0.2)';
    const transitColor = 'rgba(254, 143, 5, 0.8)';

    // Si pas de données fournies, générer une courbe plate
    if (!lightCurveData || lightCurveData.length === 0) {
        for (let i = 0; i < 100; i++) {
            labels.push(i);
            dataPoints.push(1.0);
            backgroundColors.push(baseColor);
        }
    } else {
        // Utiliser les données du backend
        for (let i = 0; i < lightCurveData.length; i++) {
            labels.push(i);
            dataPoints.push(lightCurveData[i]);
            
            // Détecter automatiquement les transits (baisse > 0.5%)
            if (showTransit && lightCurveData[i] < 0.995) {
                backgroundColors.push(transitColor);
            } else {
                backgroundColors.push(baseColor);
            }
        }
    }

    // Détruire l'ancien graphique s'il existe
    if (lightCurveChart) {
        lightCurveChart.destroy();
    }

    // Créer le nouveau graphique avec Chart.js
    lightCurveChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Normalized Flux',
                data: dataPoints,
                borderColor: 'rgb(254, 143, 5)',
                backgroundColor: backgroundColors,
                borderWidth: 2,
                pointRadius: 1.5,
                pointHoverRadius: 4,
                tension: 0.2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: { 
                duration: 1500,
                easing: 'easeInOutQuart'
            },
            scales: {
                y: { 
                    min: 0.98, 
                    max: 1.01,
                    title: {
                        display: true,
                        text: 'Relative Brightness',
                        color: '#8C96B4',
                        font: { size: 12 }
                    },
                    ticks: { 
                        color: '#8C96B4',
                        font: { size: 10 }
                    }, 
                    grid: { 
                        color: 'rgba(140, 150, 180, 0.15)' 
                    } 
                },
                x: { 
                    title: {
                        display: true,
                        text: 'Time (arbitrary units)',
                        color: '#8C96B4',
                        font: { size: 12 }
                    },
                    ticks: { 
                        color: '#8C96B4',
                        font: { size: 10 }
                    }, 
                    grid: { 
                        color: 'rgba(140, 150, 180, 0.15)' 
                    } 
                }
            },
            plugins: { 
                legend: { 
                    display: true,
                    labels: {
                        color: '#8C96B4',
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(18, 26, 45, 0.9)',
                    titleColor: '#FE8F05',
                    bodyColor: '#8C96B4',
                    borderColor: '#FE8F05',
                    borderWidth: 1
                }
            }
        }
    });
}

// --- 5. FONCTION : OBTENIR LES FEATURES POUR UN SECTEUR ---
/**
 * Retourne les 11 features nécessaires pour la prédiction
 * @param {string} sector - Identifiant du secteur/étoile sélectionné
 * @returns {Object|null} - Objet contenant les 11 features ou null si secteur invalide
 */
function getFeaturesForSector(sector) {
    const system = STAR_SYSTEMS[sector];
    
    if (!system) {
        console.error(`Secteur inconnu: ${sector}`);
        return null;
    }

    // Retourner une copie des données pour éviter les modifications
    return {
        ra: system.ra,
        dec: system.dec,
        koi_period: system.koi_period,
        koi_prad: system.koi_prad,
        koi_smass: system.koi_smass,
        koi_srad: system.koi_srad,
        koi_dor: system.koi_dor,
        koi_teq: system.koi_teq,
        koi_insol: system.koi_insol,
        koi_score: system.koi_score,
        koi_pdisposition: system.koi_pdisposition
    };
}

// --- 6. FONCTION : FORMATER LES VALEURS POUR L'AFFICHAGE ---
/**
 * Formate les valeurs numériques pour un affichage lisible
 * @param {number} value - Valeur à formater
 * @param {number} decimals - Nombre de décimales
 * @returns {string} - Valeur formatée
 */
function formatValue(value, decimals = 2) {
    if (value === null || value === undefined || isNaN(value)) {
        return '---';
    }
    return Number(value).toFixed(decimals);
}

// --- 7. FONCTION : METTRE À JOUR LA CARTE DE DÉCOUVERTE ---
/**
 * Met à jour la carte avec les informations de la planète découverte
 * @param {Object} data - Données retournées par le backend
 */
function updateDiscoveryCard(data) {
    // Masquer le texte "no results"
    if (noResultsText) {
        noResultsText.classList.add('placeholder-text--hidden');
    }

    // Mettre à jour les informations
    resultName.textContent = data.name || 'Unknown Exoplanet';
    resultDistance.textContent = data.distance ? `${formatValue(data.distance, 1)} ly` : '---';
    resultPeriod.textContent = data.period ? `${formatValue(data.period, 2)} days` : '---';
    resultSize.textContent = data.size ? `${formatValue(data.size, 2)} R⊕` : '---';
    
    // Formater l'habitabilité avec couleur
    if (data.habitability !== null && data.habitability !== undefined) {
        const habitValue = parseFloat(data.habitability);
        resultHabitability.textContent = formatValue(habitValue, 1);
        
        // Appliquer une classe de couleur selon le score
        if (habitValue >= 0.7) {
            resultHabitability.style.color = '#4CAF50'; // Vert
        } else if (habitValue >= 0.4) {
            resultHabitability.style.color = '#FE8F05'; // Orange
        } else {
            resultHabitability.style.color = '#8C96B4'; // Gris
        }
    } else {
        resultHabitability.textContent = '---';
        resultHabitability.style.color = '#8C96B4';
    }

    // Afficher la carte avec animation
    resultsCard.classList.remove('hidden');
    resultsCard.classList.add('is-appearing');
    
    // Retirer l'animation après 1s pour permettre de futures animations
    setTimeout(() => {
        resultsCard.classList.remove('is-appearing');
    }, 1000);
}

// --- 8. FONCTION : GÉRER LES ERREURS ---
/**
 * Affiche un message d'erreur à l'utilisateur
 * @param {string} message - Message d'erreur à afficher
 */
function showError(message) {
    centralPlaceholder.textContent = message;
    centralPlaceholder.style.opacity = '1';
    centralPlaceholder.style.color = '#FF5252'; // Rouge
    
    // Masquer la carte de résultats
    resultsCard.classList.add('hidden');
    
    // Afficher le texte "no results"
    if (noResultsText) {
        noResultsText.classList.remove('placeholder-text--hidden');
    }
    
    console.error('Error:', message);
}

// --- 9. FONCTION : RÉINITIALISER L'INTERFACE ---
/**
 * Réinitialise l'interface avant une nouvelle recherche
 */
function resetInterface() {
    centralPlaceholder.textContent = 'Analyzing cosmic echoes...';
    centralPlaceholder.style.opacity = '1';
    centralPlaceholder.style.color = '#8C96B4'; // Couleur normale
    
    // Masquer la carte de résultats
    resultsCard.classList.add('hidden');
    resultsCard.classList.remove('is-appearing');
    
    // Afficher une courbe plate pendant l'analyse
    createOrUpdateChart(null, false);
}

// --- 10. FONCTION PRINCIPALE : ENVOYER AU BACKEND ---
/**
 * Envoie les données au backend et traite la réponse
 */
async function sendToBackend() {
    // Récupérer le secteur sélectionné
    const sector = skySectorSelect.value;
    
    // Obtenir les features pour ce secteur
    const features = getFeaturesForSector(sector);
    
    if (!features) {
        showError('❌ Error: Unknown sector selected');
        return;
    }

    // Réinitialiser l'interface
    resetInterface();

    // Désactiver le bouton pendant la requête
    launchButton.disabled = true;
    launchButton.textContent = 'ANALYZING...';

    console.log('Sending to backend:', features);

    try {
        // Créer une promesse de timeout
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), REQUEST_TIMEOUT)
        );

        // Créer la promesse de fetch
        const fetchPromise = fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(features)
        });

        // Race entre fetch et timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);

        // Vérifier le statut HTTP
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Parser la réponse JSON
        const result = await response.json();
        console.log('Backend response:', result);

        // Vérifier que la réponse contient les données nécessaires
        if (!result || typeof result !== 'object') {
            throw new Error('Invalid response format from backend');
        }

        // Mettre à jour le graphique avec les données de courbe de lumière
        if (result.light_curve && Array.isArray(result.light_curve)) {
            createOrUpdateChart(result.light_curve, true);
        } else {
            console.warn('No light_curve data in response, using default');
            createOrUpdateChart(null, true);
        }

        // Mettre à jour la carte de découverte
        updateDiscoveryCard(result);

        // Message de succès
        centralPlaceholder.textContent = '✓ Exoplanet detected!';
        centralPlaceholder.style.color = '#4CAF50'; // Vert
        setTimeout(() => {
            centralPlaceholder.style.opacity = '0';
        }, 2000);

    } catch (error) {
        console.error('Backend error:', error);

        // Messages d'erreur spécifiques
        if (error.message === 'Request timeout') {
            showError('⏱️ Request timeout - Backend not responding');
        } else if (error.message.includes('Failed to fetch')) {
            showError('🔌 Connection failed - Is the backend running?');
        } else if (error.message.includes('HTTP')) {
            showError(`⚠️ Backend error: ${error.message}`);
        } else {
            showError(`❌ Error: ${error.message}`);
        }

        // Afficher une courbe par défaut en cas d'erreur
        createOrUpdateChart(null, false);

    } finally {
        // Réactiver le bouton
        launchButton.disabled = false;
        launchButton.textContent = 'HUNT FOR ECHOES';
    }
}

// --- 11. EVENT LISTENERS ---

// Bouton de lancement
launchButton.addEventListener('click', sendToBackend);

// Permettre de lancer avec la touche Entrée sur le select
skySectorSelect.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        sendToBackend();
    }
});

// --- 12. INITIALISATION AU CHARGEMENT DE LA PAGE ---
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Exoplanet Hunter initialized');
    
    // Animation de démarrage du container
    const container = document.querySelector('.container');
    if (container) {
        setTimeout(() => {
            container.classList.remove('is-booting');
        }, 1000);
    }

    // Initialiser le graphique avec une courbe plate
    createOrUpdateChart(null, false);

    // Message initial
    centralPlaceholder.textContent = 'Select a sky sector and launch detection';
    centralPlaceholder.style.opacity = '1';
    
    // Vérifier que tous les éléments DOM nécessaires sont présents
    const requiredElements = {
        'launch-button': launchButton,
        'sky-sector': skySectorSelect,
        'lightCurveChart': chartCanvas,
        'results-card': resultsCard,
        'result-name': resultName,
        'result-distance': resultDistance,
        'result-period': resultPeriod,
        'result-size': resultSize,
        'result-habitability': resultHabitability
    };

    let missingElements = [];
    for (const [id, element] of Object.entries(requiredElements)) {
        if (!element) {
            missingElements.push(id);
        }
    }

    if (missingElements.length > 0) {
        console.error('❌ Missing DOM elements:', missingElements);
        showError('Interface error - Missing elements: ' + missingElements.join(', '));
    } else {
        console.log('✓ All DOM elements found');
    }
});

// --- 13. GESTION DES ERREURS GLOBALES ---
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

// ============================================================================
// FIN DU SCRIPT
// ============================================================================