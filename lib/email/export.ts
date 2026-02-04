import { GeneratedEmail } from '@/types/email'

export function exportEmailsToCSV(emails: GeneratedEmail[]): string {
  const headers = ['Name', 'Email', 'Position', 'Stage', 'Subject', 'Body']
  const rows = emails.map(email => [
    email.candidateName,
    email.candidateEmail,
    email.position,
    email.stage,
    email.subject,
    (email.editedBody || email.body).replace(/\n/g, '\\n').replace(/"/g, '""')
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')

  return csvContent
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
