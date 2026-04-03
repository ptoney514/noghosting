'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function HowToPage() {
  const copyHeaders = () => {
    navigator.clipboard.writeText('Name,Email,Position,Status,Applied Date')
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-gray-50 dark:bg-gray-950">
      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <div className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
          <Link href="/" className="hover:text-coral transition-colors">Upload</Link>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
          <span className="text-gray-600 dark:text-gray-300 font-medium">How-To Guide</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-8 shadow-md mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-coral to-amber" />

          <div className="inline-flex items-center gap-1.5 bg-coral/10 text-coral text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Template File
          </div>

          <h1 className="font-serif text-3xl font-bold text-navy dark:text-gray-100 tracking-tight mb-3">
            Candidate List Template
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed max-w-xl mb-6">
            Download our ready-to-fill CSV template, paste in your candidate data, and upload it back to generate personalized rejection emails in minutes.
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-6">
            <a
              href="/sample-candidates.csv"
              download
              className="inline-flex items-center gap-2 bg-coral text-white font-semibold px-5 py-3 rounded-lg hover:bg-coral-600 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Download Template (.csv)
            </a>
            <button
              onClick={copyHeaders}
              className="inline-flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 font-medium px-4 py-3 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              Copy headers to clipboard
            </button>
          </div>

          <div className="flex items-center gap-6 pt-4 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400 dark:text-gray-500">
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              sample-candidates.csv
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              5 columns · 15 sample rows
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              No macros, plain CSV
            </span>
          </div>
        </div>

        {/* Template Preview */}
        <Section
          icon={<TableIcon />}
          iconColor="coral"
          title="Template Preview"
        >
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300">
                <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                sample-candidates.csv
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-500">Showing 5 of 15 rows</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <th className="text-left py-2.5 px-4 font-semibold text-xs uppercase tracking-wider text-gray-400">Name</th>
                    <th className="text-left py-2.5 px-4 font-semibold text-xs uppercase tracking-wider text-gray-400">Email</th>
                    <th className="text-left py-2.5 px-4 font-semibold text-xs uppercase tracking-wider text-gray-400">Position</th>
                    <th className="text-left py-2.5 px-4 font-semibold text-xs uppercase tracking-wider text-gray-400">Status</th>
                    <th className="text-left py-2.5 px-4 font-semibold text-xs uppercase tracking-wider text-gray-400">Applied Date</th>
                  </tr>
                </thead>
                <tbody>
                  <TableRow name="Sarah Chen" email="sarah.chen@email.com" position="Senior Software Engineer" status="Final Round — Rejected" statusType="rejected" date="2024-01-05" />
                  <TableRow name="Marcus Johnson" email="marcus.j@email.com" position="Senior Software Engineer" status="Technical Interview Complete" statusType="interview" date="2024-01-08" />
                  <TableRow name="Emily Rodriguez" email="e.rodriguez@email.com" position="Product Manager" status="Offer Declined" statusType="screen" date="2024-01-03" />
                  <TableRow name="David Kim" email="david.kim@email.com" position="Product Manager" status="Phone Screen" statusType="screen" date="2024-01-15" />
                  <TableRow name="Amanda Foster" email="amanda.f@email.com" position="UX Designer" status="Portfolio Review" statusType="interview" date="2024-01-12" />
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 text-center text-xs text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-800">
              + 10 more sample rows in template
            </div>
          </div>
        </Section>

        {/* Column Reference */}
        <Section
          icon={<InfoIcon />}
          iconColor="blue"
          title="Column Reference"
        >
          <div className="grid md:grid-cols-2 gap-3">
            <ColumnCard
              name="Name"
              required
              description="Candidate's full name. Used in the email greeting and body."
              example="Sarah Chen"
            />
            <ColumnCard
              name="Email"
              required
              description="Email address where the rejection message will be sent."
              example="sarah.chen@email.com"
            />
            <ColumnCard
              name="Position"
              required
              description="The role they applied for. Referenced in the email body."
              example="Senior Software Engineer"
            />
            <ColumnCard
              name="Status"
              description="How far the candidate progressed. Determines email tone."
              tags={['Applied', 'Phone Screen', 'Final Round', 'Custom…']}
            />
            <div className="md:col-span-2">
              <ColumnCard
                name="Applied Date"
                description="Date the candidate originally applied. Helps personalize the message with timeline context. Use YYYY-MM-DD format."
                example="2024-01-05"
              />
            </div>
          </div>
        </Section>

        {/* How to Use */}
        <Section
          icon={<CheckIcon />}
          iconColor="green"
          title="How to Use"
        >
          <div className="space-y-0">
            <Step number={1} title="Download the template" isLast={false}>
              Click the download button above. The file will open in Excel, Google Sheets, or any spreadsheet app.
            </Step>
            <Step number={2} title="Replace the sample data" isLast={false}>
              Delete the example rows and paste in your own candidate data. Keep the header row (<code>Name, Email, Position, Status, Applied Date</code>) exactly as-is.
            </Step>
            <Step number={3} title="Export from your ATS (optional)" isLast={false}>
              Most ATS platforms (Greenhouse, Lever, Ashby, etc.) let you export candidate lists as CSV. Just rename the columns to match our template.
            </Step>
            <Step number={4} title="Upload to NoGhosting" isLast={true}>
              Head back to the <Link href="/" className="text-coral font-semibold hover:underline">Upload page</Link> and drop your file into the upload zone. We&apos;ll take it from there.
            </Step>
          </div>
        </Section>

        {/* Tips */}
        <div className="space-y-3">
          <Callout type="green" icon={<ShieldIcon />}>
            <strong>Privacy note —</strong> Your candidate data is processed entirely in-browser. We never store names, emails, or any PII on our servers.
          </Callout>
          <Callout type="amber" icon={<WarningIcon />}>
            <strong>Don&apos;t change the headers —</strong> The first row must contain the exact column names shown above. Adding extra columns is fine; they&apos;ll be ignored.
          </Callout>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-6 text-center text-sm text-gray-400 dark:text-gray-500">
        Need help? <Link href="/settings" className="text-coral font-medium hover:underline">Contact support</Link>
      </footer>
    </div>
  )
}

