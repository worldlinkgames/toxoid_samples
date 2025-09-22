/**
 * Simple Keyboard Input Test Script
 * Tests arrow key detection for debugging Emscripten input issues
 */

console.log("[Keyboard Test] Starting keyboard input test...");

// Create a simple system that reports keyboard input
function keyboardTestSystem(iter) {
    try {
        const kb = Toxoid.API.getSingleton("KeyboardInput");
        if (!kb) {
            console.log("[Keyboard Test] ERROR: KeyboardInput singleton not found!");
            return;
        }
        
        // Test all the different ways to access keyboard input
        console.log("[Keyboard Test] KeyboardInput object:", kb);
        
        // Test if we can access properties directly
        if (kb.up !== undefined) {
            console.log("[Keyboard Test] Direct property access works - kb.up:", kb.up);
        } else {
            console.log("[Keyboard Test] Direct property access failed - kb.up is undefined");
        }
        
        // Test if getter methods exist
        if (typeof kb.get_up === 'function') {
            console.log("[Keyboard Test] Getter method exists - kb.get_up():", kb.get_up());
        } else {
            console.log("[Keyboard Test] Getter method missing - kb.get_up is not a function");
        }
        
        // Report when any arrow key is pressed
        let anyKeyPressed = false;
        let pressedKeys = [];
        
        if (kb.up) { pressedKeys.push('UP'); anyKeyPressed = true; }
        if (kb.down) { pressedKeys.push('DOWN'); anyKeyPressed = true; }
        if (kb.left) { pressedKeys.push('LEFT'); anyKeyPressed = true; }
        if (kb.right) { pressedKeys.push('RIGHT'); anyKeyPressed = true; }
        if (kb.space) { pressedKeys.push('SPACE'); anyKeyPressed = true; }
        if (kb.escape) { pressedKeys.push('ESCAPE'); anyKeyPressed = true; }
        
        if (anyKeyPressed) {
            console.log("[Keyboard Test] Keys pressed:", pressedKeys.join(', '));
        }
        
    } catch (error) {
        console.error("[Keyboard Test] System error:", error);
    }
}

// Register the test system
System.register("KeyboardTestSystem", {
    query: "",  // No entities needed
    update: keyboardTestSystem
});

console.log("[Keyboard Test] System registered. Press arrow keys to test input detection.");
console.log("[Keyboard Test] Check console for input feedback.");