/** appId stamped on every message this module publishes. */
export const appName = (): string => process.env.APP_NAME || 'ticket-booking';
