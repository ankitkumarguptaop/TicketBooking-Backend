import { Type } from '@mikro-orm/core';
import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';

export class MovieCertificateType extends Type<MovieCertificate, number> {
  private readonly enumMapper: Record<MovieCertificate, number> = {
    [MovieCertificate.U]: 1,
    [MovieCertificate.UA_7]: 2,
    [MovieCertificate.UA_13]: 3,
    [MovieCertificate.UA_16]: 4,
    [MovieCertificate.A]: 5,
    [MovieCertificate.S]: 6,
  };

  convertToDatabaseValue(value: MovieCertificate): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): MovieCertificate {
    return (Object.keys(this.enumMapper) as MovieCertificate[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
