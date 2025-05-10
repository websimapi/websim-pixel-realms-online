import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { gsap } from 'gsap';

// Game state
const gameState = {
    currentScreen: 'loading', // loading, mainMenu, characterCreation, game
    playerData: null,
    assetsLoaded: 0,
    totalAssets: 0
};

// Game initialization
init();

function init() {
    // Simulate loading assets
    gameState.totalAssets = 20;
    const loadingInterval = setInterval(() => {
        gameState.assetsLoaded++;
        updateLoadingProgress();
        
        if (gameState.assetsLoaded >= gameState.totalAssets) {
            clearInterval(loadingInterval);
            showMainMenu();
        }
    }, 100);
}

function updateLoadingProgress() {
    const progress = (gameState.assetsLoaded / gameState.totalAssets) * 100;
    document.querySelector('.loading-progress').style.width = `${progress}%`;
    document.querySelector('.loading-text').textContent = 
        `Loading game assets... ${Math.floor(progress)}%`;
}

function showMainMenu() {
    // Clear the loading screen
    const loadingScreen = document.getElementById('loading-screen');
    loadingScreen.style.display = 'none';
    
    // Create main menu
    const mainMenu = document.createElement('div');
    mainMenu.className = 'main-menu';
    mainMenu.innerHTML = `
        <h1 class="menu-title">Pixel Realms Online</h1>
        <div class="menu-buttons">
            <button class="menu-button" id="new-game">New Game</button>
            <button class="menu-button" id="load-game">Load Game</button>
            <button class="menu-button" id="settings">Settings</button>
            <button class="menu-button" id="exit-game">Exit</button>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(mainMenu);
    
    // Add event listeners
    document.getElementById('new-game').addEventListener('click', showCharacterCreation);
    document.getElementById('load-game').addEventListener('click', loadGame);
    document.getElementById('settings').addEventListener('click', showSettings);
    document.getElementById('exit-game').addEventListener('click', exitGame);
    
    gameState.currentScreen = 'mainMenu';
    
    // Initialize 3D background scene for main menu
    initMenuBackground();
}

function initMenuBackground() {
    // Create a simple 3D scene for the background
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000011);
    document.getElementById('game-container').insertBefore(
        renderer.domElement, 
        document.querySelector('.main-menu')
    );
    
    // Add some floating terrain chunks for visual effect
    for (let i = 0; i < 10; i++) {
        const geometry = new THREE.BoxGeometry(
            Math.random() * 10 + 5, 
            Math.random() * 2 + 1, 
            Math.random() * 10 + 5
        );
        const material = new THREE.MeshLambertMaterial({ color: 0x3a7a50 });
        const mesh = new THREE.Mesh(geometry, material);
        
        mesh.position.set(
            Math.random() * 100 - 50,
            Math.random() * 20 - 10,
            Math.random() * 100 - 80
        );
        
        scene.add(mesh);
    }
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x333333);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);
    
    camera.position.z = 20;
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        // Only render if we're on the main menu
        if (gameState.currentScreen === 'mainMenu') {
            scene.rotation.y += 0.001;
            renderer.render(scene, camera);
        }
    }
    
    animate();
}

function showCharacterCreation() {
    // Remove main menu
    const mainMenu = document.querySelector('.main-menu');
    mainMenu.style.display = 'none';
    
    // Create character creation screen
    const characterCreation = document.createElement('div');
    characterCreation.className = 'character-creation';
    characterCreation.innerHTML = `
        <div class="creation-sidebar">
            <h2>Create Your Character</h2>
            
            <div class="creation-option">
                <label for="character-name">Name</label>
                <input type="text" id="character-name" placeholder="Enter name">
            </div>
            
            <div class="creation-option">
                <label for="character-class">Class</label>
                <select id="character-class">
                    <option value="warrior">Warrior</option>
                    <option value="mage">Mage</option>
                    <option value="ranger">Ranger</option>
                </select>
            </div>
            
            <div class="creation-option">
                <label>Hair Style</label>
                <div class="option-buttons">
                    <button class="option-button" data-feature="hair" data-value="1">1</button>
                    <button class="option-button" data-feature="hair" data-value="2">2</button>
                    <button class="option-button" data-feature="hair" data-value="3">3</button>
                </div>
            </div>
            
            <div class="creation-option">
                <label>Hair Color</label>
                <div class="option-buttons">
                    <button class="color-button" style="background-color: #000" data-feature="hairColor" data-value="black"></button>
                    <button class="color-button" style="background-color: #a52a2a" data-feature="hairColor" data-value="brown"></button>
                    <button class="color-button" style="background-color: #ffff00" data-feature="hairColor" data-value="blonde"></button>
                </div>
            </div>
            
            <div class="creation-option">
                <label>Skin Tone</label>
                <div class="option-buttons">
                    <button class="color-button" style="background-color: #ffe0bd" data-feature="skinTone" data-value="light"></button>
                    <button class="color-button" style="background-color: #c68642" data-feature="skinTone" data-value="medium"></button>
                    <button class="color-button" style="background-color: #3b2219" data-feature="skinTone" data-value="dark"></button>
                </div>
            </div>
            
            <div class="creation-buttons">
                <button id="back-button">Back</button>
                <button id="create-character">Create</button>
            </div>
        </div>
        <div class="creation-preview">
            <div class="character-display">
                <!-- Character preview will be shown here -->
            </div>
            <p>Rotate and zoom to view your character</p>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(characterCreation);
    
    // Add event listeners
    document.getElementById('back-button').addEventListener('click', () => {
        characterCreation.remove();
        mainMenu.style.display = 'flex';
        gameState.currentScreen = 'mainMenu';
    });
    
    document.getElementById('create-character').addEventListener('click', createCharacter);
    
    // Add listeners for character customization options
    const optionButtons = document.querySelectorAll('.option-button, .color-button');
    optionButtons.forEach(button => {
        button.addEventListener('click', updateCharacterPreview);
    });
    
    document.getElementById('character-class').addEventListener('change', updateCharacterPreview);
    
    gameState.currentScreen = 'characterCreation';
    
    // Initialize the character preview
    initCharacterPreview();
}

