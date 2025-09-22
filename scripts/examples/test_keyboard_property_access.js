/**
 * Test Script for Keyboard Input Property Access
 * Tests if keyboard input properties are accessible directly (kb.up, kb.down, etc.)
 */

console.log("[KeyboardTest] Starting keyboard property access test...");

function testKeyboardPropertyAccess() {
    try {
        const kb = Toxoid.API.getSingleton("KeyboardInput");
        
        if (!kb) {
            console.error("[KeyboardTest] ERROR: KeyboardInput singleton not found!");
            return false;
        }
        
        console.log("[KeyboardTest] KeyboardInput singleton retrieved successfully");
        console.log("[KeyboardTest] Testing property access...");
        
        // Test direct property access (this should work now with the fix)
        const testResults = {};
        
        // Test all keyboard properties
        const properties = ['up', 'down', 'left', 'right', 'space', 'escape', 'w', 'a', 's', 'd'];
        let allPropertiesAccessible = true;
        
        for (const prop of properties) {
            try {
                const value = kb[prop];
                testResults[prop] = {
                    accessible: true,
                    value: value,
                    type: typeof value
                };
                console.log(`[KeyboardTest] ✓ kb.${prop} = ${value} (${typeof value})`);
            } catch (error) {
                testResults[prop] = {
                    accessible: false,
                    error: error.message
                };
                console.error(`[KeyboardTest] ✗ kb.${prop} failed: ${error.message}`);
                allPropertiesAccessible = false;
            }
        }
        
        // Test method access as well
        console.log("[KeyboardTest] Testing method access...");
        try {
            if (typeof kb.get_up === 'function') {
                const methodValue = kb.get_up();
                console.log(`[KeyboardTest] ✓ kb.get_up() = ${methodValue} (${typeof methodValue})`);
            } else {
                console.log("[KeyboardTest] - kb.get_up() method not available");
            }
        } catch (error) {
            console.error(`[KeyboardTest] ✗ kb.get_up() method failed: ${error.message}`);
        }
        
        // Summary
        console.log(`[KeyboardTest] =====`);
        console.log(`[KeyboardTest] SUMMARY:`);
        console.log(`[KeyboardTest] All properties accessible: ${allPropertiesAccessible}`);
        console.log(`[KeyboardTest] Properties tested: ${properties.length}`);
        console.log(`[KeyboardTest] Properties working: ${Object.values(testResults).filter(r => r.accessible).length}`);
        console.log(`[KeyboardTest] =====`);
        
        return allPropertiesAccessible;
        
    } catch (error) {
        console.error("[KeyboardTest] Fatal error during property access test:", error);
        return false;
    }
}

// Run the test
const testPassed = testKeyboardPropertyAccess();
console.log(`[KeyboardTest] Property access test ${testPassed ? 'PASSED' : 'FAILED'}`);

// Set up a simple system to monitor keyboard input in real time
function keyboardMonitorSystem(iter) {
    try {
        const kb = Toxoid.API.getSingleton("KeyboardInput");
        if (!kb) return;
        
        // Check for any pressed keys and log them
        const pressedKeys = [];
        
        if (kb.up) pressedKeys.push('UP');
        if (kb.down) pressedKeys.push('DOWN'); 
        if (kb.left) pressedKeys.push('LEFT');
        if (kb.right) pressedKeys.push('RIGHT');
        if (kb.space) pressedKeys.push('SPACE');
        if (kb.escape) pressedKeys.push('ESCAPE');
        if (kb.w) pressedKeys.push('W');
        if (kb.a) pressedKeys.push('A');
        if (kb.s) pressedKeys.push('S');
        if (kb.d) pressedKeys.push('D');
        
        if (pressedKeys.length > 0) {
            console.log(`[KeyboardTest] Keys pressed: ${pressedKeys.join(', ')}`);
        }
        
    } catch (error) {
        console.error("[KeyboardTest] Error in keyboard monitor:", error);
    }
}

// Register the monitor system
System.register("KeyboardMonitorSystem", {
    query: "",  // No entities needed
    update: keyboardMonitorSystem
});

console.log("[KeyboardTest] Keyboard monitor system registered. Press keys to test input!");
console.log("[KeyboardTest] Try pressing arrow keys, WASD, space, and escape to test all directions.");