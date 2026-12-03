export const SMS_SENDER = Symbol('SMS_SENDER');

export interface SmsMessage {
  to: string;
  text: string;
}

export interface SmsSender {
  send(message: SmsMessage): Promise<void>;
}