function initCharacterPreview() {
    // This would initialize a canvas or WebGL view of the character
    // For the MVP, we could simplify by showing a 2D image
    const characterDisplay = document.querySelector('.character-display');
    
    // Here we could add code to create a Three.js scene for character preview
    // Or simply use placeholder images for the MVP
    
    // For now, let's just set a placeholder
    characterDisplay.innerHTML = `
        <div style="width: 100%; height: 100%; display: flex; justify-content: center; align-items: center;">
            <p>Character Preview<br>(Will be generated based on selections)</p>
        </div>
    `;
}

function updateCharacterPreview(event) {
    // In the final implementation, this would update the character's appearance
    console.log('Updating character:', event.target.dataset.feature, event.target.dataset.value);
    
    // For MVP, we could just log the changes or show different static images
}

function createCharacter() {
    // Get character data from the form
    const characterName = document.getElementById('character-name').value;
    const characterClass = document.getElementById('character-class').value;
    
    if (!characterName) {
        alert('Please enter a character name.');
        return;
    }
    
    // Create the player data object
    gameState.playerData = {
        name: characterName,
        class: characterClass,
        level: 1,
        experience: 0,
        health: 100,
        maxHealth: 100,
        mana: 50,
        maxMana: 50,
        inventory: [],
        equipment: {},
        position: { x: 0, y: 0, z: 0 },
        questLog: []
    };
    
    console.log('Character created:', gameState.playerData);
    
    // Start the game
    startGame();
}

function startGame() {
    // Remove character creation screen
    const characterCreation = document.querySelector('.character-creation');
    if (characterCreation) {
        characterCreation.remove();
    }
    
    // Initialize the 3D game world
    initGameWorld();
    
    // Setup the UI overlays
    setupGameUI();
    
    gameState.currentScreen = 'game';
}

function initGameWorld() {
    // This would initialize the 3D game world with terrain, etc.
    console.log('Initializing game world...');
    
    // This is just a placeholder - actual implementation would setup three.js scene
    // with terrain, lighting, etc.
}

function setupGameUI() {
    // Create the game UI overlay
    const gameUI = document.createElement('div');
    gameUI.id = 'game-ui';
    gameUI.innerHTML = `
        <div class="player-hud">
            <div class="hud-left">
                <div class="health-bar">
                    <div class="health-fill"></div>
                </div>
                <div class="mana-bar">
                    <div class="mana-fill"></div>
                </div>
            </div>
            
            <div class="experience-bar">
                <div class="experience-fill"></div>
            </div>
            
            <div class="hud-right">
                <button class="inventory-button">I</button>
                <button class="quests-button">Q</button>
                <button class="skills-button">S</button>
            </div>
        </div>
        
        <div class="inventory-panel">
            <h3>Inventory</h3>
            <div class="inventory-grid"></div>
        </div>
        
        <div class="quest-panel">
            <h3>Quest Log</h3>
            <div class="quest-list"></div>
        </div>
        
        <div class="skills-panel">
            <h3>Skills</h3>
            <div class="skills-list"></div>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(gameUI);
    
    // Add event listeners for UI elements
    document.querySelector('.inventory-button').addEventListener('click', toggleInventory);
    document.querySelector('.quests-button').addEventListener('click', toggleQuestLog);
    document.querySelector('.skills-button').addEventListener('click', toggleSkills);
    
    // Update UI with player data
    updatePlayerHUD();
}

function toggleInventory() {
    const panel = document.querySelector('.inventory-panel');
    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
}

function toggleQuestLog() {
    const panel = document.querySelector('.quest-panel');
    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
}

function toggleSkills() {
    const panel = document.querySelector('.skills-panel');
    panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
}

function updatePlayerHUD() {
    // Update health, mana, and experience bars
    if (gameState.playerData) {
        const healthPercent = (gameState.playerData.health / gameState.playerData.maxHealth) * 100;
        const manaPercent = (gameState.playerData.mana / gameState.playerData.maxMana) * 100;
        
        document.querySelector('.health-fill').style.width = `${healthPercent}%`;
        document.querySelector('.mana-fill').style.width = `${manaPercent}%`;
        
        // Experience is based on level progress
        const experiencePercent = 30; // This would be calculated based on level progression
        document.querySelector('.experience-fill').style.width = `${experiencePercent}%`;
    }
}

// Other game functions
function loadGame() {
    console.log('Loading game...');
    // Would load saved character data
}

function showSettings() {
    console.log('Showing settings...');
    // Would show game settings panel
}

function exitGame() {
    console.log('Exiting game...');
    // Would handle game exit
}

