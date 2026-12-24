import type { Metadata, Viewport } from "next";

import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { PRIVACY_EMAIL_URL, SUPPORT_EMAIL } from "@/lib/contact";
import { APP_ORIGIN, SITE_HOST, SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/landing-v3/legal.css";

/* 2026-10-07: the sitewide chrome (LpNav + LpFooter inside main.lp) instead
   of the lv2 nav and footer; the body keeps its prose layout (legal.css). */

/* Status-bar zone matches the lp cream (Dynamic Island fix, 2026-08-31) */
export const viewport: Viewport = { themeColor: "#fbf6f1" };

const TITLE = "Privacy Policy | Pancake";
const DESCRIPTION =
  "How Pancake (Basalt AI Inc.) collects, uses, and protects personal data across our website, web app, and integrations.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_ORIGIN}/privacy` },
  // Its own share card (2026-10-07, audit 8.2): it shared as the homepage,
  // with the homepage title and no og:url.
  ...social({ path: "/privacy", title: TITLE, description: DESCRIPTION }),
};

/* The Google section supports OAuth verification. PAN-3400 adds the separate
   Warehouse Analytics application's scopes and data lifecycle. The existing
   Workspace app's scopes and retention commitments remain separate; changing
   those requires checking that application's owner and current verification. */

