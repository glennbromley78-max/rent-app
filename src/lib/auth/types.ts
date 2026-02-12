import "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    role?: string;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role?: string;
    };
  }
}

// Augment JWT type inline since module resolution varies
declare module "next-auth" {
  interface JWT extends DefaultJWT {
    id: string;
    role?: string;
  }
}
