import { BsWhatsapp } from "react-icons/bs"
import { toast } from "react-hot-toast"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/useAuthStore"

interface ContactLandlordProps {
  landlordNumber: string | null
  landlordName: string
  propertyAddress: string
}

export function ContactLandlord({
  landlordNumber,
  landlordName,
  propertyAddress,
}: ContactLandlordProps) {
  const authUser = useAuthStore((state) => state.authUser)

  const handleContactLandlord = () => {
    if (!landlordNumber) {
      toast.error("The landlord hasn't provided a contact number.")
      return
    }

    // Convert South African numbers to international format.
    let phoneNumber = landlordNumber.replace(/\D/g, "")

    if (phoneNumber.startsWith("0")) {
      phoneNumber = `27${phoneNumber.slice(1)}`
    }

    const message = authUser?.username
      ? `Hi, this is ${authUser.username}. I saw your property at ${propertyAddress} on StayIn and I'm interested in it. Is it still available?`
      : `Hi, I saw your property at ${propertyAddress} on StayIn and I'm interested in it. Is it still available?`

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`

    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={handleContactLandlord}
      disabled={!landlordNumber}
    >
      Contact {landlordName} <BsWhatsapp className="ml-2" />
    </Button>
  )
}
