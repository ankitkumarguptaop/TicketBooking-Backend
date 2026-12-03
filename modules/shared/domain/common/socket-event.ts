export abstract class SocketEvent {
  id: string;
  payload: any;

  constructor(payload: any) {
    this.payload = payload;
  }

  abstract event: string;
  abstract getRooms(em?: any): string[] | Promise<string[]>;
  abstract getBody(): any | Promise<any>;
}
