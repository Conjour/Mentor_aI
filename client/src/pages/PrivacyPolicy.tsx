export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto py-12 px-6 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
      
      <div className="prose dark:prose-invert max-w-none space-y-6">
        <p className="text-muted-foreground">Last updated: October 14, 2025</p>

        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
          <p>
            Welcome to MentoraI. We respect your privacy and are committed to protecting your personal data. 
            This privacy policy explains how we collect, use, and safeguard your information when you use our 
            holistic wellness platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
          <p>We collect the following types of information:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Account Information:</strong> Email, username, and password</li>
            <li><strong>Health Data:</strong> Nutrition logs, workout plans, health metrics, sleep data, recovery metrics</li>
            <li><strong>Third-Party Data:</strong> Data from connected services like WHOOP (with your consent)</li>
            <li><strong>Usage Data:</strong> How you interact with our platform</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Provide and improve our wellness tracking services</li>
            <li>Personalize your experience with AI-powered recommendations</li>
            <li>Sync data from connected fitness devices and services</li>
            <li>Analyze trends in your health and fitness journey</li>
            <li>Send you notifications about your wellness goals</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Third-Party Integrations</h2>
          <p>
            MentoraI integrates with third-party services to enhance your experience. When you connect 
            services like WHOOP, we access only the data you authorize us to access. We use this data 
            solely to provide you with comprehensive wellness insights.
          </p>
          <p className="mt-2">
            Third-party services we integrate with include:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>WHOOP - For recovery, sleep, and workout data</li>
            <li>OpenAI - For AI-powered nutrition and wellness guidance</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
          <p>
            We implement industry-standard security measures to protect your data, including:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Encrypted data transmission (HTTPS)</li>
            <li>Secure password hashing</li>
            <li>Regular security audits</li>
            <li>Restricted access to personal data</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and data</li>
            <li>Disconnect third-party integrations at any time</li>
            <li>Export your data</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Data Retention</h2>
          <p>
            We retain your data for as long as your account is active. When you delete your account, 
            we permanently remove your personal data from our systems within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Children's Privacy</h2>
          <p>
            MentoraI is not intended for users under the age of 18. We do not knowingly collect 
            personal information from children.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Changes to This Policy</h2>
          <p>
            We may update this privacy policy from time to time. We will notify you of any changes 
            by posting the new privacy policy on this page and updating the "Last updated" date.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">10. Contact Us</h2>
          <p>
            If you have any questions about this privacy policy or your data, please contact us at:
          </p>
          <p className="mt-2">
            Email: Jamieson1399@gmail.com
          </p>
        </section>
      </div>
    </div>
  );
}