export default function PrivacyPolicyPage() {
  return (
    // No id here: the skip link's #main-content target is the first section past the nav, so
    // the next Tab reaches the page's content instead of the logo.
    <main className="lp">
      <LpNav />
      <section id="main-content" tabIndex={-1} className="lp-legal" aria-labelledby="privacy-heading">
        <article className="lp-legal__body">
          <p className="lp-legal__updated">Last updated: December 16, 2026</p>
          <h1 id="privacy-heading">Privacy Policy</h1>

          <p>
            Pancake is operated by Basalt AI Inc., 535 Mission St, San Francisco, CA 94105,
            USA. As part of its activities, Pancake may process personal data. We attach the
            utmost importance to the security and confidentiality of user data, whether
            collected via our website (
            <a href={SITE_ORIGIN} target="_blank" rel="noopener noreferrer">
              {SITE_ORIGIN}
            </a>
            ), web application (
            <a href={APP_ORIGIN} target="_blank" rel="noopener noreferrer">
              {APP_ORIGIN}
            </a>
            ), or integrations such as Slack, ChatGPT, Codex, and Claude.
          </p>

          <h2>1. Data We Collect</h2>
          <p>We may collect and process the following categories of personal data:</p>
          <ul>
            <li>
              <strong>Account Information:</strong> name, email address, company name
            </li>
            <li>
              <strong>Usage Data:</strong> interactions with the platform, feature usage, logs
            </li>
            <li>
              <strong>Technical Data:</strong> IP address, browser type, device information
            </li>
            <li>
              <strong>Slack Data (if applicable):</strong>
              <ul>
                <li>User IDs</li>
                <li>Workspace IDs</li>
                <li>Channel IDs</li>
                <li>Messages or content explicitly sent to the Pancake app</li>
                <li>Metadata associated with Slack interactions (timestamps, event types)</li>
              </ul>
            </li>
            <li>
              <strong>Agent Connector Data (if applicable):</strong> tool requests from the
              AI client you connect, the Pancake workspace records needed to answer them, and
              metadata about the connection. This may include your GTM Brain, business-contact
              lead records, signal settings, run history, and feedback.
            </li>
            <li>
              <strong>Demo Request Data (if applicable):</strong> your answers to our demo form,
              recordings and transcripts of calls with our AI voice agent, and the meeting you
              book. See section 10.
            </li>
            <li>
              <strong>Email Subscriptions (if applicable):</strong> the email address you give
              us in the footer of our website. We use it to send you Pancake news through our
              email provider, Loops. Each of these emails has an unsubscribe link.
            </li>
            <li>
              <strong>Warehouse Source Data (if applicable):</strong> records you choose to
              import from a connected service, account and resource identifiers, and the
              authorization needed to keep that import up to date. See section 11.
            </li>
          </ul>

          <h2>2. How We Use Data</h2>
          <p>We use collected data to:</p>
          <ul>
            <li>Provide and operate the Pancake service</li>
            <li>Authenticate users and manage accounts</li>
            <li>Improve product performance and features</li>
            <li>Ensure security and prevent abuse</li>
            <li>Respond to user requests and support inquiries</li>
          </ul>
          <p>
            <strong>Slack Data Usage:</strong>
          </p>
          <ul>
            <li>
              Slack data is only used to provide requested functionality within the Slack
              integration
            </li>
            <li>We do not use Slack data for advertising or unrelated purposes</li>
          </ul>

          <h2>3. Cookies &amp; Analytics</h2>
          <p>
            Our website uses cookies and similar technologies to understand how visitors use
            the site and to measure our marketing.
          </p>
          <ul>
            <li>
              <strong>Analytics:</strong> Google Analytics 4 (loaded through Google Tag
              Manager) and PostHog measure page views and product usage.
            </li>
            <li>
              <strong>Advertising measurement:</strong> tags from Meta, LinkedIn, and X
              measure the performance of our ad campaigns.
            </li>
            <li>
              <strong>Attribution:</strong> a first-party script records which page or
              campaign brought you to the site.
            </li>
          </ul>
          <p>
            You can remove or block cookies in your browser settings at any time. The website
            works without them.
          </p>

          <h2>4. Data We Do Not Use</h2>
          <p>
            In some cases, Pancake may receive data from Slack (such as event payloads or
            system logs) that is <strong>not actively used</strong>.
          </p>
          <ul>
            <li>
              This data is <strong>not processed beyond what is necessary for system operation</strong>
            </li>
            <li>
              It is <strong>not stored long-term</strong> and is automatically deleted
            </li>
          </ul>

          <h2>5. Data Retention</h2>
          <p>Personal data is retained only as long as necessary for the purposes described above:</p>
          <ul>
            <li>Account data: retained while the account is active</li>
            <li>
              Usage logs: retained for a limited period (e.g., up to 30 days) for security and
              debugging
            </li>
            <li>
              Slack data: retained only as needed to provide the service and may be deleted
              immediately after processing depending on the feature
            </li>
            <li>Demo requests and voice calls: as described in section 10</li>
            <li>Warehouse source records and connection credentials: as described in section 11</li>
          </ul>
          <p>We may retain certain data longer if required by law.</p>

          <h2>6. Your Rights</h2>
          <p>In accordance with GDPR and applicable laws, you have the right to:</p>
          <ul>
            <li>Access your data</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Restrict or object to processing</li>
            <li>Request data portability</li>
          </ul>
          <p>
            To exercise your rights, contact us at:{" "}
            <a href={PRIVACY_EMAIL_URL}>
              <strong>{SUPPORT_EMAIL}</strong>
            </a>
          </p>

          <h2>7. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to protect personal
            data from unauthorized access, loss, or disclosure. All data is transmitted over
            TLS/SSL and encrypted at rest using AES-256 on disk.
          </p>
          <p>Data is hosted on GCP infrastructure located in the United States.</p>

          <h2>8. Google User Data</h2>
          <h3>Google Workspace permissions</h3>
          <p>
            Pancake integrates with Google Workspace to work on behalf of our users. With
            your explicit consent, Pancake requests access to the following Google OAuth scopes:
          </p>
          <ul>
            <li>
              <code>https://www.googleapis.com/auth/userinfo.email</code> and{" "}
              <code>https://www.googleapis.com/auth/userinfo.profile</code> — to identify you
              and create your Pancake account.
            </li>
            <li>
              <code>https://mail.google.com/</code> — to read, compose, send, and manage Gmail
              messages on your behalf when you ask Pancake to triage your inbox or send email
              on your behalf.
            </li>
            <li>
              <code>https://www.googleapis.com/auth/drive</code> — to read, create, and modify
              files in your Google Drive that are relevant to tasks you delegate to Pancake.
            </li>
            <li>
              <code>https://www.googleapis.com/auth/documents</code> — to read and edit Google
              Docs you ask Pancake to work on.
            </li>
            <li>
              <code>https://www.googleapis.com/auth/spreadsheets</code> — to read and edit
              Google Sheets you ask Pancake to work on.
            </li>
            <li>
              <code>https://www.googleapis.com/auth/calendar</code> — to read your calendar,
              create events, and manage scheduling on your behalf.
            </li>
            <li>
              <code>https://www.googleapis.com/auth/contacts</code> — to look up and reference
              contacts when scheduling, sending email, or sharing files.
            </li>
          </ul>

          <h3>Google Analytics permissions and data</h3>
          <p>
            When you connect Google Analytics to Pancake, the dedicated Pancake
            application requests <code>openid</code>, <code>email</code> and{" "}
            <code>https://www.googleapis.com/auth/analytics.readonly</code>. We use your Google
            account identifier and email to identify the account granting access, list the
            Analytics accounts and properties it can access, and let you choose a GA4 property.
            This connection does not request the Google Workspace permissions listed above.
          </p>
          <p>
            After you choose a property and confirm an import, Pancake reads the report
            dimensions and metrics you configure and stores the results in your Pancake
            workspace. Saved authorization lets scheduled imports update those reports. This
            access cannot change your Analytics properties or their settings.
          </p>

          <h3>How we use Google user data</h3>
          <p>
            Google user data is used <strong>solely to provide and improve the user-facing
            features of Pancake</strong> — specifically, to let Pancake read, draft,
            schedule, and edit on your behalf in response to your instructions, or import and
            query the Analytics reports you choose in Warehouse. Google user data is not used
            for any other purpose.
          </p>

          <h3>How we share Google user data</h3>
          <p>
            For the Google Workspace features listed above, Google user data is processed by
            a single sub-processor:{" "}
            <strong>Anthropic, PBC</strong>, the provider of the large language model that
            powers Pancake&apos;s reasoning. Anthropic processes the data only to generate
            responses for Pancake and, per its commercial terms, does not retain prompts or
            completions beyond what is necessary to provide the service and does not use them
            to train its models. We do not share Google Workspace data with any other third party.
          </p>
          <p>
            Analytics reports imported into Warehouse are hosted on our GCP infrastructure
            and are available to authorized members of your Pancake workspace. If you ask an
            AI client connected to that workspace to query those records, the tool response is
            sent to that client as described in section 9. The Warehouse controls and retention
            described in section 11 apply to these imports.
          </p>

          <h3>How we protect Google user data</h3>
          <p>
            Google user data is encrypted in transit using TLS/SSL and at rest using AES-256.
            Access is restricted to authorized personnel via SSO and is logged and audited.
            OAuth tokens are stored in an encrypted secrets store.
          </p>

          <h3>How we retain and delete Google user data</h3>
          <p>
            Google Workspace data fetched to fulfill a user request is retained for{" "}
            <strong>up to 14 days</strong> and then automatically deleted. You can revoke
            Pancake&apos;s access at any time from your Google Account&apos;s{" "}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Third-party apps with account access
            </a>{" "}
            page, or by emailing{" "}
            <a href={PRIVACY_EMAIL_URL}>{SUPPORT_EMAIL}</a>. On revocation or
            account deletion, stored Google Workspace data is deleted within 14 days, except
            where retention is required by law.
          </p>
          <p>
            Google Analytics imports are saved Warehouse records, with the retention and
            deletion controls in section 11. Disconnecting the source stops new imports and
            removes its saved credentials from Pancake; it does not delete previously imported
            reports or their history. You can separately remove the application&apos;s access
            in your Google Account and request deletion of the imported records by contacting{" "}
            <a href={PRIVACY_EMAIL_URL}>{SUPPORT_EMAIL}</a>.
          </p>

          <h3>What we do not do with Google user data</h3>
          <ul>
            <li>We do <strong>not</strong> sell Google user data.</li>
            <li>
              We do <strong>not</strong> use Google user data for advertising, including
              personalized, retargeted, or interest-based advertising.
            </li>
            <li>
              We do <strong>not</strong> transfer Google user data to data brokers, or for
              credit-worthiness or lending purposes.
            </li>
            <li>
              We do <strong>not</strong> use Google user data to develop, improve, or train
              generalized or non-personalized AI/ML models. Anthropic, our model provider,
              does not train its models on Pancake customer data.
            </li>
            <li>
              Humans do not read Google user data except (a) with your explicit permission,
              (b) for security purposes (e.g., investigating abuse), (c) to comply with
              applicable law, or (d) where the data has been aggregated and anonymized for
              internal operations.
            </li>
          </ul>

          <h3>Limited Use disclosure</h3>
          <p>
            Pancake&apos;s use and transfer to any other app of information received from
            Google APIs will adhere to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.
          </p>

          <h2>9. AI Agent and Connector Integrations</h2>
          <p>
            You can connect a supported AI client, such as ChatGPT, Codex, or Claude, to one
            Pancake workspace. The client sends specific tool requests to Pancake after you
            sign in, choose the workspace, and approve access.
          </p>
          <h3>Data sent to your AI client</h3>
          <p>
            Pancake returns only the workspace data needed for the tool you or the client
            invokes. The client may use that data to answer your prompt. Data sent to the
            client is then processed under that provider&apos;s own terms and privacy policy.
            Pancake does not receive your full third-party chat transcript unless the client
            includes part of it in a tool request.
          </p>
          <h3>Connection security and control</h3>
          <p>
            Each connection uses OAuth and is limited to the workspace you approve. Access
            and refresh tokens are stored only as one-way hashes. You can revoke a connection
            in Pancake under Settings → Claude / Codex.
          </p>
          <h3>Retention</h3>
          <p>
            Pancake keeps non-secret connection metadata while the grant remains active. Any
            feedback or workspace change made through a connected client is retained like the
            same change made in the Pancake web app. Pancake does not create a separate copy of
            your third-party conversation solely because you use the connector.
          </p>

          <h2>10. Demo Requests and Voice Calls</h2>
          <p>
            On{" "}
            <a href={`${SITE_ORIGIN}/demo`} target="_blank" rel="noopener noreferrer">
              {`${SITE_HOST}/demo`}
            </a>{" "}
            you can book a demo with a short form, or talk to Juicy, our AI voice agent.
          </p>
          <h3>What we collect</h3>
          <ul>
            <li>
              <strong>Form answers:</strong> your work email, main goal, role, and company size.
              After you book, you can also tell us your CRM, your outbound tool, how many new
              prospects you reach a month, and when you want to start.
            </li>
            <li>
              <strong>Voice calls:</strong> the audio of the call, its transcript, and the
              answers the agent collects. A call starts only after you click &quot;Talk to
              Juicy&quot; and allow your microphone. The call screen tells you that you are
              talking to an AI agent and that the call is recorded.
            </li>
            <li>
              <strong>Booking details:</strong> your name, the meeting time you choose, and
              anything you add on the booking page.
            </li>
          </ul>
          <h3>How we use it</h3>
          <p>
            We use this data to route you to the right meeting, prepare for it, and keep a
            record of our conversations with your company. We do not sell it or use it for
            advertising.
          </p>
          <h3>Who processes it</h3>
          <ul>
            <li>
              <strong>ElevenLabs</strong> runs the voice agent. It receives the call audio, the
              transcript, your time zone, and where you are on the page (for example, whether
              you booked a time). The page does not send it your email address or your form
              answers. The agent&apos;s language model runs through ElevenLabs. The call
              software loads from the jsDelivr content delivery network when you start a call.
            </li>
            <li>
              <strong>Calendly</strong> schedules the meeting. Its calendar opens on the page
              with your email and answers filled in. You confirm the booking yourself.
            </li>
            <li>
              <strong>Attio</strong>, our CRM, stores your form answers. While a request waits
              for our team&apos;s review, it is also kept in our own database, hosted by{" "}
              <strong>Neon</strong>. Requests sent before December 2026 may also be in{" "}
              <strong>Supabase</strong>, and those sent before November 2026 in{" "}
              <strong>Airtable</strong>.
            </li>
            <li>
              <strong>Slack</strong> or <strong>SendGrid</strong>, by email, tells our team about
              a request to review, with your form answers. SendGrid also sends you the booking
              link. The voice agent posts a short summary of each call to our Slack, with a link
              to the call in ElevenLabs.
            </li>
          </ul>
          <h3>Retention</h3>
          <ul>
            <li>Call recordings and transcripts in ElevenLabs: deleted after 90 days</li>
            <li>
              Form answers, CRM records, and call summaries in our Slack: kept while we are in
              contact with you or your company, and deleted on request
            </li>
            <li>Bookings: kept in Calendly and our calendars as long as needed for the meeting</li>
          </ul>
          <p>
            To access or delete this data, contact{" "}
            <a href={PRIVACY_EMAIL_URL}>{SUPPORT_EMAIL}</a>.
          </p>

          <h2>11. Warehouse Source Connections</h2>
          <p>
            When you connect a source, its connection dialog explains the account access,
            available records and import choices for that service. You authorize access with
            the provider and explicitly confirm what Pancake should import into your workspace.
          </p>
          <h3>What we collect and use</h3>
          <ul>
            <li>
              <strong>Notion:</strong> content and metadata from the pages and databases you
              allow, and user information needed to identify people in those records.
            </li>
            <li>
              <strong>PostHog:</strong> project information and the events or query results
              imported from your selected project.
            </li>
            <li>
              <strong>Google Analytics:</strong> the account, property and report data described
              in section 8.
            </li>
            <li>
              <strong>Mailchimp:</strong> account, audience, contact, campaign and activity
              records covered by your import. Connecting a source does not activate exports;
              using it to write to Mailchimp requires a separate workflow choice.
            </li>
            <li>
              <strong>Grain and Gong:</strong> meeting or call metadata, participants and
              transcripts available through the access you authorize. The dialog explains
              whether access belongs to an individual or the company workspace.
            </li>
          </ul>
          <p>
            We use these records to provide your Warehouse tables, reports and the queries or
            workflows you request. Records are bound to your Pancake workspace. Connecting an
            AI client to query them is a separate authorization, described in section 9.
          </p>
          <h3>Credentials and disconnecting</h3>
          <p>
            Provider access and refresh tokens are encrypted and kept on the server, scoped
            to the workspace and connection. They are not returned to your browser or to AI
            clients. Disconnecting removes the saved access and stops new imports and any
            workflow access that shares that connection. The app explains when you also need
            to remove access in the provider&apos;s own settings.
          </p>
          <h3>Retention and deletion</h3>
          <p>
            We retain imported records and their history while they are needed to provide
            your workspace&apos;s saved tables and reports, including after you disconnect a
            provider. These saved imports do not have the 14-day automatic expiry described
            for Google Workspace requests in section 8. To request deletion of imported
            records or your workspace, contact{" "}
            <a href={PRIVACY_EMAIL_URL}>{SUPPORT_EMAIL}</a>. Records retained for a legal
            obligation are subject to that obligation.
          </p>

          <h2>12. Contact</h2>
          <p>For any questions or requests regarding your data, you can contact us at:</p>
          <p>
            <a href={PRIVACY_EMAIL_URL}>
              <strong>{SUPPORT_EMAIL}</strong>
            </a>
          </p>

          <h2>13. Changes to This Policy</h2>
          <p>
            This policy may be updated at any time. We encourage you to review it regularly.
            Significant changes will be communicated where appropriate.
          </p>
        </article>
      </section>
      <LpFooter />
    </main>
  );
}
