import { propertyFormSchema } from "../../../../shared/schema/property.schema"
import { z } from "zod"

export type PropertyFormValues = z.infer<typeof propertyFormSchema>
export interface PropertyImageUpload {
  file: File
  caption: string
}
