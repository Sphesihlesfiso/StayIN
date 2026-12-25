import * as React from "react"

import { NavMain } from "@/components/layout/nav-main"

import { Sidebar, SidebarContent } from "@/components/ui/sidebar"

import { ListCheck, Upload, Settings, HelpCircle } from "lucide-react"
import type { ReactNode } from "react"
import { useAuthStore } from "@/store/useAuthStore"
export type Role = "LANDLORD" | "TENANT" | "ADMIN" // swap in your actual role union or enum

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
      title: "Manage Properties",
      url: `/manage/properties`,
      icon: <ListCheck />,
      roles: ["LANDLORD"],
    },
    {
      title: "Saved Properties",
      url: "/saved-properties",
      icon: <ListCheck />,
      roles: ["TENANT"],
    },
    {
      title: "Profile Settings",
      url: "/profile",
      icon: <Settings />,
      roles: ["LANDLORD", "TENANT"],
    },
    {
      title: "Upload Property",
      url: `/landlord/${authUser?.id}/properties/create`,
      icon: <Upload />,
      roles: ["LANDLORD"],
    },
    {
      title: "Help",
      url: "/help",
      icon: <HelpCircle />,
      roles: ["LANDLORD", "TENANT"],
    },
  ]

  const navItemsFiltered = navItems.filter((item) =>
    item.roles.includes(authUser?.role as "LANDLORD" | "TENANT")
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
