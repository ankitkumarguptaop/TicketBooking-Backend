import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';

export const CATALOG_MANAGEMENT_EXCHANGE =
  process.env.RABBITMQ_TOPIC_EXCHANGE ?? 'ticket-booking-topic';
export const CATALOG_MANAGEMENT_ROUTING_KEY =
  'ticket-booking.catalog-management.events';

/**
 * Every event this module writes to its outbox, and where it is published.
 */
export const CATALOG_MANAGEMENT_EVENT_TYPES = [
  'ticket-booking.movie_added',
  'ticket-booking.screen_layout_changed',
  'ticket-booking.show_scheduled',
  'ticket-booking.show_cancelled',
];

export const registerCatalogManagementMessageDestination = (
  registry: MessageDestinationRegistry,
) => {
  CATALOG_MANAGEMENT_EVENT_TYPES.forEach((type) =>
    registry.register(type, {
      exchange: CATALOG_MANAGEMENT_EXCHANGE,
      routingKey: CATALOG_MANAGEMENT_ROUTING_KEY,
    }),
  );
};
