import { EventEmitter } from "node:events";
import type { ApplicationEvent, EventPublisher } from "../../application/ports/event-publisher.port";

export class InMemoryEventBus implements EventPublisher {
  private readonly emitter = new EventEmitter();

  publish(event: ApplicationEvent): void {
    this.emitter.emit(event.name, event);
  }

  subscribe<E extends ApplicationEvent>(name: E["name"], handler: (event: E) => void): void {
    this.emitter.on(name, handler);
  }
}
