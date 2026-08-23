import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as {
  prisma?: PrismaClient;
};

/*
PrismaClient is the programming interface Prisma
gives your SofyCart application to communicate with
your database.
*/

// globalThis is the global storage object whose properties
// can be accessed throughout the application.

/*
Create a variable called globalForPrisma
that points to the global object, and tell
TypeScript that this global object may contain
a prisma property of type PrismaClient.
*/

// prisma may already exist, or it may not.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient();

// ?? is the nullish coalescing operator:
// use the left side if it exists; otherwise, use the right side.

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}