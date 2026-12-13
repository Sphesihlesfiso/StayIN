import { LegalLayout } from "@/components/legal/legal-layout"

export default function CookiePolicy() {
  return (
    <LegalLayout
      title="Cookie Policy"
      description="Learn how StayIn uses cookies and similar technologies to operate the platform, maintain secure sessions and improve your experience."
      lastUpdated="13 December 2026"
    >
      <section>
        <h2>1. Introduction</h2>
        <p>
          This Cookie Policy explains how StayIn uses cookies and similar
          technologies when you visit or use our website.
        </p>
        <p>
          Cookies are small text files stored by your browser on your device.
          They can help websites remember information about your visit, maintain
          sessions and provide certain functionality.
        </p>
      </section>

      <section>
        <h2>2. Why we use cookies</h2>
        <p>Cookies may be used to:</p>
        <ul>
          <li>Maintain secure user sessions.</li>
          <li>Support login and authentication functionality.</li>
          <li>Remember certain website preferences.</li>
          <li>Protect the platform against misuse.</li>
          <li>Understand website usage, if analytics tools are introduced.</li>
        </ul>
      </section>

      <section>
        <h2>3. Types of cookies</h2>

        <h3>3.1 Essential cookies</h3>
        <p>
          These cookies are necessary for core website functionality. For
          example, StayIn may use an authentication cookie to maintain a
          logged-in session.
        </p>
        <p>
          Essential cookies cannot simply be disabled through a website
          preference setting without potentially affecting features such as
          login and account access.
        </p>

        <h3>3.2 Preference cookies</h3>
        <p>
          These cookies may remember preferences such as display settings or
          other choices, if StayIn implements cookie-based preference storage.
        </p>

        <h3>3.3 Analytics cookies</h3>
        <p>
          Analytics cookies may be introduced to help us understand how visitors
          use the platform, identify technical issues and improve the user
          experience.
        </p>
        <p>
          We will update this policy if analytics services are introduced and
          obtain consent where required.
        </p>

        <h3>3.4 Marketing cookies</h3>
        <p>
          StayIn does not currently describe marketing cookies as a core
          platform requirement. If advertising or marketing technologies are
          introduced, this policy will be updated to explain their purpose and
          how users can manage them.
        </p>
      </section>

      <section>
        <h2>4. Authentication cookies</h2>
        <p>
          When you log in to StayIn, we may use an authentication cookie to help
          identify your session and keep you signed in.
        </p>
        <p>
          Authentication cookies may be configured with security attributes such
          as HttpOnly, Secure and SameSite, depending on the deployment
          environment and application configuration.
        </p>
        <p>
          The actual cookie name, expiry period and configuration depend on the
          implementation used by StayIn.
        </p>
      </section>

      <section>
        <h2>5. Third-party technologies</h2>
        <p>
          Some technologies used to operate StayIn may be provided by third
          parties. These providers may use their own cookies or similar
          technologies depending on the services integrated into the platform.
        </p>
        <p>
          We will identify relevant third-party technologies and update this
          policy when they are introduced.
        </p>
      </section>

      <section>
        <h2>6. Managing cookies</h2>
        <p>
          Most web browsers allow you to view, block or delete cookies through
          their settings.
        </p>
        <p>
          Blocking essential cookies may prevent some StayIn features from
          working correctly, including account login and session management.
        </p>
        <p>
          Where non-essential cookies are used and consent is required, StayIn
          will provide an appropriate way to manage your preferences.
        </p>
      </section>

      <section>
        <h2>7. How long cookies remain on your device</h2>
        <p>
          Session cookies generally expire when your browser session ends.
          Persistent cookies remain on your device until they expire or are
          deleted.
        </p>
        <p>
          The duration of StayIn cookies depends on their purpose and technical
          configuration.
        </p>
      </section>

      <section>
        <h2>8. Changes to this policy</h2>
        <p>
          We may update this Cookie Policy when our cookie usage or technology
          changes. The updated version will be published on this page.
        </p>
      </section>

      <section>
        <h2>9. Contact us</h2>
        <p>If you have questions about our use of cookies, contact us at:</p>
        <ul>
          <li>Email: REPLACE WITH SUPPORT EMAIL</li>
          <li>Website: StayIn</li>
        </ul>
      </section>
    </LegalLayout>
  )
}
