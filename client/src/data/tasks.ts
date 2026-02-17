export interface Task {
    id: string;
    title: string;
    description: string;
    category: 'algorithms' | 'debugging' | 'testing' | 'refactoring' | 'api' | 'database' | 'devops' | 'security';
    type?: 'code' | 'minigame';
    minigameType?: 'server_restart' | 'json_fix' | 'sql_build' | 'terminal_auth';
    code?: string;
    solution?: string;
    testCases?: { input: any; expected: any; description: string }[];
    difficulty: 'easy' | 'medium' | 'hard';
    hints: string[];
    explanation: string;
    minigameData?: any;
}

export const TASK_CATEGORIES = {
    algorithms: { name: 'Algorithms', icon: '⚡', description: 'Sorting, searching, recursion' },
    debugging: { name: 'Debugging', icon: '🐛', description: 'Fix broken code' },
    testing: { name: 'Testing', icon: '✅', description: 'Write test cases' },
    refactoring: { name: 'Refactoring', icon: '🔧', description: 'Improve code quality' },
    api: { name: 'API', icon: '🌐', description: 'REST endpoints, data handling' },
    database: { name: 'Database', icon: '💾', description: 'SQL queries, data operations' },
    devops: { name: 'DevOps', icon: '🚀', description: 'System maintenance and deployment' },
    security: { name: 'Security', icon: '🛡️', description: 'Protect systems and data' },
};

