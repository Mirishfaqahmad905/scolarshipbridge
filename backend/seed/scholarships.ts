import { Scholarship } from '../../src/types'; import { scholarships2027 } from './scholarships2027.js';
// Only real, open 2027 listings with official links are seeded (47 total). Legacy expired/fake listings removed 2026-12-26.
export const seedScholarships: Scholarship[] = [...scholarships2027];
