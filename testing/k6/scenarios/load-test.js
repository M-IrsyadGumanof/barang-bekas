import { sleep } from 'k6';
import { options as baseOptions } from './shared-options.js';
import { runUserJourney } from '../helpers/flows.js';
import { THINK_TIME_MIN, THINK_TIME_MAX } from '../config/environment.js';

// Load test: performa pada kondisi penggunaan normal.
// Tahapan naik bertahap 25% -> 50% -> 100% dari K6_LOAD_MAX_VUS (default 20).

export const options = baseOptions.load;

export default function () {
  runUserJourney();
  sleep(THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN));
}
