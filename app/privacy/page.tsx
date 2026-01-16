import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to home
      </Link>

      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>

        <div className="prose prose-green max-w-none">
          <p className="lead">Last updated: June 1, 2023</p>

          <p>
            At Wisely, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and
            safeguard your information when you visit our website or use our mobile application.
          </p>

          <h2>Information We Collect</h2>

          <p>We collect information that you provide directly to us, such as when you:</p>

          <ul>
            <li>Create an account</li>
            <li>Use our services</li>
            <li>Participate in surveys or promotions</li>
            <li>Contact customer support</li>
            <li>Engage with us on social media</li>
          </ul>

          <p>The types of information we may collect include:</p>

          <ul>
            <li>Personal identifiers (name, email address, phone number)</li>
            <li>Account credentials</li>
            <li>Payment information</li>
            <li>Shopping preferences</li>
            <li>Location data</li>
            <li>Device information</li>
          </ul>

          <h2>How We Use Your Information</h2>

          <p>We may use the information we collect for various purposes, including to:</p>

          <ul>
            <li>Provide, maintain, and improve our services</li>
            <li>Process transactions and send related information</li>
            <li>Send you technical notices, updates, and support messages</li>
            <li>Respond to your comments and questions</li>
            <li>Personalize your experience</li>
            <li>Monitor and analyze trends and usage</li>
            <li>Detect, investigate, and prevent fraudulent transactions and other illegal activities</li>
            <li>Comply with legal obligations</li>
          </ul>

          <h2>Sharing of Information</h2>

          <p>We may share your information with:</p>

          <ul>
            <li>Service providers who perform services on our behalf</li>
            <li>Partners with whom we offer co-branded services or promotions</li>
            <li>Third parties in connection with a merger, sale, or acquisition</li>
            <li>Law enforcement or other third parties as required by law</li>
          </ul>

          <h2>Your Choices</h2>

          <p>You have several choices regarding the use of your information:</p>

          <ul>
            <li>Account Information: You can update your account information through your account settings</li>
            <li>Marketing Communications: You can opt out of receiving promotional emails</li>
            <li>Location Information: You can prevent your device from sharing location information</li>
            <li>Cookies: You can set your browser to refuse all or some browser cookies</li>
          </ul>

          <h2>Data Security</h2>

          <p>
            We implement appropriate technical and organizational measures to protect the security of your personal
            information. However, no method of transmission over the Internet or electronic storage is 100% secure, so
            we cannot guarantee absolute security.
          </p>

          <h2>International Transfers</h2>

          <p>
            Your information may be transferred to, and maintained on, computers located outside of your state,
            province, country, or other governmental jurisdiction where the data protection laws may differ from those
            in your jurisdiction.
          </p>

          <h2>Children's Privacy</h2>

          <p>
            Our services are not intended for individuals under the age of 16, and we do not knowingly collect personal
            information from children under 16.
          </p>

          <h2>Changes to This Privacy Policy</h2>

          <p>
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new
            Privacy Policy on this page and updating the "Last updated" date.
          </p>

          <h2>Contact Us</h2>

          <p>If you have any questions about this Privacy Policy, please contact us at:</p>

          <p>
            <strong>Email:</strong> privacy@wisely.com
            <br />
            <strong>Address:</strong> Calle Gran Vía 1, Madrid, Spain
          </p>
        </div>
      </div>
    </div>
  )
}
