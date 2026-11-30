import { COMPETITIONS_PART_1 } from './competitionsPart1';
import { COMPETITIONS_PART_2 } from './competitionsPart2';
import { Competition } from '../types/competition';

export const ALL_COMPETITIONS: Competition[] = [
  ...COMPETITIONS_PART_1,
  ...COMPETITIONS_PART_2
];
