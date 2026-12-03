export abstract class Transformer<TModel, TResponse> {
  abstract transform(model: TModel): TResponse | Promise<TResponse>;
}
