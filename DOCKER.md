# Docker Setup - C++ Visualizer

Run the C++ Visualizer using Docker with a single command.

## Quick Start

### 1. Start the Application

```bash
docker-compose up --build
```

This will:
- Start PostgreSQL 16 database (Port 5432)
- Build backend image (Python 3 + Flask + Cling + GDB + psycopg2)
- Build frontend image (Node 20 + React + Vite)
- Install Cling C++ interpreter (~2GB download)
- Initialize database schema automatically
- Backend runs on `http://localhost:53577`
- Frontend runs on `http://localhost:5177`
- Database runs on `localhost:5432`

**Note**: First build takes ~10-15 minutes due to Cling download.

### 2. Access the Application

Open your browser to: **`http://localhost:5177`**

### 3. Stop the Application

```bash
# Stop containers (Ctrl+C in terminal running docker-compose)
# Or in a new terminal:
docker-compose down
```

---

## Docker Commands

### Build and Start (Detached Mode)
```bash
docker-compose up -d --build
```

### View Logs
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend

# Database only
docker-compose logs -f db
```

### Stop Containers
```bash
docker-compose down
```

### Restart Services
```bash
docker-compose restart
```

### Rebuild Without Cache
```bash
docker-compose build --no-cache
docker-compose up
```

---

## Docker Architecture

### Services

#### Database Service (db)
- **Image**: PostgreSQL 16 Alpine
- **Port**: 5432
- **Database**: cpp_visualizer
- **Credentials**: postgres/postgres
- **Auto-initialization**: Runs migration on first start

#### Backend Service (backend)
- **Base**: Ubuntu 22.04
- **Port**: 53577
- **Framework**: Flask
- **Execution Engines**:
  - Cling (C++ interpreter) at `/cling/bin/cling`
  - GDB (GNU Debugger) at `/usr/bin/gdb`
  - g++ (GCC compiler) at `/usr/bin/g++`
- **Hot Reload**: Volume mounted to `/app/app`

#### Frontend Service (frontend)
- **Image**: Node 20-slim
- **Port**: 5177
- **Framework**: React + Vite
- **Hot Reload**: Volume mounted to `/app/src` and `/app/public`

### Network
All services communicate via `cpp-visualizer-network` bridge network.

---

## Development Workflow

### Code Changes
With Docker running:
- **Backend changes**: Edit files in `backend/app/` → Flask auto-reloads
- **Frontend changes**: Edit files in `frontend/src/` → Vite HMR updates browser

### Viewing Logs in Real-Time
```bash
docker-compose logs -f
```

### Accessing Container Shell

```bash
# Backend shell (test Cling/GDB)
docker exec -it cpp-visualizer-backend /bin/bash

# Inside container:
cling --version
gdb --version
g++ --version

# Frontend shell
docker exec -it cpp-visualizer-frontend /bin/sh
```

### Testing Execution Engines

```bash
# Enter backend container
docker exec -it cpp-visualizer-backend /bin/bash

# Test Cling
cling
> #include <iostream>
> std::cout << "Hello from Cling!" << std::endl;
> .q

# Test GDB
echo '#include <iostream>
int main() {
    int x = 10;
    std::cout << x << std::endl;
    return 0;
}' > test.cpp

g++ -g test.cpp -o test
gdb ./test
```

---

## Port Configuration

| Service  | Container Port | Host Port |
|----------|----------------|-----------|
| Backend  | 53577          | 53577     |
| Frontend | 5177           | 5177      |
| Database | 5432           | 5432      |

### Changing Ports

Edit `docker-compose.yml`:

```yaml
services:
  backend:
    ports:
      - "YOUR_PORT:53577"  # Change YOUR_PORT

  frontend:
    ports:
      - "YOUR_PORT:5177"   # Change YOUR_PORT
```

---

## Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
# Windows:
netstat -ano | findstr :5177
netstat -ano | findstr :53577

# macOS/Linux:
lsof -i :5177
lsof -i :53577

# Kill the process or change ports in docker-compose.yml
```

### Cling Not Working
```bash
# Check Cling installation
docker exec -it cpp-visualizer-backend /bin/bash
ls -la /cling/bin/cling
cling --version

# If missing, rebuild:
docker-compose down
docker-compose build --no-cache backend
docker-compose up
```

### GDB Not Working
```bash
# Check GDB installation
docker exec -it cpp-visualizer-backend gdb --version

# Test compilation
docker exec -it cpp-visualizer-backend g++ --version
```

### Containers Won't Start
```bash
# Check container status
docker-compose ps

# View error logs
docker-compose logs

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Frontend Can't Connect to Backend
- Ensure both containers are on same network
- Check `frontend/src/utils/cppExecutor.js` uses correct API URL
- Verify CORS settings in `backend/app/main.py`

### File Changes Not Reflecting
- Ensure volumes are mounted correctly in `docker-compose.yml`
- Restart containers: `docker-compose restart`

### Database Connection Failed
```bash
# Check database is running
docker-compose ps db

# Check database logs
docker-compose logs db

# Manually connect
docker exec -it cpp-visualizer-db psql -U postgres -d cpp_visualizer
```

---

## Performance Considerations

### Cling Performance
- **First execution**: ~2-3 seconds (JIT compilation)
- **Subsequent**: <1 second (cached)
- **Memory**: ~200MB base + code size

### GDB Performance
- **Compilation**: 1-5 seconds (depends on code)
- **Debugging**: 1-2 seconds per step
- **Memory**: ~100MB + compiled binary size

### Docker Overhead
- **Backend**: +50MB memory (Python + Flask)
- **Frontend**: +100MB memory (Node + Vite)
- **Database**: +50MB memory (PostgreSQL)
- **Total**: ~500MB minimum

---

## Production Build

### Build for Production

```bash
# Frontend production build
cd frontend
npm run build

# Serve with nginx or host static files
```

### Production Docker Setup

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_DB=cpp_visualizer
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  backend:
    build: ./backend
    ports:
      - "53577:53577"
    environment:
      - FLASK_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - db
    restart: always

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: always

volumes:
  postgres_data:
```

---

## Cleanup

### Remove All Containers and Images
```bash
# Stop and remove containers
docker-compose down

# Remove images
docker rmi cpp-visualizer_backend cpp-visualizer_frontend

# Remove volumes (WARNING: deletes database data)
docker-compose down -v

# Remove all unused images/volumes (careful!)
docker system prune -a --volumes
```

---

## Benefits of Docker

✅ **Consistent Environment**: Same setup on any machine
✅ **Easy Setup**: No manual Cling/GDB installation
✅ **Isolated**: Won't conflict with other projects
✅ **Single Command**: Start everything with `docker-compose up`
✅ **Hot Reload**: Code changes auto-update in containers
✅ **Heavyweight Dependencies**: Cling (~2GB) containerized

---

## Image Sizes

| Service | Image Size |
|---------|------------|
| Backend | ~3.5 GB (Ubuntu + Cling + GDB + Python) |
| Frontend | ~400 MB (Node 20 + dependencies) |
| Database | ~80 MB (PostgreSQL Alpine) |
| **Total** | **~4 GB** |

**Note**: Large size due to Cling interpreter (~2GB)
