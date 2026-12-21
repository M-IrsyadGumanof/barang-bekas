import { sleep } from 'k6';
import { options as baseOptions } from './shared-options.js';
import { runUserJourney } from '../helpers/flows.js';
import { THINK_TIME_MIN, THINK_TIME_MAX } from '../config/environment.js';

// Stress test: mencari titik penurunan performa.
// Default naik bertahap 5 -> 10 -> 20 -> 30 -> 50 VU.
// Bisa diubah lewat K6_STRESS_MAX_VUS dan K6_STRESS_STEP.

export const options = baseOptions.stress;

export default function () {
  runUserJourney();
  sleep(THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN));
}
