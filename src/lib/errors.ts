/** An error whose message is already written for the person using the app, in Spanish. */
export class UserError extends Error {}

/** The message to show for a failure: the error's own if it is a UserError, `fallback` otherwise. */
export const userMessage = (error: unknown, fallback: string) =>
  error instanceof UserError ? error.message : fallback;
