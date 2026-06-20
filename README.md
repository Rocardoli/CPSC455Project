## Docker Instructions

### Requirements

* Docker Desktop
* The provided `.env` file

### Setup

1. Clone the repository and switch to the `Milestone2` branch.

2. Place the provided `.env` file in the project root folder, beside `compose.yml`.

3. From the project root, run:

```bash
docker compose up --build
```

4. After both containers start successfully, open:

```text
Frontend: http://localhost:5173
Backend API: http://localhost:8080
Admin Rating Management: http://localhost:5173/admin/ratings
```

### Stop the Application

Press `Ctrl + C` in the terminal, then run:

```bash
docker compose down
```

### Rebuild After Code Changes

```bash
docker compose down
docker compose up --build
```