function Section({
  icon,
  iconColor,
  title,
  children
}: {
  icon: React.ReactNode
  iconColor: 'coral' | 'blue' | 'green'
  title: string
  children: React.ReactNode
}) {
  const colorClasses = {
    coral: 'bg-coral/10 text-coral',
    blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green/10 text-green'
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorClasses[iconColor]}`}>
          {icon}
        </div>
        <h2 className="font-serif text-xl font-bold text-navy dark:text-gray-100 tracking-tight">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function TableRow({
  name,
  email,
  position,
  status,
  statusType,
  date
}: {
  name: string
  email: string
  position: string
  status: string
  statusType: 'rejected' | 'interview' | 'screen' | 'applied'
  date: string
}) {
  const statusColors = {
    rejected: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    interview: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    screen: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    applied: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
  }

  return (
    <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
      <td className="py-2.5 px-4 font-semibold text-navy dark:text-gray-100">{name}</td>
      <td className="py-2.5 px-4 text-blue-600 dark:text-blue-400 font-mono text-xs">{email}</td>
      <td className="py-2.5 px-4 text-gray-600 dark:text-gray-300">{position}</td>
      <td className="py-2.5 px-4">
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[statusType]}`}>
          {status}
        </span>
      </td>
      <td className="py-2.5 px-4 text-gray-500 dark:text-gray-400">{date}</td>
    </tr>
  )
}

function ColumnCard({
  name,
  required,
  description,
  example,
  tags
}: {
  name: string
  required?: boolean
  description: string
  example?: string
  tags?: string[]
}) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm transition-all">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-bold text-navy dark:text-gray-100">{name}</span>
        {required ? (
          <span className="text-[10px] font-bold text-coral uppercase tracking-wide">Required</span>
        ) : (
          <code className="text-[11px] bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded font-medium">optional</code>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
      {example && (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
          e.g. <code className="bg-gray-50 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300">{example}</code>
        </p>
      )}
      {tags && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {tags.map(tag => (
            <span key={tag} className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function Step({
  number,
  title,
  children,
  isLast
}: {
  number: number
  title: string
  children: React.ReactNode
  isLast: boolean
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-coral text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
          {number}
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700 my-1" />}
      </div>
      <div className={`pb-6 ${isLast ? '' : ''}`}>
        <div className="font-bold text-navy dark:text-gray-100 leading-8">{title}</div>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          {children}
        </p>
      </div>
    </div>
  )
}

function Callout({
  type,
  icon,
  children
}: {
  type: 'green' | 'amber' | 'blue'
  icon: React.ReactNode
  children: React.ReactNode
}) {
  const colors = {
    green: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-300',
    amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
    blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300'
  }

  return (
    <div className={`flex gap-3 p-4 rounded-lg border ${colors[type]}`}>
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <p className="text-sm leading-relaxed">{children}</p>
    </div>
  )
}

// Icons
function TableIcon() {
  return (
    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <line x1="3" y1="9" x2="21" y2="9"/>
      <line x1="9" y1="21" x2="9" y2="9"/>
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 11 12 14 22 4"/>
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  )
}

function WarningIcon() {
  return (
    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}
