import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Game state
const gameState = {
    currentScreen: 'loading', // loading, mainMenu, characterCreation, game
    playerData: null,
    assetsLoaded: 0,
    totalAssets: 0,
    characterCustomization: {
        race: 'human',
        class: 'warrior',
        hairStyle: '1',
        hairColor: 'black',
        skinTone: 'light',
        name: ''
    },
    characterSprite: null,
    characterScene: null,
    characterCamera: null,
    characterRenderer: null,
    characterControls: null,
    // Game world properties
    world: {
        scene: null,
        camera: null,
        renderer: null,
        controls: null,
        terrain: null,
        player: null,
        lights: {},
        skybox: null,
        clock: null,
        keyStates: {}
    }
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
                <label for="character-race">Race</label>
                <select id="character-race">
                    <option value="human">Human</option>
                    <option value="elf">Elf</option>
                    <option value="dwarf">Dwarf</option>
                    <option value="orc">Orc</option>
                </select>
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
                    <button class="option-button" data-feature="hairStyle" data-value="1">1</button>
                    <button class="option-button" data-feature="hairStyle" data-value="2">2</button>
                    <button class="option-button" data-feature="hairStyle" data-value="3">3</button>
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
            
            <div class="creation-option">
                <button id="generate-character-button" class="generate-button">Generate Character</button>
                <div class="loading-spinner" id="character-loading-spinner" style="display: none;"></div>
            </div>
            
            <div class="creation-buttons">
                <button id="back-button">Back</button>
                <button id="create-character" disabled>Create</button>
            </div>
        </div>
        <div class="creation-preview">
            <div class="character-display" id="character-display">
                <p class="preview-placeholder">Press "Generate Character" to preview</p>
            </div>
            <div class="character-controls">
                <button id="rotate-left" class="rotate-button">⟲</button>
                <button id="rotate-right" class="rotate-button">⟳</button>
            </div>
            <p class="preview-help">Click and drag to rotate, scroll to zoom</p>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(characterCreation);
    
    // Add event listeners
    document.getElementById('back-button').addEventListener('click', () => {
        characterCreation.remove();
        if (gameState.characterScene) {
            gameState.characterScene = null;
            gameState.characterCamera = null;
            gameState.characterRenderer = null;
            gameState.characterControls = null;
        }
        mainMenu.style.display = 'flex';
        gameState.currentScreen = 'mainMenu';
    });
    
    document.getElementById('create-character').addEventListener('click', createCharacter);
    document.getElementById('generate-character-button').addEventListener('click', generateCharacterSprite);
    
    // Add listeners for character customization options
    document.getElementById('character-race').addEventListener('change', updateCharacterOptions);
    document.getElementById('character-class').addEventListener('change', updateCharacterOptions);
    
    const optionButtons = document.querySelectorAll('.option-button, .color-button');
    optionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Highlight the selected button in its group
            const feature = e.target.dataset.feature;
            document.querySelectorAll(`[data-feature="${feature}"]`).forEach(btn => {
                btn.classList.remove('selected');
            });
            e.target.classList.add('selected');
            
            updateCharacterOptions(e);
        });
    });
    
    // Add listeners for rotation buttons
    document.getElementById('rotate-left').addEventListener('click', () => {
        if (gameState.characterScene) {
            gameState.characterScene.rotation.y += Math.PI / 4;
        }
    });
    
    document.getElementById('rotate-right').addEventListener('click', () => {
        if (gameState.characterScene) {
            gameState.characterScene.rotation.y -= Math.PI / 4;
        }
    });
    
    gameState.currentScreen = 'characterCreation';
    
    // Set default selection for buttons
    document.querySelector('[data-feature="hairStyle"][data-value="1"]').classList.add('selected');
    document.querySelector('[data-feature="hairColor"][data-value="black"]').classList.add('selected');
    document.querySelector('[data-feature="skinTone"][data-value="light"]').classList.add('selected');
}

