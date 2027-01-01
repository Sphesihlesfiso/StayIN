import * as React from "react"
import type { ReactNode } from "react"

import {
  ListCheck,
  Upload,
  Settings,
  SlidersHorizontal,
  Home,
} from "lucide-react"

import { NavMain } from "@/components/layout/nav-main"
import { Sidebar, SidebarContent } from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore"

export type Role = "LANDLORD" | "TENANT" | "ADMIN"

export type NavItem = {
  title: string
  url: string
  icon: ReactNode
  roles: Role[]
  badge?: string | number
  disabled?: boolean
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { authUser } = useAuthStore()

  const navItems: NavItem[] = [
    {
      title: "Home",
      url: "/",
      icon: <Home />,
      roles: ["LANDLORD", "TENANT"],
    },
    {
      title: "Manage Properties",
      url: "/manage/properties",
      icon: <ListCheck />,
      roles: ["LANDLORD"],
    },
    {
      title: "Upload Property",
      url: `/landlord/${authUser?.id}/properties/create`,
      icon: <Upload />,
      roles: ["LANDLORD"],
    },
    {
      title: "Saved Properties",
      url: "/saved-properties",
      icon: <ListCheck />,
      roles: ["TENANT"],
    },
    {
      title: "Search Preferences",
      url: "/tenant/search-preferences",
      icon: <SlidersHorizontal />,
      roles: ["TENANT"],
    },
    {
      title: "Profile Settings",
      url: "/profile",
      icon: <Settings />,
      roles: ["LANDLORD", "TENANT"],
    },
  ]

  const navItemsFiltered = navItems.filter((item) =>
    item.roles.includes(authUser?.role as Role)
  )

  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarContent>
        <NavMain items={navItemsFiltered} />
      </SidebarContent>
    </Sidebar>
  )
}
