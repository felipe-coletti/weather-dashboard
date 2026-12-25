# Weather Dashboard

A complete and modular software kit to create your own local weather station, including backend, frontend, and support for embedded system integration.

## Features

-   Receives real-time weather data from embedded systems
-   RESTful API with Node.js + Express
-   Frontend dashboard with automatic updates
-   Data persistence in MongoDB

## Setup

The server needs a running MongoDB: it only starts listening once it is connected.

### 1. Clone the repository

```bash
git clone <repository-url>
cd weather-dashboard
```

### 2. Backend setup

```bash
cd server
cp .env.example .env
# Edit .env to set MONGO_URI, such as mongodb://localhost:27017/weather-dashboard
npm install
npm run dev
```

### 3. Frontend setup

```bash
cd ../client
cp config.example.json config.json
# Edit config.json to set your backend API URL
python3 -m http.server 5500
```

Then open <http://localhost:5500>. Any static server works, but opening `index.html` straight from the disk does not: browsers block the request for `config.json`.

## Tests

In `server`, `npm test` checks the API with a simulated database, so MongoDB is not needed.

## Example API Request from Embedded System

```http
POST /api/weather HTTP/1.1
Host: your-server-ip
Content-Type: application/json

{
  "location": "My Backyard",
  "condition": "Sunny",
  "temperature": 26.4,
  "humidity": 50,
  "windSpeed": 12,
  "pressure": 1013
}
```
