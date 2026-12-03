import { ErrorMapper } from 'http-problem-details-mapper';
import { BaseMapperRegistryFactory } from 'modules/shared/infrastructure/http/exceptions/mapper-registry-factory';

/**
 * Empty until the catalog domain exists: register one mapper per domain
 * exception here (see identity-and-access-management's registry.ts).
 * Not-found on the read side uses Nest's NotFoundException (shared mapper).
 */
export class CatalogManagementRegistryFactory extends BaseMapperRegistryFactory {
  getMappers(): ErrorMapper[] {
    return [];
  }
}
