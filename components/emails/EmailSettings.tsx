'use client'

import { EmailSettings } from '@/types/email'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader } from '@/components/ui/Card'

interface EmailSettingsFormProps {
  settings: EmailSettings
  onChange: (settings: EmailSettings) => void
}

export function EmailSettingsForm({ settings, onChange }: EmailSettingsFormProps) {
  const handleChange = (field: keyof EmailSettings, value: string | boolean) => {
    onChange({ ...settings, [field]: value })
  }

  return (
    <Card>
      <CardHeader
        title="Email Settings"
        description="Configure how your emails will appear"
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Organization Name"
          value={settings.orgName}
          onChange={(e) => handleChange('orgName', e.target.value)}
          placeholder="Acme Corp"
        />
        <Input
          label="Your Name"
          value={settings.senderName}
          onChange={(e) => handleChange('senderName', e.target.value)}
          placeholder="Jane Smith"
        />
        <Input
          label="Your Title (optional)"
          value={settings.senderTitle || ''}
          onChange={(e) => handleChange('senderTitle', e.target.value)}
          placeholder="Head of Recruiting"
        />
        <Input
          label="Reply-To Email"
          type="email"
          value={settings.replyTo}
          onChange={(e) => handleChange('replyTo', e.target.value)}
          placeholder="recruiting@company.com"
        />
        <Input
          label="Careers Page URL (optional)"
          value={settings.careersUrl || ''}
          onChange={(e) => handleChange('careersUrl', e.target.value)}
          placeholder="https://company.com/careers"
          className="md:col-span-2"
        />
      </div>

      <div className="mt-6 space-y-3">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.includeFeedbackLink}
            onChange={(e) => handleChange('includeFeedbackLink', e.target.checked)}
            className="w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Include feedback request link (let candidates ask questions)
          </span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.includeSurveyLink}
            onChange={(e) => handleChange('includeSurveyLink', e.target.checked)}
            className="w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Include anonymous survey link (gather hiring process feedback)
          </span>
        </label>
      </div>
    </Card>
  )
}
