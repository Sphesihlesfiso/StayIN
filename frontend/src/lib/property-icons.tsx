import {
  Wifi,
  Waves,
  CarFront,
  ShieldCheck,
  WashingMachine,
  Dumbbell,
  Tv,
  Wind,
  Utensils,
  Refrigerator,
  BedDouble,
  ShowerHead,
  Trees,
  Flame,
  PawPrint,
  CigaretteOff,
  VolumeX,
  Users,
  Clock,
  Sparkles,
  Home,
  Lock,
  Cigarette,
  Music,
  PartyPopper,
  UserCheck,
  Ban,
  type LucideIcon,
} from "lucide-react"

const amenityIcons: Record<string, LucideIcon> = {
  wifi: Wifi,
  internet: Wifi,
  pool: Waves,
  swimming_pool: Waves,
  parking: CarFront,
  security: ShieldCheck,
  laundry: WashingMachine,
  gym: Dumbbell,
  television: Tv,
  tv: Tv,
  air_conditioning: Wind,
  kitchen: Utensils,
  fridge: Refrigerator,
  refrigerator: Refrigerator,
  furnished: BedDouble,
  bathroom: ShowerHead,
  garden: Trees,
  braai: Flame,
  barbecue: Flame,
}

const ruleIcons: Record<string, LucideIcon> = {
  no_pets: PawPrint,
  pets_allowed: PawPrint,
  no_smoking: CigaretteOff,
  smoking_allowed: Cigarette,
  no_noise: VolumeX,
  quiet_hours: Clock,
  no_parties: PartyPopper,
  parties_allowed: PartyPopper,
  visitors_allowed: Users,
  no_visitors: UserCheck,
  keep_clean: Sparkles,
  cleanliness: Sparkles,
  lock_doors: Lock,
  respect_property: Home,
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_")

export const getAmenityIcon = (amenity: string): LucideIcon => {
  const key = normalize(amenity)
  return amenityIcons[key] ?? Sparkles
}

export const getRuleIcon = (rule: string): LucideIcon => {
  const key = normalize(rule)
  return ruleIcons[key] ?? ShieldCheck
}
