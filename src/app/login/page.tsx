'use client'

import { useActionState } from 'react'
import { login } from './action'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  // state will hold the error message if login fails
  // pending will be true while the server is thinking
  const [state, formAction, pending] = useActionState(login, null)

  return (
    <div className="flex h-screen w-full items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl text-center">KindNet Login</CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access your social hub.
          </CardDescription>
        </CardHeader>
        {/* The Action is placed on the form tag */}
        <form action={formAction}>
          <CardContent className="grid gap-4">
            {state?.error && (
              <p className="text-sm font-medium text-destructive text-center bg-destructive/10 p-2 rounded">
                {state.error}
              </p>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                name="email" // Important: name must match formData.get('email')
                id="email" 
                type="email" 
                placeholder="name@student.usm.my" 
                required 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                name="password" // Important: name must match formData.get('password')
                id="password" 
                type="password" 
                required 
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit" disabled={pending}>
              {pending ? "Signing in..." : "Sign in"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}