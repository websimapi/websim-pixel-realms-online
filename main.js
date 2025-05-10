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
    
    // Game world state
    game: {
        scene: null,
        camera: null,
        renderer: null,
        terrain: null,
        player: {
            sprite: null,
            targetPosition: new THREE.Vector3(0, 0, 0),
            movementSpeed: 0.05,
            isMoving: false
        },
        raycaster: new THREE.Raycaster(),
        mouse: new THREE.Vector2(),
        clock: new THREE.Clock(),
        gridSize: 100, // Size of one terrain grid cell
        visibleRange: 2, // How many grid cells are visible in each direction
        loadedChunks: {} // Track loaded terrain chunks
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
        // Generate base prompt for character sprite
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
    
    // Remove THREE.js background from menu if it exists
    const existingCanvas = document.querySelector('canvas');
    if (existingCanvas) {
        existingCanvas.remove();
    }
    
    // Initialize the 3D game world
    initGameWorld();
    
    // Setup the UI overlays
    setupGameUI();
    
    gameState.currentScreen = 'game';
}

function initGameWorld() {
    const game = gameState.game;
    const container = document.getElementById('game-container');
    
    // Initialize scene
    game.scene = new THREE.Scene();
    game.scene.background = new THREE.Color(0x87CEEB); // Sky blue background
    
    // Initialize top-down orthographic camera
    const aspect = window.innerWidth / window.innerHeight;
    const frustumSize = 20;
    game.camera = new THREE.OrthographicCamera(
        frustumSize * aspect / -2,
        frustumSize * aspect / 2,
        frustumSize / 2,
        frustumSize / -2,
        0.1,
        1000
    );
    game.camera.position.set(0, 20, 0); // Position high above the terrain
    game.camera.lookAt(0, 0, 0); // Look down at the center
    game.camera.rotation.z = 0; // Keep the camera rotation consistent
    
    // Initialize renderer
    game.renderer = new THREE.WebGLRenderer({ antialias: true });
    game.renderer.setSize(window.innerWidth, window.innerHeight);
    game.renderer.shadowMap.enabled = true;
    container.appendChild(game.renderer.domElement);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    game.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.right = 30;
    directionalLight.shadow.camera.left = -30;
    directionalLight.shadow.camera.top = 30;
    directionalLight.shadow.camera.bottom = -30;
    game.scene.add(directionalLight);
    
    // Initialize the terrain system
    initTerrain();
    
    // Initialize the player
    initPlayer();
    
    // Setup event listeners for point-and-click movement
    window.addEventListener('click', onMouseClick, false);
    window.addEventListener('resize', onWindowResize, false);
    
    // Start the game loop
    gameLoop();
}

function initTerrain() {
    const game = gameState.game;
    
    // Create a grid of terrain chunks around the origin (0,0)
    for (let x = -game.visibleRange; x <= game.visibleRange; x++) {
        for (let z = -game.visibleRange; z <= game.visibleRange; z++) {
            createTerrainChunk(x, z);
        }
    }
}