function updateCharacterOptions(event) {
    // Update the character customization state
    if (event.target) {
        const feature = event.target.dataset.feature;
        const value = event.target.dataset.value || event.target.value;
        
        if (feature) {
            gameState.characterCustomization[feature] = value;
        } else if (event.target.id === 'character-race') {
            gameState.characterCustomization.race = event.target.value;
        } else if (event.target.id === 'character-class') {
            gameState.characterCustomization.class = event.target.value;
        }
    }
    
    // Since we've updated options, reset any existing character sprite
    document.getElementById('create-character').disabled = true;
}

async function generateCharacterSprite() {
    // Get current customization options
    const { race, class: charClass, hairStyle, hairColor, skinTone } = gameState.characterCustomization;
    gameState.characterCustomization.name = document.getElementById('character-name').value;
    
    // Show loading spinner
    const generateButton = document.getElementById('generate-character-button');
    const loadingSpinner = document.getElementById('character-loading-spinner');
    generateButton.disabled = true;
    loadingSpinner.style.display = 'block';
    
    try {
        // Generate base prompt for character sprite - removed "clean white background" from prompt
        const prompt = `
            A pixel art RPG character sprite standing in T-pose, ${race} ${charClass} with ${hairStyle === '1' ? 'short' : hairStyle === '2' ? 'medium' : 'long'} 
            ${hairColor} hair and ${skinTone} skin tone. Paper Mario style, 2D character, front view.
        `;
        
        // Use the AI image generation with transparent background
        const result = await websim.imageGen({
            prompt: prompt,
            aspect_ratio: "1:1",
            transparent: true  // Set transparent background
        });
        
        // Store the sprite URL and create 3D preview scene
        gameState.characterSprite = result.url;
        createCharacterPreview(result.url);
        
        // Enable the create button
        document.getElementById('create-character').disabled = false;
    } catch (error) {
        console.error("Error generating character sprite:", error);
        alert("Failed to generate character. Please try again.");
    } finally {
        // Hide loading spinner
        generateButton.disabled = false;
        loadingSpinner.style.display = 'none';
    }
}

function createCharacterPreview(spriteUrl) {
    const displayContainer = document.getElementById('character-display');
    
    // Clear any existing content
    displayContainer.innerHTML = '';
    
    // Create a new THREE.js scene for the character preview
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x222233);
    
    const camera = new THREE.PerspectiveCamera(
        50, 
        displayContainer.clientWidth / displayContainer.clientHeight, 
        0.1, 
        1000
    );
    camera.position.z = 5;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(displayContainer.clientWidth, displayContainer.clientHeight);
    displayContainer.appendChild(renderer.domElement);
    
    // Add some ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    // Add directional light for shadows
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    
    // Create a plane with the character sprite as a texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(spriteUrl, (texture) => {
        const planeMaterial = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        const planeGeometry = new THREE.PlaneGeometry(3, 3);
        const plane = new THREE.Mesh(planeGeometry, planeMaterial);
        scene.add(plane);
        
        // Add controls for rotating and zooming
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.25;
        controls.enableZoom = true;
        controls.minDistance = 3;
        controls.maxDistance = 10;
        controls.minPolarAngle = Math.PI / 4;
        controls.maxPolarAngle = 3 * Math.PI / 4;
        controls.update();
        
        // Store references for later use
        gameState.characterScene = scene;
        gameState.characterCamera = camera;
        gameState.characterRenderer = renderer;
        gameState.characterControls = controls;
        
        // Start the animation loop
        animateCharacterPreview();
    });
}

function animateCharacterPreview() {
    if (gameState.characterScene && gameState.currentScreen === 'characterCreation') {
        requestAnimationFrame(animateCharacterPreview);
        
        if (gameState.characterControls) {
            gameState.characterControls.update();
        }
        
        gameState.characterRenderer.render(gameState.characterScene, gameState.characterCamera);
    }
}

