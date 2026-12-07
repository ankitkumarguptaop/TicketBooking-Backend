import { ErrorMapper, MapperRegistry } from 'http-problem-details-mapper';
import { SharedRegistryFactory } from './shared-registry';
import { IdentityAndAccessManagementRegistryFactory } from 'modules/identity-and-access-management/src/infrastructure/http/exceptions/registry';
import { CatalogManagementRegistryFactory } from 'modules/catalog-management/src/infrastructure/http/exceptions/registry';
import { BookingManagementRegistryFactory } from 'modules/booking-management/src/infrastructure/http/exceptions/registry';
import { PaymentManagementRegistryFactory } from 'modules/payment-management/src/infrastructure/http/exceptions/registry';

export class CombinedMapperRegistryFactory {
  static create(): MapperRegistry {
    const combinedRegistry = new MapperRegistry({
      useDefaultErrorMapper: false,
    });

    const factories = [
      new SharedRegistryFactory(),
      new IdentityAndAccessManagementRegistryFactory(),
      new CatalogManagementRegistryFactory(),
      new BookingManagementRegistryFactory(),
      new PaymentManagementRegistryFactory(),
    ];

    factories.forEach((factory) => {
      const mappers: ErrorMapper[] = factory.getMappers();
      mappers.forEach((mapper) => combinedRegistry.registerMapper(mapper));
    });

    return combinedRegistry;
  }
}
