import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as {
  prisma?: PrismaClient;
};

// globalThis = Everything stored here can be 
// accessed anywhere(simply called, global storage).
/*
  Create a variable called globalForPrisma 
  that points to the global object, and tell 
  TypeScript that this global object 
  may contain a prisma property of type PrismaClient.
 */

// ?(Optional Chaining Operator) = Maybe prisma exists.
//                                 Maybe it doesn't.


export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient();

  // ??(Nullish Coalescing Operator) =
  //  "If the left side exists, use it." OR 
  //       "Use the right side."

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

