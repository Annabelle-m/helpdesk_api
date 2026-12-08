export interface ApplicationEvent<N extends string = string, P = unknown> {
  readonly name: N;
  readonly payload: P;
}

export interface EventPublisher {
  publish(event: ApplicationEvent): void;
}
