import { faker } from '@faker-js/faker';
import { Payment } from 'modules/payment-management/src/domain/payment/payment';

export class PaymentMother {
  private amount_minor = 63000;

  constructor(private readonly now: Date) {}

  public withAmount(amount_minor: number) {
    this.amount_minor = amount_minor;
    return this;
  }

  /** Waiting for money, PaymentIntent created. */
  public open(): Payment {
    const payment = Payment.start({
      booking_uuid: faker.string.uuid(),
      user_uuid: faker.string.uuid(),
      amount_minor: this.amount_minor,
      currency: 'INR',
      now: this.now,
    });
    payment.attachGatewayPayment(
      `pi_${faker.string.alphanumeric(24)}`,
      this.now,
    );
    return payment;
  }

  /** The gateway took the money; messages already drained. */
  public paid(): Payment {
    const payment = this.open();
    payment.succeed(this.now, this.now);
    payment.getMessages().length = 0;
    return payment;
  }
}
