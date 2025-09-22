/**
 * Simplified Bullet Hell Game Script - Components and Assets Only
 * This script only handles component registration and asset loading.
 * All game logic is handled by native Rust systems for maximum performance.
 */

// console.log("[Bullet Hell Simplified] Starting component registration and asset loading...");

// ===== COMPONENT REGISTRATION =====
// Register all the components and singletons we need for the bullet hell game

// console.log("[Bullet Hell Simplified] Registering components...");

// Game state singleton components with simplified schemas
const BulletHellGameState = Toxoid.API.registerSingleton("BulletHellGameState", [
    { name: "score", type: "number" },
    { name: "frame_count", type: "number" }
]);

const BulletHellTimers = Toxoid.API.registerSingleton("BulletHellTimers", [
    { name: "enemy_spawn", type: "number" },
    { name: "player_shoot", type: "number" }
]);

const BulletHellAssetState = Toxoid.API.registerSingleton("BulletHellAssetState", [
    { name: "font_loaded", type: "boolean" },
    { name: "sprite_loaded", type: "boolean" },
    { name: "spine_loaded", type: "boolean" },
    { name: "audio_loaded", type: "boolean" }
]);

const BulletHellPlayerRef = Toxoid.API.registerSingleton("BulletHellPlayerRef", [
    { name: "player_entity_id", type: "entity" }
]);

const BulletHellScoreText = Toxoid.API.registerSingleton("BulletHellScoreText", [
    { name: "score_text_entity_id", type: "entity" }
]);

const BulletHellAudio = Toxoid.API.registerSingleton("BulletHellAudio", [
    { name: "axe_throw_sound_id", type: "entity" },
    { name: "background_music_id", type: "entity" },
    { name: "volume", type: "f32" }
]);

// Relationship components (not singletons, just register) with simplified schemas
// Automatic alignment ensures proper 8-byte alignment for entity fields
Toxoid.registerComponent("HealthBarOwner", [
    { name: "owner_entity_id", type: "entity" },
    { name: "bg_entity_id", type: "entity" },
    { name: "fill_entity_id", type: "entity" }
]);

Toxoid.registerComponent("HealthTextOwner", [
    { name: "owner_entity_id", type: "entity" },
    { name: "text_entity_id", type: "entity" }
]);

// Bullet type tags (not singletons, just register) - these are tag components (no data)
Toxoid.registerComponent("PlayerBullet");
Toxoid.registerComponent("EnemyBullet");

// console.log("[Bullet Hell Simplified] ✓ Components registered successfully!");

// Notify the host that the components have been registered
// Toxoid.componentsRegistered();

// ===== ECS SINGLETON ACCESSORS =====
// Helper functions to access ECS singleton components
function getGameState() {
    return BulletHellGameState;
}

function getTimers() {
    return BulletHellTimers;
}

function getAssetState() {
    return BulletHellAssetState;
}

function getPlayerRef() {
    return BulletHellPlayerRef;
}

function getScoreTextRef() {
    return BulletHellScoreText;
}

function getAudioRefs() {
    return BulletHellAudio;
}

// Initialize ECS singletons with default values
function initializeGameState() {
    const gameState = getGameState();
    if (gameState) {
        gameState.score = 0;
        gameState.frame_count = 0;
    }
    
    const timers = getTimers();
    if (timers) {
        timers.enemy_spawn = 0;
        timers.player_shoot = 0;
    }
    
    const assetState = getAssetState();
    if (assetState) {
        assetState.spine_loaded = false;
        assetState.audio_loaded = false;
        assetState.font_loaded = false;
        assetState.sprite_loaded = false;
    }
    
    const playerRef = getPlayerRef();
    if (playerRef) {
        playerRef.player_entity_id = 0;
    }
    
    const scoreTextRef = getScoreTextRef();
    if (scoreTextRef) {
        scoreTextRef.score_text_entity_id = 0;
    }
    
    const audioRefs = getAudioRefs();
    if (audioRefs) {
        audioRefs.axe_throw_sound_id = 0;
        audioRefs.background_music_id = 0;
        audioRefs.volume = 0.3;
    }
    
    // console.log("[Bullet Hell Simplified] ECS singletons initialized");
}

