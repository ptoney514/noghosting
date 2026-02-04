import { GeneratedEmail, SendResult, EmailSettings } from '@/types/email'

export async function sendEmailViaResend(
  email: GeneratedEmail,
  settings: EmailSettings
): Promise<SendResult> {
  try {
    const response = await fetch('/api/send-emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: email.candidateEmail,
        subject: email.subject,
        body: email.editedBody || email.body,
        replyTo: settings.replyTo
      })
    })

    if (!response.ok) {
      const error = await response.text()
      return {
        emailId: email.id,
        success: false,
        error: error || 'Failed to send email'
      }
    }

    const data = await response.json()
    return {
      emailId: email.id,
      success: true,
      messageId: data.messageId
    }
  } catch (error) {
    return {
      emailId: email.id,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

export async function sendBatchEmails(
  emails: GeneratedEmail[],
  settings: EmailSettings,
  onProgress?: (completed: number, total: number) => void
): Promise<SendResult[]> {
  const results: SendResult[] = []

  for (let i = 0; i < emails.length; i++) {
    const result = await sendEmailViaResend(emails[i], settings)
    results.push(result)
    onProgress?.(i + 1, emails.length)

    // Small delay between sends to avoid rate limiting
    if (i < emails.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 200))
    }
  }

  return results
}
