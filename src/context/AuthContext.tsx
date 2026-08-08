"use client";

import {
  createContext,
  useContext,
  ReactNode,
} from "react";
import { signIn, signOut, useSession } from "next-auth/react";

import { User } from "@/types/user";
/*(alias) interface User {
 name: string;
 email: string;
 password: string;
 role: string;
}
import User */

interface AuthContextType {
  user: User | null;
  loading: boolean;

  register: (
    userData: User
  ) => void;

  login: (
    email: string,
    password: string
  ) => Promise<boolean>;

  logout: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );



export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, status } =
    useSession();

  const user: User | null = session?.user
    ? {
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        password: "",
        role: session.user.role,
      }
    : null;

  const loading = status === "loading";
//const status: "authenticated" | "loading" | "unauthenticated"


  const register = (_userData: User) => {
    // Registration remains outside of AuthContext for now.
    void _userData; // mark parameter as used to satisfy linter
  };

  const login = async (
    email: string,
    password: string
  ) => {
    const response = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    return !!(
      response &&
      "error" in response &&
      response.error === undefined
    );
  };

  const logout = async () => {
    await signOut({ redirect: false });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}

