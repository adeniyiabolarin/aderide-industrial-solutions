
"use client";

import { createContext, useContext, ReactNode,} from "react";

import { signIn, signOut, useSession,} from "next-auth/react";

import { User } from "@/types/user";

// 1. Define the structure of the AuthContext
interface AuthContextType {
  user: User | null;
  loading: boolean;

  register: (userData: User) => void;

  login: (
    email: string,
    password: string
  ) => Promise<boolean>;

  logout: () => Promise<void>;
}

// 2. Create the AuthContext
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. Create the AuthProvider
export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Get the current session and authentication status
  const { data: session, status } = useSession();

  // 4. Extract user information from the session
  let user: User | null = null;

  if (session?.user) {
    user = {
      name: session.user.name ?? "",
      email: session.user.email ?? "",
      password: "",
      role: session.user.role,
    };
  }

  // Check whether the session is still loading
  const loading = status === "loading";

  // 5. Registration function (not implemented yet)
  const register = (_userData: User) => {
    // Registration is handled separately for now.
  };

  // 6. Login function
  const login = async (
    email: string,
    password: string
  ): Promise<boolean> => {

    const response = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    // Return true if authentication succeeds
    return response?.error === undefined &&
      response !== undefined;
  };

  // 7. Logout function
  const logout = async (): Promise<void> => {
    await signOut({
      redirect: false,
    });
  };

  // 8. Make authentication data available to child components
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

// 9. Custom hook for accessing AuthContext
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
