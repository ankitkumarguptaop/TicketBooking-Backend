import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';

const EXCHANGE = process.env.RABBITMQ_TOPIC_EXCHANGE ?? 'ticket-booking-topic';
const ROUTING_KEY = 'ticket-booking.identity-and-access-management.events';

/** Every event this module writes to its outbox, and where it is published. */
export const IDENTITY_AND_ACCESS_MANAGEMENT_EVENT_TYPES = [
  'ticket-booking.user_account_registered',
  'ticket-booking.contact_verified',
  'ticket-booking.password_changed',
  'ticket-booking.admin_role_granted',
  'ticket-booking.admin_role_revoked',
  'ticket-booking.session_started',
  'ticket-booking.session_revoked',
  'ticket-booking.refresh_token_reuse_detected',
  'ticket-booking.admin_access_requested',
  'ticket-booking.admin_access_approved',
  'ticket-booking.admin_access_rejected',
  'ticket-booking.admin_access_request_cancelled',
];

export const registerIdentityAndAccessManagementMessageDestination = (
  registry: MessageDestinationRegistry,
) => {
  IDENTITY_AND_ACCESS_MANAGEMENT_EVENT_TYPES.forEach((type) =>
    registry.register(type, { exchange: EXCHANGE, routingKey: ROUTING_KEY }),
  );
};
