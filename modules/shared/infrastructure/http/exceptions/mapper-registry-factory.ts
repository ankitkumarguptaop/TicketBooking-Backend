import { ErrorMapper, MapperRegistry } from 'http-problem-details-mapper';

export abstract class BaseMapperRegistryFactory {
  abstract getMappers(): ErrorMapper[];

  create(): MapperRegistry {
    const registry = new MapperRegistry({ useDefaultErrorMapper: false });
    this.getMappers().forEach((mapper) => registry.registerMapper(mapper));
    return registry;
  }
}
