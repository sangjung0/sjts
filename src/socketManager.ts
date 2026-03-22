export class SocketManager {
  private static urlInstanceMap: Record<string, SocketManager> = {};
  private static instanceCount: Record<string, number> = {};

  private socket: WebSocket | null = null;
  private onOpen: Record<string, (event: Event) => void> = {};
  private onMessage: Record<string, (event: MessageEvent<string>) => void> = {};
  private onError: Record<string, (event: Event) => void> = {};
  private onClose: Record<string, (event: CloseEvent) => void> = {};

  static getInstance(url: string): SocketManager {
    if (!this.urlInstanceMap[url]) {
      this.urlInstanceMap[url] = new SocketManager(url);
      this.instanceCount[url] = 1;
    } else {
      this.instanceCount[url]++;
    }
    return this.urlInstanceMap[url];
  }

  static closeInstance(socketOrUrl: string | SocketManager): void {
    let url: string | undefined = undefined;
    if (typeof socketOrUrl === "string") {
      url = socketOrUrl;
    } else {
      const instance = socketOrUrl;
      url = Object.keys(this.urlInstanceMap).find(
        (key) => this.urlInstanceMap[key] === instance,
      );
    }

    if (url) {
      this.instanceCount[url]--;
      if (this.instanceCount[url] <= 0) {
        this.urlInstanceMap[url].close();
        delete this.urlInstanceMap[url];
        delete this.instanceCount[url];
      }
    } else {
      console.warn("SocketManager instance not found for closing");
    }
  }

  static closeAllInstances(): void {
    const keys = Object.keys(this.urlInstanceMap);
    keys.forEach((key) => this.closeInstance(key));
  }

  constructor(wsUrl: string) {
    if (!wsUrl) {
      throw new Error("WebSocket URL is required");
    }
    if (SocketManager.urlInstanceMap[wsUrl]) {
      throw new Error(`SocketManager instance for URL ${wsUrl} already exists`);
    }

    this.socket = new WebSocket(wsUrl);
    this.socket.onopen = (event) => {
      Object.values(this.onOpen).forEach((handler) => handler(event));
    };
    this.socket.onmessage = (event) => {
      Object.values(this.onMessage).forEach((handler) => handler(event));
    };
    this.socket.onerror = (event) => {
      Object.values(this.onError).forEach((handler) => handler(event));
    };
    this.socket.onclose = (event) => {
      Object.values(this.onClose).forEach((handler) => handler(event));
    };

    SocketManager.urlInstanceMap[wsUrl] = this;
  }

  public parseMessage(
    event: MessageEvent<string>,
  ): Record<string, unknown> | null {
    try {
      const payload = JSON.parse(event.data) as unknown;
      if (payload && typeof payload === "object") {
        return payload as Record<string, unknown>;
      }
    } catch {
      return null;
    }

    return null;
  }

  public sendJson(payload: Record<string, unknown>): void {
    if (!this.isOpen()) {
      throw new Error("WebSocket is closed");
    }
    this.socket!.send(JSON.stringify(payload));
  }

  public isOpen(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  public addOnOpen(key: string, handler: (event: Event) => void): void {
    this.addHandler("open", key, handler);
  }

  public addOnMessage(
    key: string,
    handler: (event: MessageEvent<string>) => void,
  ): void {
    this.addHandler("message", key, handler);
  }

  public addOnError(key: string, handler: (event: Event) => void): void {
    this.addHandler("error", key, handler);
  }

  public addOnClose(key: string, handler: (event: CloseEvent) => void): void {
    this.addHandler("close", key, handler);
  }

  public removeOnOpen(key: string): void {
    this.removeHandler("open", key);
  }

  public removeOnMessage(key: string): void {
    this.removeHandler("message", key);
  }

  public removeOnError(key: string): void {
    this.removeHandler("error", key);
  }

  public removeOnClose(key: string): void {
    this.removeHandler("close", key);
  }

  public removeAllHandlers(): void {
    this.onOpen = {};
    this.onMessage = {};
    this.onError = {};
    this.onClose = {};
  }

  private addHandler<T extends Event>(
    type: "open" | "message" | "error" | "close",
    key: string,
    handler: (event: T) => void,
  ): void {
    if (!this.socket) {
      throw new Error("WebSocket is closed");
    }
    switch (type) {
      case "open":
        this.onOpen[key] = handler as unknown as (event: Event) => void;
        break;
      case "message":
        this.onMessage[key] = handler as unknown as (
          event: MessageEvent<string>,
        ) => void;
        break;
      case "error":
        this.onError[key] = handler as unknown as (event: Event) => void;
        break;
      case "close":
        this.onClose[key] = handler as unknown as (event: CloseEvent) => void;
        break;
    }
  }

  private removeHandler(
    type: "open" | "message" | "error" | "close",
    key: string,
  ): void {
    switch (type) {
      case "open":
        delete this.onOpen[key];
        break;
      case "message":
        delete this.onMessage[key];
        break;
      case "error":
        delete this.onError[key];
        break;
      case "close":
        delete this.onClose[key];
        break;
    }
  }

  private close(): void {
    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;

      if (
        this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING
      ) {
        this.socket.close();
      }

      this.socket = null;
    }
  }
}
