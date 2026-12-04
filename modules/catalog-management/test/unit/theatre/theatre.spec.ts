import { Theatre } from 'modules/catalog-management/src/domain/theatre/theatre';
import { InvalidTheatreDetails } from 'modules/catalog-management/src/domain/theatre/exceptions/exceptions';

const now = new Date('2026-12-04T10:00:00Z');
const later = new Date('2026-12-05T10:00:00Z');

const add = () =>
  Theatre.add({
    name: ' PVR Phoenix ',
    city: 'Mumbai',
    address: 'Lower Parel',
    now,
  });

describe('Theatre', () => {
  it('is added with trimmed details', () => {
    const theatre = add();

    expect(theatre.uuid).toBeDefined();
    expect(theatre.name).toBe('PVR Phoenix');
  });

  it('needs every detail', () => {
    expect(() =>
      Theatre.add({ name: 'PVR', city: ' ', address: 'x', now }),
    ).toThrow(InvalidTheatreDetails);
  });

  it('updates only the fields given', () => {
    const theatre = add();

    theatre.update({ city: 'Pune' }, later);

    expect(theatre.city).toBe('Pune');
    expect(theatre.name).toBe('PVR Phoenix');
    expect(theatre.updated_at).toEqual(later);
  });
});