// ============== ALGORITHM TASKS ==============
const ALGORITHM_TASKS: Task[] = [
    {
        id: 'algo-1',
        title: 'Calculate Fibonacci',
        description: 'Implement a function to return the nth Fibonacci number using recursion.',
        category: 'algorithms',
        code: `def fib(n):
    # TODO: Implement fibonacci sequence
    # fib(0) = 0, fib(1) = 1
    # fib(n) = fib(n-1) + fib(n-2)
    pass`,
        solution: `def fib(n):
    if n <= 1:
        return n
    return fib(n-1) + fib(n-2)`,
        testCases: [
            { input: 0, expected: 0, description: 'Base case: fib(0) = 0' },
            { input: 1, expected: 1, description: 'Base case: fib(1) = 1' },
            { input: 5, expected: 5, description: 'fib(5) = 5' },
            { input: 10, expected: 55, description: 'fib(10) = 55' },
        ],
        difficulty: 'easy',
        hints: [
            'Remember the base cases: fib(0)=0 and fib(1)=1',
            'Use recursion: fib(n) = fib(n-1) + fib(n-2)',
        ],
        explanation: 'The Fibonacci sequence is defined recursively. Each number is the sum of the two preceding ones. This naive implementation has O(2^n) complexity - in production, use memoization or iteration.',
    },
    {
        id: 'algo-2',
        title: 'Binary Search',
        description: 'Implement binary search to find a target value in a sorted array. Return the index or -1 if not found.',
        category: 'algorithms',
        code: `def binary_search(arr, target):
    # TODO: Implement binary search
    # arr is sorted in ascending order
    # Return index of target, or -1 if not found
    left = 0
    right = len(arr) - 1
    
    while left <= right:
        # Find the middle and check
        pass
    
    return -1`,
        solution: `def binary_search(arr, target):
    left = 0
    right = len(arr) - 1
    
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1`,
        testCases: [
            { input: [[1, 2, 3, 4, 5], 3], expected: 2, description: 'Target in middle' },
            { input: [[1, 2, 3, 4, 5], 1], expected: 0, description: 'Target at start' },
            { input: [[1, 2, 3, 4, 5], 5], expected: 4, description: 'Target at end' },
            { input: [[1, 2, 3, 4, 5], 6], expected: -1, description: 'Target not found' },
        ],
        difficulty: 'medium',
        hints: [
            'Calculate mid = (left + right) // 2',
            'Compare arr[mid] with target to decide which half to search',
        ],
        explanation: 'Binary search has O(log n) time complexity. It works by repeatedly dividing the search interval in half. The key is correctly updating the left and right boundaries.',
    },
    {
        id: 'algo-3',
        title: 'Merge Sort',
        description: 'Implement merge sort algorithm to sort an array in ascending order.',
        category: 'algorithms',
        code: `def merge_sort(arr):
    # TODO: Implement merge sort
    # Divide array in half, recursively sort, then merge
    if len(arr) <= 1:
        return arr
    
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    
    # TODO: Merge the two sorted halves
    return merge(left, right)

def merge(left, right):
    # TODO: Merge two sorted arrays
    pass`,
        solution: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result`,
        testCases: [
            { input: [3, 1, 4, 1, 5, 9, 2, 6], expected: [1, 1, 2, 3, 4, 5, 6, 9], description: 'Mixed array' },
            { input: [5, 4, 3, 2, 1], expected: [1, 2, 3, 4, 5], description: 'Reverse order' },
            { input: [1], expected: [1], description: 'Single element' },
        ],
        difficulty: 'hard',
        hints: [
            'The merge function needs two pointers, one for each array',
            'Don\'t forget to handle remaining elements after the loop',
        ],
        explanation: 'Merge sort is a divide-and-conquer algorithm with O(n log n) time complexity. It\'s stable and works well for large datasets.',
    },
    {
        id: 'algo-4',
        title: 'Dijkstra\'s Shortest Path',
        description: 'Implement Dijkstra\'s algorithm to find the shortest path from a start node to all other nodes in a weighted graph.',
        category: 'algorithms',
        code: `import heapq

def dijkstra(graph, start):
    # graph is a dict mapping nodes to lists of (neighbor, weight)
    # TODO: Implement Dijkstra's using a priority queue
    distances = {node: float('infinity') for node in graph}
    distances[start] = 0
    pq = [(0, start)]
    
    while pq:
        # Get nodes and update neighbors
        pass
        
    return distances`,
        solution: `import heapq

def dijkstra(graph, start):
    distances = {node: float('infinity') for node in graph}
    distances[start] = 0
    pq = [(0, start)]
    
    while pq:
        current_distance, current_node = heapq.heappop(pq)
        
        if current_distance > distances[current_node]:
            continue
            
        for neighbor, weight in graph[current_node]:
            distance = current_distance + weight
            if distance < distances[neighbor]:
                distances[neighbor] = distance
                heapq.heappush(pq, (distance, neighbor))
                
    return distances`,
        testCases: [
            { input: [{ 'A': [['B', 1], ['C', 4]], 'B': [['C', 2], ['D', 5]], 'C': [['D', 1]], 'D': [] }, 'A'], expected: { 'A': 0, 'B': 1, 'C': 3, 'D': 4 }, description: 'Weighted graph shortest paths' }
        ],
        difficulty: 'hard',
        hints: [
            'Use a min-priority queue (heapq) to always process the nearest node',
            'Initialize distances to infinity, except the start node',
            'Update neighbor distances if a shorter path is found'
        ],
        explanation: 'Dijkstra\'s algorithm is a greedy algorithm for finding shortest paths. It has O((E+V) log V) complexity with a binary heap. Essential for networking and GPS systems.'
    },
];

// ============== DEBUGGING TASKS ==============
const DEBUGGING_TASKS: Task[] = [
    {
        id: 'debug-1',
        title: 'Fix Array Sum',
        description: 'This function should return the sum of all numbers in an array, but it has a bug. Find and fix it.',
        category: 'debugging',
        code: `def sum_array(arr):
    total = 1  # BUG: Should start at 0
    for num in arr:
        total += num
    return total`,
        solution: `def sum_array(arr):
    total = 0
    for num in arr:
        total += num
    return total`,
        testCases: [
            { input: [1, 2, 3, 4, 5], expected: 15, description: 'Sum of 1-5' },
            { input: [], expected: 0, description: 'Empty array' },
            { input: [-1, 1], expected: 0, description: 'Negative numbers' },
        ],
        difficulty: 'easy',
        hints: [
            'Check the initial value of total',
            'What should the sum of an empty array be?',
        ],
        explanation: 'The bug was initializing total to 1 instead of 0. This off-by-one error would add 1 to every result.',
    },
    {
        id: 'debug-2',
        title: 'Fix Palindrome Check',
        description: 'This palindrome checker has an off-by-one error. Find and fix it.',
        category: 'debugging',
        code: `def is_palindrome(s):
    s = s.lower().replace(" ", "")
    left = 0
    right = len(s)  # BUG: Should be len(s) - 1
    
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`,
        solution: `def is_palindrome(s):
    s = s.lower().replace(" ", "")
    left = 0
    right = len(s) - 1
    
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True`,
        testCases: [
            { input: 'racecar', expected: true, description: 'Simple palindrome' },
            { input: 'A man a plan a canal Panama', expected: true, description: 'With spaces' },
            { input: 'hello', expected: false, description: 'Not a palindrome' },
        ],
        difficulty: 'easy',
        hints: [
            'Check the initial value of right pointer',
            'Array indices in Python are 0-based',
        ],
        explanation: 'The right pointer should start at len(s) - 1, not len(s). Starting at len(s) would cause an IndexError.',
    },
    {
        id: 'debug-3',
        title: 'Fix User Authentication',
        description: 'This authentication function has a critical security bug. Find and fix it.',
        category: 'debugging',
        code: `def authenticate(username, password, users_db):
    for user in users_db:
        if user['username'] == username:
            if user['password'] == password:
                return True
    return True  # BUG: Should return False`,
        solution: `def authenticate(username, password, users_db):
    for user in users_db:
        if user['username'] == username:
            if user['password'] == password:
                return True
    return False`,
        testCases: [
            { input: ['admin', 'secret123', [{ 'username': 'admin', 'password': 'secret123' }]], expected: true, description: 'Valid credentials' },
            { input: ['admin', 'wrongpass', [{ 'username': 'admin', 'password': 'secret123' }]], expected: false, description: 'Wrong password' },
            { input: ['unknown', 'pass', []], expected: false, description: 'Unknown user' },
        ],
        difficulty: 'medium',
        hints: [
            'What happens if no user matches?',
            'Check the final return statement carefully',
        ],
        explanation: 'CRITICAL SECURITY BUG: The function returned True for failed authentication! This would allow anyone to log in. Always return False by default.',
    },
    {
        id: 'debug-4',
        title: 'Fix Recursive Factorial',
        description: 'This recursive factorial function causes infinite recursion. Fix it.',
        category: 'debugging',
        code: `def factorial(n):
    # BUG: Missing base case
    return n * factorial(n - 1)`,
        solution: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
        testCases: [
            { input: 5, expected: 120, description: '5! = 120' },
            { input: 0, expected: 1, description: '0! = 1' },
            { input: 1, expected: 1, description: '1! = 1' },
        ],
        difficulty: 'easy',
        hints: [
            'Every recursive function needs a base case',
            'What is factorial of 0 or 1?',
        ],
        explanation: 'Recursive functions MUST have a base case to stop recursion. Without it, the function calls itself infinitely until hitting the recursion limit.',
    },
    {
        id: 'debug-5',
        title: 'Fix Race Condition',
        description: 'Simulate fixing a race condition in a multi-threaded counter. Use a thread-safe approach.',
        category: 'debugging',
        code: `import threading

class Counter:
    def __init__(self):
        self.value = 0
    
    def increment(self):
        # BUG: Not thread safe
        new_val = self.value + 1
        self.value = new_val

def run_simulation():
    c = Counter()
    threads = [threading.Thread(target=c.increment) for _ in range(1000)]
    for t in threads: t.start()
    for t in threads: t.join()
    return c.value`,
        solution: `import threading

class Counter:
    def __init__(self):
        self.value = 0
        self.lock = threading.Lock()
    
    def increment(self):
        with self.lock:
            self.value += 1`,
        testCases: [
            { input: null, expected: 1000, description: 'Atomic increments result in 1000' }
        ],
        difficulty: 'hard',
        hints: [
            'Multiple threads reading and writing to the same memory cause issues',
            'Use a Lock to ensure atomicity'
        ],
        explanation: 'Race conditions occur when multiple threads access shared and mutable data without proper synchronization. A Lock ensures only one thread can execute the protected block at a time.'
    },
];

