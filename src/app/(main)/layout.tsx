"use client"

import { AppSidebar } from "@/components/layout/sidebar"
import { MobileHeader } from "@/components/layout/mobile-header"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { CenteredLoader } from "@/components/shared"
import { useCurrentUser } from "@/features/auth/hooks/useAuth"
import { useAuthStore } from "@/features/auth/store"
import { useRealtimeEvents } from "@/features/realtime/hooks/useRealtime"
import { getLocaleDirection, isAppLocale } from "@/i18n/config"
import { setLocaleAction } from "@/actions/locale"
import { useRouter } from "@/i18n/navigation"
import { useLocale } from "next-intl"
import { toast } from "sonner"
import { useEffect, useRef } from "react"
import type { RealtimeNotification } from "@/features/realtime/types"

export default function MainLayout({ children }: { children: React.ReactNode }) {
  useRealtimeEvents({
    onNotification: (notification: RealtimeNotification) => {
      toast(notification.title, {
        description: notification.body || undefined,
      })
    },
  })

  const { isLoading, data: user } = useCurrentUser()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  // const setUser = useAuthStore((state) => state.setUser)
  const setIsAuthenticated = useAuthStore((state) => state.setIsAuthenticated)
  const locale = useLocale()
  const router = useRouter()
  const syncedUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (user) {
      // setUser(user)
      setIsAuthenticated(true)
    }
  }, [user, setIsAuthenticated])

  useEffect(() => {
    if (!user || syncedUserIdRef.current === user.id) return

    syncedUserIdRef.current = user.id
    const preferred = user.preferredLocale
    if (!preferred || !isAppLocale(preferred) || preferred === locale) return

    void (async () => {
      const updated = await setLocaleAction(preferred)
      if (!updated) return

      document.documentElement.lang = preferred
      document.documentElement.dir = getLocaleDirection(preferred)
      router.refresh()
    })()
  }, [user, locale, router])

  if (!isAuthenticated && isLoading) {
    return <CenteredLoader className="h-screen items-center" size="2xl" spinnerClassName="text-vivid-blue" />
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset className="flex flex-col flex-1 relative min-h-screen">
        <MobileHeader />
        <main className="flex-1 p-0">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
