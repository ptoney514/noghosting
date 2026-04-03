'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

interface OrgSettings {
  orgName: string
  senderName: string
  senderTitle: string
  replyTo: string
  careersUrl: string
  includeFeedbackLink: boolean
  includeSurveyLink: boolean
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<OrgSettings>({
    orgName: '',
    senderName: '',
    senderTitle: '',
    replyTo: '',
    careersUrl: '',
    includeFeedbackLink: true,
    includeSurveyLink: true
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      // First check localStorage for email settings
      const localSettings = localStorage.getItem('emailSettings')
      if (localSettings) {
        setSettings(JSON.parse(localSettings))
      }

      // Then try to load from server (if authenticated)
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        if (data.settings) {
          setSettings(data.settings)
        }
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }

  const handleChange = (field: keyof OrgSettings, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [field]: value }))
    setSaveMessage(null)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Save to localStorage
      localStorage.setItem('emailSettings', JSON.stringify(settings))

      // Try to save to server
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })

      setSaveMessage('Settings saved successfully!')
    } catch (error) {
      setSaveMessage('Settings saved locally.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy dark:text-gray-100 mb-2">Settings</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Configure your organization settings and email defaults
        </p>
      </div>

      {/* Organization Settings */}
      <Card className="mb-6">
        <CardHeader
          title="Organization"
          description="Your company information used in emails"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Organization Name"
            value={settings.orgName}
            onChange={(e) => handleChange('orgName', e.target.value)}
            placeholder="Acme Corp"
          />
          <Input
            label="Careers Page URL"
            type="url"
            value={settings.careersUrl}
            onChange={(e) => handleChange('careersUrl', e.target.value)}
            placeholder="https://company.com/careers"
          />
        </div>
      </Card>

      {/* Sender Settings */}
      <Card className="mb-6">
        <CardHeader
          title="Default Sender"
          description="Your information used as the sender in emails"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Your Name"
            value={settings.senderName}
            onChange={(e) => handleChange('senderName', e.target.value)}
            placeholder="Jane Smith"
          />
          <Input
            label="Your Title (optional)"
            value={settings.senderTitle}
            onChange={(e) => handleChange('senderTitle', e.target.value)}
            placeholder="Head of Recruiting"
          />
          <Input
            label="Reply-To Email"
            type="email"
            value={settings.replyTo}
            onChange={(e) => handleChange('replyTo', e.target.value)}
            placeholder="recruiting@company.com"
            className="md:col-span-2"
          />
        </div>
      </Card>

      {/* Email Features */}
      <Card className="mb-6">
        <CardHeader
          title="Email Features"
          description="Control what links are included in rejection emails"
        />
        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.includeFeedbackLink}
              onChange={(e) => handleChange('includeFeedbackLink', e.target.checked)}
              className="mt-1 w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
            />
            <div>
              <span className="font-medium text-navy dark:text-gray-100">Include feedback request link</span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Let candidates ask questions about their candidacy. Requests appear in your feedback queue.
              </p>
            </div>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.includeSurveyLink}
              onChange={(e) => handleChange('includeSurveyLink', e.target.checked)}
              className="mt-1 w-4 h-4 text-coral rounded border-gray-300 dark:border-gray-600 dark:bg-gray-900 focus:ring-coral"
            />
            <div>
              <span className="font-medium text-navy dark:text-gray-100">Include anonymous survey link</span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gather anonymous feedback about your hiring process. View aggregated results in the dashboard.
              </p>
            </div>
          </label>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex items-center justify-between">
        {saveMessage && (
          <p className="text-sm text-green">{saveMessage}</p>
        )}
        <Button
          onClick={handleSave}
          loading={isSaving}
          className="ml-auto"
        >
          Save Settings
        </Button>
      </div>
    </div>
  )
}