function createTerrainChunk(gridX, gridZ) {
    const game = gameState.game;
    const chunkKey = `${gridX},${gridZ}`;
    
    // Skip if this chunk is already loaded
    if (game.loadedChunks[chunkKey]) return;
    
    // Calculate world position for this chunk
    const worldX = gridX * game.gridSize;
    const worldZ = gridZ * game.gridSize;
    
    // Create ground plane for this chunk
    const groundGeometry = new THREE.PlaneGeometry(game.gridSize, game.gridSize, 1, 1);
    
    // Determine chunk type based on position (for visual variety)
    let groundMaterial;
    const distanceFromOrigin = Math.sqrt(gridX * gridX + gridZ * gridZ);
    
    if (gridX === 0 && gridZ === 0) {
        // Center chunk (starting area)
        groundMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x7cfc00, // Light green for starting area
            roughness: 0.8 
        });
    } else if (distanceFromOrigin < 2) {
        // Near chunks (grassland)
        groundMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x567d46, 
            roughness: 0.8 
        });
    } else {
        // Far chunks (randomly select a biome)
        const biomeType = Math.floor(Math.random() * 4);
        switch(biomeType) {
            case 0: // Forest
                groundMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0x2e5d30, 
                    roughness: 0.7 
                });
                break;
            case 1: // Desert
                groundMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0xd2b48c, 
                    roughness: 0.5 
                });
                break;
            case 2: // Mountain
                groundMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0x808080, 
                    roughness: 0.9 
                });
                break;
            case 3: // Swamp
                groundMaterial = new THREE.MeshStandardMaterial({ 
                    color: 0x6b8e23, 
                    roughness: 0.6 
                });
                break;
        }
    }
    
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2; // Rotate to be horizontal
    ground.position.set(worldX, 0, worldZ);
    ground.receiveShadow = true;
    game.scene.add(ground);
    
    // Add grid lines for visual reference
    const lineColor = 0x000000;
    const lineOpacity = 0.2;
    const gridHelper = new THREE.GridHelper(game.gridSize, 10, lineColor, lineColor);
    gridHelper.position.set(worldX, 0.01, worldZ);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = lineOpacity;
    game.scene.add(gridHelper);
    
    // Add some decorative elements based on biome type
    if (distanceFromOrigin > 0) {
        addTerrainDecorations(worldX, worldZ, groundMaterial.color.getHex());
    }
    
    // Track this chunk as loaded
    game.loadedChunks[chunkKey] = {
        ground: ground,
        gridHelper: gridHelper,
        decorations: [] // Will store references to decoration objects
    };
}

function addTerrainDecorations(chunkX, chunkZ, biomeColor) {
    const game = gameState.game;
    const decorations = [];
    
    // Number of decorations to add based on biome
    const numDecorations = Math.floor(Math.random() * 5) + 1;
    
    for (let i = 0; i < numDecorations; i++) {
        // Random position within the chunk
        const offsetX = (Math.random() - 0.5) * (game.gridSize * 0.8);
        const offsetZ = (Math.random() - 0.5) * (game.gridSize * 0.8);
        
        const posX = chunkX + offsetX;
        const posZ = chunkZ + offsetZ;
        
        // Create a simple decoration based on biome
        let decoration;
        
        if (biomeColor === 0x2e5d30) { // Forest
            // Create a simple tree
            const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1, 8);
            const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
            const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
            
            const leavesGeometry = new THREE.ConeGeometry(1, 2, 8);
            const leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x2e5d30 });
            const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
            leaves.position.y = 1.5;
            
            decoration = new THREE.Group();
            decoration.add(trunk);
            decoration.add(leaves);
            decoration.position.set(posX, 0, posZ);
            decoration.scale.setScalar(0.8 + Math.random() * 0.4);
            
        } else if (biomeColor === 0xd2b48c) { // Desert
            // Create a cactus
            const cactusGeometry = new THREE.BoxGeometry(0.4, 1.5, 0.4);
            const cactusMaterial = new THREE.MeshStandardMaterial({ color: 0x2F4F4F });
            decoration = new THREE.Mesh(cactusGeometry, cactusMaterial);
            decoration.position.set(posX, 0.75, posZ);
            
        } else if (biomeColor === 0x808080) { // Mountain
            // Create a rock
            const rockGeometry = new THREE.DodecahedronGeometry(0.5, 0);
            const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x696969 });
            decoration = new THREE.Mesh(rockGeometry, rockMaterial);
            decoration.position.set(posX, 0.3, posZ);
            decoration.rotation.set(Math.random(), Math.random(), Math.random());
            decoration.scale.setScalar(0.6 + Math.random() * 0.8);
            
        } else if (biomeColor === 0x6b8e23) { // Swamp
            // Create a mushroom
            const stemGeometry = new THREE.CylinderGeometry(0.1, 0.15, 0.5, 8);
            const stemMaterial = new THREE.MeshStandardMaterial({ color: 0xE0E0E0 });
            const stem = new THREE.Mesh(stemGeometry, stemMaterial);
            
            const capGeometry = new THREE.SphereGeometry(0.3, 16, 8);
            const capMaterial = new THREE.MeshStandardMaterial({ color: 0xFF4500 });
            const cap = new THREE.Mesh(capGeometry, capMaterial);
            cap.position.y = 0.3;
            cap.scale.y = 0.6;
            
            decoration = new THREE.Group();
            decoration.add(stem);
            decoration.add(cap);
            decoration.position.set(posX, 0, posZ);
            decoration.scale.setScalar(0.4 + Math.random() * 0.3);
        } else {
            // Default - small bush
            const bushGeometry = new THREE.SphereGeometry(0.3, 8, 8);
            const bushMaterial = new THREE.MeshStandardMaterial({ color: 0x3a7d44 });
            decoration = new THREE.Mesh(bushGeometry, bushMaterial);
            decoration.position.set(posX, 0.2, posZ);
            decoration.scale.set(1 + Math.random() * 0.5, 0.8 + Math.random() * 0.3, 1 + Math.random() * 0.5);
        }
        
        // Add the decoration to the scene
        if (decoration) {
            decoration.castShadow = true;
            decoration.receiveShadow = true;
            game.scene.add(decoration);
            decorations.push(decoration);
        }
    }
    
    // Store references to these decorations for later removal if needed
    const chunkKey = `${Math.round(chunkX/game.gridSize)},${Math.round(chunkZ/game.gridSize)}`;
    if (game.loadedChunks[chunkKey]) {
        game.loadedChunks[chunkKey].decorations = decorations;
    }
}

