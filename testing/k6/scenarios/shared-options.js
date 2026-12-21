import {
  THRESHOLDS,
  SUMMARY_TREND_STATS,
  SMOKE,
  LOAD_STAGES,
  STRESS_STAGES,
  SPIKE_STAGES,
  SOAK_STAGES,
} from '../config/environment.js';

// Opsi bersama untuk semua skenario. Threshold sama, tahapan berbeda.

const common = {
  thresholds: THRESHOLDS,
  summaryTrendStats: SUMMARY_TREND_STATS,
  noConnectionReuse: false,
  userAgent: 'k6-kag-performance-testing/1.0',
};

export const options = {
  smoke: {
    ...common,
    scenarios: {
      smoke: {
        executor: 'constant-vus',
        vus: SMOKE.vus,
        duration: SMOKE.duration,
        gracefulStop: '5s',
      },
    },
    tags: { test_type: 'smoke' },
  },

  load: {
    ...common,
    scenarios: {
      load: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: LOAD_STAGES,
        gracefulRampDown: '15s',
        gracefulStop: '15s',
      },
    },
    tags: { test_type: 'load' },
  },

  stress: {
    ...common,
    scenarios: {
      stress: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: STRESS_STAGES,
        gracefulRampDown: '15s',
        gracefulStop: '15s',
      },
    },
    // Hentikan stress test bila tingkat kegagalan sudah tidak wajar.
    thresholds: {
      ...THRESHOLDS,
      http_req_failed: [
        {
          threshold: 'rate<0.10',
          abortOnFail: true,
          delayAbortEval: '30s',
        },
      ],
    },
    tags: { test_type: 'stress' },
  },

  spike: {
    ...common,
    scenarios: {
      spike: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: SPIKE_STAGES,
        gracefulRampDown: '15s',
        gracefulStop: '15s',
      },
    },
    tags: { test_type: 'spike' },
  },

  soak: {
    ...common,
    scenarios: {
      soak: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: SOAK_STAGES,
        gracefulRampDown: '15s',
        gracefulStop: '15s',
      },
    },
    tags: { test_type: 'soak' },
  },
};
