import {
  DynamicModule,
  Global,
  InjectionToken,
  Module,
  ModuleMetadata,
} from '@nestjs/common';
import { ACCESS_TOKEN_AUTHENTICATOR } from 'modules/shared/domain/authentication/access-token-authenticator';
import { AuthenticationGuard } from '../http/guards/authentication.guard';
import { RolesGuard } from '../http/guards/roles.guard';

/**
 * Binds the AccessTokenAuthenticator port to identity-and-access-management's
 * adapter (wired in app.module.ts), so shared code never imports a context.
 */
@Global()
@Module({})
export class AuthenticationModule {
  static forRoot(options: {
    imports: ModuleMetadata['imports'];
    authenticator: InjectionToken;
  }): DynamicModule {
    return {
      module: AuthenticationModule,
      imports: options.imports ?? [],
      providers: [
        AuthenticationGuard,
        RolesGuard,
        {
          provide: ACCESS_TOKEN_AUTHENTICATOR,
          useExisting: options.authenticator,
        },
      ],
      exports: [ACCESS_TOKEN_AUTHENTICATOR, AuthenticationGuard, RolesGuard],
    };
  }
}
