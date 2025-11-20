export interface Business {
  id: string
  userId: string
  businessName: string
  businessEmail?: string
  businessWebsite?: string
  subscriptionTier: 'free' | 'starter' | 'professional' | 'enterprise'
  subscriptionStatus: 'active' | 'cancelled' | 'expired'
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  revenueSharePercentage: number
  createdAt: string
  updatedAt: string
}

export interface ReferralProgram {
  id: string
  businessId: string
  userId: string
  programName: string
  programDescription?: string
  rewardType: 'cash' | 'discount' | 'credit' | 'custom'
  rewardValue: number
  rewardCurrency: string
  referrerReward?: number
  refereeReward?: number
  isActive: string
  totalReferrals: number
  totalRewardsDistributed: number
  createdAt: string
  updatedAt: string
}

export interface Referral {
  id: string
  programId: string
  businessId: string
  userId: string
  referrerName: string
  referrerEmail: string
  refereeName?: string
  refereeEmail?: string
  referralCode: string
  referralLink: string
  status: 'pending' | 'converted' | 'rejected'
  conversionDate?: string
  rewardStatus: 'pending' | 'approved' | 'distributed' | 'rejected'
  rewardAmount?: number
  createdAt: string
  updatedAt: string
}

export interface Reward {
  id: string
  referralId: string
  programId: string
  businessId: string
  userId: string
  recipientName: string
  recipientEmail: string
  recipientType: 'referrer' | 'referee'
  rewardAmount: number
  rewardCurrency: string
  status: 'pending' | 'approved' | 'distributed' | 'rejected'
  distributedAt?: string
  createdAt: string
  updatedAt: string
}
