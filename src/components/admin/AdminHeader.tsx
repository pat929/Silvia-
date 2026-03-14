"use client"

import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/Button"

interface AdminHeaderProps {
  userName: string
  title?: string
}

export function AdminHeader({ userName, title }: AdminHeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold text-gray-900">{title ?? "Admin"}</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          Welcome, <span className="font-medium">{userName}</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          Sign out
        </Button>
      </div>
    </header>
  )
}
