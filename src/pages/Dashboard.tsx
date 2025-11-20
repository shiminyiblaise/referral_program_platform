import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  Gift, 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from 'lucide-react'
import { blink } from '@/lib/blink'
import { Business, ReferralProgram, Referral, Reward } from '@/types'
import { Link } from 'react-router-dom'

export function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [business, setBusiness] = useState<Business | null>(null)
  const [programs, setPrograms] = useState<ReferralProgram[]>([])
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [rewards, setRewards] = useState<Reward[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user) {
        loadDashboardData(state.user.id)
      }
    })
    return unsubscribe
  }, [])

  const loadDashboardData = async (userId: string) => {
    try {
      // Load or create business
      const businesses = await blink.db.businesses.list<Business>({
        where: { userId }
      })

      let currentBusiness = businesses[0]
      if (!currentBusiness) {
        currentBusiness = await blink.db.businesses.create({
          id: `business_${Date.now()}`,
          userId,
          businessName: 'My Business',
          subscriptionTier: 'free',
          subscriptionStatus: 'active',
          revenueSharePercentage: 5.0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }) as Business
      }
      setBusiness(currentBusiness)

      // Load programs
      const programsList = await blink.db.referralPrograms.list<ReferralProgram>({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      })
      setPrograms(programsList)

      // Load referrals
      const referralsList = await blink.db.referrals.list<Referral>({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        limit: 50
      })
      setReferrals(referralsList)

      // Load rewards
      const rewardsList = await blink.db.rewards.list<Reward>({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        limit: 50
      })
      setRewards(rewardsList)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = {
    totalPrograms: programs.length,
    activePrograms: programs.filter(p => Number(p.isActive) > 0).length,
    totalReferrals: referrals.length,
    convertedReferrals: referrals.filter(r => r.status === 'converted').length,
    totalRewards: rewards.reduce((sum, r) => sum + r.rewardAmount, 0),
    pendingRewards: rewards.filter(r => r.status === 'pending').length,
  }

  const conversionRate = stats.totalReferrals > 0 
    ? ((stats.convertedReferrals / stats.totalReferrals) * 100).toFixed(1)
    : '0.0'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's what's happening with your referral programs.
          </p>
        </div>
        <Link to="/dashboard/programs/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Program
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Programs
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePrograms}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.totalPrograms} total programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Referrals
            </CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReferrals}</div>
            <div className="flex items-center text-xs mt-1">
              <ArrowUpRight className="w-3 h-3 text-green-500 mr-1" />
              <span className="text-green-500">{conversionRate}% conversion</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rewards Distributed
            </CardTitle>
            <Gift className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRewards.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.pendingRewards} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Platform Fee
            </CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(stats.totalRewards * (business?.revenueSharePercentage || 5) / 100).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {business?.revenueSharePercentage || 5}% of rewards
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Programs</CardTitle>
          </CardHeader>
          <CardContent>
            {programs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No programs yet</p>
                <Link to="/dashboard/programs/new">
                  <Button variant="outline">Create Your First Program</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {programs.slice(0, 5).map((program) => (
                  <div key={program.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium">{program.programName}</div>
                      <div className="text-sm text-muted-foreground">
                        {program.totalReferrals} referrals • ${program.totalRewardsDistributed.toFixed(2)} distributed
                      </div>
                    </div>
                    <Badge variant={Number(program.isActive) > 0 ? 'default' : 'secondary'}>
                      {Number(program.isActive) > 0 ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Referrals</CardTitle>
          </CardHeader>
          <CardContent>
            {referrals.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No referrals yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {referrals.slice(0, 5).map((referral) => (
                  <div key={referral.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium">{referral.referrerName}</div>
                      <div className="text-sm text-muted-foreground">
                        {referral.refereeEmail || 'Pending conversion'}
                      </div>
                    </div>
                    <Badge 
                      variant={
                        referral.status === 'converted' ? 'default' : 
                        referral.status === 'rejected' ? 'destructive' : 
                        'secondary'
                      }
                    >
                      {referral.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
