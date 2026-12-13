"use client"

import { Collapsible } from "@/components/ui/collapsible"
import { LogOutIcon } from "lucide-react"
import { toast } from "react-hot-toast"
import { api } from "../../lib/axios_instance"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore"
import { Link, useNavigate } from "react-router"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon: React.ReactNode
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const { logOut } = useAuthStore()
  const navigate = useNavigate()

  const logOutUser = async () => {
    try {
      await api.post("auth/sign-out")

      logOut()

      toast.success("Successfully logged out!")
      navigate("/sign-in", { replace: true })
    } catch (error) {
      console.error("Error logging out:", error)
      toast.error("Failed to log out!")
    }
  }

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible key={item.title} render={<SidebarMenuItem />}>
            <SidebarMenuButton
              tooltip={item.title}
              render={<Link to={item.url} />}
            >
              {item.icon}
              <span>{item.title}</span>
            </SidebarMenuButton>
          </Collapsible>
        ))}

        <SidebarMenuItem>
          <SidebarMenuButton onClick={logOutUser} tooltip="Log out">
            <LogOutIcon />
            <span>Log out</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  )
}
