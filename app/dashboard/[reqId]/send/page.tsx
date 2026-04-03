'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardHeader } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { Breadcrumb } from '@/components/Breadcrumb'
import { EmailPreview } from '@/components/EmailPreview'
import { StageBadge } from '@/components/StageBadge'
import type { Email, Candidate } from '@/db/schema'

type Step = 'settings' | 'generating' | 'preview' | 'sending' | 'success'

export default function SendPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const reqId = params.reqId as string

  // Settings state
  const [tone, setTone] = useState<'professional' | 'warm' | 'direct'>(
    'professional'
  )
  const [includeFeedbackLink, setIncludeFeedbackLink] = useState(true)
  const [includeTalentPool, setIncludeTalentPool] = useState(true)

  // Data state
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [generatedEmails, setGeneratedEmails] = useState<Email[]>([])
  const [approvedIds, setApprovedIds] = useState<Set<number>>(new Set())
  const [step, setStep] = useState<Step>('settings')
  const [loading, setLoading] = useState(true)
  const [generateProgress, setGenerateProgress] = useState(0)
  const [sendProgress, setSendProgress] = useState(0)
  const [errors, setErrors] = useState<string[]>([])
  const [sendResults, setSendResults] = useState<{
    sent: number
    failed: number
  } | null>(null)

  // Parse candidate IDs from query
  const candidateIds = (searchParams.get('candidates') || '')
    .split(',')
    .map(Number)
    .filter(Boolean)

  // Load candidates
  useEffect(() => {
    if (candidateIds.length === 0) {
      setLoading(false)
      return
    }

    async function loadCandidates() {
      try {
        const res = await fetch(
          `/api/candidates?ids=${candidateIds.join(',')}`
        )
        if (res.ok) {
          const data = await res.json()
          setCandidates(data.candidates || [])
        }
      } catch (err) {
        console.error('Failed to load candidates:', err)
      } finally {
        setLoading(false)
      }
    }

    loadCandidates()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Generate emails
  async function handleGenerate() {
    setStep('generating')
    setErrors([])
    setGenerateProgress(0)

    try {
      // Simulate progress for UX
      const progressInterval = setInterval(() => {
        setGenerateProgress((p) => Math.min(p + 8, 90))
      }, 300)

      const res = await fetch('/api/generate-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateIds,
          tone,
          includeFeedbackLink,
          includeTalentPool,
        }),
      })

      clearInterval(progressInterval)
      setGenerateProgress(100)

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to generate emails')
      }

      const data = await res.json()
      setGeneratedEmails(data.emails || [])

      if (data.errors?.length > 0) {
        setErrors(
          data.errors.map(
            (e: { candidateId: number; error: string }) =>
              `Candidate ${e.candidateId}: ${e.error}`
          )
        )
      }

      setStep('preview')
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate emails'
      setErrors([message])
      setStep('settings')
    }
  }

  // Update email content
  const handleUpdateEmail = useCallback(
    (emailId: number, subject: string, body: string) => {
      setGeneratedEmails((prev) =>
        prev.map((e) => (e.id === emailId ? { ...e, subject, body } : e))
      )
    },
    []
  )

  // Approve single email
  const handleApprove = useCallback((emailId: number) => {
    setApprovedIds((prev) => {
      const next = new Set(Array.from(prev))
      next.add(emailId)
      return next
    })
  }, [])

  // Approve all
  function handleApproveAll() {
    setApprovedIds(new Set(generatedEmails.map((e) => e.id)))
  }

  // Send all approved
  async function handleSendAll() {
    const emailIds = generatedEmails
      .filter((e) => approvedIds.has(e.id))
      .map((e) => e.id)

    if (emailIds.length === 0) return

    setStep('sending')
    setSendProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setSendProgress((p) => Math.min(p + 5, 90))
      }, 200)

      const res = await fetch('/api/send-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailIds }),
      })

      clearInterval(progressInterval)
      setSendProgress(100)

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to send emails')
      }

      const data = await res.json()
      setSendResults(data.summary)
      setStep('success')
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to send emails'
      setErrors([message])
      setStep('preview')
    }
  }

  // Get candidate for an email
  function getCandidateForEmail(email: Email): Candidate | undefined {
    return candidates.find((c) => c.id === email.candidateId)
  }

  const allApproved =
    generatedEmails.length > 0 &&
    generatedEmails.every((e) => approvedIds.has(e.id))

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full" />
      </div>
    )
  }

  if (candidateIds.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="text-center py-12">
          <p className="text-navy-500 dark:text-gray-400 mb-4">No candidates selected.</p>
          <Link
            href={`/dashboard/${reqId}`}
            className="text-brand hover:text-brand-600 font-medium"
          >
            Back to requisition
          </Link>
        </Card>
      </div>
    )
  }

  // ── Success state ──────────────────────────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <Breadcrumb
          items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: `Req ${reqId}`, href: `/dashboard/${reqId}` },
            { label: 'Send Emails' },
          ]}
        />
        <Card className="text-center py-12">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-navy dark:text-gray-100 font-serif mb-2">
            Emails Sent Successfully
          </h2>
          <p className="text-navy-500 dark:text-gray-400 mb-1">
            {sendResults?.sent || 0} email{(sendResults?.sent || 0) !== 1 ? 's' : ''} sent
            {sendResults?.failed
              ? `, ${sendResults.failed} failed`
              : ''}
          </p>
          <p className="text-sm text-navy-400 dark:text-gray-500 mb-6">
            Candidates will receive their messages shortly.
          </p>
          <Link
            href={`/dashboard/${reqId}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand text-white font-medium rounded-lg hover:bg-brand-600 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Requisition
          </Link>
        </Card>
      </div>
    )
  }

  // ── Generating / Sending progress ──────────────────────────────────────────
  if (step === 'generating' || step === 'sending') {
    const progress = step === 'generating' ? generateProgress : sendProgress
    const label =
      step === 'generating'
        ? 'Generating personalized emails...'
        : 'Sending emails...'

    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <Breadcrumb
          items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: `Req ${reqId}`, href: `/dashboard/${reqId}` },
            { label: 'Send Emails' },
          ]}
        />
        <Card className="text-center py-12">
          <div className="w-12 h-12 mx-auto mb-4">
            <svg
              className="animate-spin w-12 h-12 text-brand"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
          <p className="text-navy dark:text-gray-100 font-semibold mb-4">{label}</p>
          <div className="max-w-xs mx-auto">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-brand h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-navy-400 dark:text-gray-500 mt-2">{progress}%</p>
          </div>
        </Card>
      </div>
    )
  }

  // ── Settings + Preview layout ──────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Breadcrumb
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: `Req ${reqId}`, href: `/dashboard/${reqId}` },
          { label: 'Send Emails' },
        ]}
      />

      <h1 className="text-2xl font-bold text-navy dark:text-gray-100 font-serif mb-6">
        {step === 'preview' ? 'Review & Send Emails' : 'Email Settings'}
      </h1>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm font-medium text-red-800 dark:text-red-300 mb-1">
            {errors.length === 1 ? 'Error' : `${errors.length} Errors`}
          </p>
          {errors.map((err, i) => (
            <p key={i} className="text-sm text-red-700 dark:text-red-400">
              {err}
            </p>
          ))}
        </div>
      )}

      {step === 'settings' && (
        <div className="grid grid-cols-2 gap-5">
          {/* Left: Email Settings */}
          <Card>
            <CardHeader
              title="Email Settings"
              description="Configure how rejection emails will be generated"
            />

            <div className="space-y-5">
              <Select
                label="Tone"
                value={tone}
                onChange={(e) =>
                  setTone(
                    e.target.value as 'professional' | 'warm' | 'direct'
                  )
                }
                options={[
                  { value: 'professional', label: 'Professional' },
                  { value: 'warm', label: 'Warm & Empathetic' },
                  { value: 'direct', label: 'Direct & Concise' },
                ]}
              />

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeFeedbackLink}
                    onChange={(e) => setIncludeFeedbackLink(e.target.checked)}
                    className="w-4 h-4 text-brand border-gray-300 dark:border-gray-600 rounded focus:ring-brand dark:bg-gray-800"
                  />
                  <div>
                    <p className="text-sm font-medium text-navy dark:text-gray-100">
                      Include feedback link
                    </p>
                    <p className="text-xs text-navy-400 dark:text-gray-500">
                      Let candidates request personalized feedback
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTalentPool}
                    onChange={(e) => setIncludeTalentPool(e.target.checked)}
                    className="w-4 h-4 text-brand border-gray-300 dark:border-gray-600 rounded focus:ring-brand dark:bg-gray-800"
                  />
                  <div>
                    <p className="text-sm font-medium text-navy dark:text-gray-100">
                      Include talent pool opt-in
                    </p>
                    <p className="text-xs text-navy-400 dark:text-gray-500">
                      Invite candidates to be considered for future roles
                    </p>
                  </div>
                </label>
              </div>

              <button
                onClick={handleGenerate}
                disabled={candidates.length === 0}
                className="w-full px-6 py-3 bg-brand text-white font-medium rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Generate Emails ({candidateIds.length} candidate
                {candidateIds.length !== 1 ? 's' : ''})
              </button>
            </div>
          </Card>

          {/* Right: Recipients */}
          <Card>
            <CardHeader
              title="Recipients"
              description={`${candidates.length} candidate${candidates.length !== 1 ? 's' : ''} selected`}
            />

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {candidates.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy dark:text-gray-100 truncate">
                      {c.fullName}
                    </p>
                    <p className="text-xs text-navy-400 truncate font-mono">
                      {c.email}
                    </p>
                  </div>
                  <StageBadge stage={c.stage} />
                </div>
              ))}
              {candidates.length === 0 && (
                <p className="text-sm text-navy-400 text-center py-4">
                  Loading candidates...
                </p>
              )}
            </div>
          </Card>
        </div>
      )}

      {step === 'preview' && (
        <div className="space-y-6">
          {/* Top bar */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-navy-500 dark:text-gray-400">
              {approvedIds.size} of {generatedEmails.length} approved
            </p>
            <div className="flex gap-3">
              {!allApproved && (
                <button
                  onClick={handleApproveAll}
                  className="px-4 py-2 text-sm font-medium text-navy dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Approve All
                </button>
              )}
              <button
                onClick={handleSendAll}
                disabled={approvedIds.size === 0}
                className="px-6 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Send {approvedIds.size} Email
                {approvedIds.size !== 1 ? 's' : ''}
              </button>
            </div>
          </div>

          {/* Email preview cards */}
          <div className="grid grid-cols-1 gap-4">
            {generatedEmails.map((email) => {
              const candidate = getCandidateForEmail(email)
              if (!candidate) return null
              return (
                <EmailPreview
                  key={email.id}
                  email={email}
                  candidate={candidate}
                  onUpdate={handleUpdateEmail}
                  onApprove={handleApprove}
                  approved={approvedIds.has(email.id)}
                />
              )
            })}
          </div>

          {/* Bottom send bar */}
          {generatedEmails.length > 3 && (
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              {!allApproved && (
                <button
                  onClick={handleApproveAll}
                  className="px-4 py-2 text-sm font-medium text-navy dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Approve All
                </button>
              )}
              <button
                onClick={handleSendAll}
                disabled={approvedIds.size === 0}
                className="px-6 py-2 text-sm font-medium text-white bg-brand rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Send {approvedIds.size} Email
                {approvedIds.size !== 1 ? 's' : ''}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
