# Database Setup - C++ Visualizer

The C++ Visualizer uses **PostgreSQL** for persistence with a **localStorage + backend sync** strategy.

---

## Architecture Overview

### 3-Layer Persistence Strategy

1. **Browser localStorage** (Immediate)
   - Instant save/load in browser
   - No network latency
   - Survives page refresh

2. **PostgreSQL Database** (Persistent)
   - Permanent storage
   - Accessible across devices
   - Full CRUD operations

3. **Sync Mechanism** (Hybrid)
   - Auto-save to localStorage
   - Manual/automatic sync to PostgreSQL
   - Conflict resolution

---

## Database Schema

### Tables

#### `tabs` Table
Stores C++ code snippets

```sql
CREATE TABLE tabs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### `execution_states` Table
Stores execution history for each tab

```sql
CREATE TABLE execution_states (
  id SERIAL PRIMARY KEY,
  tab_id INTEGER REFERENCES tabs(id) ON DELETE CASCADE,
  steps JSONB DEFAULT '[]'::jsonb,
  console_output JSONB DEFAULT '[]'::jsonb,
  is_complete BOOLEAN DEFAULT false,
  total_steps INTEGER DEFAULT 0,
  completed_at TIMESTAMP DEFAULT NOW()
);
```

### Indexes

```sql
CREATE INDEX idx_tabs_updated ON tabs(updated_at DESC);
CREATE INDEX idx_execution_tab ON execution_states(tab_id, completed_at DESC);
```

---

## Setup Methods

### Option 1: Docker (Recommended)

Docker automatically initializes the database:

```bash
docker-compose up --build
```

The `docker-compose.yml` mounts `backend/migrations/001_initial_schema.sql` into PostgreSQL's init directory.

---

### Option 2: Manual PostgreSQL Setup

#### Step 1: Install PostgreSQL

- **macOS**: `brew install postgresql@16`
- **Ubuntu**: `sudo apt install postgresql-16`
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/)

#### Step 2: Create Database

```bash
psql -U postgres
```

```sql
CREATE DATABASE cpp_visualizer;
\q
```

#### Step 3: Run Migration

```bash
cd backend/migrations
psql -U postgres -d cpp_visualizer -f 001_initial_schema.sql
```

#### Step 4: Configure Environment

Create `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cpp_visualizer
FLASK_ENV=development
FLASK_DEBUG=True
PORT=53577
```

#### Step 5: Install C++ Dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

#### Step 6: Start Backend

```bash
python -m app.main
```

---

## API Endpoints

### Tabs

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

---

## Frontend Integration

### StorageManager (localStorage)

Located: `frontend/src/utils/StorageManager.js`

```javascript
import { StorageManager } from './utils/StorageManager';

// Save tabs to localStorage
StorageManager.saveTabs(tabs);

// Load tabs from localStorage
const tabs = StorageManager.loadTabs();

// Save execution state
StorageManager.saveExecutionState(tabId, executionState);
```

### APIClient (Backend Sync)

Located: `frontend/src/services/apiClient.js`

```javascript
import { APIClient } from './services/apiClient';

// Sync tabs to database
await APIClient.syncTabs(tabs);

// Get all tabs from database
const tabs = await APIClient.getAllTabs();

// Save execution state to database
await APIClient.saveExecutionState(tabId, state);
```

### Hybrid Workflow

```javascript
// 1. User makes changes → Save to localStorage immediately
StorageManager.saveTabs(tabs);

// 2. Periodic sync to backend (every 30 seconds or on demand)
const syncToBackend = async () => {
  try {
    const tabs = StorageManager.loadTabs();
    await APIClient.syncTabs(tabs);
    console.log('Synced to backend successfully');
  } catch (error) {
    console.error('Sync failed:', error);
  }
};

// 3. On app load → Try backend first, fallback to localStorage
const loadTabs = async () => {
  try {
    const backendTabs = await APIClient.getAllTabs();
    if (backendTabs.length > 0) {
      return backendTabs;
    }
  } catch (error) {
    console.warn('Backend unavailable, using localStorage');
  }

  return StorageManager.loadTabs() || [];
};
```

---

## Data Flow

```
User Action (Edit Code)
    ↓
localStorage (Instant Save)
    ↓
In-Memory State
    ↓
[Trigger: Auto-sync / Manual Sync]
    ↓
Backend API (POST /api/tabs/sync)
    ↓
PostgreSQL Database
```

---

## Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]
```

**Examples:**

- Local: `postgresql://postgres:postgres@localhost:5432/cpp_visualizer`
- Docker: `postgresql://postgres:postgres@db:5432/cpp_visualizer`
- Cloud: `postgresql://user:pass@myhost.aws.com:5432/cpp_visualizer`

---

## Troubleshooting

### Connection Refused

```bash
# Check if PostgreSQL is running
docker-compose ps  # Docker
pg_isready -h localhost  # Local
```

### Database Doesn't Exist

```bash
# Recreate database
psql -U postgres -c "DROP DATABASE IF EXISTS cpp_visualizer;"
psql -U postgres -c "CREATE DATABASE cpp_visualizer;"
psql -U postgres -d cpp_visualizer -f backend/migrations/001_initial_schema.sql
```

### Migration Failed

```bash
# Check PostgreSQL logs
docker-compose logs db  # Docker
tail -f /var/log/postgresql/postgresql.log  # Local
```

### Backend Can't Connect

1. Verify DATABASE_URL in `.env`
2. Check network connectivity
3. Verify credentials
4. Check firewall rules

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | - | PostgreSQL connection string |
| `FLASK_ENV` | development | Flask environment |
| `FLASK_DEBUG` | True | Enable debug mode |
| `PORT` | 53577 | Backend port |

---

## Backup & Restore

### Backup Database

```bash
# Docker
docker exec python-visualizer-db pg_dump -U postgres cpp_visualizer > backup.sql

# Local
pg_dump -U postgres cpp_visualizer > backup.sql
```

### Restore Database

```bash
# Docker
docker exec -i python-visualizer-db psql -U postgres cpp_visualizer < backup.sql

# Local
psql -U postgres cpp_visualizer < backup.sql
```

### Export localStorage Data

```javascript
const data = StorageManager.exportData();
// Save to file or copy to clipboard
```

### Import localStorage Data

```javascript
const jsonData = '...';  // From file or clipboard
StorageManager.importData(jsonData);
```

---

## Production Considerations

1. **Use connection pooling** (already configured with psycopg2.pool)
2. **Enable SSL** for database connections
3. **Use environment variables** for credentials (never commit .env)
4. **Implement rate limiting** on sync endpoints
5. **Add authentication** for multi-user support
6. **Enable CORS** only for trusted origins
7. **Use prepared statements** (already using parameterized queries)
8. **Monitor connection pool** size and adjust as needed

---

## Next Steps

- [ ] Add user authentication
- [ ] Implement conflict resolution
- [ ] Add real-time sync with WebSockets
- [ ] Create export/import UI
- [ ] Add analytics dashboard
