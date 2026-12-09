"use client"

import { Collapsible } from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"
import { LogOutIcon } from "lucide-react"
import { toast } from "react-hot-toast"
import { api } from "../../lib/axios_instance"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useAuthStore } from "@/store/useAuthStore"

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
  const logOutUser = async () => {
    try {
      await api.post("auth/sign-out")
      logOut()
      window.location.reload()
    } catch (error) {
      console.log("Error in the logOut store", error)
      toast.error("Failed to logout!")
    } finally {
      toast.success("Succsefully logedout!")
    }
  }
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            // defaultOpen={item.isActive}
            render={<SidebarMenuItem />}
          >
            <SidebarMenuButton
              tooltip={item.title}
              render={<a href={item.url} />}
            >
              {item.icon}
              <span>{item.title}</span>
            </SidebarMenuButton>
          </Collapsible>
        ))}
        <Button
          onClick={() => {
            logOutUser()
          }}
        >
          <LogOutIcon />
          Log out
        </Button>
      </SidebarMenu>
    </SidebarGroup>
  )
}
