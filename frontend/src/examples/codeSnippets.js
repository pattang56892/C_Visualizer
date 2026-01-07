/**
 * Example C++ code snippets
 */

export const codeExamples = {
  hello_world: {
    name: "Hello World",
    description: "Basic cout statement",
    code: `#include <iostream>

int main() {
    std::cout << "Hello, C++!" << std::endl;
    return 0;
}`,
  },

  variables: {
    name: "Variables & Types",
    description: "Variable declarations",
    code: `#include <iostream>

int main() {
    int x = 10;
    int y = 20;
    int total = x + y;
    std::cout << "Total: " << total << std::endl;
    return 0;
}`,
  },

  loop: {
    name: "For Loop",
    description: "Iterating through arrays",
    code: `#include <iostream>

int main() {
    int numbers[] = {1, 2, 3, 4, 5};
    int total = 0;

    for (int i = 0; i < 5; i++) {
        total += numbers[i];
        std::cout << "Total: " << total << std::endl;
    }

    return 0;
}`,
  },

  function: {
    name: "Function Call",
    description: "Defining and calling functions",
    code: `#include <iostream>
#include <string>

std::string greet(std::string name) {
    return "Hello, " + name + "!";
}

int main() {
    std::string result = greet("Alice");
    std::cout << result << std::endl;
    return 0;
}`,
  },

  pointers: {
    name: "Pointers",
    description: "Memory addresses and pointers",
    code: `#include <iostream>

int main() {
    int x = 10;
    int* ptr = &x;

    std::cout << "Value: " << x << std::endl;
    std::cout << "Address: " << &x << std::endl;
    std::cout << "Pointer: " << *ptr << std::endl;

    return 0;
}`,
  },

  classes: {
    name: "Classes",
    description: "Object-oriented programming",
    code: `#include <iostream>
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
    return 0;
}`,
  },

  vectors: {
    name: "Vectors",
    description: "Using STL vectors",
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    numbers.push_back(6);

    for (int num : numbers) {
        std::cout << num << " ";
    }
    std::cout << std::endl;

    return 0;
}`,
  },

  memory: {
    name: "Memory Management",
    description: "Stack vs heap allocation",
    code: `#include <iostream>

int main() {
    int stack_var = 10;
    int* heap_var = new int(20);

    std::cout << "Stack: " << stack_var << std::endl;
    std::cout << "Heap: " << *heap_var << std::endl;

    delete heap_var;
    return 0;
}`,
  },
};

export function getExampleList() {
  return Object.keys(codeExamples).map((key) => ({
    key,
    name: codeExamples[key].name,
    description: codeExamples[key].description,
  }));
}
