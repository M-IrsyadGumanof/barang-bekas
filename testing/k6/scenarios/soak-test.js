import { sleep } from 'k6';
import { options as baseOptions } from './shared-options.js';
import { runUserJourney } from '../helpers/flows.js';
import { THINK_TIME_MIN, THINK_TIME_MAX } from '../config/environment.js';

// Soak test: kestabilan jangka panjang.
// Default 10 VU selama 10 menit stabil (total sekitar 12 menit).
// Bisa diubah lewat K6_SOAK_VUS dan K6_SOAK_DURATION.

export const options = baseOptions.soak;

export default function () {
  runUserJourney();
  sleep(THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN));
}
