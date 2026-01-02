import React from 'react'
import { Shield, Lock, Eye, FileText, Mail, Phone } from 'lucide-react'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-cuckoo-red mb-4">Privacy Policy</h1>
          <p className="text-xl text-gray-400">CUCKOO HOLIDAYS™</p>
        </div>

        {/* Introduction */}
        <div className="bg-zinc-900/50 rounded-2xl p-8 mb-12 border border-zinc-800">
          <p className="text-gray-300 leading-relaxed mb-4">
            At CUCKOO HOLIDAYS™, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and safeguard your data when you access or use our website and services.
          </p>
          <p className="text-gray-300 leading-relaxed font-medium">
            By using this website, you agree to the practices described in this policy.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-12">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
              Information We Collect
            </h2>
            <div className="pl-11 space-y-6">
              <p className="text-gray-400">We collect only information required to manage enquiries, memberships, and trip coordination.</p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                  <h3 className="text-lg font-semibold text-white mb-3">a) Information You Provide</h3>
                  <ul className="space-y-2 text-gray-400 text-sm">
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Name, email address, and mobile number</li>
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Enquiry details and travel preferences</li>
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Trip-related information shared for planning purposes</li>
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Member account details</li>
                  </ul>
                </div>

                <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                  <h3 className="text-lg font-semibold text-white mb-3">b) Google Sign-In</h3>
                  <ul className="space-y-2 text-gray-400 text-sm">
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> When you sign in using Google Sign-In, we receive limited profile information such as your name and email address.</li>
                    <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> We do not access your Google password or any other private Google data.</li>
                  </ul>
                </div>
              </div>

              <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                <h3 className="text-lg font-semibold text-white mb-3">c) Automatically Collected Information</h3>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Basic browser, device, and usage information</li>
                  <li className="flex items-start gap-2"><span className="text-cuckoo-red">•</span> Non-identifiable analytics data to improve website performance</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
              Information We Do Not Collect
            </h2>
            <div className="pl-11">
              <div className="bg-red-900/10 border border-red-900/30 rounded-xl p-6">
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    We do not collect or process payments through this website
                  </li>
                  <li className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    We do not store credit card, debit card, or banking information
                  </li>
                  <li className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    All payment-related transactions, if any, are handled offline or through direct coordination.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
              How We Use Your Information
            </h2>
            <div className="pl-11">
              <ul className="grid md:grid-cols-2 gap-4 text-gray-400">
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Respond to enquiries and provide customer support</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Manage secure member login and access</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Share trip details, itineraries, and important updates</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Coordinate travel arrangements</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Improve our services and website experience</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Comply with legal, safety, and operational requirements</li>
              </ul>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
              Promotional Communication
            </h2>
            <div className="pl-11 space-y-4 text-gray-400 leading-relaxed">
              <p>We may use your email address or WhatsApp number to send service-related updates and promotional communications related to our travel offerings.</p>
              <p>Such communication will be relevant and limited. You may opt out of promotional messages at any time by using the unsubscribe option in emails or by contacting us directly.</p>
              <p className="font-semibold text-white">We do not share your contact details with third parties for marketing purposes.</p>
            </div>
          </section>

          {/* Section 5, 6, 7 */}
          <div className="grid md:grid-cols-3 gap-8">
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">5</span>
                Data Sharing
              </h2>
              <div className="pl-11 text-sm text-gray-400 space-y-3">
                <p>We do not sell, rent, or trade your personal information.</p>
                <p>Data may be shared only with trusted service providers such as authentication or analytics services, strictly for operational purposes.</p>
                <p>All third-party providers follow their own privacy and security practices.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">6</span>
                Data Security
              </h2>
              <div className="pl-11 text-sm text-gray-400">
                <p>We implement reasonable technical and organizational measures to protect your personal information from unauthorized access, misuse, loss, or alteration. Access to data is restricted to authorized personnel only.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">7</span>
                Data Retention
              </h2>
              <div className="pl-11 text-sm text-gray-400 space-y-3">
                <p>Personal data is retained only for as long as necessary to fulfil the purpose for which it was collected or to comply with legal and operational requirements.</p>
                <p>You may request deletion of your account or personal data, subject to applicable laws.</p>
              </div>
            </section>
          </div>

          {/* Section 8 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">8</span>
              Your Rights
            </h2>
            <div className="pl-11">
              <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                <p className="text-gray-400 mb-4">You have the right to:</p>
                <ul className="space-y-2 text-white font-medium">
                  <li className="flex items-center gap-2"><Eye className="w-4 h-4 text-cuckoo-red" /> Access your personal data</li>
                  <li className="flex items-center gap-2"><FileText className="w-4 h-4 text-cuckoo-red" /> Request correction of inaccurate information</li>
                  <li className="flex items-center gap-2"><Shield className="w-4 h-4 text-cuckoo-red" /> Request deletion of your data, where legally permissible</li>
                </ul>
                <p className="text-gray-500 text-sm mt-4">Requests can be made using the contact details below.</p>
              </div>
            </div>
          </section>

          {/* Section 9, 10, 11 */}
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">9</span>
                Cookies and Analytics
              </h2>
              <p className="pl-11 text-gray-400">The website may use cookies or similar technologies to improve functionality and analyze website usage. You can control cookie preferences through your browser settings.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">10</span>
                External Links
              </h2>
              <p className="pl-11 text-gray-400">Our website may contain links to third-party websites. CUCKOO HOLIDAYS™ is not responsible for the privacy practices or content of those sites.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">11</span>
                Changes to This Policy
              </h2>
              <p className="pl-11 text-gray-400">CUCKOO HOLIDAYS™ reserves the right to update this Privacy Policy at any time. Any changes will be posted on this page and will take effect immediately upon publication.</p>
            </section>
          </div>

          {/* Section 12 - Contact */}
          <section className="bg-gradient-to-r from-zinc-900 to-black p-8 rounded-2xl border border-zinc-800 mt-16">
            <h2 className="text-2xl font-bold text-white mb-8 text-center">Contact Information</h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
              <div className="flex flex-col items-center text-center p-6 bg-zinc-900/50 rounded-xl">
                <Mail className="w-8 h-8 text-cuckoo-red mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Email Us</h3>
                <a href="mailto:cuckooholidayz@gmail.com" className="text-gray-400 hover:text-cuckoo-red transition-colors">cuckooholidayz@gmail.com</a>
              </div>
              <div className="flex flex-col items-center text-center p-6 bg-zinc-900/50 rounded-xl">
                <Phone className="w-8 h-8 text-cuckoo-red mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Call Us</h3>
                <a href="tel:+917373825020" className="text-gray-400 hover:text-cuckoo-red transition-colors">+91 73738 25020</a>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  )
}
