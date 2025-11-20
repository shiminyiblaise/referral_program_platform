import { createClient } from '@blinkdotnew/sdk'

export const blink = createClient({
  projectId: 'referral-program-saas-platform-4vlbg5f7',
  authRequired: false,
  auth: {
    mode: 'managed'
  }
})
