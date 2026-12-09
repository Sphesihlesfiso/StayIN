import type { LoginUserInput } from "../../../../shared/schema/auth.schema"
export interface User {
  id: number
  username: string
  email: string
  role: string
}

export interface AuthState {
  authUser: User | null

  isSigningUp: boolean
  isLoggingIn: boolean
  isUpdatingProfile: boolean
  isCheckingAuth: boolean

  checkAuth: () => Promise<void>
  logIn: (data: LoginUserInput) => Promise<boolean>
  logOut: () => Promise<void>
}
