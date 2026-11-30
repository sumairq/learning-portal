import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiError } from "../lib/api";

interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "instructor";
}

interface AuthContextType {
  user: User | null | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<User>;
  register: (credentials: {
    name: string;
    email: string;
    password: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_QUERY_KEY = ["me"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  // 1. Fetch & cache the active user
  const { data: user, isPending: isLoading } = useQuery<User | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const data = await apiClient<{ message: string; user: User }>(
          "/api/auth/me",
        );

        return data.user;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 1000 * 60 * 15, // Keep user session fresh for 15 mins
    retry: false, // Don't retry on 401 Unauthorized
  });

  // 2. Register mutation
  const registerMutation = useMutation({
    mutationFn: async (credentials: {
      name: string;
      email: string;
      password: string;
    }) => {
      const data = await apiClient<{ message: string; user: User }>(
        "/api/auth/register",
        {
          method: "POST",
          body: JSON.stringify(credentials),
        },
      );

      return data.user;
    },
    onSuccess: (newUser) => {
      // Immediately populate the cache without needing an extra /api/auth/me call
      queryClient.setQueryData(AUTH_QUERY_KEY, newUser);
    },
  });

  // 3. Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const data = await apiClient<{ message: string; user: User }>(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify(credentials),
        },
      );

      return data.user;
    },
    onSuccess: (loggedInUser) => {
      // Immediately populate the cache without needing an extra /api/auth/me call
      queryClient.setQueryData(AUTH_QUERY_KEY, loggedInUser);
    },
  });

  // 3. Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiClient("/api/auth/logout", { method: "POST" });
    },
    onSuccess: () => {
      // Set user to null and clear all sensitive cached queries
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login: loginMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        register: registerMutation.mutateAsync,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
