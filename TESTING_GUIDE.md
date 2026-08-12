# Testing Guide for Phase 1 Optimizations

## 🧪 Test Cases for Scalability Improvements

### 1. Bundle Optimization Tests

#### 1.1 Build Size Verification
```bash
# Test the optimized build
npm run build

# Check bundle sizes
ls -la dist/assets/

# Expected results:
# - Main bundle should be ~508KB (was 1.76MB)
# - Multiple chunks should be created
# - Largest chunk should be charts (~410KB)
```

#### 1.2 Lazy Loading Test
```bash
# Start development server
npm run dev

# Test in browser:
# 1. Open Network tab in DevTools
# 2. Navigate to /student/dashboard
# 3. Should see separate chunks loading
# 4. Check that PageLoader appears during navigation
```

#### 1.3 Code Splitting Verification
```bash
# Analyze bundle composition
npx vite-bundle-analyzer dist

# Expected:
# - 8+ separate chunks (vendor, ui, utils, state, animation, forms, charts)
# - No single massive bundle
```

### 2. Database Connection Pool Tests

#### 2.1 Connection Pool Monitoring
```bash
# Start server with database logging
DEBUG=database:* npm run dev

# Test concurrent connections:
node -e "
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 50,
});

// Simulate 30 concurrent connections
const promises = Array.from({length: 30}, () => 
  pool.connect()
);

Promise.all(promises).then(() => {
  console.log('Successfully created 30 concurrent connections');
  pool.end();
}).catch(console.error);
"
```

#### 2.2 Connection Limits Test
```bash
# Test connection pool behavior under load
npm install -g artillery
artillery run load-test-db.yml
```

Create `load-test-db.yml`:
```yaml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 100
scenarios:
  - name: "Database Connections"
    weight: 100
    flow:
      - get:
          url: "/api/drives"
```

### 3. Redis Caching Tests

#### 3.1 Redis Connection Test
```bash
# Test Redis connection
node -e "
const Redis = require('ioredis');
const redis = new Redis({
  host: 'localhost',
  port: 6379,
});

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('❌ Redis connection error:', err);
});

// Test basic operations
redis.set('test-key', 'test-value', 'EX', 60)
  .then(() => redis.get('test-key'))
  .then(value => console.log('Redis test result:', value))
  .finally(() => redis.disconnect());
"
```

#### 3.2 Cache Performance Test
```bash
# Test cache hit/miss performance
node test-cache-performance.js
```

Create `test-cache-performance.js`:
```javascript
const { hybridCache } = require('./dist/utils/cache');

async function testCachePerformance() {
  const iterations = 1000;
  const testData = { id: '1', name: 'Test Drive' };
  
  console.time('Cache Write Test');
  for (let i = 0; i < iterations; i++) {
    await hybridCache.set(\`test-key-\${i}\`, testData, 300);
  }
  console.timeEnd('Cache Write Test');
  
  console.time('Cache Read Test');
  for (let i = 0; i < iterations; i++) {
    await hybridCache.get(\`test-key-\${i}\`);
  }
  console.timeEnd('Cache Read Test');
  
  console.log(\`Completed \${iterations} cache operations\`);
}

testCachePerformance().catch(console.error);
```

#### 3.3 Cache Invalidation Test
```bash
# Test pattern-based cache invalidation
node -e "
const { hybridCache } = require('./dist/utils/cache');

async function testCacheInvalidation() {
  // Set test data
  await hybridCache.set('drives:test:1', { id: '1' }, 300);
  await hybridCache.set('drives:test:2', { id: '2' }, 300);
  await hybridCache.set('drives:other:3', { id: '3' }, 300);
  
  console.log('Cache set - testing invalidation');
  
  // Invalidate pattern
  const result = await hybridCache.invalidatePattern('drives:test');
  console.log('Invalidated keys:', result);
  
  // Verify invalidation
  const key1 = await hybridCache.get('drives:test:1');
  const key2 = await hybridCache.get('drives:test:2');
  const key3 = await hybridCache.get('drives:test:3');
  
  console.log('After invalidation:');
  console.log('Key 1:', key1); // Should be null
  console.log('Key 2:', key2); // Should be null  
  console.log('Key 3:', key3); // Should exist (different pattern)
}

testCacheInvalidation().catch(console.error);
"
```

### 4. API Query Optimization Tests

#### 4.1 Database Index Performance
```bash
# Test query performance with new indexes
node test-query-performance.js
```

