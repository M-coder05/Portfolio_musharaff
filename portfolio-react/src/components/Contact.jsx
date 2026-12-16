import { useEffect, useRef, useState } from 'react'
import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'
import { buildWhatsAppLink } from '../utils/whatsapp'

const { personal } = portfolioData
const formCopy = portfolioData.contactFormCopy
const MAX_MESSAGE_LENGTH = 1500
const FIELD_ORDER = ['name', 'email', 'message']

function buildMessage({ name, email, message }) {
  return `Hi Mohammed, I found your portfolio.\nName: ${name}\nEmail: ${email}\nMessage: ${message}`
}

function buildMailto(message) {
  const subject = encodeURIComponent('Portfolio inquiry')
  return `mailto:${personal.email}?subject=${subject}&body=${encodeURIComponent(message)}`
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fall back to the selection-based copy path when clipboard permission is unavailable.
    }
  }

  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.left = '-9999px'
  document.body.appendChild(field)
  field.select()
  let copiedSuccessfully = false
  try {
    copiedSuccessfully = document.execCommand('copy')
  } finally {
    document.body.removeChild(field)
  }
  if (!copiedSuccessfully) throw new Error('Clipboard access is unavailable.')
}

export default function Contact() {
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const honeypotRef = useRef(null)
  const [errors, setErrors] = useState({})
  const [submission, setSubmission] = useState(null)
  const [copied, setCopied] = useState(false)
  const [messageCopyStatus, setMessageCopyStatus] = useState('')
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const messageRef = useRef(null)
  const submissionStatusRef = useRef(null)
  const fieldRefs = { name: nameRef, email: emailRef, message: messageRef }
  const messageLimit = Math.max(
    0,
    MAX_MESSAGE_LENGTH - buildMessage({ ...values, message: '' }).length
  )
  const characterCount = buildMessage(values).length
  const remaining = Math.max(0, MAX_MESSAGE_LENGTH - characterCount)

  useEffect(() => {
    if (submission) {
      submissionStatusRef.current?.focus()
    }
  }, [submission])

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    const nextMessageLimit = Math.max(
      0,
      MAX_MESSAGE_LENGTH - buildMessage({ ...nextValues, message: '' }).length
    )
    nextValues.message = nextValues.message.slice(0, nextMessageLimit)
    setValues(nextValues)
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmission(null)
    setMessageCopyStatus('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (honeypotRef.current?.value.trim()) return

    const nextErrors = {
      name: values.name.trim() ? '' : 'Please enter your name.',
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
        ? ''
        : 'Enter a valid email address.',
      message: values.message.trim().length >= 10
        ? ''
        : 'Please enter a message of at least 10 characters.'
    }
    setErrors(nextErrors)
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus()
      return
    }

    const submissionValues = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message
    }
    const message = buildMessage(submissionValues).slice(0, MAX_MESSAGE_LENGTH)
    const mailto = buildMailto(message)
    const whatsappUrl = buildWhatsAppLink(personal.whatsapp, message)
    let statusMessage = 'Opening WhatsApp…'

    try {
      const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
      if (!popup) {
        statusMessage = 'WhatsApp could not open automatically. Use the link below, or send your message by email. Your message is kept here.'
      }
    } catch {
      statusMessage = 'WhatsApp could not open automatically. Use the link below, or send your message by email. Your message is kept here.'
    }

    setSubmission({ message, mailto, whatsappUrl, status: statusMessage })
    setValues({ name: '', email: '', message: '' })
    setErrors({})
    setMessageCopyStatus('')
  }

  async function copyMessage() {
    if (!submission) return
    try {
      await copyTextToClipboard(submission.message)
      setMessageCopyStatus('Copied')
    } catch (error) {
      setMessageCopyStatus(
        error instanceof Error ? error.message : 'Unable to copy the message.'
      )
    }
  }

  async function copyEmail() {
    try {
      await copyTextToClipboard(personal.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch (error) {
      setCopied(false)
      console.error(
        error instanceof Error ? error.message : formCopy.copyFailed,
        error
      )
    }
  }

  return (
    <section className="plate-section contact-chapter" id="contact" aria-labelledby="contactTitle">
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Plate No. 08</span>
            <span className="chapter-class">Communications</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="contactTitle">Dispatch</h2>
              <p className="chapter-caption">Direct inquiries &amp; professional channels</p>
            </div>
            <span className="chapter-index" aria-hidden="true">08</span>
          </div>
        </header>
      </Reveal>

      <Reveal y={14}>
        <div className="contact-invitation">
          <span className="contact-invitation-label" aria-hidden="true">01 / Invitation</span>
          <h3 className="contact-callout">Let’s discuss a frontend opportunity or a practical web project.</h3>
          <p className="contact-statement">{portfolioData.contactCopy.formIntro}</p>
        </div>
      </Reveal>

      <div className="contact-grid">
        <Reveal y={14}>
          <div className="contact-details">
            <a
              href={`mailto:${personal.email}`}
              className="contact-lead"
              aria-label={`Email Mohammed at ${personal.email}`}
            >
              <span className="contact-lead-copy">
                <span className="contact-lead-label">Direct line / Email</span>
                <span className="contact-lead-value">{personal.email}</span>
              </span>
              <span className="contact-lead-arrow" aria-hidden="true">↗</span>
            </a>

            <dl className="contact-meta">
              <div className="contact-meta-item">
                <dt className="contact-meta-label">Based in</dt>
                <dd className="contact-meta-value">{personal.location}</dd>
              </div>
              <div className="contact-meta-item">
                <dt className="contact-meta-label">Availability</dt>
                <dd className="contact-meta-value">{personal.availability}</dd>
              </div>
            </dl>

            <div className="contact-channels">
              <a
                href={personal.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-channel-item"
                aria-label="GitHub profile (opens in a new tab)"
              >
                <span className="contact-channel-index" aria-hidden="true">01</span>
                <span className="contact-channel-info">
                  <span className="channel-label">GitHub</span>
                  <span className="channel-value">{personal.githubDisplay}</span>
                </span>
                <span className="channel-arrow" aria-hidden="true">↗</span>
              </a>
              <a
                href={personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-channel-item"
                aria-label="LinkedIn profile (opens in a new tab)"
              >
                <span className="contact-channel-index" aria-hidden="true">02</span>
                <span className="contact-channel-info">
                  <span className="channel-label">LinkedIn</span>
                  <span className="channel-value">{personal.linkedinDisplay}</span>
                </span>
                <span className="channel-arrow" aria-hidden="true">↗</span>
              </a>
              <a
                href={personal.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-channel-item"
                aria-label="Portfolio website (opens in a new tab)"
              >
                <span className="contact-channel-index" aria-hidden="true">03</span>
                <span className="contact-channel-info">
                  <span className="channel-label">Portfolio</span>
                  <span className="channel-value">mohammedmusharaffm.in</span>
                </span>
                <span className="channel-arrow" aria-hidden="true">↗</span>
              </a>
              <a href={personal.resumePath} download className="contact-channel-item">
                <span className="contact-channel-index" aria-hidden="true">04</span>
                <span className="contact-channel-info">
                  <span className="channel-label">Curriculum Vitae</span>
                  <span className="channel-value">Download Mohammed_Musharaff_Resume.pdf</span>
                </span>
                <span className="channel-arrow" aria-hidden="true">↓</span>
              </a>
            </div>

            <div className="contact-tools">
              <button type="button" className="press-btn press-btn-outline" onClick={copyEmail}>
                {formCopy.copyEmail}
              </button>
              <span className="copy-status" role="status" aria-live="polite">{copied ? formCopy.copied : ''}</span>
            </div>
          </div>
        </Reveal>

        <Reveal y={14}>
          <div className="contact-form-column">
            <div className="contact-form-head">
              <span className="contact-form-kicker">Form 08 / Direct dispatch</span>
              <span className="contact-form-channel">
                <span className="contact-channel-dot" aria-hidden="true" /> WhatsApp
              </span>
            </div>

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-honeypot" aria-hidden="true">
                <label htmlFor="contact-company">Leave this field empty</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex="-1"
                  autoComplete="off"
                  ref={honeypotRef}
                />
              </div>
              <div className="contact-field">
                <label htmlFor="contact-name">
                  {formCopy.name} <span className="contact-required" aria-hidden="true">*</span>
                  <span className="sr-only"> (required)</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  required
                  aria-required="true"
                  ref={nameRef}
                  value={values.name}
                  onChange={handleChange}
                  aria-describedby="contact-name-error"
                  aria-invalid={errors.name ? 'true' : undefined}
                />
                <p className="field-error" id="contact-name-error" role={errors.name ? 'alert' : undefined}>
                  {errors.name}
                </p>
              </div>
              <div className="contact-field">
                <label htmlFor="contact-email">
                  {formCopy.email} <span className="contact-required" aria-hidden="true">*</span>
                  <span className="sr-only"> (required)</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  aria-required="true"
                  ref={emailRef}
                  value={values.email}
                  onChange={handleChange}
                  aria-describedby="contact-email-error"
                  aria-invalid={errors.email ? 'true' : undefined}
                />
                <p className="field-error" id="contact-email-error" role={errors.email ? 'alert' : undefined}>
                  {errors.email}
                </p>
              </div>
              <div className="contact-field">
                <label htmlFor="contact-message">
                  {formCopy.message} <span className="contact-required" aria-hidden="true">*</span>
                  <span className="sr-only"> (required)</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  maxLength={messageLimit}
                  required
                  aria-required="true"
                  ref={messageRef}
                  value={values.message}
                  onChange={handleChange}
                  aria-describedby="contact-message-error contact-message-counter"
                  aria-invalid={errors.message ? 'true' : undefined}
                />
                <p className="field-error" id="contact-message-error" role={errors.message ? 'alert' : undefined}>
                  {errors.message}
                </p>
                <p className="message-counter" id="contact-message-counter">
                  {characterCount} / {MAX_MESSAGE_LENGTH} characters
                </p>
                <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                  {remaining <= 120 ? `${remaining} characters remaining.` : ''}
                </p>
              </div>
              <div className="contact-form-actions">
                <button className="press-btn press-btn-solid contact-submit" type="submit">
                  <span>SEND VIA WHATSAPP</span>
                  <span aria-hidden="true">↗</span>
                </button>
                <p className="contact-form-note">
                  WhatsApp opens with your message ready to send.
                </p>
              </div>
            </form>

            {submission && (
              <div className="submission-feedback">
                <p className="submission-kicker" aria-hidden="true">Dispatch ready</p>
                <p
                  className="form-status"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  tabIndex={-1}
                  ref={submissionStatusRef}
                >
                  {submission.status}
                </p>
                <div className="submission-actions">
                  <a
                    className="press-btn press-btn-outline contact-fallback-link"
                    href={submission.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open WhatsApp
                  </a>
                  <a
                    className="contact-email-fallback"
                    href={submission.mailto}
                  >
                    Send by email instead
                  </a>
                </div>
                <div className="message-backup">
                  <button className="press-btn press-btn-outline" type="button" onClick={copyMessage}>
                    Copy message
                  </button>
                  <span className="copy-status" role="status" aria-live="polite" aria-atomic="true">
                    {messageCopyStatus}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
