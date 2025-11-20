import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import { blink } from '@/lib/blink'
import { useEffect } from 'react'

export function CreateProgram() {
  const navigate = useNavigate()
  const [user, setUser] = useState<any>(null)
  const [business, setBusiness] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    programName: '',
    programDescription: '',
    rewardType: 'cash',
    rewardValue: '',
    rewardCurrency: 'USD',
    referrerReward: '',
    refereeReward: '',
  })

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged(async (state) => {
      setUser(state.user)
      if (state.user) {
        const businesses = await blink.db.businesses.list({
          where: { userId: state.user.id }
        })
        setBusiness(businesses[0])
      }
    })
    return unsubscribe
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !business) return

    setLoading(true)
    try {
      const program = await blink.db.referralPrograms.create({
        id: `program_${Date.now()}`,
        businessId: business.id,
        userId: user.id,
        programName: formData.programName,
        programDescription: formData.programDescription,
        rewardType: formData.rewardType,
        rewardValue: parseFloat(formData.rewardValue) || 0,
        rewardCurrency: formData.rewardCurrency,
        referrerReward: formData.referrerReward ? parseFloat(formData.referrerReward) : undefined,
        refereeReward: formData.refereeReward ? parseFloat(formData.refereeReward) : undefined,
        isActive: "1",
        totalReferrals: 0,
        totalRewardsDistributed: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      navigate('/dashboard/programs')
    } catch (error) {
      console.error('Error creating program:', error)
      alert('Failed to create program. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard/programs')}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold">Create Referral Program</h1>
          <p className="text-muted-foreground mt-1">
            Set up a new referral program for your business
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Program Details</CardTitle>
            <CardDescription>
              Configure the basic details of your referral program
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="programName">Program Name *</Label>
              <Input
                id="programName"
                placeholder="e.g., Holiday Referral Campaign"
                value={formData.programName}
                onChange={(e) => setFormData({ ...formData, programName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="programDescription">Description</Label>
              <Textarea
                id="programDescription"
                placeholder="Describe your referral program..."
                value={formData.programDescription}
                onChange={(e) => setFormData({ ...formData, programDescription: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="rewardType">Reward Type *</Label>
                <Select
                  value={formData.rewardType}
                  onValueChange={(value) => setFormData({ ...formData, rewardType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="discount">Discount</SelectItem>
                    <SelectItem value="credit">Account Credit</SelectItem>
                    <SelectItem value="custom">Custom Reward</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rewardValue">Reward Value *</Label>
                <div className="flex gap-2">
                  <Input
                    id="rewardValue"
                    type="number"
                    step="0.01"
                    placeholder="10.00"
                    value={formData.rewardValue}
                    onChange={(e) => setFormData({ ...formData, rewardValue: e.target.value })}
                    required
                  />
                  <Select
                    value={formData.rewardCurrency}
                    onValueChange={(value) => setFormData({ ...formData, rewardCurrency: value })}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-4">Split Rewards (Optional)</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Optionally split the reward between the referrer and referee
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="referrerReward">Referrer Reward</Label>
                  <Input
                    id="referrerReward"
                    type="number"
                    step="0.01"
                    placeholder="5.00"
                    value={formData.referrerReward}
                    onChange={(e) => setFormData({ ...formData, referrerReward: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="refereeReward">Referee Reward</Label>
                  <Input
                    id="refereeReward"
                    type="number"
                    step="0.01"
                    placeholder="5.00"
                    value={formData.refereeReward}
                    onChange={(e) => setFormData({ ...formData, refereeReward: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/dashboard/programs')}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Program'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
