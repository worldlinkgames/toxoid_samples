# Core API - Toxoid.API

The `Toxoid.API` namespace provides access to the core engine functionality including entity creation, sprite loading, rendering primitives, camera control, and singleton management.

## Table of Contents

- [Entity Functions](#entity-functions)
- [Sprite and Image Functions](#sprite-and-image-functions)
- [Rendering Functions](#rendering-functions)
- [Camera Functions](#camera-functions)
- [World Functions](#world-functions)
- [Component Management](#component-management)

## Entity Functions

### createEntity(name?)

Creates a new entity in the ECS.

**Parameters:**
- `name` (string, optional) - Name for the entity. If not provided, generates a unique name.

**Returns:**
- `Entity` - Entity wrapper object

**Example:**
```javascript
// Create anonymous entity
const entity = Toxoid.API.createEntity();

// Create named entity
const player = Toxoid.API.createEntity("Player");
```

### getEntity(entityId)

Retrieves an existing entity by its ID.

**Parameters:**
- `entityId` (number) - The entity ID

**Returns:**
- `Entity` - Entity wrapper object

**Example:**
```javascript
const entity = Toxoid.API.getEntity(12345);
if (entity) {
    console.log("Found entity:", entity.name);
}
```

### removeEntity(entityId)

Removes an entity from the ECS.

**Parameters:**
- `entityId` (number) - The entity ID to remove

**Returns:**
- `void`

**Example:**
```javascript
Toxoid.API.removeEntity(entity.id);
```

## Sprite and Image Functions

### loadSprite(path, callback?)

Loads a sprite from a file path with optional callback.

**Parameters:**
- `path` (string) - Path to the sprite file
- `callback` (function, optional) - Callback function called when loading completes

**Returns:**
- `Entity` - Entity with sprite components attached

**Example:**
```javascript
// Simple loading
const sprite = Toxoid.API.loadSprite("assets/player.png");

// With callback
const sprite = Toxoid.API.loadSprite("assets/enemy.png", function(entity) {
    console.log("Sprite loaded for entity:", entity.id);
    entity.getComponent("Position").x = 100;
});
```

### createSprite(path)

Creates a sprite entity immediately (synchronous).

**Parameters:**
- `path` (string) - Path to the sprite file

**Returns:**
- `Entity` - Entity with sprite and renderable components

**Example:**
```javascript
const sprite = Toxoid.API.createSprite("assets/bullet.png");
sprite.add("Velocity");
```

### loadAnimatedSprite(path, config)

Loads an animated sprite with frame configuration.

**Parameters:**
- `path` (string) - Path to the sprite sheet
- `config` (object) - Animation configuration:
  - `frameWidth` (number) - Width of each frame
  - `frameHeight` (number) - Height of each frame
  - `framesPerRow` (number) - Number of frames per row
  - `totalFrames` (number) - Total number of frames
  - `frameRate` (number) - Animation frame rate

**Returns:**
- `Entity` - Animated sprite entity

**Example:**
```javascript
const animatedSprite = Toxoid.API.loadAnimatedSprite("assets/character_walk.png", {
    frameWidth: 32,
    frameHeight: 32,
    framesPerRow: 4,
    totalFrames: 8,
    frameRate: 10.0
});
```

### loadSpineAnimation(atlasFile, skeletonFile, textureName, renderedOnLoad, callback?)

Loads a Spine skeletal animation.

**Parameters:**
- `atlasFile` (string) - Path to the .atlas file
- `skeletonFile` (string) - Path to the .skel file  
- `textureName` (string) - Name of the texture
- `renderedOnLoad` (boolean) - Whether to render immediately on load
- `callback` (function, optional) - Load completion callback

**Returns:**
- `Entity` - Entity with Spine animation components

**Example:**
```javascript
const character = Toxoid.API.loadSpineAnimation(
    "character.atlas",
    "character.skel", 
    "character.png",
    true,
    function(entity) {
        console.log("Spine animation loaded");
    }
);
```

### loadImage(path)

Loads an image for rendering (not as a sprite entity).

**Parameters:**
- `path` (string) - Path to the image file

**Returns:**
- `number` - Image entity ID

**Example:**
```javascript
const imageId = Toxoid.API.loadImage("assets/background.jpg");
```

## Rendering Functions

### rect(x, y, width, height, color)

Creates a rectangle outline.

**Parameters:**
- `x` (number) - X position
- `y` (number) - Y position
- `width` (number) - Rectangle width
- `height` (number) - Rectangle height
- `color` (object) - Color object with `{r, g, b, a}` properties (0.0-1.0)

**Returns:**
- `number` - Rectangle entity ID

**Example:**
```javascript
const rectId = Toxoid.API.rect(10, 10, 100, 50, {
    r: 1.0, g: 0.0, b: 0.0, a: 1.0
});
```

### filledRect(x, y, width, height, color)

Creates a filled rectangle.

**Parameters:**
- Same as `rect()`

**Returns:**
- `number` - Rectangle entity ID

**Example:**
```javascript
const filledRectId = Toxoid.API.filledRect(50, 50, 80, 40, {
    r: 0.0, g: 1.0, b: 0.0, a: 0.8
});
```

### lines(linesData, color)

Creates line entities from line data.

**Parameters:**
- `linesData` (array) - Array of line objects with `{x1, y1, x2, y2, thickness}`
- `color` (object) - Color object with `{r, g, b, a}` properties

**Returns:**
- `number` - Lines entity ID

**Example:**
```javascript
const linesId = Toxoid.API.lines([
    {x1: 0, y1: 0, x2: 100, y2: 100, thickness: 2.0},
    {x1: 100, y1: 0, x2: 0, y2: 100, thickness: 1.0}
], {r: 1.0, g: 1.0, b: 1.0, a: 1.0});
```

## Camera Functions

### setCamera(x, y, zoom)

Sets the camera position and zoom level.

**Parameters:**
- `x` (number) - Camera X position
- `y` (number) - Camera Y position
- `zoom` (number) - Camera zoom level

**Returns:**
- `void`

**Example:**
```javascript
// Center camera at (400, 300) with 2x zoom
Toxoid.API.setCamera(400, 300, 2.0);
```

### getCamera()

Gets the current camera state.

**Parameters:**
- None

**Returns:**
- `object` - Camera state with properties:
  - `x` (number) - Camera X position
  - `y` (number) - Camera Y position
  - `zoom` (number) - Camera zoom level
  - `width` (number) - Viewport width
  - `height` (number) - Viewport height

**Example:**
```javascript
const camera = Toxoid.API.getCamera();
console.log(`Camera at (${camera.x}, ${camera.y}) zoom: ${camera.zoom}`);
```

## World Functions

### getSingleton(componentName)

Gets a singleton component by name.

**Parameters:**
- `componentName` (string) - Name of the singleton component

**Returns:**
- `object` - Component object with properties, or `null` if not found

**Example:**
```javascript
const keyboard = Toxoid.API.getSingleton("KeyboardInput");
if (keyboard && keyboard.space) {
    console.log("Space key pressed");
}
```

### addSingleton(componentName)

Adds a singleton component to the world.

**Parameters:**
- `componentName` (string) - Name of the component to add as singleton

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Example:**
```javascript
const success = Toxoid.API.addSingleton("GameSettings");
if (success) {
    console.log("GameSettings singleton added");
}
```

### removeSingleton(componentName)

Removes a singleton component from the world.

**Parameters:**
- `componentName` (string) - Name of the singleton component to remove

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Example:**
```javascript
Toxoid.API.removeSingleton("DebugMode");
```

## Component Management

### getComponentByName(entityId, componentName)

Gets a component from an entity by component name.

**Parameters:**
- `entityId` (number) - The entity ID
- `componentName` (string) - Name of the component

**Returns:**
- `object` - Component data object, or `null` if not found

**Example:**
```javascript
const position = Toxoid.API.getComponentByName(entity.id, "Position");
if (position) {
    console.log(`Entity at (${position.x}, ${position.y})`);
}
```

### updateComponent(entityId, componentName, fieldName, newValue)

Updates a specific field of a component.

**Parameters:**
- `entityId` (number) - The entity ID
- `componentName` (string) - Name of the component
- `fieldName` (string) - Name of the field to update
- `newValue` (any) - New value for the field

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Example:**
```javascript
// Update position X coordinate
const success = Toxoid.API.updateComponent(entity.id, "Position", "x", 150);
```

### listComponents()

Lists all registered components in the system.

**Parameters:**
- None

**Returns:**
- `array` - Array of strings in format "componentName:componentId"

**Example:**
```javascript
const components = Toxoid.API.listComponents();
components.forEach(comp => console.log("Available component:", comp));
```

### syncComponents()

Manually synchronizes components between host and guest.

**Parameters:**
- None

**Returns:**
- `number` - Number of components synchronized

**Example:**
```javascript
const count = Toxoid.API.syncComponents();
console.log(`Synchronized ${count} components`);
```

### createComponent(name)

Creates a new tag component dynamically.

**Parameters:**
- `name` (string) - Name of the new component

**Returns:**
- `number` - Component ID, or 0 if failed

**Example:**
```javascript
const componentId = Toxoid.API.createComponent("CustomTag");
if (componentId > 0) {
    console.log("Created component with ID:", componentId);
}
```

## Deferred Operations

The API also provides functions for managing ECS deferred operations:

### isDeferred()

Checks if the ECS is in deferred mode.

**Returns:**
- `boolean` - `true` if deferred mode is active

### deferBegin()

Begins deferred operations mode.

**Returns:**
- `boolean` - `true` if successful

### deferEnd()

Ends deferred operations mode.

**Returns:**
- `boolean` - `true` if successful

### deferSuspend()

Suspends deferred operations.

### deferResume()

Resumes deferred operations.

## Error Handling

Most API functions return `null`, `false`, or `0` to indicate failure. Always check return values:

```javascript
const entity = Toxoid.API.createEntity("Player");
if (entity) {
    // Success
    entity.add("Position");
} else {
    console.error("Failed to create entity");
}
```

## Performance Notes

- Use deferred operations for bulk entity/component modifications
- Cache singleton references instead of calling `getSingleton()` repeatedly
- Prefer `createSprite()` over `loadSprite()` when immediate creation is needed
- Use batch component updates when modifying many entities