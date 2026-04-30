export class NoTokenException extends Error {
  constructor() {
    super("❌ HOSTMAN_TOKEN environment variable is not set");
  }
}
