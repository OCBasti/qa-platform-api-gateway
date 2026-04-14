/**
 * QA Platform API Gateway - AUTHENTICATED VERSION
 * Gateway/Controller Layer - Express routes and endpoint exposure
 * CONNECTED TO LOGIC LAYER with JWT AUTH
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const http = require('http'); // For direct HTTP calls to Logic layer

const authMiddleware = require('../src/auth-middleware'); // Auth middleware

const app = express();
const API_PORT = process.env.API_PORT || 3001;
const LOGIC_SERVICE_URL = process.env.LOGIC_SERVICE_URL || 'http://localhost:3002';

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'qa-platform-api-gateway',
    timestamp: new Date().toISOString(),
    dependencies: {
      logic_service: LOGIC_SERVICE_URL
    }
  });
});

// Helper: Make HTTP request to Logic layer
async function callLogicService(endpoint, method = 'GET', data = null, token = null) {
  const logicServiceUrl = new URL(endpoint, LOGIC_SERVICE_URL);
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    hostname: logicServiceUrl.hostname,
    port: logicServiceUrl.port,
    path: logicServiceUrl.pathname + logicServiceUrl.search,
    method: method,
    headers: headers
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsedBody = JSON.parse(body);
          resolve(parsedBody);
        } catch (e) {
          resolve(body); // Return raw body if not JSON
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// ============================================
// PUBLIC AUTHENTICATION ENDPOINTS (No Auth Required)
// ============================================

// Login
app.post('/api/login', async (req, res) => {
  try {
    const result = await callLogicService('/api/login', 'POST', req.body);
    res.json(result);
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
});

// Register
app.post('/api/register', async (req, res) => {
  try {
    const result = await callLogicService('/api/register', 'POST', req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ============================================
// PROTECTED ROUTES (JWT AUTH REQUIRED)
// Apply authMiddleware.authenticateToken to all routes below this line
// ============================================
app.use(authMiddleware.authenticateToken);

// ============================================
// PROTECTED ISSUE ENDPOINTS (MantisBT style)
// ============================================

app.get('/api/issues', async (req, res) => {
  try {
    const issues = await callLogicService(`/api/issues?${new URLSearchParams(req.query).toString()}`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: issues });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/issues/:id', async (req, res) => {
  try {
    const issue = await callLogicService(`/api/issues/${req.params.id}`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    if (!issue) {
      return res.status(404).json({ success: false, error: 'Issue not found' });
    }
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/issues', async (req, res) => {
  try {
    const issue = await callLogicService('/api/issues', 'POST', req.body, req.headers['authorization']?.split(' ')[1]);
    res.status(201).json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/issues/:id', async (req, res) => {
  try {
    const issue = await callLogicService(`/api/issues/${req.params.id}`, 'PUT', req.body, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/issues/:id/resolve', async (req, res) => {
  try {
    const issue = await callLogicService(`/api/issues/${req.params.id}/resolve`, 'POST', req.body, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// PROTECTED TEST CASES ENDPOINTS (TestLink style)
// ============================================

app.get('/api/test-cases', async (req, res) => {
  try {
    const testCases = await callLogicService(`/api/test-cases?${new URLSearchParams(req.query).toString()}`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: testCases });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/test-cases/:id', async (req, res) => {
  try {
    const testCase = await callLogicService(`/api/test-cases/${req.params.id}`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    if (!testCase) {
      return res.status(404).json({ success: false, error: 'Test case not found' });
    }
    res.json({ success: true, data: testCase });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/test-cases', async (req, res) => {
  try {
    const testCase = await callLogicService('/api/test-cases', 'POST', req.body, req.headers['authorization']?.split(' ')[1]);
    res.status(201).json({ success: true, data: testCase });
  }  catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/test-cases/:id', async (req, res) => {
  try {
    const testCase = await callLogicService(`/api/test-cases/${req.params.id}`, 'PUT', req.body, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: testCase });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/test-cases/:id/execute', async (req, res) => {
  try {
    const execution = await callLogicService(`/api/test-cases/${req.params.id}/execute`, 'POST', req.body, req.headers['authorization']?.split(' ')[1]);
    res.status(201).json({ success: true, data: execution });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/test-cases/:id/executions', async (req, res) => {
  try {
    const executions = await callLogicService(`/api/test-cases/${req.params.id}/executions`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: executions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// PROTECTED PROJECTS ENDPOINTS
// ============================================

app.get('/api/projects', async (req, res) => {
  try {
    const projects = await callLogicService('/api/projects', 'GET', null, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await callLogicService(`/api/projects/${req.params.id}`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const project = await callLogicService('/api/projects', 'POST', req.body, req.headers['authorization']?.split(' ')[1]);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// STATISTICS ENDPOINTS
// ============================================

app.get('/api/projects/:id/statistics', async (req, res) => {
  try {
    const stats = await callLogicService(`/api/projects/${req.params.id}/statistics`, 'GET', null, req.headers['authorization']?.split(' ')[1]);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('API Gateway Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    endpoint: req.path
  });
});

// Start server
const server = app.listen(API_PORT, () => {
  console.log(`🚀 QA Platform API Gateway running on port ${API_PORT}`);
  console.log(`🔗 Logic Service: ${LOGIC_SERVICE_URL}`);
  console.log(`🏥 Health check: http://localhost:${API_PORT}/health`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔐 Authentication: ENABLED (JWT tokens)`);
});

module.exports = app;
