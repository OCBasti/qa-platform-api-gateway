# QA Platform - API Gateway Layer

## Description
Gateway/Controller Layer for the QA Platform - Express.js
Exposes REST API endpoints and connects to Logic layer

## Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Security:** Helmet.js
- **CORS:** cors
- **Logging:** Morgan

## Getting Started

### Prerequisites
```bash
npm install
```

### Installation
```bash
npm install express cors helmet morgan
```

### Development
```bash
node server.js
```

### Environment Variables
- `API_PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment (development/production)
- `LOGIC_SERVICE_URL`: URL of Logic layer service (default: http://localhost:3002)
- `LOG_LEVEL`: Logging level (info/debug)

## API Endpoints

### Health Check
```
GET /health
```

### Issues Management
```
GET    /api/issues        - List all issues
POST   /api/issues        - Create new issue
GET    /api/issues/:id    - Get specific issue
PUT    /api/issues/:id    - Update issue
DELETE /api/issues/:id    - Delete issue
```

### Test Cases Management
```
GET    /api/test-cases        - List all test cases
POST   /api/test-cases        - Create new test case
GET    /api/test-cases/:id    - Get specific test case
PUT    /api/test-cases/:id    - Update test case
DELETE /api/test-cases/:id    - Delete test case
```

## Project Structure
```
├── src/
│   ├── routes/          # Express routes
│   ├── middleware/      # Custom middleware
│   └── validators/      # Request validation
├── server.js            # Express app and server setup
└── package.json
```

## Security
- Never commit `.env` files
- Use environment variables for secrets
- Implement rate limiting
- Validate all inputs

## TODO (Sprint 1)
- [x] Initialize Node.js project
- [x] Install Express and dependencies
- [x] Create basic server.js with Express
- [x] Add health check endpoint
- [x] Create .env.example
- [ ] Connect to Logic layer
- [ ] Implement authentication middleware
- [ ] Add rate limiting

---

**Repository:** https://github.com/OCBasti/qa-platform-api-gateway
