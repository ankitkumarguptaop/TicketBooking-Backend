import {
  DynamicModule,
  Global,
  InjectionToken,
  Module,
  ModuleMetadata,
} from '@nestjs/common';
import { SHOW_CATALOG } from './show-catalog.port';

/** Binds the ShowCatalog port to catalog-management's adapter (wired in app.module.ts). */
@Global()
@Module({})
export class ShowCatalogModule {
  static forRoot(options: {
    imports: ModuleMetadata['imports'];
    adapter: InjectionToken;
  }): DynamicModule {
    return {
      module: ShowCatalogModule,
      imports: options.imports ?? [],
      providers: [{ provide: SHOW_CATALOG, useExisting: options.adapter }],
      exports: [SHOW_CATALOG],
    };
  }
}
