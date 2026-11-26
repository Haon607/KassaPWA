import { Injectable, OnDestroy } from '@angular/core';
import { Memory } from './memory.service';

@Injectable({
    providedIn: 'root',
})
export class WebsocketService implements OnDestroy {
    private ws: WebSocket | null = null;
    private readonly websocketUrl: string;
    private pendingMessages: string[] = [];
    private latestSentMessage: string | null = null;

    constructor(memory: Memory) {
        this.websocketUrl = memory.getConfig().websocketUrl;
    }

    send(message: string): void {
        if (!this.websocketUrl) {
            return;
        }

        if (message === this.latestSentMessage) {
            return;
        }
        this.latestSentMessage = message;

        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(message);
            return;
        }

        this.pendingMessages.push(message);
        if (!this.ws || this.ws.readyState === WebSocket.CLOSED || this.ws.readyState === WebSocket.CLOSING) {
            this.connectToWebSocket();
        }
    }

    private connectToWebSocket(): void {
        if (!this.websocketUrl) {
            return;
        }

        this.ws = new WebSocket(this.websocketUrl);
        this.ws.addEventListener('open', () => {
            while (this.pendingMessages.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
                const pendingMessage = this.pendingMessages.shift()!;
                this.ws.send(pendingMessage);
            }
        });
    }

    ngOnDestroy(): void {
        this.ws?.close();
    }
}

