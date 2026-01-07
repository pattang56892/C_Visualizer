# C++ Visualizer

An interactive C++ code execution visualizer designed for educational purposes. Step through C++ code line-by-line and visualize compilation, memory layout, assembly code, and execution flow.

## Features

- **Dual Execution Modes**: Cling (interpreter) + GDB (debugger)
- **Step-by-Step Execution**: Execute C++ code one line at a time
- **Compilation Visualization**: See compilation stages and output
- **Memory Layout**: View stack vs heap, pointers, and addresses
- **Assembly Code**: Disassemble to x86/ARM assembly
- **Variable Tracking**: View local variables and their memory locations
- **Call Stack Visualization**: See function call stack in real-time
- **Console Output**: Capture and display cout statements
- **Code Examples**: Pre-built examples for common C++ patterns

## Architecture

### Backend (Flask + Cling + GDB + PostgreSQL)
- **Framework**: Flask REST API (Port 53577)
- **Database**: PostgreSQL 16 (Port 5432)
- **Execution Engines**:
  - **Cling** - LLVM-based C++ interpreter (interactive mode)
  - **GDB** - GNU Debugger with Python API (real debugging)
- **Features**: Compilation tracking, memory inspection, assembly disassembly
- **Location**: `backend/`

### Frontend (React + Vite)
- **Framework**: React 19 with Vite
- **Dev Server**: Port 5177
- **Storage**: localStorage + PostgreSQL sync
- **API Communication**: Fetch API with proxy
- **Location**: `frontend/`

### Database
- **PostgreSQL** for persistent storage
- **localStorage** for instant save/load
- **Hybrid sync** strategy
- See [DATABASE.md](DATABASE.md) for details

## What Makes C++ Visualizer Unique

Unlike JavaScript and Python visualizers, C++ Visualizer provides:

### 1. **Compilation Process Visualization**
- Preprocessor stage (macro expansion, includes)
- Compiler stage (syntax checking, optimization)
- Linker stage (object files → executable)
- Compilation errors and warnings

### 2. **Memory Layout Visualization**
- **Stack memory**: Local variables, function frames
- **Heap memory**: Dynamic allocations (new/delete)
- **Memory addresses**: See actual pointer values
- **Pointer arithmetic**: Visualize address calculations

### 3. **Assembly Code View**
- Disassemble C++ code to assembly
- See CPU instructions
- Map source lines to assembly
- Understand low-level execution

### 4. **Type System Complexity**
- Strong static typing
- Compile-time type checking
- Template instantiation
- const/constexpr evaluation

### 5. **RAII & Resource Management**
- Constructor/Destructor timing
- Scope-based cleanup
- Smart pointers (unique_ptr, shared_ptr)
- Stack unwinding

## Getting Started

### Option 1: Docker (Recommended)

**Fastest way to run the application:**

```bash
# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up --build

# Access the application
# Open browser to http://localhost:5177
```

See [DOCKER.md](DOCKER.md) for detailed Docker instructions.

---

### Option 2: Manual Setup

#### Prerequisites
- Python 3.8+
- Node.js 18+
- PostgreSQL 16
- g++ (GCC 11+)
- GDB
- Cling (C++ interpreter)

#### Install Cling

**Ubuntu/Debian:**
```bash
wget https://root.cern/download/cling/cling_2020-11-05_ROOT-ubuntu2004.tar.bz2
tar -xjf cling_2020-11-05_ROOT-ubuntu2004.tar.bz2
sudo mv cling_2020-11-05_ROOT-ubuntu2004 /opt/cling
export PATH="/opt/cling/bin:$PATH"
```

**macOS:**
```bash
brew install cling
```

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Setup PostgreSQL database
psql -U postgres -c "CREATE DATABASE cpp_visualizer;"
psql -U postgres -d cpp_visualizer -f migrations/001_initial_schema.sql

# Run Flask server
python -m app.main
```

Backend will run on `http://localhost:53577`

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5177`

## Usage

1. **Start Backend**: Ensure Flask server is running on port 53577
2. **Start Frontend**: Open browser to `http://localhost:5177`
3. **Select Example**: Choose from dropdown or write custom C++ code
4. **Select Mode**: Choose Cling (interpreter) or GDB (debugger)
5. **Execute**: Click "▶️ Execute" to compile and run
6. **Step Through**: Use "⏭️ Next" and "⏮️ Previous" to step through execution
7. **Observe**: Watch variables, memory layout, and console output

## Execution Modes

### Cling Mode (Interpreter)
- **Fast**: No compilation delay
- **Interactive**: Like Python REPL for C++
- **Educational**: Quick experimentation
- **Limitations**: Some features may not work (complex templates, etc.)

### GDB Mode (Debugger)
- **Real**: Actual compilation with g++
- **Complete**: Full C++ feature support
- **Detailed**: Variable inspection, memory addresses
- **Slower**: Compilation time + debugging overhead

## API Endpoints

### Code Execution

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/execute` | Execute C++ code (Cling or GDB) |
| POST | `/api/compilation-info` | Get compiler information |

### Tabs Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tabs` | Get all tabs |
| GET | `/api/tabs/:id` | Get single tab |
| POST | `/api/tabs` | Create new tab |
| PUT | `/api/tabs/:id` | Update tab |
| DELETE | `/api/tabs/:id` | Delete tab |
| POST | `/api/tabs/sync` | Bulk sync tabs |

### Execution States

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tabs/execution-state` | Save execution state |
| GET | `/api/tabs/execution-state/:tab_id` | Get execution state |

## Code Examples

The visualizer includes examples for:
- Hello World
- Variables & Types
- For Loops
- Function Calls
- Pointers & References
- Classes & Objects
- Vectors (STL)
- Memory Management (Stack vs Heap)

## Educational Benefits

1. **Visual Learning**: See how C++ compiles and executes
2. **Memory Understanding**: Visualize stack, heap, and pointers
3. **Compilation Demystified**: Understand preprocessor, compiler, linker
4. **Debugging Skills**: Learn to trace execution like GDB
5. **Assembly Exposure**: See CPU instructions
6. **Type System**: Understand strong static typing
7. **RAII Patterns**: Learn C++ resource management

## Development

### Project Structure

```
C_Visualizer/
├── backend/
│   ├── app/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # API controllers
│   │   ├── routes/          # API routes
│   │   ├── executors/       # Cling + GDB executors
│   │   ├── main.py          # Flask app
│   │   └── examples.py      # Code examples
│   ├── migrations/          # Database schema
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── utils/           # Utilities + executors
│   │   ├── services/        # API client
│   │   ├── examples/        # Code snippets
│   │   ├── App.jsx          # Main app
│   │   └── main.jsx         # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
├── README.md
└── .gitignore
```

### Building for Production

```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm run build
```

## Future Enhancements

- [ ] Memory diagram visualization
- [ ] Assembly code viewer with syntax highlighting
- [ ] Compilation stages diagram
- [ ] Template instantiation visualization
- [ ] Linker symbol resolution
- [ ] Performance profiling
- [ ] Valgrind integration
- [ ] More C++ examples (templates, STL, move semantics)

## Contributing

This is an educational project. Contributions are welcome!

## License

MIT License - See LICENSE file for details

## Author

Patrick Tang

## Acknowledgments

- Built with Cling (LLVM C++ interpreter)
- Uses GDB Python API for debugging
- Inspired by C++ Insights and Compiler Explorer
