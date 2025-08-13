import React, { useEffect, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button } from '@mui/material'
import * as movininTypes from ':movinin-types'
import * as UserService from '@/services/UserService'
import { useAnalytics } from '@/utils/useAnalytics'
import { useUserContext, UserContextType } from '@/context/UserContext'
import Unauthorized from '@/components/Unauthorized'

interface LayoutProps {
  strict?: boolean
  children: ReactNode
  onLoad?: (user?: movininTypes.User) => void
}

const Layout = ({
  strict,
  children,
  onLoad
}: LayoutProps) => {
  useAnalytics()
  const navigate = useNavigate()

  const { user, userLoaded, unauthorized } = useUserContext() as UserContextType

  useEffect(() => {
    const currentUser = UserService.getCurrentUser()

    if (!currentUser && strict) {
      UserService.signout(true, false)
    } else if (userLoaded) {
      // Define pages that unverified users can access
      const allowedPagesForUnverified = [
        '/',
        '/email-validation',
        '/sign-out',
        '/search',
        '/property',
        '/agencies',
        '/destinations',
        '/about',
        '/contact',
        '/tos',
        '/privacy',
        '/cookie-policy'
      ]

      // If user is logged in but not verified, only redirect if they're trying to access restricted pages
      if (user && !user.verified && !allowedPagesForUnverified.includes(window.location.pathname)) {
        navigate('/email-validation', { state: { email: user.email } })
        return
      }

      if (onLoad) {
        onLoad(user || undefined)
      }
    }
  }, [user, userLoaded, strict, navigate]) // eslint-disable-line react-hooks/exhaustive-deps


  return (
    <>
      {
        !(unauthorized && strict) && (
          <div className="content">
            {/* Show verification banner for unverified users on allowed pages */}
            {user && !user.verified && window.location.pathname !== '/email-validation' && (
              <Alert 
                severity="warning" 
                sx={{ mb: 2 }}
                action={
                  <Button 
                    color="inherit" 
                    size="small" 
                    onClick={() => navigate('/email-validation', { state: { email: user.email } })}
                  >
                    Verify Email
                  </Button>
                }
              >
                Please verify your email address ({user.email}) to access all features. Check your inbox for the verification email.
              </Alert>
            )}
            {children}
          </div>
        )
      }
      {unauthorized && strict && <Unauthorized />}
    </>
  )
}

export default Layout
