import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Trash2, MoreVertical, Users, DollarSign } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { blink } from '@/lib/blink'
import { ReferralProgram } from '@/types'

export function Programs() {
  const [programs, setPrograms] = useState<ReferralProgram[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user) {
        loadPrograms(state.user.id)
      }
    })
    return unsubscribe
  }, [])

  const loadPrograms = async (userId: string) => {
    try {
      const data = await blink.db.referralPrograms.list<ReferralProgram>({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      })
      setPrograms(data)
    } catch (error) {
      console.error('Error loading programs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this program?')) return
    
    try {
      await blink.db.referralPrograms.delete(id)
      setPrograms(programs.filter(p => p.id !== id))
    } catch (error) {
      console.error('Error deleting program:', error)
    }
  }

  const toggleActive = async (program: ReferralProgram) => {
    try {
      const newStatus = Number(program.isActive) > 0 ? "0" : "1"
      await blink.db.referralPrograms.update(program.id, {
        isActive: newStatus,
        updatedAt: new Date().toISOString()
      })
      setPrograms(programs.map(p => 
        p.id === program.id ? { ...p, isActive: newStatus } : p
      ))
    } catch (error) {
      console.error('Error toggling program:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading programs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Referral Programs</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your referral programs
          </p>
        </div>
        <Link to="/dashboard/programs/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Program
          </Button>
        </Link>
      </div>

      {programs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No programs yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Create your first referral program to start tracking referrals and rewarding customers
            </p>
            <Link to="/dashboard/programs/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Program
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {programs.map((program) => (
            <Card key={program.id} className="relative hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="mb-2">{program.programName}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {program.programDescription || 'No description'}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => toggleActive(program)}>
                        {Number(program.isActive) > 0 ? 'Deactivate' : 'Activate'}
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to={`/dashboard/programs/${program.id}/edit`}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDelete(program.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <Badge 
                  variant={Number(program.isActive) > 0 ? 'default' : 'secondary'}
                  className="w-fit"
                >
                  {Number(program.isActive) > 0 ? 'Active' : 'Inactive'}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Reward Type</span>
                    <span className="font-medium capitalize">{program.rewardType}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Reward Value</span>
                    <span className="font-medium">
                      {program.rewardCurrency === 'USD' ? '$' : ''}{program.rewardValue}
                    </span>
                  </div>
                  <div className="pt-3 border-t flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{program.totalReferrals} referrals</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span>${program.totalRewardsDistributed.toFixed(2)}</span>
                    </div>
                  </div>
                  <Link to={`/dashboard/programs/${program.id}`}>
                    <Button variant="outline" className="w-full mt-2">
                      View Details
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
