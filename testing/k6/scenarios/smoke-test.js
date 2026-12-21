import { sleep } from 'k6';
import { options as baseOptions } from './shared-options.js';
import { runFullCheck } from '../helpers/flows.js';
import { THINK_TIME_MIN, THINK_TIME_MAX } from '../config/environment.js';

// Smoke test: memastikan seluruh endpoint utama berjalan normal.
// Konfigurasi: 1 VU, 30 detik (bisa diubah lewat env).

export const options = baseOptions.smoke;

export default function () {
  runFullCheck();
  sleep(THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN));
}