Create `test-query-performance.js`:
```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testQueryPerformance() {
  console.time('Student Dashboard Query');
  
  // Test optimized student query
  const students = await prisma.student.findMany({
    where: {
      collegeId: 'test-college-id',
      isPlaced: false
    },
    select: {
      id: true,
      name: true,
      cgpa: true,
      department: true,
      year: true
    },
    orderBy: {
      cgpa: 'desc'
    },
    take: 100
  });
  
  console.timeEnd('Student Dashboard Query');
  console.log(\`Found \${students.length} students\`);
  
  console.time('Drive Listing Query');
  
  // Test optimized drive query
  const drives = await prisma.jobDrive.findMany({
    where: {
      status: { in: ['UPCOMING', 'ONGOING'] }
    },
    include: {
      company: {
        select: {
          companyName: true,
          logoUrl: true
        }
      }
    },
    orderBy: {
      driveDate: 'asc'
    },
    take: 50
  });
  
  console.timeEnd('Drive Listing Query');
  console.log(\`Found \${drives.length} drives\`);
  
  await prisma.\$disconnect();
}

testQueryPerformance().catch(console.error);
```

#### 4.2 Cache-First API Test
```bash
# Test API caching behavior
curl -X GET "http://localhost:3000/api/drives" \
  -H "Content-Type: application/json" \
  -w "\nResponse Time: %{time_total}s\nSize: %{size_download} bytes\n"

# First request - should be slow (cache miss)
sleep 1

# Second request - should be fast (cache hit)
curl -X GET "http://localhost:3000/api/drives" \
  -H "Content-Type: application/json" \
  -w "\nResponse Time: %{time_total}s\nSize: %{size_download} bytes\n"
```

### 5. Integration Tests

#### 5.1 Load Testing Setup
```bash
# Install load testing tools
npm install -g artillery autocannon

# Test API endpoints under load
autocannon -c 100 -d 30 http://localhost:3000/api/drives
```

#### 5.2 End-to-End Performance Test
```bash
# Create comprehensive E2E test
npm run build

# Start production server
npm run start

# Run performance test
npx lighthouse http://localhost:3000/student/dashboard \
  --output=html \
  --output-path=./lighthouse-report \
  --chrome-flags="--headless"
```

### 6. Monitoring & Validation

#### 6.1 Real-time Monitoring
```bash
# Monitor database connections
watch -n 1 'ps aux | grep "postgres" | wc -l'

# Monitor Redis memory usage
redis-cli info memory | grep used_memory_human

# Monitor API response times
curl -s -o /dev/null -w "%{time_total}" http://localhost:3000/api/health
```

#### 6.2 Performance Validation
```bash
# Validate bundle size meets targets
BUNDLE_SIZE=$(du -k dist/assets/index-*.js | cut -f1)
if [ $BUNDLE_SIZE -le 520 ]; then
  echo "✅ Bundle size optimization successful"
else
  echo "❌ Bundle size exceeds target"
fi

# Validate cache effectiveness
node -e "
const redis = require('ioredis');
const client = new Redis();
client.info('keyspace').then(info => {
  console.log('Cache keyspace info:', info);
}).catch(console.error);
"
```

## 🎯 Success Criteria

### Bundle Optimization
- [ ] Main bundle < 520KB
- [ ] 8+ separate chunks created
- [ ] Lazy loading working in browser
- [ ] No build errors

### Database Optimization
- [ ] 50 max connections configured
- [ ] Connection monitoring active
- [ ] Query time < 500ms
- [ ] No connection timeouts

### Redis Caching
- [ ] Redis connection successful
- [ ] Cache hit rate > 80%
- [ ] Pattern invalidation working
- [ ] Fallback to memory cache working

### API Performance
- [ ] Cached responses < 100ms
- [ ] Uncached responses < 500ms
- [ ] 1000+ concurrent requests handled
- [ ] No database query timeouts

## 🚨 Troubleshooting

### Common Issues & Solutions

#### Bundle Issues
```bash
# If build fails due to missing dependencies
npm install

# If chunks are too large
# Check vite.config.ts manualChunks configuration
# Analyze with: npx vite-bundle-analyzer dist
```

#### Database Issues
```bash
# If connection pool exhausted
# Check: SELECT count(*) FROM pg_stat_activity WHERE state = 'active';
# Solution: Increase max connections in database.ts
```

#### Redis Issues
```bash
# If Redis connection fails
# Check: redis-cli ping
# Start Redis: redis-server
# Check configuration in cache.ts
```

#### Cache Issues
```bash
# If cache not working
# Check Redis is running: redis-cli info
# Verify cache keys: redis-cli keys "campus_connect:*"
# Clear cache: redis-cli flushdb
```

Run these tests systematically to validate all Phase 1 optimizations!
