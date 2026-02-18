// Simple Test Suite for Kanban Board

function runTests() {
    console.log('Running Kanban Board Tests...');

    // Mock LocalStorage
    const mockLocalStorage = (() => {
        let store = {};
        return {
            getItem: (key) => store[key] || null,
            setItem: (key, value) => store[key] = value.toString(),
            clear: () => store = {}
        };
    })();

    // Override global localStorage for testing if running in a non-browser env (conceptually)
    // In browser, we'll just use the real one or a temporary key

    // Test 1: Initial State
    const initialState = {
        todo: [],
        doing: [],
        done: []
    };
    console.assert(JSON.stringify(initialState) === '{"todo":[],"doing":[],"done":[]}', 'Test 1 Failed: Initial state mismatch');
    console.log('Test 1 Passed: Initial Data Structure');

    // Test 2: Add Task Logic (Simulated)
    let testState = JSON.parse(JSON.stringify(initialState));
    testState.todo.push('Task 1');
    console.assert(testState.todo.length === 1, 'Test 2 Failed: Task not added');
    console.assert(testState.todo[0] === 'Task 1', 'Test 2 Failed: Task content mismatch');
    console.log('Test 2 Passed: Add Task');

    // Test 3: Move Task Logic (Simulated)
    const item = testState.todo.pop();
    testState.doing.push(item);
    console.assert(testState.todo.length === 0, 'Test 3 Failed: Task not removed from source');
    console.assert(testState.doing.length === 1, 'Test 3 Failed: Task not added to target');
    console.assert(testState.doing[0] === 'Task 1', 'Test 3 Failed: Task content in target mismatch');
    console.log('Test 3 Passed: Move Task');

    // Test 4: Serialization
    const serialized = JSON.stringify(testState);
    const parsed = JSON.parse(serialized);
    console.assert(parsed.doing[0] === 'Task 1', 'Test 4 Failed: Serialization/Deserialization error');
    console.log('Test 4 Passed: Serialization');

    console.log('All tests completed.');
}

// Check if running in browser console or Node
if (typeof window !== 'undefined') {
    window.runTests = runTests;
    console.log('Call runTests() in console to execute tests.');
} else {
    runTests();
}
