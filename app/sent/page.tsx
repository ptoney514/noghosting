'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { GeneratedEmail, EmailSettings, SendResult } from '@/types/email'
import { sendBatchEmails } from '@/lib/email/resend'
import { generateMailtoLink } from '@/lib/email/mailto'
import { exportEmailsToCSV, downloadCSV } from '@/lib/email/export'

type SendMethod = 'resend' | 'mailto' | 'export'

export default function SentPage() {
  const router = useRouter()
  const [emails, setEmails] = useState<GeneratedEmail[]>([])
  const [settings, setSettings] = useState<EmailSettings | null>(null)
  const [sendMethod, setSendMethod] = useState<SendMethod | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [sendProgress, setSendProgress] = useState(0)
  const [results, setResults] = useState<SendResult[]>([])
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    const emailsStr = sessionStorage.getItem('approvedEmails')
    const settingsStr = sessionStorage.getItem('emailSettings')

    if (!emailsStr || !settingsStr) {
      router.push('/')
      return
    }

    setEmails(JSON.parse(emailsStr))
    setSettings(JSON.parse(settingsStr))
  }, [router])

  const handleSendViaResend = async () => {
    if (!settings) return
    setIsSending(true)
    setSendMethod('resend')

    const sendResults = await sendBatchEmails(emails, settings, (completed, total) => {
      setSendProgress(Math.round((completed / total) * 100))
    })

    setResults(sendResults)
    setIsComplete(true)
    setIsSending(false)

    // Update email statuses
    setEmails(prev =>
      prev.map(email => {
        const result = sendResults.find(r => r.emailId === email.id)
        return {
          ...email,
          status: result?.success ? 'sent' : 'failed'
        }
      })
    )
  }

  const handleExportCSV = () => {
    setSendMethod('export')
    const csvContent = exportEmailsToCSV(emails)
    downloadCSV(csvContent, `rejection-emails-${new Date().toISOString().split('T')[0]}.csv`)
    setIsComplete(true)
  }

  const successCount = results.filter(r => r.success).length
  const failedCount = results.filter(r => !r.success).length

  // Show method selection
  if (!sendMethod) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Send Emails</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Choose how you&apos;d like to send {emails.length} rejection emails.
          </p>
        </div>

        <div className="space-y-4">
          {/* Option 1: Send via NoGhosting */}
          <Card
            className="cursor-pointer hover:ring-2 hover:ring-coral transition-all"
            onClick={handleSendViaResend}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-coral/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-coral" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">
                  Send via NoGhosting
                  <span className="ml-2 text-xs bg-green/10 text-green px-2 py-0.5 rounded">Recommended</span>
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Emails sent from notifications@noghosting.org with your reply-to address.
                  Candidates can reply directly to you.
                </p>
                <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <li>• One-click send for all emails</li>
                  <li>• Professional delivery tracking</li>
                  <li>• Candidates reply to your email</li>
                </ul>
              </div>
            </div>
          </Card>

          {/* Option 2: Open in Email Client */}
          <Card className="cursor-pointer hover:ring-2 hover:ring-navy transition-all">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-navy/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-navy" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">Open in Your Email Client</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Generate mailto links that open each email in your default email app.
                </p>
                <div className="mt-4 max-h-48 overflow-y-auto space-y-2">
                  {emails.slice(0, 5).map(email => (
                    <a
                      key={email.id}
                      href={generateMailtoLink(email, settings?.replyTo)}
                      className="block text-sm text-coral hover:underline truncate"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open email for {email.candidateName}
                    </a>
                  ))}
                  {emails.length > 5 && (
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      + {emails.length - 5} more
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Option 3: Export CSV */}
          <Card
            className="cursor-pointer hover:ring-2 hover:ring-navy transition-all"
            onClick={handleExportCSV}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-navy/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-navy" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-navy dark:text-gray-100 mb-1">Export for Mail Merge</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Download a CSV file to use with your email client&apos;s mail merge feature.
                </p>
                <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <li>• Compatible with Gmail, Outlook, etc.</li>
                  <li>• Send from your own email address</li>
                  <li>• Full control over sending</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex justify-between items-center mt-8">
          <Button variant="ghost" onClick={() => router.push('/emails')}>
            Back to Review
          </Button>
        </div>
      </div>
    )
  }

  // Show sending progress
  if (isSending) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-coral/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-coral animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-4">Sending Emails...</h1>
        <ProgressBar value={sendProgress} max={100} />
        <p className="text-gray-600 dark:text-gray-300 mt-4">
          Please don&apos;t close this page while emails are being sent.
        </p>
      </div>
    )
  }

  // Show completion
  if (isComplete) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {sendMethod === 'resend' ? (
          <>
            <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-2">
              {failedCount === 0 ? 'All Emails Sent!' : 'Sending Complete'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              {successCount} email{successCount !== 1 ? 's' : ''} sent successfully
              {failedCount > 0 && `, ${failedCount} failed`}.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <Card>
                <p className="text-3xl font-bold text-green">{successCount}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Sent</p>
              </Card>
              <Card>
                <p className="text-3xl font-bold text-red-500">{failedCount}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Failed</p>
              </Card>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-navy dark:text-gray-100 mb-2">Export Complete!</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Your CSV file has been downloaded. Use it with your email client&apos;s
              mail merge feature to send the emails.
            </p>
          </>
        )}

        <div className="space-y-4">
          <Button onClick={() => router.push('/')} size="lg">
            Send More Emails
          </Button>
          <div>
            <Button variant="ghost" onClick={() => {
              sessionStorage.clear()
              router.push('/')
            }}>
              Start Fresh
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