// ============== TESTING TASKS ==============
const TESTING_TASKS: Task[] = [
    {
        id: 'test-1',
        title: 'Write Unit Tests for Calculator',
        description: 'Add test cases to cover edge cases for this calculator divide function.',
        category: 'testing',
        code: `def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

# TODO: Write test cases
def test_divide():
    # Test normal division
    assert divide(10, 2) == 5
    # Add more test cases for:
    # - Division by zero
    # - Negative numbers
    # - Float results
    pass`,
        solution: `def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

def test_divide():
    # Normal division
    assert divide(10, 2) == 5
    # Division by zero
    try:
        divide(10, 0)
        assert False, "Should raise ValueError"
    except ValueError:
        pass
    # Negative numbers
    assert divide(-10, 2) == -5
    assert divide(10, -2) == -5
    # Float results
    assert divide(5, 2) == 2.5`,
        testCases: [
            { input: [10, 2], expected: 5, description: 'Normal division' },
            { input: [5, 2], expected: 2.5, description: 'Float result' },
            { input: [-10, 2], expected: -5, description: 'Negative numerator' },
        ],
        difficulty: 'medium',
        hints: [
            'Think about edge cases: zero, negative numbers, decimals',
            'Test that exceptions are raised when expected',
        ],
        explanation: 'Good unit tests cover normal cases, edge cases, and error conditions. Always test what happens with invalid input.',
    },
    {
        id: 'test-2',
        title: 'Test String Reversal',
        description: 'Write comprehensive tests for a string reversal function.',
        category: 'testing',
        code: `def reverse_string(s):
    return s[::-1]

# TODO: Write test cases covering:
# - Normal strings
# - Empty string
# - Single character
# - Palindromes
# - Special characters
def test_reverse_string():
    assert reverse_string("hello") == "olleh"
    # Add more tests
    pass`,
        solution: `def reverse_string(s):
    return s[::-1]

def test_reverse_string():
    # Normal string
    assert reverse_string("hello") == "olleh"
    # Empty string
    assert reverse_string("") == ""
    # Single character
    assert reverse_string("a") == "a"
    # Palindrome
    assert reverse_string("racecar") == "racecar"
    # Special characters
    assert reverse_string("a!b@c") == "c@b!a"
    # Unicode
    assert reverse_string("héllo") == "olléh"`,
        testCases: [
            { input: 'hello', expected: 'olleh', description: 'Normal string' },
            { input: '', expected: '', description: 'Empty string' },
            { input: 'a', expected: 'a', description: 'Single char' },
        ],
        difficulty: 'easy',
        hints: [
            'Think about edge cases: empty, single char',
            'What about special characters and unicode?',
        ],
        explanation: 'Comprehensive testing includes normal cases, boundary cases (empty, single element), and special cases (unicode, special chars).',
    },
];

