import React, { useState, useEffect, useCallback } from 'react'
import {
  Button,
  Paper,
  CircularProgress,
  Box,
  Typography
} from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import * as UserService from '@/services/UserService'
import Layout from '@/components/Layout'
import { strings as commonStrings } from '@/lang/common'
import { strings as mStrings } from '@/lang/master'
import { useUserContext, UserContextType } from '@/context/UserContext'
import * as helper from '@/utils/helper'
import Footer from '@/components/Footer'

import '@/assets/css/activate.css'

const EmailValidation = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser, setUserLoaded } = useUserContext() as UserContextType
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [polling, setPolling] = useState(false)

  const handleResend = async () => {
    try {
      const status = await UserService.resend(email, false)

      if (status === 200) {
        helper.info(mStrings.VALIDATION_EMAIL_SENT)
      } else {
        helper.error(mStrings.VALIDATION_EMAIL_ERROR)
      }
    } catch (err) {
      helper.error(err)
    }
  }

  const checkActivationStatus = useCallback(async () => {
    try {
      const status = await UserService.checkVerificationStatus(email)
      
      if (status === 200) {
        // User is verified, sign them in automatically
        if (password) {
          try {
            const signInResult = await UserService.signin({ email, password })
            
            if (signInResult.status === 200) {
              const user = await UserService.getUser(signInResult.data._id)
              setUser(user)
              setUserLoaded(true)
            }
          } catch (err) {
            // If sign-in fails, still redirect but user won't be logged in
            console.warn('Auto sign-in failed after verification:', err)
          }
        }
        
        navigate('/')
        return true
      }
      
      return false
    } catch {
      // Continue polling on error
      return false
    }
  }, [email, password, navigate, setUser, setUserLoaded])

  const startPolling = useCallback(async () => {
    setPolling(true)
    
    // Check immediately
    const isVerified = await checkActivationStatus()
    if (isVerified) {
      return
    }

    // Then poll every 3 seconds
    const interval = setInterval(async () => {
      const isVerified = await checkActivationStatus()
      if (isVerified) {
        clearInterval(interval)
        setPolling(false)
      }
    }, 3000)

    // Stop polling after 10 minutes
    setTimeout(() => {
      clearInterval(interval)
      setPolling(false)
    }, 600000)
  }, [checkActivationStatus])

  useEffect(() => {
    const onLoad = () => {
      const state = location.state as { email?: string, password?: string }
      
      if (state?.email) {
        setEmail(state.email)
        if (state.password) {
          setPassword(state.password)
        }
        setVisible(true)
        setLoading(false)
        // Start polling for activation
        startPolling()
      } else {
        // No email provided, redirect to signup
        navigate('/sign-up')
      }
    }

    onLoad()
  }, [location.state, navigate, startPolling])

  return (
    <Layout strict={false}>
      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      )}
      
      {visible && (
        <>
          <div className="activate">
            <Paper className="activate-form" elevation={10}>
              <h1>{commonStrings.EMAIL_VALIDATION}</h1>
              <div className="activate-form-content">
                <Typography variant="body1" sx={{ mb: 3, textAlign: 'center' }}>
                  A validation email has been sent to <strong>{email}</strong>. Please check your mailbox and validate your account by clicking the link in the email. It will expire after one day. If you didn&apos;t receive the validation email click on resend.
                </Typography>
                
                {polling && (
                  <Box display="flex" alignItems="center" justifyContent="center" sx={{ mb: 2 }}>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      Checking activation status...
                    </Typography>
                  </Box>
                )}
                
                <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
                  <Button 
                    type="button" 
                    variant="contained" 
                    className="btn-primary" 
                    onClick={handleResend}
                  >
                    {mStrings.RESEND}
                  </Button>
                  
                  <Button 
                    variant="outlined" 
                    color="primary" 
                    onClick={() => navigate('/')}
                  >
                    {commonStrings.GO_TO_HOME}
                  </Button>
                </Box>
              </div>
            </Paper>
          </div>

          <Footer />
        </>
      )}
    </Layout>
  )
}

export default EmailValidation