function createCharacter() {
    // Get character data from the form
    const characterName = document.getElementById('character-name').value;
    const characterRace = document.getElementById('character-race').value;
    const characterClass = document.getElementById('character-class').value;
    
    if (!characterName) {
        alert('Please enter a character name.');
        return;
    }
    
    if (!gameState.characterSprite) {
        alert('Please generate a character sprite first.');
        return;
    }
    
    // Create the player data object
    gameState.playerData = {
        name: characterName,
        race: characterRace,
        class: characterClass,
        spriteUrl: gameState.characterSprite,
        customization: {...gameState.characterCustomization},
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
    
    // Remove any existing THREE.js canvas
    const existingCanvas = document.querySelector('canvas');
    if (existingCanvas) {
        existingCanvas.remove();
    }
    
    // Reset the game container
    document.getElementById('game-container').innerHTML = '';
    
    // Initialize the 3D game world
    initGameWorld();
    
    // Setup the UI overlays
    setupGameUI();
    
    gameState.currentScreen = 'game';
    
    // Log that game is starting to help with debugging
    console.log('Game starting with player data:', gameState.playerData);
}

function initGameWorld() {
    console.log('Initializing detailed game world...');
    
    // Setup basic Three.js scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x87CEEB); // Light sky blue
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('game-container').appendChild(renderer.domElement);
    
    // Setup clock for animations
    const clock = new THREE.Clock();
    
    // Store in game state
    gameState.world.scene = scene;
    gameState.world.camera = camera;
    gameState.world.renderer = renderer;
    gameState.world.clock = clock;
    
    // Create lighting system
    setupLighting();
    
    // Create skybox
    createSkybox();
    
    // Generate terrain
    generateTerrain();
    
    // Add environment objects (trees, rocks, etc)
    addEnvironmentObjects();
    
    // Create player character in the world
    createPlayerCharacter();
    
    // Setup controls
    setupControls();
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
    
    // Input handling
    setupInputHandlers();
    
    // Start game loop
    gameLoop();
}

function setupLighting() {
    // Significantly brighten ambient light for better visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    gameState.world.scene.add(ambientLight);
    gameState.world.lights.ambient = ambientLight;
    
    // Stronger directional light with better positioning
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(50, 200, 100);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    gameState.world.scene.add(directionalLight);
    gameState.world.lights.directional = directionalLight;
    
    // Add hemisphere light for better environmental lighting
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x556B2F, 0.8);
    gameState.world.scene.add(hemisphereLight);
    gameState.world.lights.hemisphere = hemisphereLight;
    
    // Add a helper light near the player for better visibility
    const playerLight = new THREE.PointLight(0xffffff, 1.0, 50);
    playerLight.position.set(0, 10, 0);
    gameState.world.scene.add(playerLight);
    gameState.world.lights.player = playerLight;
}

