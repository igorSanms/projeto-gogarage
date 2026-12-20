import type { Listing } from '../types/listing';
import { MOCK_CARS } from './cars';
import { MOCK_PARTS } from './parts';

export const INITIAL_LISTINGS: Listing[] = [...MOCK_CARS, ...MOCK_PARTS];

export { MOCK_CARS } from './cars';
export { MOCK_PARTS } from './parts';
export { POPULAR_MODELS_BY_BODY } from './popularModels';