function initPlayer() {
    const game = gameState.game;
    
    // Create a plane for the player sprite
    const spriteGeometry = new THREE.PlaneGeometry(2, 2);
    
    // Load the player's generated sprite as a texture
    if (gameState.playerData && gameState.playerData.spriteUrl) {
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(gameState.playerData.spriteUrl, (texture) => {
            const spriteMaterial = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide
            });
            
            game.player.sprite = new THREE.Mesh(spriteGeometry, spriteMaterial);
            game.player.sprite.position.set(0, 1, 0); // Start at origin, slightly above ground
            game.player.sprite.rotation.x = -Math.PI / 2; // Lay flat
            game.player.sprite.rotation.z = Math.PI; // Face toward camera
            
            // Make sure sprite always faces camera on y-axis
            const playerContainer = new THREE.Group();
            playerContainer.add(game.player.sprite);
            game.scene.add(playerContainer);
            
            // Store the container for billboard effect
            game.player.container = playerContainer;
        });
    } else {
        // Fallback if no sprite is available
        console.warn('No player sprite found, using placeholder');
        const spriteMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        game.player.sprite = new THREE.Mesh(spriteGeometry, spriteMaterial);
        game.player.sprite.position.set(0, 1, 0);
        game.player.sprite.rotation.x = -Math.PI / 2;
        
        const playerContainer = new THREE.Group();
        playerContainer.add(game.player.sprite);
        game.scene.add(playerContainer);
        game.player.container = playerContainer;
    }
    
    // Position camera to follow player
    game.camera.position.set(0, 20, 10);
    game.camera.lookAt(0, 0, 0);
}

function onMouseClick(event) {
    const game = gameState.game;
    
    // Calculate mouse position in normalized device coordinates
    game.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    game.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // Update the raycaster with the camera and mouse position
    game.raycaster.setFromCamera(game.mouse, game.camera);
    
    // Find all terrain chunks that could intersect
    const groundObjects = [];
    Object.values(game.loadedChunks).forEach(chunk => {
        groundObjects.push(chunk.ground);
    });
    
    // Calculate intersections with the ground
    const intersects = game.raycaster.intersectObjects(groundObjects);
    
    // If we clicked on the ground, move the player there
    if (intersects.length > 0) {
        const clickedPoint = intersects[0].point;
        
        // Set the target position for the player
        game.player.targetPosition.copy(clickedPoint);
        game.player.targetPosition.y = 1; // Keep player above ground
        game.player.isMoving = true;
        
        // Visual feedback for click (optional, can be removed)
        createClickMarker(clickedPoint);
    }
}

function createClickMarker(position) {
    const game = gameState.game;
    
    // Create a simple marker to show where the player clicked
    const markerGeometry = new THREE.CircleGeometry(0.3, 16);
    const markerMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x66ccff,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
    });
    
    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.position.copy(position);
    marker.position.y += 0.02; // Slight offset to avoid z-fighting with terrain
    marker.rotation.x = -Math.PI / 2; // Lay flat
    
    game.scene.add(marker);
    
    // Fade out and remove after a short time
    gsap.to(markerMaterial, {
        opacity: 0,
        duration: 1,
        onComplete: () => {
            game.scene.remove(marker);
            marker.geometry.dispose();
            markerMaterial.dispose();
        }
    });
}

