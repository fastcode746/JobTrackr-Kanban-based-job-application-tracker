import { useNavigate } from 'react-router-dom'

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{title}</h2>
      <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed space-y-2">{children}</div>
    </div>
  )
}

export default function TermsPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 mb-8">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <svg className="w-7 h-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
          </svg>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Terms of Service</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last updated: April 2026</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          <Section title="1. Acceptance of Terms">
            <p>By accessing or using JobTrackr, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you may not use our service.</p>
          </Section>

          <Section title="2. Description of Service">
            <p>JobTrackr is a job application tracking tool that helps you organise and manage your job search. It provides a Kanban-style board to track applications across various stages including saved, applied, interview, offer, and rejected.</p>
          </Section>

          <Section title="3. User Accounts">
            <p>You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorised use of your account. We are not liable for any losses arising from unauthorised access to your account.</p>
            <p>You must provide accurate information when creating your account. Accounts using false information may be suspended or terminated.</p>
          </Section>

          <Section title="4. User Data & Privacy">
            <p>Your job application data is stored securely and is only accessible by you. We do not sell, share, or disclose your personal data to third parties except as required by law. Please review our <a href="/privacy" className="text-teal-600 hover:underline">Privacy Policy</a> for full details.</p>
          </Section>

          <Section title="5. Acceptable Use">
            <p>You agree not to use JobTrackr to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Upload malicious content or software</li>
              <li>Attempt to gain unauthorised access to other users' data</li>
              <li>Use the service for any unlawful purpose</li>
              <li>Violate any applicable local, national, or international laws</li>
            </ul>
          </Section>

          <Section title="6. File Uploads">
            <p>You may upload profile pictures and CV/resume files. By uploading files, you confirm you have the right to do so. Uploaded files are stored via Cloudinary and subject to their terms of service. We reserve the right to remove content that violates these terms.</p>
            <p>File size limits: Profile pictures are limited to 5MB and CV files to 10MB.</p>
          </Section>

          <Section title="7. Service Availability">
            <p>We aim to provide a reliable service but do not guarantee uninterrupted access. We may occasionally suspend service for maintenance. We are not liable for any disruption to your use of the service.</p>
          </Section>

          <Section title="8. Termination">
            <p>You may delete your account at any time from the Settings page. Upon deletion, all your data will be permanently removed. We reserve the right to suspend accounts that violate these terms.</p>
          </Section>

          <Section title="9. Limitation of Liability">
            <p>JobTrackr is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the service, including loss of job application data.</p>
          </Section>

          <Section title="10. Changes to Terms">
            <p>We may update these terms occasionally. Continued use of the service after changes constitutes acceptance of the new terms. We will notify users of significant changes via email where possible.</p>
          </Section>

          <Section title="11. Contact">
            <p>If you have questions about these terms, please contact us through the Settings page or via our support channels.</p>
          </Section>
        </div>
      </div>
    </div>
  )
}
