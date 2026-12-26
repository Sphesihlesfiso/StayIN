import type {
  CreateUserInput,
  LoginUserInput,
} from "../../../../shared/schema/auth.schema"

export interface User {
  id: number
  username: string
  email: string
  role: "LANDLORD" | "TENANT"
  number: string | null
}

export interface AuthState {
  authUser: User | null
  isSigningUp: boolean
  isLoggingIn: boolean
  isUpdatingProfile: boolean
  isCheckingAuth: boolean
  setAuthUser: (user: User | null) => void
  checkAuth: () => Promise<void>
  logIn: (data: LoginUserInput) => Promise<boolean>
  logOut: () => Promise<void>
  // updateUser: (data: updateUserInput) => Promise<void>
  register: (data: CreateUserInput) => Promise<{
    success: boolean
    message: string
    status?: number
  }>
}
