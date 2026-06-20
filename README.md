# CouchMe

### Team Firehouse (#9)

### Team Members:
- Arshvir Bhandal
- Han Zhang
- Zhaolin Li
- Irwin Wang

### Project Description
Our project ‘CouchMe’ will be a tool that allows verified and trustworthy travelers to find a place to stay for free. Safety is a big focus of the app. Users must register with a valid university email in addition to being referred by an existing user, whom we will seed. Users will be able to find a place that meets their preferences and/or host a place for guests to stay within their given preferences. The stay will be free, and guests may be able to tip the host for their hospitality. Hosts will be able to share information about their rooms through images, video, and text. Stay history will be tracked for both guests and hosts. Guests and hosts will be able to connect via messages, and potentially video calls to arrange stays. Hosts will only be able to host one guest. 

## Milestone 2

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
