/*
    SCRIPT for "The Echo Lens"
    This script handles the user interaction and data display.
*/

// --- 1. DOM ELEMENT REFERENCES ---
// We get all the elements we need to interact with from the HTML.
const launchButton = document.getElementById('launch-button');
const displayContent = document.getElementById('display-content');
const centralPlaceholder = document.getElementById('central-placeholder');

// Canvas context for Chart.js
const chartCanvas = document.getElementById('lightCurveChart');
const ctx = chartCanvas.getContext('2d');
let lightCurveChart = null; // Variable to hold our chart instance

const resultsContent = document.getElementById('results-content');
const resultsCard = document.getElementById('results-card');
const noResultsText = document.getElementById('no-results-text');

// Result fields
const resultName = document.getElementById('result-name');
const resultDistance = document.getElementById('result-distance');
const resultPeriod = document.getElementById('result-period');
const resultSize = document.getElementById('result-size');
const resultHabitability = document.getElementById('result-habitability');
const habitabilityBar = document.getElementById('habitability-bar');
const habitabilityPercent = document.getElementById('result-habitability-percent');
const confidenceBar = document.getElementById('confidence-bar');
const confidencePercent = document.getElementById('result-confidence-percent');


// --- 2. DUMMY DATA ---
// This is a placeholder for the data we will get from the Python AI model.
// This allows us to build the interface without waiting for the backend.
const dummyData = {
    found: true,
    name: 'Kepler-62e',
    distance: 1200, // in light-years
    period: 122.4, // in days
    size: 1.6, // times Earth's radius
    habitability: 'High Potential'
};

const dummyDataNotFound = {
    found: false
}


// --- 3. CORE FUNCTIONS ---

/**
 * Appelle l'API pour obtenir la prédiction
 * @param {Object} data - Les données à envoyer à l'API
 * @returns {Promise} - La réponse de l'API
 */
async function getPrediction(data) {
    try {
        const response = await fetch('http://localhost:8000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}


/**
 * Creates or updates the light curve chart with new data.
 * @param {boolean} withTransit - If true, the chart will show a dip.
 */
function createOrUpdateChart(withTransit = false) {
    // Show the canvas and hide the placeholder
    chartCanvas.style.display = 'block';
    centralPlaceholder.style.opacity = '0';

    // Generate data for the chart
    const labels = [];
    const dataPoints = [];
    const backgroundColors = [];
    const transitStart = 45;
    const transitEnd = 55;
    const baseColor = 'rgba(254, 143, 5, 0.2)';
    const transitColor = 'rgba(254, 143, 5, 0.8)';

    for (let i = 0; i < 100; i++) {
        labels.push(i); // X-axis (time)
        let lightValue = 1.0; // Y-axis (light intensity)
        
        if (withTransit && i >= transitStart && i <= transitEnd) {
            // Create the "dip"
            lightValue = 1.0 - (0.05 * Math.sin(Math.PI * (i - transitStart) / (transitEnd - transitStart)));
            backgroundColors.push(transitColor);
        } else {
            backgroundColors.push(baseColor);
        }
        dataPoints.push(lightValue);
    }
    
    // Destroy the old chart if it exists, to prevent bugs
    if (lightCurveChart) {
        lightCurveChart.destroy();
    }
    
    // Create the new chart
    lightCurveChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Light Intensity',
                data: dataPoints,
                borderColor: 'rgb(254, 143, 5)',
                backgroundColor: backgroundColors,
                borderWidth: 2,
                pointRadius: 2,
                tension: 0.1
            }]
        },
        options: {
            animation: {
                duration: 1500, // Animate the chart drawing
            },
            scales: {
                y: {
                    min: 0.9,
                    max: 1.05,
                    ticks: { color: 'var(--color-text-secondary)' },
                    grid: { color: 'var(--color-border)' }
                },
                x: {
                    ticks: { color: 'var(--color-text-secondary)' },
                    grid: { color: 'var(--color-border)' }
                }
            },
            plugins: {
                legend: {
                    display: false // We don't need a legend
                }
            }
        }
    });
}

/**
 * Handles the main "HUNT" button click event.
 */
async function handleHuntButtonClick() {
    // 1. Reset UI state
    resultsCard.classList.remove('is-appearing');
    resultsCard.classList.add('hidden');
    noResultsText.classList.add('placeholder-text--hidden');
    centralPlaceholder.textContent = 'Analyzing...';
    centralPlaceholder.style.opacity = '1';

    // 2. Show "noise" or baseline data immediately
    createOrUpdateChart(false);
    
    try {
        // 3. Préparer les données pour l'API
        const sector = document.getElementById('sky-sector').value;
        const apiData = {
            ra: Math.random() * 360,  // Exemple - à adapter selon vos besoins
            dec: Math.random() * 180 - 90,
            koi_period: 365.25,
            koi_prad: 1.0,
            koi_smass: 1.0,
            koi_srad: 1.0,
            koi_dor: 1.0,
            koi_teq: 300,
            koi_insol: 1.0,
            koi_score: 0.9,
            koi_pdisposition: 1.0
        };

        // 4. Appeler l'API
        const response = await getPrediction(apiData);
        
        // 5. Discovery! Update the chart to show the transit dip
        createOrUpdateChart(true);
        
        // 6. Mettre à jour l'interface avec les résultats
        resultName.textContent = response.name;
        resultDistance.textContent = `${response.distance} light-years`;
        resultPeriod.textContent = `${response.period} days`;
        resultSize.textContent = `${response.size}x Earth`;
        
        // Mise à jour des barres de progression avec les vraies valeurs
        const habitabilityScore = response.habitability;
        const confidenceScore = response.confidence;
        
        // Mettre à jour les barres et pourcentages
        habitabilityBar.style.setProperty('--progress', `${habitabilityScore * 100}%`);
        habitabilityPercent.textContent = `${Math.round(habitabilityScore * 100)}%`;
        
        confidenceBar.style.setProperty('--progress', `${confidenceScore * 100}%`);
        confidencePercent.textContent = `${Math.round(confidenceScore * 100)}%`;
        
        resultsCard.classList.remove('hidden');
        resultsCard.classList.add('is-appearing');
    } catch (error) {
        console.error('Error:', error);
        centralPlaceholder.textContent = 'Error analyzing data';
        noResultsText.classList.remove('placeholder-text--hidden');
    }
}


// --- 4. EVENT LISTENERS ---
// Listen for the page to be fully loaded to remove the boot animation class
document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.container');
    // Remove the class after the animation is done (1s is enough)
    setTimeout(() => {
        container.classList.remove('is-booting');
    }, 1000);
});
launchButton.addEventListener('click', handleHuntButtonClick);