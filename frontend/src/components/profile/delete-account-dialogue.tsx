import { useState } from "react"
import { AlertTriangle, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { api } from "@/lib/axios_instance"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"
import { useAuthStore } from "@/store/useAuthStore"

export function DeleteAccountDialog() {
  const [confirmText, setConfirmText] = useState("")
  const navigate = useNavigate()
  const { setAuthUser } = useAuthStore()

  const handleDelete = async () => {
    try {
      await api.delete("users/me")
      setAuthUser(null)
      toast.success("Successfully deleted account")
      navigate("/")
    } catch (error) {
      toast.error("Failed to delete  deleted account")
      console.error(error)
    }

    // We'll connect this to the backend later.
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="destructive">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete My Account
          </Button>
        }
      />

      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="text-destructive" />
          </div>

          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>

          <AlertDialogDescription>
            This action will permanently delete your StayIn account. You may
            lose access to your account and associated information. This cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2">
          <p className="text-sm">
            Type <strong>DELETE</strong> to confirm.
          </p>

          <input
            value={confirmText}
            onChange={(event) => setConfirmText(event.target.value)}
            placeholder="Type DELETE"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setConfirmText("")}>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={confirmText !== "DELETE"}
            onClick={handleDelete}
            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
          >
            Delete Account
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
