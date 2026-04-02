// Minimal typing for auth middleware.
// eslint/ts not used in server, but helps editors.
export {};

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: "ADMIN" | "STUDENT" };
    }
  }
}

