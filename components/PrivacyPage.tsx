"use client";

import { activeNumber } from "@/lib/settings-store";
import { whatsappUrl } from "@/lib/whatsapp";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { useSettings } from "./SettingsProvider";

export function PrivacyPage() {
  const { settings } = useSettings();
  const privacyNumber = activeNumber(settings);
  const privacyMessage = "Assalamu Alaikum, I have a question about the MA'WA MentorBase privacy notice.";

  return (
    <>
      <Navbar showHiring={false} onHiring={() => undefined} />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Notice</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: December 3, 2026</p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-700">
          <section>
            <h2 className="text-xl font-bold text-navy">Information you choose to share</h2>
            <p className="mt-2">When you use a course or teacher inquiry form, this website passes the details you entered to WhatsApp to pre-fill a message draft. The message is not delivered to MA&apos;WA MentorBase unless you choose to send it in WhatsApp. MA&apos;WA MentorBase does not save these inquiry details in its website database. WhatsApp handles the draft and messages you send under its own terms and privacy practices.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy">Student reviews</h2>
            <p className="mt-2">If you submit a review, your rating and comment are stored in MongoDB Atlas and published publicly on this website immediately. Providing a display name is optional; if you leave it blank, the review appears as “Anonymous.” Please do not include private or sensitive information. An administrator can remove published reviews. To request removal of a review or ask a question, contact us using the WhatsApp link below.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy">Website settings and sign-in</h2>
            <p className="mt-2">Course fees, class durations, quiz content, slideshow images, and other public website settings are stored in MongoDB Atlas so updates can be shared with visitors. The administrator dashboard uses a short-lived, secure, HttpOnly sign-in cookie. Do not include sensitive personal information in WhatsApp inquiries.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy">Children and guardians</h2>
            <p className="mt-2">A parent or legal guardian should make inquiries and submit reviews on behalf of children. Please share only information needed to respond and do not include a child&apos;s sensitive information in a public review.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy">Service providers</h2>
            <p className="mt-2">The website is hosted on Vercel, and shared site settings are stored with MongoDB Atlas. These providers may process technical information needed to operate and secure their services under their own privacy terms.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-navy">Questions or privacy requests</h2>
            <p className="mt-2">For questions about this notice or information you sent to us, contact MA&apos;WA MentorBase on WhatsApp at +{privacyNumber}. For messages already sent, WhatsApp may also retain copies according to its own policies.</p>
            <a
              href={whatsappUrl(privacyNumber, privacyMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-navy px-4 py-2 font-bold text-white hover:bg-navy-deep"
            >
              Contact us on WhatsApp
            </a>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
