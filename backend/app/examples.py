"""
C++ Code Examples
Pre-built examples for testing and demonstration
"""

code_examples = {
    'hello_world': {
        'name': 'Hello World',
        'description': 'Basic cout statement',
        'code': '''#include <iostream>

int main() {
    std::cout << "Hello, C++!" << std::endl;
    return 0;
}'''
    },

    'variables': {
        'name': 'Variables & Types',
        'description': 'Variable declarations and types',
        'code': '''#include <iostream>

int main() {
    int x = 10;
    int y = 20;
    std::string name = "Alice";
    bool is_student = true;

    int total = x + y;
    std::cout << name << " has " << total << " points" << std::endl;

    return 0;
}'''
    },

    'loop': {
        'name': 'For Loop',
        'description': 'Iterating through arrays',
        'code': '''#include <iostream>

int main() {
    int numbers[] = {1, 2, 3, 4, 5};
    int total = 0;

    for (int i = 0; i < 5; i++) {
        total += numbers[i];
        std::cout << "Current total: " << total << std::endl;
    }

    std::cout << "Final total: " << total << std::endl;
    return 0;
}'''
    },

    'function': {
        'name': 'Function Call',
        'description': 'Defining and calling functions',
        'code': '''#include <iostream>
#include <string>

std::string greet(std::string name) {
    return "Hello, " + name + "!";
}

int main() {
    std::string result1 = greet("Alice");
    std::string result2 = greet("Bob");

    std::cout << result1 << std::endl;
    std::cout << result2 << std::endl;

    return 0;
}'''
    },

    'pointers': {
        'name': 'Pointers & References',
        'description': 'Memory addresses and pointers',
        'code': '''#include <iostream>

int main() {
    int x = 10;
    int* ptr = &x;

    std::cout << "Value of x: " << x << std::endl;
    std::cout << "Address of x: " << &x << std::endl;
    std::cout << "Value of ptr: " << ptr << std::endl;
    std::cout << "Value at ptr: " << *ptr << std::endl;

    *ptr = 20;
    std::cout << "New value of x: " << x << std::endl;

    return 0;
}'''
    },

    'classes': {
        'name': 'Classes & Objects',
        'description': 'Object-oriented programming basics',
        'code': '''#include <iostream>
#include <string>

class Person {
public:
    std::string name;
    int age;

    Person(std::string n, int a) : name(n), age(a) {}

    void greet() {
        std::cout << "Hello, I'm " << name << std::endl;
    }
};

int main() {
    Person alice("Alice", 25);
    alice.greet();
    std::cout << "Age: " << alice.age << std::endl;

    return 0;
}'''
    },

    'vectors': {
        'name': 'Vectors (Dynamic Arrays)',
        'description': 'Using STL vectors',
        'code': '''#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers = {1, 2, 3, 4, 5};

    numbers.push_back(6);

    std::cout << "Vector size: " << numbers.size() << std::endl;

    for (int num : numbers) {
        std::cout << num << " ";
    }
    std::cout << std::endl;

    return 0;
}'''
    },

    'memory': {
        'name': 'Memory Management',
        'description': 'Stack vs heap allocation',
        'code': '''#include <iostream>

int main() {
    // Stack allocation
    int stack_var = 10;

    // Heap allocation
    int* heap_var = new int(20);

    std::cout << "Stack value: " << stack_var << std::endl;
    std::cout << "Heap value: " << *heap_var << std::endl;

    // Must delete heap memory
    delete heap_var;

    return 0;
}'''
    }
}

def get_example(key: str):
    """Get example by key"""
    return code_examples.get(key)

def list_examples():
    """List all available examples"""
    return [
        {'key': key, 'name': ex['name'], 'description': ex['description']}
        for key, ex in code_examples.items()
    ]
