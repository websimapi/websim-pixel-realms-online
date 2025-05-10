import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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
    console.log('Initializing new game world...');
    
    // Create scene with fog for depth
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xC8E6F5, 0.0025);
    
    // Camera with better initial position
    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 25, 40);
    
    // Renderer with improved settings
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x87CEEB); // Sky blue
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
    
    // Set up the scene components
    createSkyBox();
    setupLighting();
    createTerrain();
    addEnvironmentDecoration();
    createPlayerCharacter();
    setupGameControls();
    
    // Start animation loop
    animate();
    
    // Show the instructions
    document.getElementById('game-instructions').style.display = 'block';
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
    
    // Setup input handlers for movement
    setupInputHandlers();
}

function createSkyBox() {
    // Create a gradient sky
    const vertexShader = `
    varying vec3 vWorldPosition;
    void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;
    
    const fragmentShader = `
    uniform vec3 topColor;
    uniform vec3 bottomColor;
    uniform float offset;
    uniform float exponent;
    varying vec3 vWorldPosition;
    void main() {
        float h = normalize(vWorldPosition + offset).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
    }`;
    
    const uniforms = {
        topColor: { value: new THREE.Color(0x0077FF) },
        bottomColor: { value: new THREE.Color(0x89CFF0) },
        offset: { value: 33 },
        exponent: { value: 0.6 }
    };
    
    // Create a large sphere for the sky
    const skyGeo = new THREE.SphereGeometry(400, 32, 15);
    const skyMat = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        side: THREE.BackSide
    });
    
    const sky = new THREE.Mesh(skyGeo, skyMat);
    gameState.world.scene.add(sky);
    
    // Add a simple sun
    const sunGeometry = new THREE.SphereGeometry(10, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.set(100, 100, -100);
    gameState.world.scene.add(sun);
    
    // Add some distant mountains as silhouettes
    const mountainGeometry = new THREE.BufferGeometry();
    const mountainVertices = [];
    const mountainIndices = [];
    
    // Create a range of mountains in the distance
    const mountainWidth = 800;
    const segments = 100;
    const segmentWidth = mountainWidth / segments;
    
    for (let i = 0; i <= segments; i++) {
        const x = -mountainWidth / 2 + i * segmentWidth;
        const height = 40 + Math.sin(i * 0.2) * 20 + Math.sin(i * 0.05) * 30;
        mountainVertices.push(x, 0, -200); // Base
        mountainVertices.push(x, height, -200); // Peak
        
        if (i < segments) {
            const v = i * 2;
            mountainIndices.push(v, v + 1, v + 2);
            mountainIndices.push(v + 1, v + 3, v + 2);
        }
    }
    
    mountainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mountainVertices, 3));
    mountainGeometry.setIndex(mountainIndices);
    mountainGeometry.computeVertexNormals();
    
    const mountainMaterial = new THREE.MeshLambertMaterial({ color: 0x4a6b53, side: THREE.DoubleSide });
    const mountains = new THREE.Mesh(mountainGeometry, mountainMaterial);
    gameState.world.scene.add(mountains);
}

function setupLighting() {
    // Bright ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    gameState.world.scene.add(ambientLight);
    
    // Main directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(100, 100, 50);
    directionalLight.castShadow = true;
    
    // Improve shadow quality
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    
    gameState.world.scene.add(directionalLight);
    
    // Hemisphere light for softer lighting
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x556B2F, 0.6);
    gameState.world.scene.add(hemisphereLight);
    
    // Add a player light that follows the character
    const playerLight = new THREE.PointLight(0xffffcc, 1, 50);
    playerLight.position.set(0, 10, 0);
    playerLight.castShadow = true;
    gameState.world.scene.add(playerLight);
    
    // Store lights for later reference
    gameState.world.lights = {
        ambient: ambientLight,
        directional: directionalLight,
        hemisphere: hemisphereLight,
        player: playerLight
    };
}

function createTerrain() {
    // Create a colorful, stylized terrain inspired by WoW
    const size = 500;
    const resolution = 128;
    
    // Create geometry with higher resolution
    const geometry = new THREE.PlaneGeometry(size, size, resolution, resolution);
    geometry.rotateX(-Math.PI / 2); // Make it horizontal
    
    // Generate height data
    const heightData = generateHeightMap(resolution + 1);
    
    // Apply height data to vertices
    const positions = geometry.attributes.position.array;
    for (let i = 0, j = 0; i < positions.length; i += 3, j++) {
        const x = Math.floor(j % (resolution + 1));
        const y = Math.floor(j / (resolution + 1));
        positions[i + 1] = heightData[y][x] * 25; // Scale height
    }
    
    // Update normals
    geometry.computeVertexNormals();
    
    // Load textures (use texture atlas)
    const textureLoader = new THREE.TextureLoader();
    
    // Create material
    const material = new THREE.MeshStandardMaterial({
        color: 0x8BC34A, // Default color if texture fails to load
        roughness: 0.8,
        metalness: 0.2,
        vertexColors: false,
    });
    
    // Create the mesh
    const terrain = new THREE.Mesh(geometry, material);
    terrain.receiveShadow = true;
    gameState.world.scene.add(terrain);
    gameState.world.terrain = terrain;
    
    // Optional: Load textures asynchronously
    textureLoader.load('https://threejs.org/examples/textures/terrain/grasslight-big.jpg', (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(16, 16);
        material.map = texture;
        material.needsUpdate = true;
    });
    
    // Add water
    addWater();
    
    // Add path from center
    createPath();
}

function generateHeightMap(size) {
    // Generate a more interesting heightmap
    const heightMap = Array(size).fill().map(() => Array(size).fill(0));
    
    // Parameters for our terrain generation
    const scale = 0.01;
    const octaves = 6;
    const persistence = 0.5;
    const lacunarity = 2.0;
    
    // Generate a multi-octave noise-based terrain
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            let amplitude = 1;
            let frequency = 1;
            let noiseHeight = 0;
            
            // Add multiple octaves of noise
            for (let i = 0; i < octaves; i++) {
                // Use simple trig functions as a pseudo-noise generator
                const sampleX = x * scale * frequency;
                const sampleY = y * scale * frequency;
                
                const noise = Math.sin(sampleX) * Math.cos(sampleY) * 0.5 +
                              Math.sin(sampleX * 0.1) * Math.cos(sampleY * 0.15) * 0.25 +
                              Math.sin(sampleX * 5) * Math.cos(sampleY * 5) * 0.1;
                
                noiseHeight += noise * amplitude;
                
                amplitude *= persistence;
                frequency *= lacunarity;
            }
            
            heightMap[y][x] = (noiseHeight + 1) * 0.5; // Normalize to 0-1
        }
    }
    
    // Create a flat central area for player start
    const center = Math.floor(size / 2);
    const flatRadius = 20;
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const distFromCenter = Math.sqrt(Math.pow(x - center, 2) + Math.pow(y - center, 2));
            if (distFromCenter < flatRadius) {
                // Gradually blend from flat to terrain
                const t = Math.max(0, distFromCenter / flatRadius);
                const flatHeight = 0.5;
                heightMap[y][x] = flatHeight * (1 - t) + heightMap[y][x] * t;
            }
        }
    }
    
    return heightMap;
}

function addWater() {
    // Create a shimmering water surface
    const waterGeometry = new THREE.PlaneGeometry(600, 600);
    
    // Create a simple material with some transparency and color
    const waterMaterial = new THREE.MeshPhongMaterial({
        color: 0x2389da,
        transparent: true,
        opacity: 0.6,
        specular: 0xffffff,
        shininess: 100,
    });
    
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -2; // Slightly below ground level
    gameState.world.scene.add(water);
    
    // Animate water
    const waterAnimation = () => {
        water.position.y = -2 + Math.sin(Date.now() * 0.001) * 0.1; // Gentle wave motion
        requestAnimationFrame(waterAnimation);
    };
    
    waterAnimation();
}

function createPath() {
    // Create a visible path from center outward
    const pathGeometry = new THREE.PlaneGeometry(10, 100);
    const pathMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xD2B48C,
        roughness: 1.0,
        metalness: 0.0
    });
    
    const path = new THREE.Mesh(pathGeometry, pathMaterial);
    path.rotation.x = -Math.PI / 2;
    path.position.y = 0.1; // Slightly above terrain
    path.position.z = 50; // Extend forward
    
    gameState.world.scene.add(path);
}

function addEnvironmentDecoration() {
    // Add trees
    addTrees();
    
    // Add rocks
    addRocks();
    
    // Add grass
    addGrass();
    
    // Add landmarks
    addLandmarks();
}

function addTrees() {
    // Create a variety of stylized trees
    const treePositions = [];
    
    // Generate random positions, avoiding the center
    for (let i = 0; i < 150; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 30 + Math.random() * 180; // Keep center clear
        
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        // Skip if on the path
        if (Math.abs(x) < 8 && z > 0 && z < 100) continue;
        
        treePositions.push({ x, z });
    }
    
    // Create tree models
    const treeTypes = ['pine', 'oak', 'willow'];
    treePositions.forEach(pos => {
        const treeType = treeTypes[Math.floor(Math.random() * treeTypes.length)];
        const scale = 0.7 + Math.random() * 0.6;
        
        switch(treeType) {
            case 'pine':
                createPineTree(pos.x, pos.z, scale);
                break;
            case 'oak':
                createOakTree(pos.x, pos.z, scale);
                break;
            case 'willow':
                createWillowTree(pos.x, pos.z, scale);
                break;
        }
    });
}

function createPineTree(x, z, scale) {
    // Create a pine tree (conical shape)
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.8, 5, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    
    trunk.position.set(x, 2.5, z);
    trunk.scale.set(scale, scale, scale);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    
    gameState.world.scene.add(trunk);
    
    // Create 2-3 layers of foliage
    const layers = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < layers; i++) {
        const foliageHeight = 4 - i * 0.5;
        const foliageRadius = 3 - i * 0.4;
        
        const foliageGeometry = new THREE.ConeGeometry(foliageRadius, foliageHeight, 8);
        const foliageMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x2D4F21, 
            flatShading: true 
        });
        
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.set(x, 5 + i * 3, z);
        foliage.scale.set(scale, scale, scale);
        foliage.castShadow = true;
        foliage.receiveShadow = true;
        
        gameState.world.scene.add(foliage);
    }
}

function createOakTree(x, z, scale) {
    // Create an oak tree (round foliage)
    const trunkGeometry = new THREE.CylinderGeometry(0.7, 1.2, 8, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    
    trunk.position.set(x, 4, z);
    trunk.scale.set(scale, scale, scale);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    
    gameState.world.scene.add(trunk);
    
    // Create round foliage
    const foliageGeometry = new THREE.SphereGeometry(4, 8, 8);
    const foliageMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4CAF50, 
        flatShading: true 
    });
    
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.set(x, 10, z);
    foliage.scale.set(scale, scale * 0.8, scale);
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    
    gameState.world.scene.add(foliage);
}

function createWillowTree(x, z, scale) {
    // Create a willow tree (drooping foliage)
    const trunkGeometry = new THREE.CylinderGeometry(0.6, 1.0, 10, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    
    trunk.position.set(x, 5, z);
    trunk.scale.set(scale, scale, scale);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    
    gameState.world.scene.add(trunk);
    
    // Create drooping foliage
    const foliageGeometry = new THREE.SphereGeometry(5, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.8);
    const foliageMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8BC34A, 
        flatShading: true,
        side: THREE.DoubleSide
    });
    
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.set(x, 10, z);
    foliage.scale.set(scale, scale * 0.8, scale);
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    
    gameState.world.scene.add(foliage);
}

function addRocks() {
    // Add various rocks throughout the scene
    const rockPositions = [];
    
    // Generate random positions
    for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 20 + Math.random() * 200;
        
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        // Skip if on the path
        if (Math.abs(x) < 8 && z > 0 && z < 100) continue;
        
        rockPositions.push({ x, z });
    }
    
    rockPositions.forEach(pos => {
        createRock(pos.x, pos.z);
    });
}

function createRock(x, z) {
    const rockType = Math.floor(Math.random() * 3);
    const scale = 0.5 + Math.random() * 2;
    
    let rockGeometry;
    
    switch(rockType) {
        case 0:
            rockGeometry = new THREE.DodecahedronGeometry(2, 0);
            break;
        case 1:
            rockGeometry = new THREE.OctahedronGeometry(2, 0);
            break;
        case 2:
            rockGeometry = new THREE.TetrahedronGeometry(2, 0);
            break;
    }
    
    // Apply random deformation
    const positions = rockGeometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        positions[i] += (Math.random() - 0.5) * 0.5;
        positions[i + 1] += (Math.random() - 0.5) * 0.5;
        positions[i + 2] += (Math.random() - 0.5) * 0.5;
    }
    
    rockGeometry.computeVertexNormals();
    
    // Get height at this position
    const y = getHeightAt(x, z) + 0.5;
    
    const rockMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x888888, 
        roughness: 0.8,
        metalness: 0.2,
        flatShading: true
    });
    
    const rock = new THREE.Mesh(rockGeometry, rockMaterial);
    rock.position.set(x, y, z);
    rock.scale.set(scale, scale * 0.8, scale);
    rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );
    rock.castShadow = true;
    rock.receiveShadow = true;
    
    gameState.world.scene.add(rock);
}

function addGrass() {
    // Add grass patches using instanced meshes for performance
    const instanceCount = 5000;
    const grassGeometry = new THREE.PlaneGeometry(1, 2);
    grassGeometry.translate(0, 1, 0); // Center at bottom
    
    const grassMaterial = new THREE.MeshStandardMaterial({
        color: 0x7CFC00,
        side: THREE.DoubleSide,
        alphaTest: 0.5
    });
    
    const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, instanceCount);
    
    // Temporary transformation matrix
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const rotation = new THREE.Euler();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    
    // Position grass instances
    for (let i = 0; i < instanceCount; i++) {
        // Random position in a ring around center (avoid center clearing)
        const angle = Math.random() * Math.PI * 2;
        const radius = 30 + Math.random() * 180;
        
        position.x = Math.cos(angle) * radius;
        position.z = Math.sin(angle) * radius;
        
        // Skip if on the path
        if (Math.abs(position.x) < 8 && position.z > 0 && position.z < 100) {
            i--;
            continue;
        }
        
        // Get height at this position
        position.y = getHeightAt(position.x, position.z);
        
        // Random rotation
        rotation.y = Math.random() * Math.PI;
        quaternion.setFromEuler(rotation);
        
        // Random scale
        const grassScale = 0.6 + Math.random() * 0.8;
        scale.set(grassScale, grassScale, grassScale);
        
        // Apply transformations
        matrix.compose(position, quaternion, scale);
        grass.setMatrixAt(i, matrix);
    }
    
    grass.instanceMatrix.needsUpdate = true;
    gameState.world.scene.add(grass);
}

function addLandmarks() {
    // Add distinctive landmarks to help with navigation
    
    // 1. A small tower in the distance
    createTower(100, 70);
    
    // 2. A stone circle
    createStoneCircle(-80, 100);
    
    // 3. A large tree as a focal point
    createLargeTree(-120, -50);
    
    // 4. A small village/camp
    createCamp(150, -80);
}

function createTower(x, z) {
    // Create a simple tower
    const towerHeight = 30;
    const towerBaseGeometry = new THREE.CylinderGeometry(6, 8, 8, 8);
    const towerMidGeometry = new THREE.CylinderGeometry(5, 6, 15, 8);
    const towerTopGeometry = new THREE.ConeGeometry(6, 10, 8);
    
    const stoneMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xAAAAAA,
        roughness: 0.8
    });
    
    const towerBase = new THREE.Mesh(towerBaseGeometry, stoneMaterial);
    towerBase.position.set(x, 4, z);
    towerBase.castShadow = true;
    towerBase.receiveShadow = true;
    
    const towerMid = new THREE.Mesh(towerMidGeometry, stoneMaterial);
    towerMid.position.set(x, 15, z);
    towerMid.castShadow = true;
    towerMid.receiveShadow = true;
    
    const roofMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x0000FF,
        roughness: 0.6,
        metalness: 0.2
    });
    
    const towerTop = new THREE.Mesh(towerTopGeometry, roofMaterial);
    towerTop.position.set(x, 28, z);
    towerTop.castShadow = true;
    towerTop.receiveShadow = true;
    
    gameState.world.scene.add(towerBase);
    gameState.world.scene.add(towerMid);
    gameState.world.scene.add(towerTop);
}

function createStoneCircle(x, z) {
    // Create a circle of standing stones
    const numStones = 8;
    const radius = 12;
    
    const stoneMaterial = new THREE.MeshStandardMaterial({
        color: 0x888888,
        roughness: 0.9,
        flatShading: true
    });
    
    for (let i = 0; i < numStones; i++) {
        const angle = (i / numStones) * Math.PI * 2;
        const stoneX = x + Math.cos(angle) * radius;
        const stoneZ = z + Math.sin(angle) * radius;
        
        const height = 5 + Math.random() * 3;
        const width = 2 + Math.random();
        const depth = 1 + Math.random() * 0.5;
        
        const stoneGeometry = new THREE.BoxGeometry(width, height, depth);
        
        // Distort the geometry slightly
        const positions = stoneGeometry.attributes.position.array;
        for (let j = 0; j < positions.length; j += 3) {
            if (j > 9) { // Don't move bottom vertices
                positions[j] += (Math.random() - 0.5) * 0.3;
                positions[j + 2] += (Math.random() - 0.5) * 0.3;
            }
        }
        
        stoneGeometry.computeVertexNormals();
        
        const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
        stone.position.set(stoneX, height / 2, stoneZ);
        stone.rotation.y = Math.random() * Math.PI * 0.25;
        stone.castShadow = true;
        stone.receiveShadow = true;
        
        gameState.world.scene.add(stone);
    }
    
    // Add a center altar stone
    const altarGeometry = new THREE.BoxGeometry(5, 2, 5);
    const altar = new THREE.Mesh(altarGeometry, stoneMaterial);
    altar.position.set(x, 1, z);
    altar.castShadow = true;
    altar.receiveShadow = true;
    
    gameState.world.scene.add(altar);
}

function createLargeTree(x, z) {
    // Create an extra large, distinctive tree
    const trunkGeometry = new THREE.CylinderGeometry(2, 3, 15, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513,
        roughness: 0.9
    });
    
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.set(x, 7.5, z);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    
    gameState.world.scene.add(trunk);
    
    // Create multiple layers of foliage
    const foliageMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x228B22,
        flatShading: true
    });
    
    const foliage1 = new THREE.Mesh(
        new THREE.SphereGeometry(8, 12, 12),
        foliageMaterial
    );
    foliage1.position.set(x, 15, z);
    foliage1.castShadow = true;
    foliage1.receiveShadow = true;
    gameState.world.scene.add(foliage1);
    
    const foliage2 = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        foliageMaterial
    );
    foliage2.position.set(x, 22, z);
    foliage2.castShadow = true;
    foliage2.receiveShadow = true;
    gameState.world.scene.add(foliage2);
    
    const foliage3 = new THREE.Mesh(
        new THREE.SphereGeometry(4, 12, 12),
        foliageMaterial
    );
    foliage3.position.set(x, 27, z);
    foliage3.castShadow = true;
    foliage3.receiveShadow = true;
    gameState.world.scene.add(foliage3);
}

function createCamp(x, z) {
    // Create a small camp with tents and a campfire
    
    // Campfire
    const firebaseGeometry = new THREE.CylinderGeometry(2, 2, 0.5, 8);
    const firebaseMaterial = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const firebase = new THREE.Mesh(firebaseGeometry, firebaseMaterial);
    firebase.position.set(x, 0.25, z);
    gameState.world.scene.add(firebase);
    
    // Logs in campfire
    for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const logX = x + Math.cos(angle) * 1;
        const logZ = z + Math.sin(angle) * 1;
        
        const logGeometry = new THREE.CylinderGeometry(0.3, 0.3, 2, 6);
        const logMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const log = new THREE.Mesh(logGeometry, logMaterial);
        
        log.position.set(logX, 0.5, logZ);
        log.rotation.x = Math.PI / 2;
        log.rotation.z = angle;
        
        gameState.world.scene.add(log);
    }
    
    // Fire light (point light)
    const fireLight = new THREE.PointLight(0xFF6600, 1, 20);
    fireLight.position.set(x, 2, z);
    gameState.world.scene.add(fireLight);
    
    // Animate fire light
    const fireAnimation = () => {
        if (gameState.currentScreen === 'game') {
            fireLight.intensity = 0.8 + Math.random() * 0.4;
            requestAnimationFrame(fireAnimation);
        }
    };
    fireAnimation();
    
    // Add tents
    createTent(x + 8, z + 3, Math.PI * 0.2);
    createTent(x - 5, z + 7, -Math.PI * 0.1);
    createTent(x + 3, z - 8, Math.PI * 0.7);
}

function createTent(x, z, rotation) {
    const tentHeight = 3;
    const tentWidth = 4;
    const tentDepth = 5;
    
    // Create tent shape
    const tentGeometry = new THREE.ConeGeometry(tentWidth, tentHeight, 4, 1, false, Math.PI/4);
    const tentMaterial = new THREE.MeshStandardMaterial({ 
        color: Math.random() > 0.5 ? 0x8B4513 : 0x556B2F, 
        side: THREE.DoubleSide
    });
    
    const tent = new THREE.Mesh(tentGeometry, tentMaterial);
    tent.position.set(x, tentHeight/2, z);
    tent.rotation.y = rotation;
    tent.castShadow = true;
    tent.receiveShadow = true;
    
    gameState.world.scene.add(tent);
}

// Helper function to estimate height at a point (simple version)
function getHeightAt(x, z) {
    // Simple height function based on distance from center
    const distance = Math.sqrt(x*x + z*z);
    let height = 0;
    
    // Use a combination of sine waves for natural terrain
    height += Math.sin(x * 0.02) * Math.cos(z * 0.02) * 2;
    height += Math.sin(x * 0.05 + z * 0.03) * 1.5;
    height += Math.sin(distance * 0.01) * 2;
    
    // Ensure the central area is flat
    const centerDistance = Math.sqrt(x*x + z*z);
    if (centerDistance < 20) {
        const blend = centerDistance / 20;
        height = height * blend;
    }
    
    return height;
}

function createPlayerCharacter() {
    if (!gameState.playerData || !gameState.playerData.spriteUrl) {
        console.error('No player data or sprite available');
        
        // Create a placeholder character if no sprite is available
        const geometry = new THREE.BoxGeometry(5, 10, 1);
        const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const placeholder = new THREE.Mesh(geometry, material);
        placeholder.position.set(0, 5, 0); // Ensure it's visible above terrain
        gameState.world.scene.add(placeholder);
        gameState.world.player = placeholder;
        
        return;
    }
    
    // Create a texture from the player sprite
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(gameState.playerData.spriteUrl, (texture) => {
        // Create a plane for the character sprite
        const playerMaterial = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        const playerGeometry = new THREE.PlaneGeometry(10, 10);
        const player = new THREE.Mesh(playerGeometry, playerMaterial);
        
        // Position the player above the terrain
        player.position.set(0, 5, 0);
        
        // Add player to the scene
        gameState.world.scene.add(player);
        gameState.world.player = player;
        
        // Position camera to follow player
        gameState.world.camera.position.set(0, 25, 40);
        gameState.world.camera.lookAt(player.position);
        
        console.log("Player created at position:", player.position);
    });
}

function setupGameControls() {
    // Add camera controls with better initial settings
    const controls = new OrbitControls(gameState.world.camera, gameState.world.renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.2;
    controls.screenSpacePanning = false;
    controls.minDistance = 10;
    controls.maxDistance = 100;
    controls.maxPolarAngle = Math.PI / 2 - 0.1; // Prevent going below ground
    
    // Set initial target to origin if no player exists yet
    controls.target.set(0, 5, 0);
    controls.update();
    
    gameState.world.controls = controls;
}

function setupInputHandlers() {
    // Keyboard event listeners for character movement
    window.addEventListener('keydown', (event) => {
        gameState.world.keyStates[event.code] = true;
    });
    
    window.addEventListener('keyup', (event) => {
        gameState.world.keyStates[event.code] = false;
    });
}

// Animation loop
function animate() {
    if (gameState.currentScreen !== 'game') return;
    
    requestAnimationFrame(animate);
    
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

function movePlayer(deltaTime) {
    // Check if player exists
    if (!gameState.world.player) return;
    
    const moveSpeed = 20 * deltaTime; // Faster movement
    const player = gameState.world.player;
    let moved = false;
    
    // Forward/backward movement is along camera forward vector
    const cameraDirection = new THREE.Vector3();
    gameState.world.camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0; // Keep movement horizontal
    cameraDirection.normalize();
    
    // Right vector (perpendicular to camera direction)
    const cameraRight = new THREE.Vector3(
        cameraDirection.z,
        0,
        -cameraDirection.x
    );
    
    // Move forward
    if (gameState.world.keyStates['KeyW'] || gameState.world.keyStates['ArrowUp']) {
        player.position.add(cameraDirection.clone().multiplyScalar(moveSpeed));
        moved = true;
    }
    
    // Move backward
    if (gameState.world.keyStates['KeyS'] || gameState.world.keyStates['ArrowDown']) {
        player.position.add(cameraDirection.clone().multiplyScalar(-moveSpeed));
        moved = true;
    }
    
    // Move left
    if (gameState.world.keyStates['KeyA'] || gameState.world.keyStates['ArrowLeft']) {
        player.position.add(cameraRight.clone().multiplyScalar(-moveSpeed));
        moved = true;
    }
    
    // Move right
    if (gameState.world.keyStates['KeyD'] || gameState.world.keyStates['ArrowRight']) {
        player.position.add(cameraRight.clone().multiplyScalar(moveSpeed));
        moved = true;
    }
    
    // If player moved, update position and facing
    if (moved) {
        // Update player's Y position based on terrain
        player.position.y = getHeightAt(player.position.x, player.position.z) + 5;
        
        // Update player light position to follow player
        if (gameState.world.lights && gameState.world.lights.player) {
            gameState.world.lights.player.position.set(
                player.position.x,
                player.position.y + 5,
                player.position.z
            );
        }
        
        // Make the billboard face the camera
        const cameraPosition = gameState.world.camera.position.clone();
        cameraPosition.y = player.position.y;
        player.lookAt(cameraPosition);
        
        // Update camera controls target to follow player
        if (gameState.world.controls) {
            gameState.world.controls.target.copy(player.position);
        }
    }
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

function onWindowResize() {
    // Update camera aspect ratio and renderer size when window resizes
    gameState.world.camera.aspect = window.innerWidth / window.innerHeight;
    gameState.world.camera.updateProjectionMatrix();
    gameState.world.renderer.setSize(window.innerWidth, window.innerHeight);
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