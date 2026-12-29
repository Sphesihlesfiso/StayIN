import { Copy, Link, Share2 } from "lucide-react"

import { BsWhatsapp, BsTelegram, BsFacebook } from "react-icons/bs"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Button } from "@/components/ui/button"
import { toast } from "react-hot-toast"

interface SharePropertyProps {
  propertyId: string
  propertyTitle: string
  propertyAddress: string
  monthlyRent: number
}

export function ShareProperty({
  propertyId,
  propertyTitle,
  propertyAddress,
  monthlyRent,
}: SharePropertyProps) {
  const propertyUrl = `${window.location.origin}/properties/${propertyId}`

  const shareMessage = `Check out ${propertyTitle} on StayIn!\n\n📍 ${propertyAddress}\n💰 R${monthlyRent.toLocaleString("en-ZA")} per month.\n\nView property: ${propertyUrl}`

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(propertyUrl)}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleTelegramShare = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(propertyUrl)}&text=${encodeURIComponent(shareMessage)}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(propertyUrl)
      toast.success("Property link copied!")
    } catch {
      toast.error("Unable to copy property link.")
    }
  }

  const handleNativeShare = async () => {
    if (!navigator.share) {
      toast.error("Sharing is not supported on this device.")
      return
    }

    try {
      await navigator.share({
        title: propertyTitle,
        text: shareMessage,
        url: propertyUrl,
      })
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        toast.error("Unable to share property.")
      }
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        }
      ></DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        {/* Keep your existing DropdownMenuGroups here */}
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Share this property</DropdownMenuLabel>

            <DropdownMenuItem onClick={handleWhatsAppShare}>
              <BsWhatsapp className="mr-2 text-green-600" />
              WhatsApp
            </DropdownMenuItem>

            <DropdownMenuItem onClick={handleFacebookShare}>
              <BsFacebook className="mr-2 text-blue-600" />
              Facebook
            </DropdownMenuItem>

            <DropdownMenuItem onClick={handleTelegramShare}>
              <BsTelegram className="mr-2 text-sky-500" />
              Telegram
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleCopyLink}>
              <Copy className="mr-2" />
              Copy link
            </DropdownMenuItem>

            <DropdownMenuItem onClick={handleNativeShare}>
              <Link className="mr-2" />
              More sharing options
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
