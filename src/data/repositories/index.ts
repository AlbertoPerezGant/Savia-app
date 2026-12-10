import { SaviaDb } from '../db';
import { createLocalRepositories } from './local';
import { createSampleRepositories } from './memory';
import type { Repositories } from './types';

/** The app's repositories: the phone's database, plus the data that is still sample data. */
export function createRepositories(db = new SaviaDb()): Repositories {
  return { ...createSampleRepositories(), ...createLocalRepositories(db) };
}
