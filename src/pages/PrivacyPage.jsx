import { useNavigate } from 'react-router-dom'

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{title}</h2>
      <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed space-y-2">{children}</div>
    </div>
  )
}

export default function PrivacyPage() {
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
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Privacy Policy</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Last updated: April 2026</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-800">
          <Section title="1. Information We Collect">
            <p>We collect information you provide directly when creating an account:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Email address (required for authentication)</li>
              <li>Full name (optional)</li>
              <li>Phone number (optional)</li>
              <li>Profile picture (optional, stored via Cloudinary)</li>
            </ul>
            <p className="mt-2">We also collect job application data you enter including company names, roles, notes, and dates.</p>
          </Section>

          <Section title="2. How We Use Your Information">
            <p>We use your information solely to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Provide and maintain the JobTrackr service</li>
              <li>Authenticate your identity and secure your account</li>
              <li>Sync your job application data across devices</li>
              <li>Send transactional emails (OTP codes, password resets)</li>
            </ul>
          </Section>

          <Section title="3. Data Storage">
            <p>Your data is stored securely using Supabase, a PostgreSQL-based backend with row-level security. This means only you can access your own data — not other users and not us, except as required for service operation.</p>
            <p>Profile pictures and CV files are stored via Cloudinary with your cloud account credentials.</p>
          </Section>

          <Section title="4. Data Sharing">
            <p>We do not sell, trade, or transfer your personal information to third parties. We may share data only in the following circumstances:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>When required by law or legal process</li>
              <li>To protect the rights, property, or safety of our users</li>
              <li>With your explicit consent</li>
            </ul>
          </Section>

          <Section title="5. Third-Party Services">
            <p>JobTrackr uses the following third-party services:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li><strong className="text-gray-700 dark:text-gray-300">Supabase</strong> — Database, authentication, and storage</li>
              <li><strong className="text-gray-700 dark:text-gray-300">Cloudinary</strong> — Image and file storage for avatars and CVs</li>
            </ul>
            <p className="mt-2">Each service has its own privacy policy. We encourage you to review them.</p>
          </Section>

          <Section title="6. Cookies & Local Storage">
            <p>JobTrackr uses browser localStorage to save your theme preference and UI settings. We do not use tracking cookies or third-party analytics cookies.</p>
          </Section>

          <Section title="7. Data Retention">
            <p>We retain your data as long as your account is active. You may delete your account at any time from Settings → Account → Danger Zone, which permanently removes all your data from our systems.</p>
          </Section>

          <Section title="8. Your Rights">
            <p>You have the right to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Access your data (via the Data tab in Settings)</li>
              <li>Export your data as CSV or JSON</li>
              <li>Delete your data and account at any time</li>
              <li>Update or correct your personal information</li>
            </ul>
          </Section>

          <Section title="9. Security">
            <p>We implement industry-standard security measures including encrypted connections (HTTPS), row-level security on the database, and secure password hashing via Supabase Auth. However, no system is completely secure and we cannot guarantee absolute security.</p>
          </Section>

          <Section title="10. Children's Privacy">
            <p>JobTrackr is intended for users aged 16 and above. We do not knowingly collect data from children under 16.</p>
          </Section>

          <Section title="11. Changes to This Policy">
            <p>We may update this policy occasionally. We will notify you of significant changes via email or an in-app notice. Continued use after changes constitutes acceptance.</p>
          </Section>

          <Section title="12. Contact">
            <p>For privacy-related questions or to exercise your rights, please contact us through the Settings page.</p>
          </Section>
        </div>
      </div>
    </div>
  )
}
