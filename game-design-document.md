# Pixel Realms Online: Game Design Document

## Table of Contents
1. [Introduction](#introduction)
2. [Game Overview](#game-overview)
3. [World & Terrain](#world--terrain)
4. [Character System](#character-system)
5. [User Interface](#user-interface)
6. [NPC System](#npc-system)
7. [Quest System](#quest-system)
8. [Item System](#item-system)
9. [Combat System](#combat-system)
10. [Dungeon System](#dungeon-system)
11. [Technical Implementation](#technical-implementation)

## Introduction

Pixel Realms Online is a browser-based MMORPG that combines 3D terrain and environment with 2D sprite-based characters in a style reminiscent of Paper Mario and classic RuneScape. This document outlines the technical specifications and design principles for creating a Minimum Viable Product (MVP) version of the game.

## Game Overview

### Core Gameplay Loop
1. Create a character
2. Explore the world
3. Complete quests
4. Defeat enemies
5. Gather resources
6. Craft items
7. Level up skills
8. Repeat steps 2-7

### Technical Stack
- **Frontend**: HTML5, CSS3, JavaScript
- **3D Rendering**: Three.js
- **Animation**: GSAP
- **Asset Generation**: LLM-based image generation for 2D sprites

## World & Terrain

### Terrain Generation and Rendering

The game world will be built using a 3D terrain system created with Three.js. The terrain will be chunk-based to allow for efficient loading and streaming as the player moves through the world.

#### Implementation Details

1. **Terrain Chunking**:
   - The world is divided into chunks (e.g., 16x16 or 32x32 units)
   - Only load chunks within a certain radius of the player
   - Unload distant chunks to preserve memory

2. **Heightmap-Based Terrain**:
   - Generate or load heightmaps for terrain elevation
   - Apply different textures based on height, slope, and biome
   - Use normal maps for added detail without extra geometry

3. **Water System**:
   - Implement a simple shader-based water plane with reflections
   - Add ripple effects near shores and when objects interact with water

4. **Vegetation System**:
   - Use instanced rendering for grass, flowers, and other small vegetation
   - Place larger vegetation (trees, bushes) based on biome and terrain features
   - Apply simple wind animation to vegetation

5. **Weather and Day/Night Cycle**:
   - Implement a basic day/night cycle with changing lighting
   - Add weather effects (rain, fog) using particle systems and shader effects

#### Biomes

For the MVP, include these basic biomes:
1. **Grasslands** - Starting area with rolling hills and scattered trees
2. **Forest** - Dense trees with limited visibility
3. **Mountains** - Rocky terrain with steep slopes and limited vegetation
4. **Desert** - Sandy areas with cacti and rock formations
5. **Swamp** - Muddy terrain with shallow water and twisted trees

## Character System

### Player Characters

The player character will be a 2D sprite rendered in a 3D world (similar to Paper Mario). The character will always face the camera but exist in 3D space.

#### Character Creation Process

1. **Sprite Generation**:
   - Use the LLM image generation to create character sprites
   - Generate base character templates for each race/class combination
   - Create multiple animation frames for each action (idle, walking, running, attacking, etc.)

2. **Character Customization**:
   - Allow players to select from preset options for:
     - Race (Human, Elf, Dwarf, Orc)
     - Class (Warrior, Mage, Ranger)
     - Hair style and color
     - Skin tone
     - Basic outfit colors

3. **Final Character Assembly**:
   - Combine selected elements to generate the final character sprite set
   - Create front, side, and back views for the character
   - Generate equipment overlays that can be added to the base character

4. **Character Statistics**:
   - Base stats are determined by race and class selection
   - Additional points can be allocated by the player
   - Core stats include: Strength, Dexterity, Intelligence, Constitution

### Character Progression

1. **Level System**:
   - Characters gain experience from combat, quests, and exploration
   - Each level provides stat increases and skill points
   - Maximum level cap of 50 for MVP

2. **Skill System**:
   - Combat skills (Melee, Ranged, Magic)
   - Crafting skills (Mining, Smithing, Woodcutting, Crafting)
   - Utility skills (Fishing, Cooking, Herbalism)
   - Each skill can be leveled independently from character level

## User Interface

### Main Title Page

The main title page will feature a dynamic 3D background with floating terrain chunks and ambient particles. The UI will be clean and immersive.

#### Components:
1. **Title Logo**: Prominently displayed at the top center
2. **Menu Buttons**:
   - New Game
   - Load Game
   - Settings
   - Credits
   - Exit
3. **Background**: 3D terrain chunks floating in space with atmospheric lighting
4. **Audio**: Ambient background music with interactive sound effects for button interactions

### Character Creation Interface

The character creation screen will be split into two sections:

#### Left Side - Options Panel:
1. **Character Name Input**
2. **Race Selection** (with visual previews)
3. **Class Selection** (with descriptions of playstyles)
4. **Appearance Customization**:
   - Hair style and color
   - Skin tone
   - Facial features
   - Basic outfit colors
5. **Starting Attributes** (points allocation system)

#### Right Side - Character Preview:
1. **3D Viewport** showing the character (actually 2D sprite in 3D space)
2. **Rotation Controls** to view the character from different angles
3. **Animation Toggle** to preview different animations
4. **Equipment Preview** to see how starter equipment looks

### In-Game UI

The in-game UI will be minimalistic but informative, with elements that can be toggled on/off.

#### Core UI Elements:
1. **Health and Resource Bars**:
   - Health bar (red)
   - Mana/Energy bar (blue)
   - Experience bar (green)

2. **Action Bar**:
   - Hotkeys for abilities and items
   - Customizable slots

3. **Mini-Map**:
   - Top-right corner
   - Shows nearby terrain, NPCs, and points of interest
   - Toggleable between small and expanded view

4. **Chat Window**:
   - Bottom-left corner
   - Tabs for different channels (General, Local, Trade, etc.)
   - Collapsible

5. **Menu Bar**:
   - Inventory button
   - Character sheet button
   - Skills button
   - Quest log button
   - Settings button

6. **Context Menu**:
   - Right-click on objects, NPCs, or players to interact
   - Shows available interactions based on context

#### Panel Interfaces:

1. **Inventory Panel**:
   - Grid-based system with item slots
   - Equipment section at the top
   - Item filtering and sorting options
   - Item tooltips on hover

2. **Character Panel**:
   - Character portrait
   - Level and experience information
   - Core attributes
   - Combat statistics (attack, defense, etc.)
   - Reputation and achievement tracking

3. **Skills Panel**:
   - List of all skills with current level and progress
   - Details of what each level unlocks
   - Training guides and tracking

4. **Quest Log**:
   - Active quests tab
   - Completed quests tab
   - Failed/abandoned quests tab
   - Quest details with objectives and rewards

## NPC System

NPCs (Non-Player Characters) will be 2D sprites like the player characters, existing in the 3D world. They will serve various functions including quest-giving, trading, combat, and world-building.

### NPC Creation Process

1. **Sprite Generation**:
   - Use LLM image generation to create NPC sprites
   - Generate base templates for different NPC types (villagers, guards, monsters, etc.)
   - Create animation frames for common actions

2. **Design Principles**:
   - NPCs should have distinctive silhouettes for easy recognition
   - Important NPCs should have unique visual elements
   - Enemy NPCs should clearly telegraph their attacks through animation
   - NPC design should fit the aesthetic of their environment

3. **Technical Implementation**:
   - Store NPC sprites as sprite sheets for efficient loading
   - Use billboard rendering technique to always face sprites toward the camera
   - Apply simple shader effects for special NPCs (glowing, ghostly, etc.)

### NPC Types

1. **Townsfolk**:
   - Vendors, quest givers, trainers
   - Simple daily routines (walking between locations, working at stations)
   - Basic dialogue systems

2. **Guards and Authorities**:
   - Patrol designated areas
   - Respond to crimes or monster attacks
   - Provide directions and basic services

3. **Monsters and Enemies**:
   - Hostile NPCs with combat AI
   - Various types with different attack patterns
   - Drop loot when defeated

4. **Special NPCs**:
   - Story characters with unique appearances and complex dialogue
   - Dungeon bosses with special abilities and phases
   - Companions that can temporarily join the player

### NPC Behavior and Pathing

1. **Pathfinding System**:
   - Use A* pathfinding algorithm for NPC movement
   - Create navmesh for the 3D terrain
   - Optimize for large numbers of NPCs

2. **Daily Routines**:
   - NPCs follow schedules based on in-game time
   - Move between designated points (home, work, tavern, etc.)
   - Perform appropriate animations at destinations

3. **Combat AI for Enemies**:
   - Aggro radius that activates when player enters
   - Basic attack patterns based on enemy type
   - Ranged enemies maintain distance while attacking
   - Melee enemies approach and engage directly
   - Boss enemies with phase-based behavior

4. **Interaction System**:
   - Click or approach to initiate dialogue
   - Contextual interaction options based on NPC type
   - Dialogue trees for complex conversations
   - Reputation system affecting NPC responses

## Quest System

The quest system will provide structured progression and narrative elements to the game.

### Quest Types

1. **Main Story Quests**:
   - Linear progression through the game's primary narrative
   - Unlocks new areas and features
   - More complex mechanics and unique rewards

2. **Side Quests**:
   - Optional content for additional rewards
   - Found throughout the world
   - Provide character depth and world-building

3. **Repeatable Quests**:
   - Daily or weekly tasks for consistent rewards
   - Resource gathering, monster hunting
   - Reputation building

4. **Dynamic Events**:
   - Triggered based on world conditions
   - Limited-time opportunities
   - Multiple players can participate simultaneously

### Quest Structure

Each quest consists of:

1. **Quest Giver**: NPC who assigns the quest
2. **Objective(s)**: Tasks to complete (can be multiple steps)
3. **Reward**: Items, experience, currency, reputation
4. **Prerequisites**: Level requirements, previous quests, reputation
5. **Story Elements**: Dialogue, cutscenes, lore items

### Quest Tracking

1. **Quest Log Interface**:
   - List of all active quests
   - Detailed view of selected quest
   - Objective tracking with completion indicators
   - Minimap markers for quest objectives

2. **Objective Types**:
   - Kill X monsters
   - Collect X items
   - Talk to X NPC
   - Explore X location
   - Escort X NPC
   - Defend X location/NPC
   - Solve X puzzle

## Item System

The item system will manage all collectible and usable objects in the game.

### Item Categories

1. **Equipment**:
   - Weapons (melee, ranged, magical)
   - Armor (head, chest, legs, boots, gloves)
   - Accessories (rings, necklaces, trinkets)
   - Tools (pickaxes, fishing rods, etc.)

2. **Consumables**:
   - Health potions
   - Mana/energy potions
   - Buff foods
   - Scrolls and temporary enchantments

3. **Crafting Materials**:
   - Ores and metals
   - Wood and plant materials
   - Monster drops
   - Magical essences

4. **Quest Items**:
   - Specific items needed for quests
   - Often cannot be sold or discarded until quest completion

### Item Properties

1. **Common Properties**:
   - Name
   - Description
   - Rarity (Common, Uncommon, Rare, Epic, Legendary)
   - Value
   - Weight
   - Required level

2. **Equipment Properties**:
   - Stat bonuses
   - Special effects
   - Durability
   - Set bonuses
   - Upgrade slots

3. **Consumable Properties**:
   - Effect type
   - Effect strength
   - Duration
   - Cooldown

### Item Acquisition

1. **Looting**:
   - Monster drops
   - Treasure chests
   - Resource nodes

2. **Crafting**:
   - Combining materials at crafting stations
   - Recipes discovered through exploration and quests

3. **Purchasing**:
   - Vendors throughout the world
   - Special merchants with unique inventory

4. **Rewards**:
   - Quest completion
   - Achievement rewards
   - Event participation

## Combat System

The combat system will be real-time and action-oriented, with a focus on positioning and timing.

### Core Mechanics

1. **Basic Attacks**:
   - Automatic attacks when in range of target
   - Different attack animations based on weapon type

2. **Abilities**:
   - Class-specific special moves
   - Cooldown-based system
   - Resource (mana/energy) costs
   - Triggerable from hotbar

3. **Targeting System**:
   - Click on enemy to target
   - Tab targeting for cycling through nearby enemies
   - AoE targeting for area abilities

4. **Damage Types**:
   - Physical (slashing, piercing, crushing)
   - Magical (fire, ice, lightning, arcane)
   - True damage (ignores defenses)

5. **Defense System**:
   - Armor reduces physical damage
   - Resistances reduce magical damage
   - Dodge/block chance for avoidance

### Combat UI Elements

1. **Target Frame**:
   - Shows information about current target
   - Health bar
   - Level and name
   - Buff/debuff icons

2. **Combat Log**:
   - Text feed of combat events
   - Damage dealt and received
   - Special effects triggered

3. **Ability Cooldowns**:
   - Visual indicators on ability icons
   - Flashing effect when ready again

4. **Combat Feedback**:
   - Floating damage numbers
   - Hit effects and animations
   - Screen effects for low health

## Dungeon System

Dungeons will provide challenging, instanced content with unique rewards.

### Dungeon Design

1. **Structure**:
   - Entrance in the open world
   - Multiple rooms and corridors
   - Boss chambers
   - Hidden secrets and treasures

2. **Types**:
   - Cave systems
   - Abandoned mines
   - Ancient ruins
   - Magical towers
   - Corrupted nature areas

3. **Difficulty Levels**:
   - Normal mode for story progression
   - Hard mode for better rewards
   - Elite mode for top-tier players

### Dungeon Mechanics

1. **Enemy Placement**:
   - Trash mobs in groups
   - Elite enemies at key points
   - Boss encounters in dedicated areas

2. **Environmental Hazards**:
   - Traps and pitfalls
   - Damaging floor tiles
   - Collapsing ceilings
   - Flowing lava/water

3. **Puzzles and Obstacles**:
   - Level switches
   - Key collection
   - Pattern recognition
   - Timing challenges

4. **Rewards**:
   - Guaranteed loot from bosses
   - Treasure chests
   - Unique equipment sets
   - Crafting materials

## Technical Implementation

### 2D Sprites in 3D World

To implement the Paper Mario style (2D characters in a 3D world):

1. **Billboard Technique**:
   - Render sprites on planes that always face the camera
   - Use texture transparency for character silhouettes
   - Apply simple shaders for effects (outline, glow)

2. **Animation System**:
   - Sprite sheet-based animation
   - Frame-by-frame animation for character actions
   - Smooth transitions between animation states

3. **Depth Handling**:
   - Use proper Z-depth for positioning
   - Ensure proper occlusion when behind objects
   - Cast shadows on the terrain for grounding

### LLM-Based Sprite Generation

To generate character and NPC sprites using language model image generation:

1. **Prompt Engineering**:
   - Develop specific prompts for consistent character style
   - Include details about pose, equipment, expression
   - Maintain consistent proportions and art style

2. **Asset Processing**:
   - Post-process generated images to remove backgrounds
   - Standardize sprite sizes and anchor points
   - Create sprite sheets from individual poses

3. **Animation Frames**:
   - Generate multiple poses for each character
   - Create transition frames for smooth animation
   - Ensure consistent character features across frames

### Performance Optimization

1. **Asset Loading**:
   - Implement progressive loading based on player location
   - Preload frequently used assets
   - Use texture atlases for efficiency

2. **Rendering Techniques**:
   - Level of detail (LOD) for distant objects
   - Frustum culling for off-screen objects
   - Instanced rendering for repeated elements

3. **Network Considerations** (for future multiplayer):
   - Optimize network packets
   - Implement prediction for smooth movement
   - Delta compression for state updates

