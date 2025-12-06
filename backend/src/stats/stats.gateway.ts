import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { StatsService } from './stats.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class StatsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private intervalId: NodeJS.Timeout;

  constructor(private readonly statsService: StatsService) { }

  handleConnection(client: any) {
    console.log(`Client connected: ${client.id}`);

    // Send initial data
    client.emit('overview', this.statsService.getOverviewStats());

    // Start broadcasting events
    this.startBroadcasting();
  }

  handleDisconnect(client: any) {
    console.log(`Client disconnected: ${client.id}`);
  }

  private startBroadcasting() {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      const latestEvent = this.statsService.getLatestEvent();
      if (latestEvent) {
        this.server.emit('newEvent', latestEvent);
        this.server.emit('overview', this.statsService.getOverviewStats());
      }
    }, 12000); // Broadcast every 12 seconds
  }
}