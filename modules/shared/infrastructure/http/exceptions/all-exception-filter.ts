import { ArgumentsHost, Catch } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Response } from 'express';
import { CombinedMapperRegistryFactory } from './registry';
import { MappingStrategy } from './strategy';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly mappingStrategy = new MappingStrategy(
    CombinedMapperRegistryFactory.create(),
  );

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const problemDetails = this.mappingStrategy.map(exception);
    if (problemDetails) {
      problemDetails.instance = req?.url;
      return response.status(problemDetails.status).json(problemDetails);
    }
    super.catch(exception, host);
  }
}
