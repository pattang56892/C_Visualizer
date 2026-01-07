# Quick Start Guide - C++ Visualizer

## 🚀 Running the Application

### Option 1: Docker (Recommended - Single Command)

```bash
# Navigate to project directory
cd C:\Users\patta\Downloads\Programming\12_CPP\C_Visualizer

# Start everything with Docker
docker-compose up --build
```

**Open browser to:** `http://localhost:5177`

That's it! Backend, frontend, and database are all running.

**Note**: First build takes ~10-15 minutes (downloading Cling interpreter ~2GB)

See [DOCKER.md](DOCKER.md) for more Docker commands.

---

### Option 2: Manual Setup (Two Terminals + PostgreSQL)

#### Prerequisites
- Python 3.8+
- Node.js 18+
- PostgreSQL 16
- g++ (GCC 11+)
- GDB
- Cling C++ interpreter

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

---

### Terminal 1 - Backend (Flask)

```bash
cd C:\Users\patta\Downloads\Programming\12_CPP\C_Visualizer\backend

# Create virtual environment (first time only)
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Setup database (first time only)
psql -U postgres -c "CREATE DATABASE cpp_visualizer;"
psql -U postgres -d cpp_visualizer -f migrations/001_initial_schema.sql

# Run Flask server
python -m app.main
```

**Backend will run on:** `http://localhost:53577`

---

### Terminal 2 - Frontend (React)

```bash
cd C:\Users\patta\Downloads\Programming\12_CPP\C_Visualizer\frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

**Frontend will run on:** `http://localhost:5177`

---

## ✅ Testing the Application

1. **Open Browser**: Navigate to `http://localhost:5177`
2. **Check Connection**: Green "● Connected" indicator should appear
3. **Select Example**: Choose "Hello World" from dropdown
4. **Select Mode**: Choose "Cling (Interpreter)" or "GDB (Debugger)"
5. **Execute**: Click "▶️ Execute" button
6. **Step Through**: Click "⏭️ Next" to step through execution
7. **Watch Variables**: Observe variable updates in the right panel

---

## 🔧 Troubleshooting

### Backend not connecting
- Verify Flask server is running on port 53577
- Check terminal for errors
- Ensure Python 3.8+ is installed
- **Verify Cling is installed**: `cling --version`
- **Verify GDB is installed**: `gdb --version`
- **Verify g++ is installed**: `g++ --version`

### Frontend errors
- Run `npm install` in frontend directory
- Check Node.js version (18+ required)
- Clear browser cache

### Cling not found
- Check PATH includes Cling binary
- Ubuntu: `export PATH="/opt/cling/bin:$PATH"`
- Verify: `which cling`

### GDB not found
- Install: `sudo apt install gdb` (Linux) or `brew install gdb` (macOS)
- Verify: `gdb --version`

### Database connection failed
- Start PostgreSQL: `sudo service postgresql start`
- Create database: `psql -U postgres -c "CREATE DATABASE cpp_visualizer;"`
- Run migration: `psql -U postgres -d cpp_visualizer -f backend/migrations/001_initial_schema.sql`

### CORS errors
- Backend already configured with CORS headers
- Verify proxy in `vite.config.js`

---

## 📝 Quick Test Code

### Test Cling Mode (Fast)

```cpp
#include <iostream>

int main() {
    int x = 10;
    int y = 20;
    int total = x + y;
    std::cout << "Result: " << total << std::endl;
    return 0;
}
```

### Test GDB Mode (Full Debugging)

```cpp
#include <iostream>

int main() {
    int* ptr = new int(42);
    std::cout << "Value: " << *ptr << std::endl;
    std::cout << "Address: " << ptr << std::endl;
    delete ptr;
    return 0;
}
```

Execute and step through to see:
- Variable values
- Memory addresses (GDB mode)
- Compilation output
- Console output

---

## 🎯 Execution Modes

### Cling Mode
- ✅ Fast (no compilation)
- ✅ Interactive (like Python REPL)
- ✅ Good for learning
- ❌ Some C++ features may not work

### GDB Mode
- ✅ Real compilation (g++)
- ✅ Full C++ support
- ✅ Memory addresses visible
- ✅ Production-like
- ❌ Slower (compilation time)

---

## 📚 Next Steps

1. Try different examples from the dropdown
2. Switch between Cling and GDB modes
3. Write your own C++ code
4. Explore compilation output
5. See memory addresses in GDB mode
6. Learn about pointers and references

---

## 🐛 Common Issues

### "Backend not connected"
- Check Flask server is running: `curl http://localhost:53577/api/health`
- Check for port conflicts: `netstat -ano | findstr :53577`

### "Compilation failed"
- Check g++ is installed: `g++ --version`
- Review compilation output in UI
- Fix syntax errors in code

### "Execution timeout"
- Code is taking too long
- Increase timeout in `.env`: `EXECUTION_TIMEOUT=30`
- Avoid infinite loops

---

## 🔗 Quick Links

- **Frontend**: http://localhost:5177
- **Backend Health**: http://localhost:53577/api/health
- **Documentation**: See [README.md](README.md)
- **Docker Guide**: See [DOCKER.md](DOCKER.md)
- **Database Info**: See [DATABASE.md](DATABASE.md)
