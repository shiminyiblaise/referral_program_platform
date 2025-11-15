import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Zap } from 'lucide-react'
import { blink } from '@/lib/blink'

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-serif font-bold text-xl">ReferralHub</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Features
          </Link>
          <Link to="/#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Pricing
          </Link>
          <Link to="/#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            How It Works
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => blink.auth.login()}
          >
            Sign In
          </Button>
          <Button
            onClick={() => blink.auth.login()}
          >
            Get Started
          </Button>
        </div>
      </div>
    </nav>
  )
}
