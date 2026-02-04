import { GeneratedEmail } from '@/types/email'

export function generateMailtoLink(email: GeneratedEmail, replyTo?: string): string {
  const body = email.editedBody || email.body
  const subject = encodeURIComponent(email.subject)
  const bodyEncoded = encodeURIComponent(body)

  let mailto = `mailto:${email.candidateEmail}?subject=${subject}&body=${bodyEncoded}`

  if (replyTo) {
    mailto += `&reply-to=${encodeURIComponent(replyTo)}`
  }

  return mailto
}

export function generateAllMailtoLinks(
  emails: GeneratedEmail[],
  replyTo?: string
): { name: string; email: string; mailtoLink: string }[] {
  return emails.map(email => ({
    name: email.candidateName,
    email: email.candidateEmail,
    mailtoLink: generateMailtoLink(email, replyTo)
  }))
}
