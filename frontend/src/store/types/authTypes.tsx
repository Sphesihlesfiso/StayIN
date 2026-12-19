import type {
  CreateUserInput,
  LoginUserInput,
} from "../../../../shared/schema/auth.schema"
import type { updateUserInput } from "../../../../shared/schema/user.schema"
export interface User {
  id: number
  username: string
  email: string
  role: string
  number: string | null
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
  updateUser: (data: updateUserInput) => Promise<void>
  register: (data: CreateUserInput) => Promise<void>
}
