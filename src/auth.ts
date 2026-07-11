import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";

type AuthToken = {
  id?: string | number;
  role?: string;
  image?: string | null;
  [key: string]: unknown;
};

export const { handlers, signIn, signOut, auth } =
  NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
          if (
            !credentials ||
            typeof credentials.email !== "string" ||
            typeof credentials.password !== "string"
          ) {
            return null;
          }

          const email = credentials.email;
          const password = credentials.password;

          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user) {
            return null;
          }

          const isValidPassword = await compare(password, user.password);

          if (!isValidPassword) {
            return null;
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image ?? null,
          };
        },
      }),
    ],
    session: {
      strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
    callbacks: {
      async jwt({ token, user }) {
        const authToken = token as AuthToken;

        if (user) {
          // preserve numeric IDs coming from Prisma
          authToken.id = user.id as unknown as string | number;
          authToken.role = user.role as unknown as string;
          authToken.image = (user.image ?? null) as string | null;
        }

        return authToken;
      },
      async session({ session, token }) {
        const authToken = token as AuthToken;

        // Only assign when token actually contains the values — this
        // ensures TypeScript understands we're not assigning `undefined`
        // to the `session.user` properties which are declared required.
        if (session.user && authToken.id != null) {
          // Coerce numeric IDs to string to satisfy session typing across
          // NextAuth callback contexts where `user.id` is expected as string.
          session.user.id = String(authToken.id);
        }

        if (session.user && authToken.role != null) {
          session.user.role = authToken.role as string;
        }

        if (session.user) {
          session.user.image = authToken.image ?? null;
        }

        return session;
      },
    },
  });