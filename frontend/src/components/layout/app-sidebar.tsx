import * as React from "react"
import type { ReactNode } from "react"

import {
  ListCheck,
  Upload,
  SlidersHorizontal,
  Home,
  Bell,
  BellRing,
  UserRound,
  Search,
  Handshake,
  Building2,
  UserCog,
} from "lucide-react"
import { LogOutIcon } from "lucide-react"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"
import { api } from "@/lib/axios_instance"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  Sidebar,
  SidebarContent,
} from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore"
import { NavMain } from "./nav-main"
export type Role = "LANDLORD" | "TENANT" | "ADMIN"

export type NavItem = {
  title: string
  url: string
  icon: ReactNode
  roles: Role[]
  badge?: string | number
  disabled?: boolean
}

export type NavGroup = {
  title: string
  items: NavItem[]
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { authUser } = useAuthStore()
  const { logOut } = useAuthStore()
  const navigate = useNavigate()

  const logOutUser = async () => {
    try {
      await api.post("/auth/sign-out")
      logOut()
      toast.success("Successfully logged out!")
      navigate("/sign-in", { replace: true })
    } catch (error) {
      console.error("Error logging out:", error)
      toast.error("Failed to log out!")
    }
  }
  const navGroups: NavGroup[] = [
    {
      title: "Overview",
      items: [
        {
          title: "Home",
          url: "/",
          icon: <Home />,
          roles: ["LANDLORD", "TENANT"],
        },
      ],
    },
    {
      title: "Properties",
      items: [
        {
          title: "Manage Properties",
          url: "/manage/properties",
          icon: <ListCheck />,
          roles: ["LANDLORD"],
        },
        {
          title: "Upload Property",
          url: "/landlord/properties/create",
          icon: <Upload />,
          roles: ["LANDLORD"],
        },
        {
          title: "Saved Properties",
          url: "/saved-properties",
          icon: <Building2 />,
          roles: ["TENANT"],
        },
      ],
    },
    {
      title: "Student Tools",
      items: [
        {
          title: "Search Preferences",
          url: "/tenant/search-preferences",
          icon: <SlidersHorizontal />,
          roles: ["TENANT"],
        },
        {
          title: "Roommate Profile",
          url: "/tenant/roommate-profile",
          icon: <UserRound />,
          roles: ["TENANT"],
        },
        {
          title: "Discover Roommates",
          url: "/tenant/discover-roommates",
          icon: <Search />,
          roles: ["TENANT"],
        },
        {
          title: "Roommate Interests",
          url: "/tenant/roommate-interests",
          icon: <Handshake />,
          roles: ["TENANT"],
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          title: "Notifications",
          url: "/notifications",
          icon: <Bell />,
          roles: ["LANDLORD", "TENANT"],
        },
        {
          title: "Notification Settings",
          url: "/settings/notifications",
          icon: <BellRing />,
          roles: ["LANDLORD", "TENANT"],
        },
        {
          title: "Profile Settings",
          url: "/profile",
          icon: <UserCog />,
          roles: ["LANDLORD", "TENANT"],
        },
      ],
    },
  ]

  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.roles.includes(authUser?.role as Role)
      ),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarContent className="gap-2">
        <div className="flex-1 space-y-4">
          {filteredGroups.map((group) => (
            <div key={group.title} className="px-2">
              <p className="mb-2 px-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {group.title}
              </p>

              <NavMain items={group.items} />
            </div>
          ))}
        </div>

        <div className="mt-auto border-t px-2 pt-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={logOutUser} tooltip="Log out">
                <LogOutIcon />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  )
}
