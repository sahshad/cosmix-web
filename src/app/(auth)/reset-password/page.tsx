"use client"

import React, { Suspense, useState } from "react"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { Link, useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { CheckCircle2, XCircle } from "lucide-react"
import { PasswordInput } from "@/components/shared"
import { useResetPassword } from "@/features/auth/hooks/useAuth"
import { AuthThemeToggle, AuthBackgroundBlobs, AuthLogo, AuthStatusPanel } from "@/features/auth/components"
import { toast } from "sonner"
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage"

function ResetPasswordForm() {
  const t = useTranslations("auth")
  const getApiErrorMessage = useApiErrorMessage()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const router = useRouter()

  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [reset, setReset] = useState(false)
  const resetPasswordMutation = useResetPassword()

  const passwordsMatch = newPassword.length === 0 || newPassword === confirmPassword

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error(t("resetPassword.mismatchToast"))
      return
    }

    resetPasswordMutation.mutate(
      {
        token,
        newPassword,
      },
      {
        onSuccess: () => {
          setReset(true)
        },
        onError: (error: unknown) => {
          toast.error(getApiErrorMessage(error))
        },
      }
    )
  }

  return (
    <main className="h-dvh w-full flex bg-background overflow-hidden relative selection:bg-vivid-blue/30">
      <div className="w-full h-full flex flex-col justify-center bg-background relative z-10 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

        <AuthBackgroundBlobs />
        <AuthThemeToggle />

        <div className="w-full max-w-110 m-auto flex flex-col p-10 lg:px-8 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">

          <AuthLogo />

          {reset ? (
            <AuthStatusPanel
              icon={CheckCircle2}
              tone="success"
              title={t("resetPassword.successTitle")}
              description={t("resetPassword.successDescription")}
            >
              <Button
                variant="brand"
                className="mt-8 w-full h-12 rounded-xl text-[15px] font-bold transition-all shadow-lg shadow-vivid-blue/20 hover:shadow-xl hover:shadow-vivid-blue/30 hover:-translate-y-0.5"
                onClick={() => router.replace("/login")}
              >
                {t("common.continueToLogin")}
              </Button>
            </AuthStatusPanel>
          ) : !token ? (
            <AuthStatusPanel
              icon={XCircle}
              tone="error"
              title={t("resetPassword.invalidTitle")}
              description={t("resetPassword.invalidDescription")}
            >
              <Link href="/forgot-password" className="mt-8 text-[14px] font-black text-vivid-blue hover:underline">
                {t("resetPassword.requestNewLink")}
              </Link>
            </AuthStatusPanel>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="font-bold text-[26px] text-foreground tracking-tight mb-2">{t("resetPassword.title")}</h2>
                <p className="text-muted-foreground font-medium text-[15px]">
                  {t("resetPassword.description")}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="newPassword" className="text-[13px] font-bold text-foreground pl-1">
                    {t("resetPassword.newPassword")}
                  </Label>
                  <PasswordInput
                    id="newPassword"
                    placeholder={t("resetPassword.newPasswordPlaceholder")}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    maxLength={64}
                    className="h-12 rounded-xl bg-secondary/30 border border-border hover:border-vivid-blue/50 focus:border-vivid-blue focus:bg-background transition-all text-[15px] px-4 shadow-none"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-[13px] font-bold text-foreground pl-1">
                    {t("resetPassword.confirmPassword")}
                  </Label>
                  <PasswordInput
                    id="confirmPassword"
                    placeholder={t("resetPassword.confirmPasswordPlaceholder")}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-12 rounded-xl bg-secondary/30 border border-border hover:border-vivid-blue/50 focus:border-vivid-blue focus:bg-background transition-all text-[15px] px-4 shadow-none"
                    required
                  />
                  {!passwordsMatch && (
                    <p className="text-[12px] font-bold text-destructive pl-1 pt-1">{t("resetPassword.mismatchInline")}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="brand"
                  loading={resetPasswordMutation.isPending}
                  loadingText={t("resetPassword.resetting")}
                  disabled={!passwordsMatch}
                  className="w-full h-12 rounded-xl text-[15px] font-bold transition-all mt-6 shadow-lg shadow-vivid-blue/20 hover:shadow-xl hover:shadow-vivid-blue/30 hover:-translate-y-0.5"
                >
                  {t("resetPassword.submit")}
                </Button>
              </form>
            </>
          )}

          {!reset && (
            <Link
              href="/login"
              className="mt-8 text-center text-[14px] font-bold text-muted-foreground hover:text-vivid-blue transition-colors"
            >
              {t("common.backToLogin")}
            </Link>
          )}

        </div>
      </div>
    </main>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  )
}
