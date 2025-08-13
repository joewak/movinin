import React, { useState, useEffect, ReactNode, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Alert, AlertTitle } from '@mui/material'
import * as movininTypes from ':movinin-types'
import { strings } from '@/lang/master'
import * as UserService from '@/services/UserService'
import * as helper from '@/utils/helper'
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
  const location = useLocation()
  const { user, userLoaded, unauthorized, setUser, setUserLoaded } = useUserContext() as UserContextType
  const [loading, setLoading] = useState(true)
  const [pollTimeoutCount, setPollTimeoutCount] = useState(0)

  const maxPollTimeout = 200 // 10 minutes (200 * 3 seconds)

  // Define public pages that unverified users can access
  const publicPages = [
    '/',
    '/search',
    '/property',
    '/agencies',
    '/destinations',
    '/about',
    '/contact',
    '/tos',
    '/privacy',
    '/cookie-policy',
    '/sign-in',
    '/sign-up',
    '/activate',
    '/forgot-password',
    '/reset-password'
  ]

  const isPublicPage = publicPages.includes(location.pathname)

  const checkVerification = useCallback(async () => {
    if (!user?.email || user.verified || pollTimeoutCount >= maxPollTimeout) {
      return
    }

    try {
      const status = await UserService.checkVerificationStatus(user.email)
      if (status === 200) {
        // User is now verified, update the user context
        const updatedUser = await UserService.getUser(user._id)
        if (updatedUser) {
          setUser(updatedUser)
          setUserLoaded(true)
        }
      }
    } catch (err) {
      console.error('Verification check failed:', err)
    }
  }, [user, pollTimeoutCount, maxPollTimeout, setUser, setUserLoaded])

  useEffect(() => {
    const currentUser = UserService.getCurrentUser()

    if (!currentUser && strict) {
      UserService.signout(true, false)
    } else if (userLoaded) {
      setLoading(false)

      // Check if unverified user is trying to access restricted page
      if (user && !user.verified && !isPublicPage) {
        navigate('/')
        return
      }

      if (onLoad) {
        onLoad(user || undefined)
      }
    }
  }, [user, userLoaded, strict, isPublicPage, navigate]) // eslint-disable-line react-hooks/exhaustive-deps

  // Polling effect for unverified users on public pages
  useEffect(() => {
    if (!user || user.verified || !isPublicPage || loading || pollTimeoutCount >= maxPollTimeout) {
      return
    }

    const interval = setInterval(() => {
      checkVerification()
      setPollTimeoutCount((prev) => prev + 1)
    }, 3000) // Poll every 3 seconds

    return () => clearInterval(interval)
  }, [user, isPublicPage, loading, pollTimeoutCount, checkVerification, maxPollTimeout])

  const showVerificationBanner = user && !user.verified && isPublicPage && !loading

  return (
    <>
      {!(unauthorized && strict) && (
        <>
          {showVerificationBanner && (
            <Alert 
              severity="warning" 
              style={{ 
                margin: 0, 
                borderRadius: 0
              }}
            >
              <AlertTitle style={{ margin: 0 }}>Email Verification Required</AlertTitle>
              Please verify your email address: <strong>{user?.email}</strong>
            </Alert>
          )}
          <div className="content">{children}</div>
        </>
      )}
      {unauthorized && strict && <Unauthorized />}
    </>
  )
}

export default Layout
