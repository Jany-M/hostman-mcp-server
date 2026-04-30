export class ServerException extends Error {
  constructor(message: string) {
    super(`❌ Request failed: ${message}`);
  }
}
