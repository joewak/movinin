# Claude Code Development Guidelines for Movinin

This document captures key learnings and best practices to avoid common issues when working on the Movinin project.

## Project Structure

```
movinin/
├── frontend/          # React + TypeScript frontend
├── backend/           # Node.js + Express + MongoDB backend  
├── admin/            # Admin panel (React + TypeScript)
├── mobile/           # React Native mobile app
└── packages/         # Shared packages
```

## Linting and Code Quality

### Common ESLint Issues to Avoid

1. **Unused Variables and Imports**
   ```typescript
   // ❌ Avoid
   import { useState, useEffect } from 'react'
   import { Button } from '@mui/material'
   
   const Component = () => {
     const [count, setCount] = useState(0) // count never used
     // Button never used
   }
   
   // ✅ Correct
   import { useEffect } from 'react'
   
   const Component = () => {
     useEffect(() => {
       // logic here
     }, [])
   }
   ```

2. **React Hook Dependencies**
   ```typescript
   // ❌ Avoid - missing dependencies
   useEffect(() => {
     fetchData(userId)
   }, []) // userId missing from deps
   
   // ✅ Correct
   useEffect(() => {
     fetchData(userId)
   }, [userId])
   
   // ✅ For callback functions, use useCallback
   const fetchData = useCallback(async () => {
     // logic
   }, [userId])
   ```

3. **Unescaped HTML Entities**
   ```typescript
   // ❌ Avoid
   <span>Don't forget to verify</span>
   
   // ✅ Correct
   <span>Don&apos;t forget to verify</span>
   ```

4. **Curly Braces for Single Statements**
   ```typescript
   // ❌ Avoid
   if (condition) return
   
   // ✅ Correct
   if (condition) {
     return
   }
   ```

5. **Padded Blocks**
   ```typescript
   // ❌ Avoid
   if (condition) {
   
     doSomething()
   
   }
   
   // ✅ Correct
   if (condition) {
     doSomething()
   }
   ```

### Pre-Development Checklist

1. **Always run lint before committing:**
   ```bash
   npm run lint
   ```

2. **Fix lint issues immediately:**
   ```bash
   npm run lint -- --fix  # Auto-fix what's possible
   ```

3. **Run build to catch TypeScript errors:**
   ```bash
   npm run build
   ```

## Development Workflow

### Backend Development

1. **Adding New API Endpoints:**
   - Add route definition to `backend/src/config/*Routes.config.ts`
   - Implement controller function in `backend/src/controllers/*Controller.ts`
   - Add route handler in `backend/src/routes/*Routes.ts`
   - Add corresponding frontend service method

2. **Database Models:**
   - Models are in `backend/src/models/`
   - Use proper TypeScript interfaces from `:movinin-types`

### Frontend Development

1. **Component Structure:**
   ```typescript
   // Standard component template
   import React, { useState, useEffect, useCallback } from 'react'
   import { useNavigate } from 'react-router-dom'
   import * as UserService from '@/services/UserService'
   
   const ComponentName = () => {
     const navigate = useNavigate()
     
     // State declarations
     const [loading, setLoading] = useState(false)
     
     // useCallback for functions used in useEffect deps
     const handleAction = useCallback(async () => {
       // implementation
     }, [/* dependencies */])
     
     // useEffect with proper dependencies
     useEffect(() => {
       handleAction()
     }, [handleAction])
     
     return (
       // JSX here
     )
   }
   
   export default ComponentName
   ```

2. **Navigation with State:**
   ```typescript
   // Pass data between routes
   navigate('/target-route', { state: { email, password } })
   
   // Receive data
   const location = useLocation()
   const state = location.state as { email?: string, password?: string }
   ```

3. **Component Lifecycle:**
   - Always check if user context is needed before importing
   - Remove unused context imports
   - Use proper TypeScript types for props and state

## Architecture Patterns

### Email Verification Flow (Example Implementation)

This project implements a modern email verification system with:

1. **Automatic Polling:** Frontend polls API every 3 seconds to detect verification
2. **Graceful Redirects:** Users can browse public pages while unverified
3. **Smart Notifications:** Contextual banners remind users to verify
4. **Seamless UX:** Auto-signin and redirect when verification completes

**Key Files:**
- `frontend/src/pages/EmailValidation.tsx` - Polling verification page
- `frontend/src/components/Layout.tsx` - Redirect logic and notifications
- `backend/src/controllers/userController.ts` - Verification status API

### Common Patterns

1. **API Service Pattern:**
   ```typescript
   // services/UserService.ts
   export const checkVerificationStatus = (email: string): Promise<number> =>
     axiosInstance
       .get(`/api/check-verification-status/${encodeURIComponent(email)}`)
       .then((res) => res.status)
   ```

2. **Route Protection:**
   ```typescript
   // Allow unverified users to access public pages only
   const allowedPagesForUnverified = ['/', '/search', '/about']
   
   if (user && !user.verified && !allowedPagesForUnverified.includes(pathname)) {
     navigate('/email-validation', { state: { email: user.email } })
   }
   ```

## Testing

### Build Commands
```bash
# Frontend
cd frontend && npm run build

# Backend  
cd backend && npm run build

# Run both
npm run build  # from root if configured
```

### Lint Commands
```bash
# Frontend
cd frontend && npm run lint

# Backend
cd backend && npm run lint
```

## Git Workflow

### Branch Naming
- Feature branches: `feature/description-of-feature`
- Bug fixes: `fix/description-of-fix`
- Example: `feature/email-validation-polling`

### Commit Messages
Follow conventional commits:
```
feat: implement email validation polling and auto-redirect

- Add new EmailValidation page with automatic polling
- Create API endpoint to check user verification status
- Modify signup flow to redirect to validation page
- Update Layout component redirect logic
- Add notification banner for unverified users
```

## Common Gotchas

1. **React Router Navigation:**
   - Always check current pathname before redirecting to avoid loops
   - Use `window.location.pathname` for current route checks

2. **TypeScript Imports:**
   - Use `':movinin-types'` for shared types
   - Use `'@/'` path alias for frontend imports

3. **MUI Components:**
   - Import only needed components to avoid bundle bloat
   - Use `sx` prop for styling instead of `style`

4. **State Management:**
   - Use UserContext for authentication state
   - Pass data via navigation state for route-to-route communication

5. **API Error Handling:**
   - Always wrap API calls in try-catch
   - Use appropriate status codes (200, 204, 404)
   - Graceful degradation for network errors

## Performance Considerations

1. **useCallback for Event Handlers:**
   - Use when function is passed as prop or used in useEffect deps

2. **Polling Best Practices:**
   - Set reasonable intervals (3-5 seconds)
   - Implement timeout limits (10 minutes max)
   - Clear intervals on component unmount

3. **Component Optimization:**
   - Lazy load pages with React.lazy()
   - Use Suspense for loading states

## Last Updated
2025-01-13 - Email validation polling implementation session