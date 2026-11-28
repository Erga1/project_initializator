export const healthService = {
  getStatus() {
    return {
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  },

  getLiveness() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  },

  getReadiness() {
    return {
      status: 'ok',
      checks: {
        process: { status: 'up', uptimeSeconds: Math.round(process.uptime()) },
      },
      timestamp: new Date().toISOString(),
    };
  },
};
