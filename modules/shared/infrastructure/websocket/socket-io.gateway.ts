import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  ACCESS_TOKEN_AUTHENTICATOR,
  type AccessTokenAuthenticator,
} from 'modules/shared/domain/authentication/access-token-authenticator';
import { ACCESS_TOKEN_COOKIE } from '../http/cookies/access-token-cookie';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export enum SocketRoomPrefix {
  USER = 'user',
  SHOW = 'show',
}

/**
 * One Socket.IO gateway for the whole app.
 *  - anonymous sockets are allowed: the live seat map is public, like
 *    GET /shows/:show_uuid/seat-map
 *  - a socket that sends the access-token cookie (or auth.token) also joins
 *    its own user room, for user-specific pushes
 *  - a socket watches one show at a time: joining a show leaves the old one
 * Several app instances: the Redis adapter (main.ts) fans every emit out to
 * the sockets connected to the other instances.
 */
@Injectable()
@WebSocketGateway({ namespace: '/' })
export class SocketIoGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(SocketIoGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    @Inject(ACCESS_TOKEN_AUTHENTICATOR)
    private readonly accessTokenAuthenticator: AccessTokenAuthenticator,
  ) {}

  afterInit(server: Server) {
    server.use(async (socket, next) => {
      const token = this.extractToken(socket);

      if (token) {
        try {
          const user = await this.accessTokenAuthenticator.authenticate(token);
          if (user) socket.data.user_uuid = user.user_uuid;
        } catch (error) {
          this.logger.debug(
            `Socket token ignored: ${(error as Error).message}`,
          );
        }
      }

      next();
    });
  }

  handleConnection(client: Socket) {
    const userUuid = client.data.user_uuid as string | undefined;
    if (userUuid) void client.join(`${SocketRoomPrefix.USER}:${userUuid}`);
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-show-room')
  async handleJoinShowRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { uuid: string },
  ) {
    if (typeof data?.uuid !== 'string' || !UUID.test(data.uuid)) {
      client.emit('room-join-denied', { uuid: data?.uuid ?? null });
      return;
    }

    for (const room of client.rooms) {
      if (room.startsWith(`${SocketRoomPrefix.SHOW}:`))
        await client.leave(room);
    }

    const room = `${SocketRoomPrefix.SHOW}:${data.uuid}`;
    await client.join(room);
    client.emit('joined-show-room', { uuid: data.uuid, room });
  }

  @SubscribeMessage('leave-show-room')
  async handleLeaveShowRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { uuid: string },
  ) {
    if (typeof data?.uuid !== 'string') return;

    const room = `${SocketRoomPrefix.SHOW}:${data.uuid}`;
    await client.leave(room);
    client.emit('left-show-room', { uuid: data.uuid, room });
  }

  emitToRoom(room: string, event: string, payload: any) {
    if (!this.server) {
      this.logger.warn(`Socket.io server not ready, skipping ${event}`);
      return;
    }
    this.server.to(room).emit(event, payload);
  }

  emitToRooms(rooms: string[], event: string, payload: any) {
    if (!this.server) {
      this.logger.warn(`Socket.io server not ready, skipping ${event}`);
      return;
    }
    this.server.to(rooms).emit(event, payload);
  }

  private extractToken(socket: Socket): string | null {
    const fromAuth: unknown = socket.handshake.auth?.token;
    if (typeof fromAuth === 'string' && fromAuth.trim()) return fromAuth.trim();

    const cookieHeader = socket.handshake.headers.cookie ?? '';
    for (const part of cookieHeader.split(';')) {
      const [name, ...value] = part.trim().split('=');
      if (name === ACCESS_TOKEN_COOKIE) {
        return decodeURIComponent(value.join('=')) || null;
      }
    }
    return null;
  }
}
