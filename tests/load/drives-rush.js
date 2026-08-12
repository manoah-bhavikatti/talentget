import http from 'k6/http';
import { check, sleep } from 'k6';

// Simulating 500 concurrent students fetching job drives over 1 minute
export const options = {
    stages: [
        { duration: '10s', target: 50 },  // Ramp up to 50 users
        { duration: '30s', target: 500 }, // Spike to 500 concurrent users
        { duration: '10s', target: 0 },   // Ramp down
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
        http_req_failed: ['rate<0.01'],   // Error rate should be less than 1%
    },
};

const BASE_URL = 'http://localhost:5001/api';

export default function () {
    // 1. Check API Health
    const resHealth = http.get(`${BASE_URL}/health`);
    check(resHealth, {
        'health check returns 200': (r) => r.status === 200,
    });

    // 2. Simulate reading public job drives list (Unauthenticated mock)
    // Assuming GET /drives/public exists, otherwise testing health under load
    const resDrives = http.get(`${BASE_URL}/drives/public`);

    // NOTE: If testing authenticated routes, you must include Authorization Headers 
    // generated via a global setup function.

    sleep(Math.random() * 2); // Random think time between 0 and 2 seconds
}
