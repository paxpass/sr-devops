import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LockIcon, HomeIcon, HistoryIcon } from './icons'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen bg-secure-dark flex flex-col">
      {/* Header */}
      <header className="bg-secure-darker border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 text-white hover:text-secure-accent transition-colors font-bold text-xl"
              aria-label="Secure Drop Home"
            >
              <LockIcon size={24} />
              <span className="hidden sm:inline">Secure Drop</span>
            </Link>

            {/* Navigation */}
            <nav className="flex items-center gap-2 sm:gap-4" aria-label="Main navigation">
              <Link
                to="/"
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/')
                    ? 'bg-secure-accent text-white'
                    : 'text-gray-300 hover:text-white hover:bg-secure-card'
                }`}
                aria-current={isActive('/') ? 'page' : undefined}
              >
                <HomeIcon size={18} />
                <span className="hidden sm:inline">Create</span>
              </Link>

              <Link
                to="/activity"
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors ${
                  isActive('/activity')
                    ? 'bg-secure-accent text-white'
                    : 'text-gray-300 hover:text-white hover:bg-secure-card'
                }`}
                aria-current={isActive('/activity') ? 'page' : undefined}
              >
                <HistoryIcon size={18} />
                <span className="hidden sm:inline">Activity</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-700 bg-secure-darker">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-sm text-gray-500">
            Secure Drop &mdash; Share secrets safely. Encrypted and ephemeral.
          </p>
        </div>
      </footer>
    </div>
  )
}
