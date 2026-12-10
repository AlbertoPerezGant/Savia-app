import { SaviaDb } from '../data/db';
import { createRepositories } from '../data/repositories';

let count = 0;

/** A fresh database with the sample data, under a name no other test uses. */
export function testDb() {
  return new SaviaDb(`savia-test-${++count}-${Math.random().toString(36).slice(2)}`);
}

export function testRepositories(db = testDb()) {
  return createRepositories(db);
}