function createSkybox() {
    // Create a simple sky dome with brighter color
    const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
    const skyMaterial = new THREE.MeshBasicMaterial({
        color: 0x87CEEB, // Light blue
        side: THREE.BackSide
    });
    const skybox = new THREE.Mesh(skyGeometry, skyMaterial);
    gameState.world.scene.add(skybox);
    gameState.world.skybox = skybox;
    
    // Add some clouds (simple planes with cloud textures)
    const cloudTexture = new THREE.TextureLoader().load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/clouds.jpg');
    for (let i = 0; i < 20; i++) {
        const cloudGeometry = new THREE.PlaneGeometry(100, 100);
        const cloudMaterial = new THREE.MeshBasicMaterial({
            map: cloudTexture,
            transparent: true,
            opacity: 0.6,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
        
        // Random position in the sky
        cloud.position.set(
            Math.random() * 400 - 200,
            Math.random() * 100 + 150,
            Math.random() * 400 - 200
        );
        cloud.rotation.x = Math.PI / 2;
        gameState.world.scene.add(cloud);
    }
}

function createHeightMap(size) {
    // Create a 2D array to store height values
    const heightMap = new Array(size);
    for (let i = 0; i < size; i++) {
        heightMap[i] = new Array(size);
    }
    
    // Generate height values using multiple passes of noise
    // This creates more natural-looking terrain with features at different scales
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            // Start with a flat base
            let height = 0;
            
            // Large-scale features (hills, valleys)
            height += Math.sin(x * 0.02) * Math.cos(y * 0.02) * 0.5;
            
            // Medium-scale features
            height += Math.sin(x * 0.1) * Math.cos(y * 0.08) * 0.2;
            
            // Small-scale features (bumps, small variations)
            height += Math.sin(x * 0.4 + y * 0.3) * 0.05;
            
            // Add some randomness for texture
            height += Math.random() * 0.05;
            
            // Normalize height to 0-1 range
            height = (height + 1) * 0.5;
            
            // Store the calculated height
            heightMap[y][x] = height;
        }
    }
    
    // Create a central flat area for starting zone
    const center = Math.floor(size / 2);
    const flatRadius = size / 10;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const distFromCenter = Math.sqrt(Math.pow(x - center, 2) + Math.pow(y - center, 2));
            if (distFromCenter < flatRadius) {
                // Smooth transition from flat area to terrain
                const fade = Math.min(1, (distFromCenter / flatRadius));
                const originalHeight = heightMap[y][x];
                const flatHeight = 0.2; // Slightly above water level
                heightMap[y][x] = flatHeight + (originalHeight - flatHeight) * fade;
            }
        }
    }
    
    return heightMap;
}

function generateTerrain() {
    // Create a larger terrain with more detail
    const size = 1000;
    const segments = 128;
    const textureRepeat = 16;
    
    // Create terrain geometry with various heights
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    geometry.rotateX(-Math.PI / 2); // Rotate to be horizontal
    
    // Apply height variations to create hills, valleys, etc.
    const vertices = geometry.attributes.position.array;
    const heightMap = createHeightMap(segments + 1);
    
    for (let i = 0, j = 0; i < vertices.length; i += 3, j++) {
        const x = Math.floor(j % (segments + 1));
        const y = Math.floor(j / (segments + 1));
        vertices[i + 1] = heightMap[y][x] * 30; // Apply height
    }
    
    // Update normals after changing vertices
    geometry.computeVertexNormals();
    
    // Load terrain textures
    const textureLoader = new THREE.TextureLoader();
    
    // Use a simple color material if textures don't load
    const material = new THREE.MeshStandardMaterial({
        color: 0x3a7a50, // Green for grass
        roughness: 0.8,
        metalness: 0.2
    });
    
    // Try to load textures, but use the color material as fallback
    try {
        // Base texture (grass)
        textureLoader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/terrain/grasslight-big.jpg', 
            (grassTexture) => {
                grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
                grassTexture.repeat.set(textureRepeat, textureRepeat);
                material.map = grassTexture;
                material.needsUpdate = true;
            }
        );
        
        // Detail texture (to add small details)
        textureLoader.load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@master/examples/textures/terrain/grasslight-big-nm.jpg',
            (detailTexture) => {
                detailTexture.wrapS = detailTexture.wrapT = THREE.RepeatWrapping;
                detailTexture.repeat.set(textureRepeat * 2, textureRepeat * 2);
                material.normalMap = detailTexture;
                material.needsUpdate = true;
            }
        );
    } catch (error) {
        console.error("Failed to load terrain textures", error);
        // Continue with the color material
    }
    
    // Create terrain mesh
    const terrain = new THREE.Mesh(geometry, material);
    terrain.receiveShadow = true;
    terrain.position.y = -5; // Lower it slightly
    gameState.world.scene.add(terrain);
    gameState.world.terrain = terrain;
    
    // Add a grid helper to help with orientation
    const gridHelper = new THREE.GridHelper(size, 50, 0x000000, 0x000000);
    gridHelper.position.y = 0.1; // Slightly above terrain
    gameState.world.scene.add(gridHelper);
}

