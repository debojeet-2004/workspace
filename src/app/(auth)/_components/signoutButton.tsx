'use client'
import React from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth-client'
import { toast } from '@/components/ui/toast'


export default function SignoutButton() {

  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.add({
              type: "success",
              description: "Successfully signed out!",
            });
            router.push('/login');
          },
        },
      });
    } catch (error) {
      toast.add({
        type: "error",
        description: "Failed to sign out. Please try again.",
      });
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <Button 
      onClick={handleSignOut}
      variant="destructive"
      disabled={isLoading}
    >
      {isLoading ? 'Signing out...' : 'Sign Out'}
    </Button>
  )
}