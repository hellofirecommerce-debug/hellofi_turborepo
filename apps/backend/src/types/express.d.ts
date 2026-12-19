import { UserType, TokenType } from "./index";

declare global {
  namespace Express {
    interface Request {
      admin?: {
        userId: string;
        userType: UserType; // read from the database on every request
        tokenType: TokenType;
        permissions: string[];
      };
      user?: {
        userId: string;
        userType: UserType;
        tokenType: TokenType;
      };
    }
  }
}