// ============== REFACTORING TASKS ==============
const REFACTORING_TASKS: Task[] = [
    {
        id: 'refactor-1',
        title: 'Extract Function',
        description: 'Refactor this code by extracting repeated logic into a helper function.',
        category: 'refactoring',
        code: `def process_users(users):
    result = []
    for user in users:
        # Repeated logic for formatting name
        name = user['first_name'] + ' ' + user['last_name']
        name = name.strip().title()
        result.append({'name': name, 'id': user['id']})
    
    # Same logic repeated
    admins = []
    for admin in get_admins():
        name = admin['first_name'] + ' ' + admin['last_name']
        name = name.strip().title()
        admins.append({'name': name, 'id': admin['id']})
    
    return result, admins`,
        solution: `def format_name(first, last):
    return (first + ' ' + last).strip().title()

def process_users(users):
    result = [{'name': format_name(u['first_name'], u['last_name']), 'id': u['id']} for u in users]
    admins = [{'name': format_name(a['first_name'], a['last_name']), 'id': a['id']} for a in get_admins()]
    return result, admins`,
        testCases: [
            { input: [{ 'first_name': 'john', 'last_name': 'doe', 'id': 1 }], expected: [{ 'name': 'John Doe', 'id': 1 }], description: 'Single user' },
        ],
        difficulty: 'medium',
        hints: [
            'Look for repeated code patterns',
            'Create a helper function for name formatting',
        ],
        explanation: 'The DRY principle (Don\'t Repeat Yourself) is fundamental. Extract repeated logic into functions to reduce duplication and improve maintainability.',
    },
    {
        id: 'refactor-2',
        title: 'Simplify Conditionals',
        description: 'Simplify this nested conditional logic using early returns.',
        category: 'refactoring',
        code: `def get_discount(user, order):
    discount = 0
    if user is not None:
        if user['is_premium']:
            if order['total'] > 100:
                discount = 0.20
            else:
                discount = 0.10
        else:
            if order['total'] > 100:
                discount = 0.05
            else:
                discount = 0
    return discount`,
        solution: `def get_discount(user, order):
    if user is None:
        return 0
    
    is_premium = user['is_premium']
    is_large_order = order['total'] > 100
    
    if is_premium and is_large_order:
        return 0.20
    if is_premium:
        return 0.10
    if is_large_order:
        return 0.05
    return 0`,
        testCases: [
            { input: [{ 'is_premium': true }, { 'total': 150 }], expected: 0.20, description: 'Premium + large order' },
            { input: [{ 'is_premium': true }, { 'total': 50 }], expected: 0.10, description: 'Premium + small order' },
            { input: [null, { 'total': 100 }], expected: 0, description: 'No user' },
        ],
        difficulty: 'medium',
        hints: [
            'Use early returns to handle edge cases first',
            'Extract conditions into named variables for clarity',
        ],
        explanation: 'Early returns (guard clauses) reduce nesting and make code easier to read. Named boolean variables make complex conditions self-documenting.',
    },
];

