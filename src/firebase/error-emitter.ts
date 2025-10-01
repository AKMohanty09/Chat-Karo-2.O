import { EventEmitter } from 'events';
import type { FirestorePermissionError } from './errors';

type AppEvents = {
  'permission-error': (error: FirestorePermissionError) => void;
};

// Strongly-typed event emitter
class TypedEventEmitter {
  private emitter = new EventEmitter();

  emit<T extends keyof AppEvents>(event: T, ...args: Parameters<AppEvents[T]>) {
    this.emitter.emit(event, ...args);
  }

  on<T extends keyof AppEvents>(event: T, listener: AppEvents[T]) {
    this.emitter.on(event, listener as (...args: any[]) => void);
  }

  off<T extends keyof AppEvents>(event: T, listener: AppEvents[T]) {
    this.emitter.off(event, listener as (...args: any[]) => void);
  }
}

export const errorEmitter = new TypedEventEmitter();