// ===== SCORE HELPERS =====
function createScoreText() {
    const assetState = getAssetState();
    if (!assetState || !assetState.font_loaded) return null;
    
    const scoreEntity = Toxoid.API.createFontText("assets/Montserrat-Regular.ttf", "Score: 0");
    
    if (scoreEntity) {
        // Position in top right corner
        const pos = scoreEntity.getComponent("Position");
        if (pos) {
            pos.x = 650; // Right side of screen
            pos.y = 30;  // Top of screen
        }
        
        // Set text alignment for top-right positioning
        const fontText = scoreEntity.getComponent("FontText");
        if (fontText) {
            fontText.halign = 2; // Right horizontal alignment
            fontText.valign = 0; // Top vertical alignment
        }
        
        // Make sure it's renderable and mark as UI text (screen space)
        scoreEntity.add("Renderable");
        scoreEntity.add("UIFont");
        
        // console.log("[Bullet Hell Simplified] Score text created:", scoreEntity.id);
    }
    
    return scoreEntity;
}

function createScoreTextWithScore(score) {
    const assetState = getAssetState();
    if (!assetState || !assetState.font_loaded) return null;
    
    const scoreEntity = Toxoid.API.createFontText("assets/Montserrat-Regular.ttf", `Score: ${score}`);
    
    if (scoreEntity) {
        // Position in top right corner
        const pos = scoreEntity.getComponent("Position");
        if (pos) {
            pos.x = 650; // Right side of screen
            pos.y = 30;  // Top of screen
        }
        
        // Set text alignment for top-right positioning
        const fontText = scoreEntity.getComponent("FontText");
        if (fontText) {
            fontText.halign = 2; // Right horizontal alignment
            fontText.valign = 0; // Top vertical alignment
        }
        
        // Make sure it's renderable and mark as UI text (screen space)
        scoreEntity.add("Renderable");
        scoreEntity.add("UIFont");
        
        // console.log("[Bullet Hell Simplified] Score text created with value:", `Score: ${score}`);
    }
    
    return scoreEntity;
}

// ===== ASSET LOADING =====
const init = () => {
    // console.log("[Bullet Hell Simplified] Initializing components and loading assets...");
    
    // Initialize ECS singletons with default values
    initializeGameState();
    
    // Load audio assets first
    // console.log("[Bullet Hell Simplified] Loading audio assets...");
    
    // Load sound effects using loadSound for proper prefab creation
    try {
        // console.log("[Bullet Hell Simplified] Loading axe throw sound effect...");
        // Load axe throw sound effect (not looping, not active by default, volume 0.3)
        Toxoid.API.loadSound("assets/audio/axe_throw.ogg", false, false, 0.3, function(audioEntity) {
            // console.log("[Bullet Hell Simplified] ✓ Axe throw sound loaded successfully:", audioEntity ? audioEntity.id : "null");
            // Store audio reference in ECS singleton
            const audioRefs = getAudioRefs();
            if (audioRefs && audioEntity) {
                audioRefs.axe_throw_sound_id = audioEntity.id;
            }

            // Now load visual assets
            loadVisualAssets();
            
            // Mark audio as loaded in ECS singleton
            const assetState = getAssetState();
            if (assetState) {
                assetState.audio_loaded = true;
            }
        });
    } catch (audioError) {
        console.error("[Bullet Hell Simplified] Error loading audio assets:", audioError);
        // Continue without audio, mark as loaded in ECS singleton
        const assetState = getAssetState();
        if (assetState) {
            assetState.audio_loaded = true;
        }
        loadVisualAssets();
    }
};

