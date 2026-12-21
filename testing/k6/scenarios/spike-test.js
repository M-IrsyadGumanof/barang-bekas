import { sleep } from 'k6';
import { options as baseOptions } from './shared-options.js';
import { runUserJourney } from '../helpers/flows.js';
import { THINK_TIME_MIN, THINK_TIME_MAX } from '../config/environment.js';

// Spike test: lonjakan pengguna mendadak.
// Default 5 VU -> 50 VU dalam 10 detik -> kembali ke 5 VU.
// Evaluasi recovery time dari grafik response time setelah lonjakan.

export const options = baseOptions.spike;

export default function () {
  runUserJourney();
  sleep(THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN));
}
