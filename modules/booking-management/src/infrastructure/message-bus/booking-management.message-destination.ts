import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';

const EXCHANGE = process.env.RABBITMQ_TOPIC_EXCHANGE ?? 'ticket-booking-topic';
const ROUTING_KEY = 'ticket-booking.booking-management.events';

/** Every event this module writes to its outbox, and where it is published. */
export const BOOKING_MANAGEMENT_EVENT_TYPES = [
  'ticket-booking.seats_held',
  'ticket-booking.booking_confirmed',
  'ticket-booking.booking_cancelled',
  'ticket-booking.booking_hold_released',
];

export const registerBookingManagementMessageDestination = (
  registry: MessageDestinationRegistry,
) => {
  BOOKING_MANAGEMENT_EVENT_TYPES.forEach((type) =>
    registry.register(type, { exchange: EXCHANGE, routingKey: ROUTING_KEY }),
  );
};
