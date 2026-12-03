import { Controller, Get, UseGuards } from '@nestjs/common';
import { ListAdminsHandler } from './list-admins.handler';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AdminTransformer } from '../../infrastructure/http/transformers/admin.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { RolesGuard } from 'modules/shared/infrastructure/http/guards/roles.guard';
import { Roles } from 'modules/shared/infrastructure/http/decorators/roles.decorator';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Controller('admins')
export class ListAdminsController {
  constructor(
    private readonly handler: ListAdminsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get()
  @UseGuards(AuthenticationGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  public async handle() {
    const { admins, admin_since } = await this.handler.handle();

    return this.resourceManager.collection(
      admins,
      new AdminTransformer(admin_since),
    );
  }
}
