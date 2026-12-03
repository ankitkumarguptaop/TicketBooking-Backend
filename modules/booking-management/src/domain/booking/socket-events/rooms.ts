/** Same naming as SocketIoGateway (SocketRoomPrefix.SHOW). */
export const createShowRoomId = (show_uuid: string): string =>
  `show:${show_uuid}`;