function addEnvironmentObjects() {
    // Add trees, rocks, etc.
    const treePositions = [];
    const rockPositions = [];
    
    // Generate some random positions for trees (avoiding the center area)
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * 800 - 400;
        const z = Math.random() * 800 - 400;
        
        // Keep the center area clear for the player
        const distFromCenter = Math.sqrt(x * x + z * z);
        if (distFromCenter > 50) {
            treePositions.push({ x, z });
        }
    }
    
    // Generate positions for rocks
    for (let i = 0; i < 50; i++) {
        const x = Math.random() * 800 - 400;
        const z = Math.random() * 800 - 400;
        
        // Keep the center area clear for the player
        const distFromCenter = Math.sqrt(x * x + z * z);
        if (distFromCenter > 30) {
            rockPositions.push({ x, z });
        }
    }
    
    // Create simple tree models
    treePositions.forEach(pos => {
        // Tree trunk (cylinder)
        const trunkGeometry = new THREE.CylinderGeometry(1, 1.5, 10, 8);
        const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 }); // Brown
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.set(pos.x, 5, pos.z);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        gameState.world.scene.add(trunk);
        
        // Tree foliage (cone)
        const foliageGeometry = new THREE.ConeGeometry(5, 15, 8);
        const foliageMaterial = new THREE.MeshPhongMaterial({ color: 0x228B22 }); // Forest green
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.set(pos.x, 15, pos.z);
        foliage.castShadow = true;
        foliage.receiveShadow = true;
        gameState.world.scene.add(foliage);
    });
    
    // Create simple rock models
    rockPositions.forEach(pos => {
        const rockGeometry = new THREE.DodecahedronGeometry(
            2 + Math.random() * 3, // Random size
            0 // No detail
        );
        const rockMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x808080, // Gray
            flatShading: true
        });
        const rock = new THREE.Mesh(rockGeometry, rockMaterial);
        
        // Position the rock and add some random rotation
        rock.position.set(pos.x, 2, pos.z);
        rock.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        rock.castShadow = true;
        rock.receiveShadow = true;
        gameState.world.scene.add(rock);
    });
    
    // Add a simple water feature
    const waterGeometry = new THREE.PlaneGeometry(100, 100);
    const waterMaterial = new THREE.MeshPhongMaterial({
        color: 0x4169E1, // Royal blue
        transparent: true,
        opacity: 0.7,
        specular: 0xFFFFFF,
        shininess: 100
    });
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.set(100, -1, 100); // Positioned away from center
    gameState.world.scene.add(water);
}

function createPlayerCharacter() {
    if (!gameState.playerData || !gameState.playerData.spriteUrl) {
        console.error('No player data or sprite available');
        
        // Create a placeholder character if no sprite is available
        const geometry = new THREE.BoxGeometry(5, 5, 1);
        const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const placeholder = new THREE.Mesh(geometry, material);
        placeholder.position.set(0, 5, 0); // Ensure it's visible above terrain
        gameState.world.scene.add(placeholder);
        gameState.world.player = placeholder;
        
        // Position camera to see the placeholder
        gameState.world.camera.position.set(0, 15, 30);
        gameState.world.camera.lookAt(placeholder.position);
        
        return;
    }
    
    // Create a plane with the character sprite as a texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(gameState.playerData.spriteUrl, (texture) => {
        // Create a plane for the character sprite - make it larger for visibility
        const playerMaterial = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        const playerGeometry = new THREE.PlaneGeometry(10, 10); // Larger size
        const player = new THREE.Mesh(playerGeometry, playerMaterial);
        
        // Position the player higher and ensure it's visible
        player.position.set(0, 10, 0); // Elevated position
        
        // Add player to the scene
        gameState.world.scene.add(player);
        gameState.world.player = player;
        
        // Position camera behind and above the player
        gameState.world.camera.position.set(0, 20, 30);
        gameState.world.camera.lookAt(player.position);
        
        // Add debug sphere to show player position
        const debugSphere = new THREE.Mesh(
            new THREE.SphereGeometry(1, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        debugSphere.position.copy(player.position);
        debugSphere.position.y -= 5; // Below player
        gameState.world.scene.add(debugSphere);
        
        console.log("Player created at position:", player.position);
    });
}