// ============== API TASKS ==============
const API_TASKS: Task[] = [
    {
        id: 'api-1',
        title: 'Parse JSON Response',
        description: 'Implement a function to safely parse and extract user data from an API response.',
        category: 'api',
        code: `def extract_user_info(response):
    # TODO: Safely extract user info from response
    # Handle missing fields gracefully
    # Return dict with: name, email, age (or defaults)
    pass`,
        solution: `def extract_user_info(response):
    if not response or 'data' not in response:
        return {'name': 'Unknown', 'email': '', 'age': 0}
    
    user = response.get('data', {})
    return {
        'name': user.get('name', 'Unknown'),
        'email': user.get('email', ''),
        'age': user.get('age', 0)
    }`,
        testCases: [
            { input: { 'data': { 'name': 'John', 'email': 'john@test.com', 'age': 30 } }, expected: { 'name': 'John', 'email': 'john@test.com', 'age': 30 }, description: 'Complete data' },
            { input: { 'data': { 'name': 'Jane' } }, expected: { 'name': 'Jane', 'email': '', 'age': 0 }, description: 'Partial data' },
            { input: null, expected: { 'name': 'Unknown', 'email': '', 'age': 0 }, description: 'Null response' },
        ],
        difficulty: 'easy',
        hints: [
            'Use dict.get() to handle missing keys',
            'Always validate the response structure first',
        ],
        explanation: 'API responses are unpredictable. Always use defensive coding with .get() and default values to handle missing or malformed data.',
    },
    {
        id: 'api-2',
        title: 'Build Query String',
        description: 'Create a function to build URL query parameters from a dictionary.',
        category: 'api',
        code: `def build_query_string(params):
    # TODO: Convert dict to URL query string
    # Handle None values (skip them)
    # URL encode special characters
    # Example: {'name': 'John Doe', 'age': 30} -> 'name=John%20Doe&age=30'
    pass`,
        solution: `from urllib.parse import quote

def build_query_string(params):
    if not params:
        return ''
    
    pairs = []
    for key, value in params.items():
        if value is not None:
            pairs.append(f"{quote(str(key))}={quote(str(value))}")
    
    return '&'.join(pairs)`,
        testCases: [
            { input: { 'name': 'John', 'age': 30 }, expected: 'name=John&age=30', description: 'Simple params' },
            { input: { 'search': 'hello world' }, expected: 'search=hello%20world', description: 'Spaces encoded' },
            { input: { 'a': 1, 'b': null }, expected: 'a=1', description: 'Skip null values' },
        ],
        difficulty: 'medium',
        hints: [
            'Use urllib.parse.quote for URL encoding',
            'Filter out None values before building the string',
        ],
        explanation: 'Query strings must be URL-encoded to handle special characters. Always sanitize and encode user input before including it in URLs.',
    },
    {
        id: 'api-3',
        title: 'JWT Token Validation',
        description: 'Write a function to validate a JWT token structure (header.payload.signature) and extract the user ID from the payload.',
        category: 'api',
        code: `import base64
import json

def validate_and_parse_jwt(token):
    # TODO: Validate parts and extract 'sub'
    # Format: header.payload.signature (all base64)
    pass`,
        solution: `import base64
import json

def validate_and_parse_jwt(token):
    parts = token.split('.')
    if len(parts) != 3:
        return None
    
    try:
        # Standard base64 padding fix
        payload_b64 = parts[1] + '=' * (-len(parts[1]) % 4)
        payload_json = base64.b64decode(payload_b64).decode('utf-8')
        payload = json.loads(payload_json)
        return payload.get('sub')
    except:
        return None`,
        testCases: [
            { input: 'header.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.signature', expected: '1234567890', description: 'Valid JWT payload' },
            { input: 'bad-token', expected: null, description: 'Invalid token' }
        ],
        difficulty: 'hard',
        hints: [
            'Split the string by dots',
            'Base64 decode the second part (payload)',
            'The payload is a JSON string'
        ],
        explanation: 'JWTs are encoded, not encrypted. Validating the structure and decoding the payload is common in middleware. In production, always verify the signature using a secret key.'
    }
];

