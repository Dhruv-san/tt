import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db as any),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log("[AUTH] Authorize request for:", credentials?.email);

        if (!credentials?.email || !credentials?.password) {
          console.error("[AUTH] Missing email or password");
          throw new Error("Invalid credentials");
        }

        try {
          const user = await (db as any).user.findUnique({
            where: { email: credentials.email }
          });

          if (!user) {
            console.error("[AUTH] User not found:", credentials.email);
            throw new Error("Invalid credentials");
          }

          if (!user.password) {
            console.error("[AUTH] User has no password set (possibly Google login):", credentials.email);
            throw new Error("Please sign in with Google");
          }

          const isCorrectPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isCorrectPassword) {
            console.error("[AUTH] Incorrect password for:", credentials.email);
            throw new Error("Invalid credentials");
          }

          console.log("[AUTH] Success for:", credentials.email);
          return user;
        } catch (error: any) {
          console.error("[AUTH] Authorize Error:", error.message);
          throw new Error("Authentication failed due to a database issue.");
        }
      }
    })
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.roles = (user as any).roles || ["student"];
        token.id = user.id;
        token.primaryInstituteId = (user as any).primaryInstituteId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).roles = token.roles;
        (session.user as any).id = token.id;
        (session.user as any).primaryInstituteId = token.primaryInstituteId;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "development-secret",
};