function updatePlayerMovement() {
    const game = gameState.game;
    const player = game.player;
    
    if (player.isMoving && player.container) {
        // Calculate distance to target
        const currentPos = player.container.position;
        const targetPos = player.targetPosition;
        
        // Move towards target position
        const deltaX = targetPos.x - currentPos.x;
        const deltaZ = targetPos.z - currentPos.z;
        const distance = Math.sqrt(deltaX * deltaX + deltaZ * deltaZ);
        
        if (distance > 0.1) {
            // Move player towards target
            currentPos.x += (deltaX / distance) * player.movementSpeed;
            currentPos.z += (deltaZ / distance) * player.movementSpeed;
            
            // Update camera to follow player
            game.camera.position.x = currentPos.x;
            game.camera.position.z = currentPos.z + 10;
            game.camera.lookAt(currentPos.x, 0, currentPos.z);
            
            // Check for chunk loading/unloading based on new position
            updateVisibleTerrain(currentPos);
        } else {
            // Close enough to target, stop moving
            player.isMoving = false;
        }
    }
}

function updateVisibleTerrain(playerPosition) {
    const game = gameState.game;
    
    // Calculate which grid cell the player is in
    const playerGridX = Math.floor(playerPosition.x / game.gridSize);
    const playerGridZ = Math.floor(playerPosition.z / game.gridSize);
    
    // Check and create chunks in visible range around player
    for (let x = playerGridX - game.visibleRange; x <= playerGridX + game.visibleRange; x++) {
        for (let z = playerGridZ - game.visibleRange; z <= playerGridZ + game.visibleRange; z++) {
            createTerrainChunk(x, z);
        }
    }
    
    // Check for chunks to unload (outside visible range)
    for (const chunkKey in game.loadedChunks) {
        const [chunkGridX, chunkGridZ] = chunkKey.split(',').map(Number);
        
        const distX = Math.abs(chunkGridX - playerGridX);
        const distZ = Math.abs(chunkGridZ - playerGridZ);
        
        // If chunk is too far away, unload it
        if (distX > game.visibleRange + 1 || distZ > game.visibleRange + 1) {
            unloadTerrainChunk(chunkKey);
        }
    }
}

function unloadTerrainChunk(chunkKey) {
    const game = gameState.game;
    const chunk = game.loadedChunks[chunkKey];
    
    if (chunk) {
        // Remove ground mesh
        game.scene.remove(chunk.ground);
        chunk.ground.geometry.dispose();
        chunk.ground.material.dispose();
        
        // Remove grid helper
        game.scene.remove(chunk.gridHelper);
        
        // Remove decorations
        if (chunk.decorations && chunk.decorations.length > 0) {
            chunk.decorations.forEach(decoration => {
                game.scene.remove(decoration);
                if (decoration.geometry) decoration.geometry.dispose();
                if (decoration.material) decoration.material.dispose();
            });
        }
        
        // Delete the chunk reference
        delete game.loadedChunks[chunkKey];
    }
}

function onWindowResize() {
    const game = gameState.game;
    
    // Update camera aspect ratio
    const aspect = window.innerWidth / window.innerHeight;
    const frustumSize = 20;
    
    game.camera.left = frustumSize * aspect / -2;
    game.camera.right = frustumSize * aspect / 2;
    game.camera.top = frustumSize / 2;
    game.camera.bottom = frustumSize / -2;
    
    game.camera.updateProjectionMatrix();
    game.renderer.setSize(window.innerWidth, window.innerHeight);
}

function gameLoop() {
    const game = gameState.game;
    
    // Only run if we're in the game screen
    if (gameState.currentScreen === 'game') {
        requestAnimationFrame(gameLoop);
        
        // Billboard effect - make player sprite always face camera
        if (game.player.sprite) {
            // The sprite already faces the camera in top-down view
            // but this would be needed for a more angled camera
        }
        
        // Update player movement
        updatePlayerMovement();
        
        // Update other game logic here
        
        // Render the scene
        game.renderer.render(game.scene, game.camera);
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