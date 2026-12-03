import { Injectable } from '@nestjs/common';
import { Transformer } from './transformer';

@Injectable()
export class ResourceManager {
  collection<TModel, TResponse>(
    data: TModel[],
    transformer: Transformer<TModel, TResponse> & { linkScope?: 'collection' },
  ): Promise<TResponse[]> {
    return Promise.all(data.map((item) => transformer.transform(item)));
  }

  item<TModel, TResponse>(
    data: TModel,
    transformer: Transformer<TModel, TResponse> & { linkScope?: 'item' },
  ): TResponse | Promise<TResponse> {
    return transformer.transform(data);
  }
}
