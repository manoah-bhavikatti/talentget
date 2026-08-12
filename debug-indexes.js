#!/usr/bin/env node

/**
 * Debug script to check what indexes are actually in the schema
 */

import fs from 'fs';

const schema = fs.readFileSync('server/prisma/schema.prisma', 'utf8');

// Extract all @@index lines
const indexLines = schema.split('\n').filter(line => line.includes('@@index'));

console.log('Found indexes in schema:');
indexLines.forEach((line, index) => {
  console.log(`${index + 1}: ${line.trim()}`);
});

// Check for specific expected indexes
const expectedIndexes = [
  '@@index([status, driveDate])',
  '@@index([studentId, status, appliedAt])',
  '@@index([collegeId, isPlaced, cgpa])',
  '@@index([cgpa]) WHERE "cgpa" IS NOT NULL',
  '@@index([companyId, status])',
  '@@index([userId, isRead, createdAt])'
];

console.log('\nExpected indexes:');
expectedIndexes.forEach((expected, index) => {
  const found = indexLines.some(line => line.includes(expected));
  console.log(`${index + 1}. ${expected} - ${found ? '✅' : '❌'}`);
});
