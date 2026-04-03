'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { EmailCard } from '@/components/emails/EmailCard'
import { EmailSettingsForm } from '@/components/emails/EmailSettings'
import { Candidate } from '@/types/candidate'
import { GeneratedEmail, EmailSettings } from '@/types/email'
import { generateEmails } from '@/lib/ai/generateEmail'

export default function EmailsPage() {
  const router = useRouter()
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [emails, setEmails] = useState<GeneratedEmail[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [showSettings, setShowSettings] = useState(true)
  const [settings, setSettings] = useState<EmailSettings>({
    orgName: '',
    senderName: '',
    senderTitle: '',
    replyTo: '',
    careersUrl: '',
    includeFeedbackLink: true,
    includeSurveyLink: true
  })

  useEffect(() => {
    // Load candidates from sessionStorage
    const candidatesStr = sessionStorage.getItem('selectedCandidates')
    if (!candidatesStr) {
      router.push('/')
      return
    }

    const loadedCandidates = JSON.parse(candidatesStr) as Candidate[]
    setCandidates(loadedCandidates)

    // Load saved settings
    try {
      const savedSettings = localStorage.getItem('emailSettings')
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings))
        setShowSettings(false)
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [router])

  const handleGenerateEmails = async () => {
    if (!settings.orgName || !settings.senderName || !settings.replyTo) {
      return
    }

    // Save settings
    localStorage.setItem('emailSettings', JSON.stringify(settings))

    setShowSettings(false)
    setIsGenerating(true)
    setGenerationProgress(0)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => Math.min(prev + 10, 90))
      }, 500)

      const result = await generateEmails({
        candidates,
        settings
      })

      clearInterval(progressInterval)
      setGenerationProgress(100)
      setEmails(result.emails)

      if (result.errors.length > 0) {
        console.error('Some emails failed to generate:', result.errors)
      }
    } catch (error) {
      console.error('Failed to generate emails:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleApprove = (emailId: string) => {
    setEmails(prev =>
      prev.map(e =>
        e.id === emailId ? { ...e, status: 'approved' as const } : e
      )
    )
  }

  const handleSkip = (emailId: string) => {
    setEmails(prev =>
      prev.map(e =>
        e.id === emailId ? { ...e, status: 'skipped' as const } : e
      )
    )
  }

  const handleEdit = (emailId: string, body: string) => {
    setEmails(prev =>
      prev.map(e =>
        e.id === emailId ? { ...e, editedBody: body, status: 'edited' as const } : e
      )
    )
  }

  const handleRegenerate = async (emailId: string) => {
    const email = emails.find(e => e.id === emailId)
    if (!email) return

    const candidate = candidates.find(c => c.id === email.candidateId)
    if (!candidate) return

    try {
      const result = await generateEmails({
        candidates: [candidate],
        settings
      })

      if (result.emails.length > 0) {
        const newEmail = result.emails[0]
        setEmails(prev =>
          prev.map(e =>
            e.id === emailId
              ? { ...newEmail, id: emailId, status: 'pending' as const }
              : e
          )
        )
      }
    } catch (error) {
      console.error('Failed to regenerate email:', error)
    }
  }

  const handleApproveAll = () => {
    setEmails(prev =>
      prev.map(e =>
        e.status === 'pending' ? { ...e, status: 'approved' as const } : e
      )
    )
  }

  const approvedCount = emails.filter(
    e => e.status === 'approved' || e.status === 'edited'
  ).length

  const handleContinueToSend = () => {
    const approvedEmails = emails.filter(
      e => e.status === 'approved' || e.status === 'edited'
    )
    sessionStorage.setItem('approvedEmails', JSON.stringify(approvedEmails))
    sessionStorage.setItem('emailSettings', JSON.stringify(settings))
    router.push('/sent')
  }

  // Show settings first
  if (showSettings || emails.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Generate Emails</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Configure your email settings before we generate personalized rejection emails.
          </p>
        </div>

        <div className="mb-6">
          <Card className="bg-coral/5 border-coral/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-coral/10 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-coral">{candidates.length}</span>
              </div>
              <div>
                <p className="font-medium text-navy dark:text-gray-100">Candidates selected</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  AI will generate a personalized email for each
                </p>
              </div>
            </div>
          </Card>
        </div>

        <EmailSettingsForm settings={settings} onChange={setSettings} />

        <div className="flex justify-between items-center mt-8">
          <Button variant="ghost" onClick={() => router.push('/review')}>
            Back
          </Button>
          <Button
            onClick={handleGenerateEmails}
            disabled={!settings.orgName || !settings.senderName || !settings.replyTo}
            loading={isGenerating}
          >
            {isGenerating ? 'Generating...' : `Generate ${candidates.length} Emails`}
          </Button>
        </div>

        {isGenerating && (
          <div className="mt-6">
            <ProgressBar value={generationProgress} max={100} />
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-2">
              Generating personalized emails...
            </p>
          </div>
        )}
      </div>
    )
  }

  // Show email list
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Review Emails</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Review and approve each email before sending.
        </p>
      </div>

      {/* Progress Bar */}
      <Card className="mb-6 sticky top-[73px] z-40 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <ProgressBar value={approvedCount} max={emails.length} />
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
              {approvedCount} of {emails.length} emails approved
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
              Edit Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleApproveAll}>
              Approve All
            </Button>
            <Button
              onClick={handleContinueToSend}
              disabled={approvedCount === 0}
            >
              Send {approvedCount} Emails
            </Button>
          </div>
        </div>
      </Card>

      {/* Email Cards */}
      <div className="space-y-4">
        {emails.map(email => (
          <EmailCard
            key={email.id}
            email={email}
            onApprove={handleApprove}
            onSkip={handleSkip}
            onEdit={handleEdit}
            onRegenerate={handleRegenerate}
          />
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-between items-center mt-8">
        <Button variant="ghost" onClick={() => router.push('/review')}>
          Back to Review
        </Button>
        <Button
          onClick={handleContinueToSend}
          disabled={approvedCount === 0}
          size="lg"
        >
          Continue to Send ({approvedCount} emails)
        </Button>
      </div>
    </div>
  )
}
