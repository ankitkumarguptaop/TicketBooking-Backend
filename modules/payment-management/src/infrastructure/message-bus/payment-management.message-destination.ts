import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';

const EXCHANGE = process.env.RABBITMQ_TOPIC_EXCHANGE ?? 'ticket-booking-topic';
const ROUTING_KEY = 'ticket-booking.payment-management.events';

/**
 * Every event / command this module writes to its outbox. process_refund is
 * a command to itself: the module's queue binds ticket-booking.#, so it
 * comes back to its own consumer.
 */
export const PAYMENT_MANAGEMENT_EVENT_TYPES = [
  'ticket-booking.payment_succeeded',
  'ticket-booking.refund_processed',
  'ticket-booking.refund_failed',
  'ticket-booking.process_refund',
];

export const registerPaymentManagementMessageDestination = (
  registry: MessageDestinationRegistry,
) => {
  PAYMENT_MANAGEMENT_EVENT_TYPES.forEach((type) =>
    registry.register(type, { exchange: EXCHANGE, routingKey: ROUTING_KEY }),
  );
};
