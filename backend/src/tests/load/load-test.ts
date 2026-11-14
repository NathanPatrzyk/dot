// @ts-nocheck
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { app } from '../../index.js';

const autocannon = await import('autocannon');
const autocannonFn = autocannon.default || autocannon;

describe('Load Tests', () => {
  let server: ReturnType<typeof app.listen>;
  const PORT = 3333;
  const BASE_URL = `http://localhost:${PORT}`;

  beforeAll(async () => {
    server = app.listen(PORT);
    await new Promise(resolve => server.on('listening', resolve));
  });

  afterAll(async () => {
    await new Promise<void>(resolve => server.close(() => resolve()));
  });

  it('should handle health check load', async () => {
    const result = await autocannonFn({
      url: `${BASE_URL}/api/health`,
      connections: 100,
      duration: 10,
      pipelining: 1,
      method: 'GET',
    });

    console.log('Health Check Load Test Results:');
    console.log(`  Requests/sec: ${result.requests.mean.toFixed(2)}`);
    console.log(`  Latency (mean): ${result.latency.mean.toFixed(2)}ms`);
    console.log(`  Latency (p99): ${result.latency.p99.toFixed(2)}ms`);
    console.log(`  Throughput: ${result.throughput.mean.toFixed(2)} MB/s`);
    console.log(`  Errors: ${result.errors}`);
    console.log(`  Timeouts: ${result.timeouts}`);
    console.log(`  Non-2xx: ${result.non2xx}`);

    expect(result.errors).toBe(0);
    expect(result.timeouts).toBe(0);
    expect(result.non2xx).toBe(0);
    expect(result.requests.mean).toBeGreaterThan(1000);
  }, 30000);

  it('should handle user creation load', async () => {
    const emails = new Set<string>();
    const getUniqueEmail = () => {
      let email = `loadtest${Date.now()}${Math.random().toString(36).substr(2, 9)}@example.com`;
      while (emails.has(email)) {
        email = `loadtest${Date.now()}${Math.random().toString(36).substr(2, 9)}@example.com`;
      }
      emails.add(email);
      return email;
    };

    const result = await autocannonFn({
      url: `${BASE_URL}/api/users`,
      connections: 50,
      duration: 10,
      pipelining: 1,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: () => JSON.stringify({
        email: getUniqueEmail(),
        name: 'Load Test User',
        password: 'password123',
      }),
    });

    console.log('User Creation Load Test Results:');
    console.log(`  Requests/sec: ${result.requests.mean.toFixed(2)}`);
    console.log(`  Latency (mean): ${result.latency.mean.toFixed(2)}ms`);
    console.log(`  Latency (p99): ${result.latency.p99.toFixed(2)}ms`);
    console.log(`  Throughput: ${result.throughput.mean.toFixed(2)} MB/s`);
    console.log(`  Errors: ${result.errors}`);
    console.log(`  Timeouts: ${result.timeouts}`);
    console.log(`  Non-2xx: ${result.non2xx}`);

    expect(result.errors).toBe(0);
    expect(result.timeouts).toBe(0);
    expect(result.requests.mean).toBeGreaterThan(100);
  }, 30000);

  it('should handle user listing load', async () => {
    const result = await autocannonFn({
      url: `${BASE_URL}/api/users?page=1&limit=10`,
      connections: 100,
      duration: 10,
      pipelining: 1,
      method: 'GET',
    });

    console.log('User Listing Load Test Results:');
    console.log(`  Requests/sec: ${result.requests.mean.toFixed(2)}`);
    console.log(`  Latency (mean): ${result.latency.mean.toFixed(2)}ms`);
    console.log(`  Latency (p99): ${result.latency.p99.toFixed(2)}ms`);
    console.log(`  Throughput: ${result.throughput.mean.toFixed(2)} MB/s`);
    console.log(`  Errors: ${result.errors}`);
    console.log(`  Timeouts: ${result.timeouts}`);
    console.log(`  Non-2xx: ${result.non2xx}`);

    expect(result.errors).toBe(0);
    expect(result.timeouts).toBe(0);
    expect(result.non2xx).toBe(0);
    expect(result.requests.mean).toBeGreaterThan(500);
  }, 30000);
});

export async function runLoadTest(): Promise<void> {
  const autocannon = await import('autocannon');
  const autocannonFn = autocannon.default || autocannon;
  
  const PORT = process.env.LOAD_TEST_PORT ? parseInt(process.env.LOAD_TEST_PORT) : 3000;
  const BASE_URL = `http://localhost:${PORT}`;
  const CONNECTIONS = parseInt(process.env.LOAD_TEST_CONNECTIONS || '100');
  const DURATION = parseInt(process.env.LOAD_TEST_DURATION || '30');

  console.log(`Starting load test against ${BASE_URL}`);
  console.log(`Connections: ${CONNECTIONS}, Duration: ${DURATION}s`);

  const endpoints = [
    { name: 'Health Check', url: `${BASE_URL}/api/health`, method: 'GET' },
    { name: 'List Users', url: `${BASE_URL}/api/users?page=1&limit=10`, method: 'GET' },
  ];

  for (const endpoint of endpoints) {
    console.log(`\n--- Testing ${endpoint.name} ---`);
    const result = await autocannonFn({
      url: endpoint.url,
      connections: CONNECTIONS,
      duration: DURATION,
      pipelining: 1,
      method: endpoint.method,
    });

    console.log(`  Requests/sec: ${result.requests.mean.toFixed(2)}`);
    console.log(`  Latency (mean): ${result.latency.mean.toFixed(2)}ms`);
    console.log(`  Latency (p50): ${result.latency.p50.toFixed(2)}ms`);
    console.log(`  Latency (p90): ${result.latency.p90.toFixed(2)}ms`);
    console.log(`  Latency (p99): ${result.latency.p99.toFixed(2)}ms`);
    console.log(`  Throughput: ${result.throughput.mean.toFixed(2)} MB/s`);
    console.log(`  Errors: ${result.errors}`);
    console.log(`  Timeouts: ${result.timeouts}`);
    console.log(`  Non-2xx: ${result.non2xx}`);
  }

  console.log('\n--- Mixed Workload Test ---');
  const mixedResult = await autocannonFn({
    url: BASE_URL,
    connections: CONNECTIONS,
    duration: DURATION,
    pipelining: 1,
    workers: 4,
    setupClient: (client: any) => {
      const endpoints = [
        { path: '/api/health', method: 'GET', weight: 1 },
        { path: '/api/users?page=1&limit=10', method: 'GET', weight: 3 },
      ];

      const totalWeight = endpoints.reduce((sum, e) => sum + e.weight, 0);
      let random = Math.random() * totalWeight;

      for (const endpoint of endpoints) {
        random -= endpoint.weight;
        if (random <= 0) {
          client.autocannonRequest.setUrl(endpoint.path);
          client.autocannonRequest.setMethod(endpoint.method);
          break;
        }
      }
    },
  });

  console.log(`  Requests/sec: ${mixedResult.requests.mean.toFixed(2)}`);
  console.log(`  Latency (mean): ${mixedResult.latency.mean.toFixed(2)}ms`);
  console.log(`  Latency (p99): ${mixedResult.latency.p99.toFixed(2)}ms`);
  console.log(`  Errors: ${mixedResult.errors}`);
  console.log(`  Timeouts: ${mixedResult.timeouts}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runLoadTest();
}