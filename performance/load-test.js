import http from 'k6/http';
import { check, sleep } from 'k6';

const API_BASE = 'https://api.realworld.show/api';

export const options = {
  stages: [
    { duration: '10s', target: 5 },  
    { duration: '20s', target: 5 }, 
    { duration: '10s', target: 0 }, 
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.05'],   
  },
};


export default function () {
  const unique = `${Date.now()}_${__VU}_${__ITER}`;

  const registerRes = http.post(
    `${API_BASE}/users`,
    JSON.stringify({
      user: {
        username: `k6_${unique}`,
        email: `k6_${unique}@example.test`,
        password: 'Obiekwe123!',
      },
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(registerRes, {
    'register: successful status': (r) => r.status >= 200 && r.status < 300,
  });

  const token = registerRes.json('user.token');

  const listRes = http.get(`${API_BASE}/articles?limit=10&offset=0`);
  check(listRes, {
    'list articles: successful status': (r) => r.status === 200,
    'list articles: has an articles array': (r) => Array.isArray(r.json('articles')),
  });

  if (token) {
    const createRes = http.post(
      `${API_BASE}/articles`,
      JSON.stringify({
        article: {
          title: `k6 load test article ${unique}`,
          description: 'Created by a k6 performance test run.',
          body: 'Body text for load testing.',
          tagList: ['k6', 'performance'],
        },
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
      },
    );
    check(createRes, {
      'create article: successful status': (r) => r.status >= 200 && r.status < 300,
    });
  }

  sleep(1);
}