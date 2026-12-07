/** pending (recorded, gateway not asked yet or no answer yet) -> succeeded | failed */
export enum RefundStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
}
