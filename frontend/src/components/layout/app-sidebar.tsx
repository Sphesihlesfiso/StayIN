import * as React from "react"

import { NavMain, type NavItem } from "@/components/layout/nav-main"

import { Sidebar, SidebarContent } from "@/components/ui/sidebar"

import { ListCheck, Upload, Settings, HelpCircle } from "lucide-react"

import { useAuthStore } from "@/store/useAuthStore"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { authUser } = useAuthStore()

  const navItems: NavItem[] = [
    {
      title: "Manage Properties",
      url: `/manage/${authUser?.id}/properties`,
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