function setupControls() {
    // Add camera controls with better initial settings
    const controls = new OrbitControls(gameState.world.camera, gameState.world.renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.25;
    controls.screenSpacePanning = false;
    controls.minDistance = 10;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI / 2 - 0.1; // Prevent going below ground
    
    // Set initial target to origin if no player exists yet
    if (!gameState.world.player) {
        controls.target.set(0, 0, 0);
    }
    
    gameState.world.controls = controls;
    
    // Show game instructions when controls are set up
    document.getElementById('game-instructions').style.display = 'block';
}

function setupInputHandlers() {
    // Set up keyboard event listeners for character movement
    window.addEventListener('keydown', (event) => {
        gameState.world.keyStates[event.code] = true;
    });
    
    window.addEventListener('keyup', (event) => {
        gameState.world.keyStates[event.code] = false;
    });
}

function onWindowResize() {
    // Update camera aspect ratio and renderer size when window resizes
    gameState.world.camera.aspect = window.innerWidth / window.innerHeight;
    gameState.world.camera.updateProjectionMatrix();
    gameState.world.renderer.setSize(window.innerWidth, window.innerHeight);
}

function movePlayer(deltaTime) {
    // Check if player exists
    if (!gameState.world.player) return;
    
    const moveSpeed = 10 * deltaTime; // Adjust speed as needed
    const player = gameState.world.player;
    let moved = false;
    
    // Move forward
    if (gameState.world.keyStates['KeyW'] || gameState.world.keyStates['ArrowUp']) {
        player.position.z -= moveSpeed;
        moved = true;
    }
    
    // Move backward
    if (gameState.world.keyStates['KeyS'] || gameState.world.keyStates['ArrowDown']) {
        player.position.z += moveSpeed;
        moved = true;
    }
    
    // Move left
    if (gameState.world.keyStates['KeyA'] || gameState.world.keyStates['ArrowLeft']) {
        player.position.x -= moveSpeed;
        moved = true;
    }
    
    // Move right
    if (gameState.world.keyStates['KeyD'] || gameState.world.keyStates['ArrowRight']) {
        player.position.x += moveSpeed;
        moved = true;
    }
    
    // If the player has moved, make the sprite always face the camera (billboard technique)
    if (moved) {
        // Update player's Y position based on terrain height (keep higher to stay visible)
        // In a full implementation, you would do proper terrain height sampling
        player.position.y = 10 + Math.sin(player.position.x * 0.05) * Math.cos(player.position.z * 0.05) * 3;
        
        // Update player light position to follow player
        if (gameState.world.lights.player) {
            gameState.world.lights.player.position.set(
                player.position.x,
                player.position.y + 5,
                player.position.z
            );
        }
        
        // Make the billboard face the camera
        player.rotation.y = Math.atan2(
            (gameState.world.camera.position.x - player.position.x),
            (gameState.world.camera.position.z - player.position.z)
        );
        
        // Update camera target to follow player
        if (gameState.world.controls) {
            gameState.world.controls.target.copy(player.position);
        }
    }
}

function gameLoop() {
    if (gameState.currentScreen !== 'game') return;
    
    requestAnimationFrame(gameLoop);
    
    const delta = gameState.world.clock.getDelta();
    
    // Update controls
    if (gameState.world.controls) {
        gameState.world.controls.update();
    }
    
    // Move player based on input
    movePlayer(delta);
    
    // Render the scene
    gameState.world.renderer.render(gameState.world.scene, gameState.world.camera);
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