import { IsEnum, IsOptional } from 'class-validator';
import { AdminAccessRequestStatus } from '../../domain/admin-access-request/enums/admin-access-request-status.enum';

export class ListAdminAccessRequestsQueryParams {
  @IsOptional()
  @IsEnum(AdminAccessRequestStatus)
  status?: AdminAccessRequestStatus;
}
