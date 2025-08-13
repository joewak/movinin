import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Paper, Button, CircularProgress } from '@mui/material'
import * as movininTypes from ':movinin-types'
import { strings as commonStrings } from '@/lang/common'
import * as UserService from '@/services/UserService'
import { useUserContext, UserContextType } from '@/context/UserContext'
import Layout from '@/components/Layout'
import * as helper from '@/utils/helper'

import '@/assets/css/signup.css'

const EmailValidation = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser, setUserLoaded } = useUserContext() as UserContextType

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)
  const [pollTimeoutCount, setPollTimeoutCount] = useState(0)
  const [visible, setVisible] = useState(false)
  
  const maxPollTimeout = 200 // 10 minutes (200 * 3 seconds)

  const state = location.state as { email?: string, password?: string }

  const checkVerification = useCallback(async () => {
    if (!email || checking) {
      return
    }

    setChecking(true)
    try {
      const status = await UserService.checkVerificationStatus(email)
      if (status === 200) {
        // User is verified, try to sign them in if we have password
        if (state?.password) {
          try {
            const signInResult = await UserService.signin({
              email,
              password: state.password,
            })

            if (signInResult.status === 200) {
              const user = await UserService.getUser(signInResult.data._id)
              setUser(user)
              setUserLoaded(true)
              navigate('/')
              return
            }
          } catch (signInErr) {
            console.error('Auto sign-in failed:', signInErr)
          }
        }
        
        // Just redirect to sign-in if auto sign-in failed or no password
        navigate('/sign-in')
        return
      }
    } catch (err) {
      console.error('Verification check failed:', err)
    } finally {
      setChecking(false)
    }
  }, [email, checking, state, setUser, setUserLoaded, navigate])

  useEffect(() => {
    if (!state?.email) {
      navigate('/sign-in')
      return
    }

    setEmail(state.email)
    setLoading(false)
    setVisible(true)
  }, [state, navigate])

  // Polling effect
  useEffect(() => {
    if (!email || !visible || pollTimeoutCount >= maxPollTimeout) {
      return
    }

    const interval = setInterval(() => {
      checkVerification()
      setPollTimeoutCount((prev) => prev + 1)
    }, 3000) // Poll every 3 seconds

    return () => clearInterval(interval)
  }, [email, visible, pollTimeoutCount, checkVerification, maxPollTimeout])

  const handleResend = async () => {
    try {
      const status = await UserService.resendLink({ email })
      if (status === 200) {
        helper.info('Verification email sent. Please check your inbox.')
      } else {
        helper.error(null, 'Failed to send verification email. Please try again.')
      }
    } catch (err) {
      helper.error(err, 'Failed to send verification email. Please try again.')
    }
  }

  const onLoad = (user?: movininTypes.User) => {
    if (user && user.verified) {
      navigate('/')
    }
  }

  return (
    <Layout strict={false} onLoad={onLoad}>
      {visible && (
        <div className="signup">
          <Paper className="signup-form" elevation={10}>
            <h1 className="signup-form-title">Email Verification Required</h1>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p>We&apos;ve sent a verification email to:</p>
              <p style={{ fontWeight: 'bold', margin: '10px 0' }}>{email}</p>
              <p>Please check your email and click the verification link to activate your account.</p>
              
              <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {checking && <CircularProgress size={20} style={{ marginRight: '10px' }} />}
                <span>Checking verification status...</span>
              </div>

              <div style={{ margin: '20px 0' }}>
                <Button 
                  variant="contained" 
                  onClick={handleResend}
                  style={{ marginRight: '10px' }}
                  disabled={checking}
                >
                  Resend Email
                </Button>
                <Button 
                  variant="outlined" 
                  onClick={() => navigate('/sign-in')}
                  disabled={checking}
                >
                  Back to Sign In
                </Button>
              </div>

              {pollTimeoutCount >= maxPollTimeout && (
                <p style={{ color: 'orange', marginTop: '20px' }}>
                  Automatic checking has stopped. Please manually refresh the page or click the verification link in your email.
                </p>
              )}
            </div>
          </Paper>
        </div>
      )}
      {loading && <div>{commonStrings.PLEASE_WAIT}</div>}
    </Layout>
  )
}

export default EmailValidation