function loadVisualAssets() {
    // Load font first for text displays
    // console.log("[Bullet Hell Simplified] Loading font for text displays...");
    Toxoid.API.loadFontText("assets/Montserrat-Regular.ttf", 16.0, function(fontEntity) {
        // console.log("[Bullet Hell Simplified] ✓ Font loaded successfully");
        
        // Mark font as loaded in ECS singleton
        const assetState = getAssetState();
        if (assetState) {
            assetState.font_loaded = true;
        }
        
        // Create score text and store reference in ECS singleton
        const scoreText = createScoreTextWithScore(0);
        const scoreTextRef = getScoreTextRef();
        if (scoreText && scoreTextRef) {
            scoreTextRef.score_text_entity_id = scoreText.id;
        }
        
        // Load axe sprite for bullets
        // console.log("[Bullet Hell Simplified] Loading axe sprite for bullets...");
        Toxoid.API.loadSprite("assets/sprites/axe.png", function(spriteEntity) {
            // console.log("[Bullet Hell Simplified] ✓ Axe sprite loaded successfully");
            
            // Mark sprite as loaded
            const assetState = getAssetState();
            if (assetState) {
                assetState.sprite_loaded = true;
            }
            
            // Load Spine prefabs after sprite is loaded
            // console.log("[Bullet Hell Simplified] Loading Spine animation prefabs...");
            
            // Load player character prefab (fighter)
            Toxoid.API.loadSpineAnimation(
                "assets/animations/fighter/character.atlas",
                "assets/animations/character/character.json", 
                "fighter",
                false,  // Don't render the prefab
                function(_prefab) {
                    // console.log("[Bullet Hell Simplified] ✓ Fighter prefab loaded successfully");
                    
                    // Load enemy character prefab (priestess)
                    Toxoid.API.loadSpineAnimation(
                        "assets/animations/priestess/character.atlas",
                        "assets/animations/character/character.json", 
                        "priestess",
                        false,  // Don't render the prefab
                        function(_prefab) {
                            // console.log("[Bullet Hell Simplified] ✓ Priestess prefab loaded successfully");
                            
                            // Mark Spine as loaded in ECS singleton
                            const assetState = getAssetState();
                            if (assetState) {
                                assetState.spine_loaded = true;
                            }
                            
                            initGame();
                            
                            // console.log("[Bullet Hell Simplified] ✓ All assets loaded successfully!");
                            // console.log("[Bullet Hell Simplified] ✓ Components registered and assets ready!");
                            // console.log("[Bullet Hell Simplified] ✓ Native Rust systems should now handle all game logic.");
                        });
                }
            );
        });
    });
}

// Auto-start the component registration and asset loading
if (typeof Toxoid !== 'undefined') {
    init();
} else {
    console.error("[Bullet Hell Simplified] Toxoid API not available!");
}

function spawnPlayer() {
    // Create the character from prefab
    const character = Toxoid.API.createSpineAnimation(
        "assets/animations/fighter/character.atlas",
        "assets/animations/character/character.json",
        "fighter"
    );

    // Add bullet hell player tag
    character.add('BulletHellPlayer');
    character.add("Direction");
    character.add("MovementState");
    character.add("AnimationState");
    character.add("AttackState");
    character.add("CombatAnimationState");
    
    // Set position
    const pos = character.getComponent("Position");
    if (pos) {
        pos.x = 300;
        pos.y = 300;
    }
    
    // Set initial animation state using proper component field access
    const animState = character.getComponent("AnimationState");
    if (animState) {
        animState.current_animation = "idle_down";
        animState.last_valid_direction = 2; // Down
    }
    
    const direction = character.getComponent("Direction");
    if (direction) {
        direction.direction = 2; // Down
    }
    
    const movementState = character.getComponent("MovementState");
    if (movementState) {
        movementState.is_moving = false;
    }
    
    const attackState = character.getComponent("AttackState");
    if (attackState) {
        attackState.is_attacking = false;
        attackState.attack_start_time = 0;
    }
    
    const combatAnimState = character.getComponent("CombatAnimationState");
    if (combatAnimState) {
        combatAnimState.is_hurt = false;
        combatAnimState.is_dying = false;
        combatAnimState.hurt_direction = 2;
        combatAnimState.hurt_start_time = 0;
    }
    const localPlayer = Toxoid.API.getSingleton("LocalPlayer");
    
    localPlayer.entity = character.getId();
}

function initGame() {
    spawnPlayer();

}