export interface HealthStatus {
  status: 'ok';
  uptimeSeconds: number;
  timestamp: string;
}

export interface LivenessStatus {
  status: 'ok';
  timestamp: string;
}

export interface ReadinessStatus {
  status: 'ok';
  checks: { process: { status: 'up'; uptimeSeconds: number } };
  timestamp: string;
}

export const healthService = {
  getStatus(): HealthStatus {
    return {
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  },

  getLiveness(): LivenessStatus {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  },

  // This template has no database; add dependency probes here as the API grows.
  getReadiness(): ReadinessStatus {
    return {
      status: 'ok',
      checks: {
        process: { status: 'up', uptimeSeconds: Math.round(process.uptime()) },
      },
      timestamp: new Date().toISOString(),
    };
  },
};
