import { createFileRoute } from "@tanstack/react-router"
import { MessageStudio } from "@/components/studio/message-studio"
import { StudioSendSheet } from "@/components/studio/send-sheet"
import { useSocket } from "@/lib/hooks/use-socket"
import { validateMessage } from "@/lib/studio/messages"

export const Route = createFileRoute("/studio_/messages")({ component: DashboardMessageStudio })

function DashboardMessageStudio() {
  const { ask } = useSocket()
  return <MessageStudio renderSend={({ open, onOpenChange, valid, content }) =>
    <StudioSendSheet open={open} onOpenChange={onOpenChange} valid={valid} interactive onSend={async to => {
      const current = validateMessage(content)
      if (!valid || !current.valid || !current.content) throw new Error("Finish the highlighted fields before sending.")
      return ask("sendInteractive", { to, content: current.content })
    }} />
  } />
}
