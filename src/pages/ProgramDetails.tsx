import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  ArrowLeft, 
  Copy, 
  Check, 
  Users, 
  DollarSign,
  Plus,
  ExternalLink
} from 'lucide-react'
import { blink } from '@/lib/blink'
import { ReferralProgram, Referral } from '@/types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function ProgramDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [program, setProgram] = useState<ReferralProgram | null>(null)
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [showAddReferral, setShowAddReferral] = useState(false)
  const [newReferral, setNewReferral] = useState({
    referrerName: '',
    referrerEmail: ''
  })

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user && id) {
        loadProgramDetails(id)
      }
    })
    return unsubscribe
  }, [id])

  const loadProgramDetails = async (programId: string) => {
    try {
      const programs = await blink.db.referralPrograms.list<ReferralProgram>({
        where: { id: programId }
      })
      setProgram(programs[0])

      const referralsList = await blink.db.referrals.list<Referral>({
        where: { programId },
        orderBy: { createdAt: 'desc' }
      })
      setReferrals(referralsList)
    } catch (error) {
      console.error('Error loading program:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateReferralCode = () => {
    return `REF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
  }

  const handleAddReferral = async () => {
    if (!program || !user || !newReferral.referrerName || !newReferral.referrerEmail) return

    const code = generateReferralCode()
    const link = `${window.location.origin}/r/${code}`

    try {
      const referral = await blink.db.referrals.create({
        id: `referral_${Date.now()}`,
        programId: program.id,
        businessId: program.businessId,
        userId: user.id,
        referrerName: newReferral.referrerName,
        referrerEmail: newReferral.referrerEmail,
        referralCode: code,
        referralLink: link,
        status: 'pending',
        rewardStatus: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      setReferrals([referral, ...referrals])
      setNewReferral({ referrerName: '', referrerEmail: '' })
      setShowAddReferral(false)

      // Update program total
      await blink.db.referralPrograms.update(program.id, {
        totalReferrals: program.totalReferrals + 1,
        updatedAt: new Date().toISOString()
      })
    } catch (error) {
      console.error('Error creating referral:', error)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading || !program) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading program...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/dashboard/programs')}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-serif font-bold">{program.programName}</h1>
          <p className="text-muted-foreground mt-1">
            {program.programDescription || 'Manage referrals and track performance'}
          </p>
        </div>
        <Badge variant={Number(program.isActive) > 0 ? 'default' : 'secondary'}>
          {Number(program.isActive) > 0 ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Referrals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-muted-foreground" />
              <span className="text-3xl font-bold">{program.totalReferrals}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rewards Distributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-muted-foreground" />
              <span className="text-3xl font-bold">${program.totalRewardsDistributed.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reward Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${program.rewardValue}
              <span className="text-sm text-muted-foreground ml-2 font-normal">
                per {program.rewardType}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referrals Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Referrals</CardTitle>
              <CardDescription>
                Track and manage all referrals for this program
              </CardDescription>
            </div>
            <Dialog open={showAddReferral} onOpenChange={setShowAddReferral}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Referral
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Referral</DialogTitle>
                  <DialogDescription>
                    Generate a unique referral link for a customer
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="referrerName">Referrer Name *</Label>
                    <Input
                      id="referrerName"
                      placeholder="John Doe"
                      value={newReferral.referrerName}
                      onChange={(e) => setNewReferral({ ...newReferral, referrerName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="referrerEmail">Referrer Email *</Label>
                    <Input
                      id="referrerEmail"
                      type="email"
                      placeholder="john@example.com"
                      value={newReferral.referrerEmail}
                      onChange={(e) => setNewReferral({ ...newReferral, referrerEmail: e.target.value })}
                    />
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={handleAddReferral}
                    disabled={!newReferral.referrerName || !newReferral.referrerEmail}
                  >
                    Generate Referral Link
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-4">No referrals yet</p>
              <Button variant="outline" onClick={() => setShowAddReferral(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Referral
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Referrer</TableHead>
                  <TableHead>Referral Link</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reward</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {referrals.map((referral) => (
                  <TableRow key={referral.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{referral.referrerName}</div>
                        <div className="text-sm text-muted-foreground">{referral.referrerEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          {referral.referralCode}
                        </code>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => copyToClipboard(referral.referralLink)}
                        >
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => window.open(referral.referralLink, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          referral.status === 'converted' ? 'default' : 
                          referral.status === 'rejected' ? 'destructive' : 
                          'secondary'
                        }
                      >
                        {referral.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={referral.rewardStatus === 'distributed' ? 'default' : 'secondary'}>
                        {referral.rewardStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(referral.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