// ============== DATABASE TASKS ==============
const DATABASE_TASKS: Task[] = [
    {
        id: 'db-1',
        title: 'Write SELECT Query',
        description: 'Write a function that generates a SELECT query with optional filters.',
        category: 'database',
        code: `def build_select_query(table, columns, filters=None):
    # TODO: Build SELECT query
    # columns: list of column names, or '*'
    # filters: dict of column->value pairs for WHERE clause
    # Return SQL string (don't worry about SQL injection for this exercise)
    pass`,
        solution: `def build_select_query(table, columns, filters=None):
    cols = ', '.join(columns) if columns != '*' else '*'
    query = f"SELECT {cols} FROM {table}"
    
    if filters:
        conditions = [f"{k} = '{v}'" for k, v in filters.items()]
        query += " WHERE " + " AND ".join(conditions)
    
    return query`,
        testCases: [
            { input: ['users', '*', null], expected: 'SELECT * FROM users', description: 'Select all' },
            { input: ['users', ['name', 'email'], null], expected: 'SELECT name, email FROM users', description: 'Select columns' },
            { input: ['users', '*', { 'active': true }], expected: "SELECT * FROM users WHERE active = 'True'", description: 'With filter' },
        ],
        difficulty: 'easy',
        hints: [
            'Join column names with commas',
            'Build WHERE clause from filter dict',
        ],
        explanation: 'Note: This exercise focuses on string manipulation. In production, ALWAYS use parameterized queries to prevent SQL injection attacks.',
    },
    {
        id: 'db-2',
        title: 'SQL Join with Aggregation',
        description: 'Write a query to find the total order amount for each user. Tables: users (id, name), orders (id, user_id, amount).',
        category: 'database',
        code: `def get_user_spend_query():
    # Return a SQL string that joins users and orders
    # Group by username and SUM the amount
    return ""`,
        solution: `def get_user_spend_query():
    return "SELECT u.name, SUM(o.amount) FROM users u JOIN orders o ON u.id = o.user_id GROUP BY u.name"`,
        testCases: [
            { input: null, expected: "SELECT u.name, SUM(o.amount) FROM users u JOIN orders o ON u.id = o.user_id GROUP BY u.name", description: 'Valid Aggregation Query' }
        ],
        difficulty: 'hard',
        hints: [
            'Use JOIN to combine tables',
            'Use SUM() to aggregate amounts',
            'GROUP BY the non-aggregated column'
        ],
        explanation: 'Aggregation queries are fundamental for reporting. Joining tables allows you to combine normalized data into meaningful summaries.'
    }
];

