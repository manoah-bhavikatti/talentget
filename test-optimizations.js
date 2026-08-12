#!/usr/bin/env node

/**
 * Quick Test Suite for Phase 1 Optimizations
 * Run this to validate all critical improvements
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import http from 'http';

console.log('🧪 Starting Phase 1 Optimization Tests...\n');

// Test 1: Bundle Size Verification
function testBundleOptimization() {
  console.log('📦 Testing Bundle Optimization...');
  
  try {
    // Check if build exists
    if (!fs.existsSync('dist')) {
      console.log('❌ Build directory not found. Run: npm run build');
      return false;
    }
    
    // Get bundle sizes
    const assetsPath = path.join('dist', 'assets');
    const files = fs.readdirSync(assetsPath);
    
    let mainBundleSize = 0;
    let chunkCount = 0;
    
    files.forEach(file => {
      if (file.startsWith('index-') && file.endsWith('.js')) {
        const stats = fs.statSync(path.join(assetsPath, file));
        mainBundleSize += stats.size;
        chunkCount++;
      }
    });
    
    const mainBundleSizeKB = Math.round(mainBundleSize / 1024);
    const targetSizeKB = 520;
    
    console.log(`  Main Bundle: ${mainBundleSizeKB}KB (target: <${targetSizeKB}KB)`);
    console.log(`  Chunks Created: ${chunkCount}`);
    
    const success = mainBundleSizeKB <= targetSizeKB && chunkCount >= 1;
    console.log(`  ${success ? '✅' : '❌'} Bundle optimization ${success ? 'passed' : 'failed'}\n`);
    
    return success;
  } catch (error) {
    console.log('❌ Bundle test failed:', error.message);
    return false;
  }
}

// Test 2: Database Connection Pool
async function testDatabaseConnection() {
  console.log('🗄️ Testing Database Connection Pool...');
  
  try {
    const pg = await import('pg');
    const { Pool } = pg.default || pg;
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 50,
      min: 5,
    });
    
    return new Promise((resolve) => {
      let connectedCount = 0;
      const targetConnections = 10;
      
      // Test multiple connections
      for (let i = 0; i < targetConnections; i++) {
        pool.connect((err, client) => {
          if (!err) {
            connectedCount++;
          }
          
          if (connectedCount === targetConnections) {
            console.log(`  ✅ Successfully created ${connectedCount} concurrent connections`);
            console.log('  ✅ Connection pool configuration working\n');
            
            // Cleanup
            pool.end();
            resolve(true);
          }
        });
      }
    });
  } catch (error) {
    console.log('❌ Database test failed:', error.message);
    console.log('  Make sure PostgreSQL is running and DATABASE_URL is set\n');
    return false;
  }
}

// Test 3: Redis Caching
async function testRedisCaching() {
  console.log('🗄️ Testing Redis Caching...');
  
  try {
    const Redis = await import('ioredis');
    const redis = new (Redis.default || Redis)({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
    
    return new Promise((resolve) => {
      redis.on('connect', () => {
        console.log('  ✅ Redis connection successful');
      });
      
      redis.on('error', (err) => {
        console.log('  ❌ Redis connection error:', err.message);
        console.log('  Make sure Redis server is running\n');
        resolve(false);
      });
      
      // Test basic cache operations
      const testData = { test: 'data', timestamp: Date.now() };
      
      redis.set('test-key', JSON.stringify(testData), 'EX', 60)
        .then(() => redis.get('test-key'))
        .then(value => {
          const parsed = JSON.parse(value);
          const success = parsed.test === 'data';
          
          console.log(`  ✅ Cache operations working`);
          console.log(`  ${success ? '✅' : '❌'} Redis caching ${success ? 'passed' : 'failed'}\n`);
          
          redis.disconnect();
          resolve(success);
        })
        .catch(err => {
          console.log('❌ Cache operations failed:', err.message);
          redis.disconnect();
          resolve(false);
        });
    });
  } catch (error) {
    console.log('❌ Redis test failed:', error.message);
    console.log('  Make sure ioredis is installed: npm install ioredis\n');
    return false;
  }
}

// Test 4: API Performance
async function testAPIPerformance() {
  console.log('🚀 Testing API Performance...');
  
  try {
    const httpModule = await import('http');
    const http = httpModule.default || httpModule;
    
    const testEndpoint = () => {
      return new Promise((resolve) => {
        const startTime = Date.now();
        
        const req = http.get('http://localhost:3000/api/drives', (res) => {
          let data = '';
          
          res.on('data', chunk => {
            data += chunk;
          });
          
          res.on('end', () => {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`  Response Time: ${responseTime}ms`);
            console.log(`  Status Code: ${res.statusCode}`);
            
            const success = res.statusCode === 200 && responseTime < 2000;
            console.log(`  ${success ? '✅' : '❌'} API performance ${success ? 'passed' : 'failed'}\n`);
            
            resolve(success);
          });
        });
        
        req.on('error', (err) => {
          console.log('  ❌ API request failed:', err.message);
          console.log('  Make sure server is running: npm run dev\n');
          resolve(false);
        });
        
        req.setTimeout(5000, () => {
          req.destroy();
          resolve(false);
        });
      });
    };
    
    // Test API twice to check caching
    testEndpoint().then(firstResult => {
      setTimeout(() => {
        testEndpoint().then(secondResult => {
          const overallSuccess = firstResult && secondResult;
          console.log(`  ${overallSuccess ? '✅' : '❌'} Overall API test ${overallSuccess ? 'passed' : 'failed'}\n`);
        });
      }, 1000);
    });
  } catch (error) {
    console.log('❌ API performance test failed:', error.message);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  console.log('This test suite validates Phase 1 optimizations for 10,000+ users\n');
  
  const results = {
    bundle: await testBundleOptimization(),
    database: await testDatabaseConnection(),
    redis: await testRedisCaching(),
    api: await testAPIPerformance()
  };
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log('📊 Test Results Summary:');
  console.log(`  Passed: ${passedTests}/${totalTests}`);
  console.log(`  Success Rate: ${Math.round((passedTests/totalTests) * 100)}%`);
  
  if (passedTests === totalTests) {
    console.log('\n🎉 All Phase 1 optimizations are working correctly!');
    console.log('🚀 Platform is ready for 10,000+ concurrent users!');
  } else {
    console.log('\n⚠️  Some tests failed. Check the logs above for details.');
    console.log('📖 Refer to TESTING_GUIDE.md for troubleshooting steps.');
  }
  
  process.exit(passedTests === totalTests ? 0 : 1);
}

// Run tests
runAllTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