// ============== MINIGAME TASKS ==============
const MINIGAME_TASKS: Task[] = [
    {
        id: 'mini-1',
        title: 'Restart Production Server',
        description: 'Follow the specific sequence to safely reboot the main application server.',
        category: 'devops',
        type: 'minigame',
        minigameType: 'server_restart',
        difficulty: 'easy',
        hints: ['Follow the status indicators', 'Wait for each step to complete'],
        explanation: 'Restarting a server requires careful sequencing: stopping the process, clearing caches/logs, and initiating a clean boot.',
    },
    {
        id: 'mini-2',
        title: 'Identify JSON Syntax Error',
        description: 'Find and fix the syntax error in this JSON configuration. Look for missing commas, quotes, or brackets.',
        category: 'debugging',
        type: 'minigame',
        minigameType: 'json_fix',
        difficulty: 'medium',
        hints: ['Check the commas after values', 'Ensure all quotes are closed'],
        explanation: 'JSON is strict about its syntax. A single missing comma can break an entire configuration pipeline.',
        minigameData: {
            json: `{
  "server": "prod-01",
  "port": 8080,
  "config": {
    "timeout": 3000
    "retries": 3
  },
  "debug": false
}`,
            errorLine: 5,
            errorType: 'missing_comma'
        }
    },
    {
        id: 'mini-3',
        title: 'Build Secure SQL Query',
        description: 'Properly sequence the keywords to build a query that selects user data safely.',
        category: 'database',
        type: 'minigame',
        minigameType: 'sql_build',
        difficulty: 'medium',
        hints: ['Start with SELECT', 'Join the tables correctly'],
        explanation: 'Constructing SQL queries correctly is vital for performance and security against injection.',
        minigameData: {
            target: 'SELECT name FROM users WHERE id = 10',
            options: ['SELECT', 'name', 'FROM', 'users', 'WHERE', 'id', '=', '10', 'DELETE', '*', 'DROP']
        }
    },
    {
        id: 'mini-4',
        title: 'Security Override Terminal',
        description: 'Execute the high-level security override commands to bypass the corporate firewall.',
        category: 'security',
        type: 'minigame',
        minigameType: 'terminal_auth',
        difficulty: 'hard',
        hints: ['Follow terminal instructions exactly', 'Check for typos in command strings'],
        explanation: 'Terminal interaction is a core skill. Performing security overrides requires precise command execution and environment awareness.',
    }
];

// ============== EXPORT ALL TASKS ==============
export const ALL_TASKS: Task[] = [
    ...ALGORITHM_TASKS,
    ...DEBUGGING_TASKS,
    ...TESTING_TASKS,
    ...REFACTORING_TASKS,
    ...API_TASKS,
    ...DATABASE_TASKS,
    ...MINIGAME_TASKS,
];

export const getTasksByCategory = (category: string): Task[] => {
    return ALL_TASKS.filter(task => task.category === category);
};

export const getTasksByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): Task[] => {
    return ALL_TASKS.filter(task => task.difficulty === difficulty);
};

export const getRandomTasks = (count: number, categories?: string[], difficulty?: string): Task[] => {
    let filteredTasks = [...ALL_TASKS];

    if (categories && categories.length > 0) {
        filteredTasks = filteredTasks.filter(t => categories.includes(t.category));
    }

    if (difficulty && difficulty !== 'mixed') {
        const difficultyFiltered = filteredTasks.filter(t => t.difficulty === difficulty);
        // Fallback: If no tasks of requested difficulty, take whatever is available in the selected categories
        if (difficultyFiltered.length > 0) {
            filteredTasks = difficultyFiltered;
        }
    }

    // Shuffle and take count
    const shuffled = filteredTasks.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
};

// Legacy export for backward compatibility
export const SAMPLE_TASKS = ALL_TASKS.slice(0, 2);
