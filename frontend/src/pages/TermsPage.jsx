import React from 'react'
import { FileText, Shield, AlertTriangle, CreditCard, Calendar, Map, UserCheck, Mail, Lock, Phone } from 'lucide-react'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-cuckoo-red mb-4">Terms and Conditions</h1>
          <p className="text-xl text-gray-400">CUCKOO HOLIDAYS™</p>
        </div>

        {/* Introduction */}
        <div className="bg-zinc-900/50 rounded-2xl p-8 mb-12 border border-zinc-800">
          <p className="text-gray-300 leading-relaxed mb-4">
            Welcome to CUCKOO HOLIDAYS™. By accessing or using this website and our services, you agree to comply with and be bound by the following Terms and Conditions. Please read them carefully before using our website or confirming any travel service.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-12">
          
          {/* Section 1 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
              Website Usage
            </h2>
            <div className="pl-11 space-y-4 text-gray-400">
              <p>This website is intended for:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Submitting travel enquiries</li>
                <li>Member login and access via Google Sign-In</li>
                <li>Viewing and managing trip-related information</li>
              </ul>
              <p className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 text-sm">
                The website does not process online payments. All bookings, pricing confirmations, and payments are handled offline through direct communication with CUCKOO HOLIDAYS™.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
              Eligibility
            </h2>
            <div className="pl-11 text-gray-400">
              <p>By using this website, you confirm that:</p>
              <ul className="list-disc pl-5 space-y-2 mt-2">
                <li>You are legally capable of entering into a binding agreement</li>
                <li>The information you provide is accurate, complete, and up to date</li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
              Enquiries and Bookings
            </h2>
            <div className="pl-11 text-gray-400">
              <ul className="space-y-3">
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Submitting an enquiry does not guarantee availability or confirmation</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Bookings are confirmed only after acceptance of terms and receipt of the required advance amount</li>
                <li className="flex items-start gap-2"><span className="text-cuckoo-red mt-1.5">▪</span> Package prices may vary based on season, availability, group size, and supplier conditions</li>
              </ul>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
              Payments
            </h2>
            <div className="pl-11">
              <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800">
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    An advance payment is required to confirm any booking
                  </li>
                  <li className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    The advance amount is strictly non-refundable in case of guest-initiated cancellation
                  </li>
                  <li className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    Balance payment terms will be communicated at the time of booking
                  </li>
                  <li className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-cuckoo-red flex-shrink-0" />
                    All payments are handled outside the website.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">5</span>
              Cancellation Policy
            </h2>
            <div className="pl-11 grid md:grid-cols-2 gap-6">
              <div className="bg-red-900/10 border border-red-900/30 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Guest-Initiated Cancellations</h3>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li className="flex items-start gap-2"><span className="text-red-500">•</span> The advance amount paid is non-refundable under all circumstances</li>
                  <li className="flex items-start gap-2"><span className="text-red-500">•</span> No refund will be provided for no-shows or unused services</li>
                </ul>
              </div>
              <div className="bg-green-900/10 border border-green-900/30 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Company-Initiated Cancellations</h3>
                <p className="text-gray-400 text-sm mb-2">If CUCKOO HOLIDAYS™ cancels a tour due to operational, safety, or unavoidable reasons:</p>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li className="flex items-start gap-2"><span className="text-green-500">•</span> A 100% full refund of the amount paid will be provided, or</li>
                  <li className="flex items-start gap-2"><span className="text-green-500">•</span> The booking may be rescheduled to a later date, as per guest preference</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 6, 7, 8 */}
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">6</span>
                Travel Itineraries and Changes
              </h2>
              <div className="pl-11 text-gray-400 space-y-2">
                <p>Itineraries may be modified due to weather conditions, safety advisories, local regulations, or operational requirements.</p>
                <p>Such changes are made in the best interest of guest safety and experience.</p>
                <p>CUCKOO HOLIDAYS™ is not responsible for delays or changes caused by third-party service providers.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">7</span>
                Accommodation and Transportation
              </h2>
              <div className="pl-11 text-gray-400 space-y-2">
                <p>Accommodation is provided on a sharing basis unless otherwise specified.</p>
                <p>Transportation is arranged strictly as per vehicle capacity mentioned in the itinerary.</p>
                <p>Any damage to hotel, camp, or vehicle property will be charged to the responsible individual or group.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">8</span>
                Activities and Safety
              </h2>
              <div className="pl-11 text-gray-400 space-y-2">
                <p>Activities such as adventure sports, campfires, DJ nights, or swimming pool access are subject to weather conditions and local permissions.</p>
                <p>Guests must follow safety instructions given by trip coordinators, guides, or local authorities.</p>
                <p>CUCKOO HOLIDAYS™ is not responsible for injuries or accidents resulting from non-compliance with safety guidelines.</p>
              </div>
            </section>
          </div>

          {/* Section 9, 10 */}
          <div className="grid md:grid-cols-2 gap-8">
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">9</span>
                User Responsibilities
              </h2>
              <div className="pl-11 bg-zinc-900 p-6 rounded-xl border border-zinc-800 h-full">
                <p className="text-gray-400 mb-3">Guests are responsible for:</p>
                <ul className="space-y-2 text-white text-sm">
                  <li className="flex items-center gap-2"><UserCheck className="w-4 h-4 text-cuckoo-red" /> Providing accurate personal and travel details</li>
                  <li className="flex items-center gap-2"><FileText className="w-4 h-4 text-cuckoo-red" /> Carrying valid identification and required travel documents</li>
                  <li className="flex items-center gap-2"><Shield className="w-4 h-4 text-cuckoo-red" /> Maintaining discipline and respectful behavior during tours</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">10</span>
                Liability Disclaimer
              </h2>
              <div className="pl-11 bg-zinc-900 p-6 rounded-xl border border-zinc-800 h-full">
                <p className="text-gray-400 mb-3">CUCKOO HOLIDAYS™ acts as a travel coordinator and shall not be liable for:</p>
                <ul className="space-y-2 text-white text-sm">
                  <li className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-cuckoo-red" /> Delays, cancellations, or disruptions caused by third parties</li>
                  <li className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-cuckoo-red" /> Loss of personal belongings</li>
                  <li className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-cuckoo-red" /> Accidents, injuries, illnesses, or unforeseen incidents</li>
                </ul>
                <p className="text-gray-500 text-xs mt-4 italic">Participation in tours is at the guest’s own risk.</p>
              </div>
            </section>
          </div>

          {/* Section 11, 12, 13, 14, 15, 16 */}
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">11</span>
                Promotional Communication
              </h2>
              <p className="pl-11 text-gray-400">By using our services, you agree that CUCKOO HOLIDAYS™ may send service-related updates and promotional messages via email or WhatsApp. You may opt out of promotional communications at any time.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">12</span>
                Intellectual Property
              </h2>
              <p className="pl-11 text-gray-400">All website content, including text, images, logos, designs, and branding, is the exclusive property of CUCKOO HOLIDAYS™. Unauthorized use, reproduction, or distribution is strictly prohibited.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">13</span>
                Account Access and Security
              </h2>
              <div className="pl-11 text-gray-400 space-y-2">
                <p>Google Sign-In is used for secure authentication.</p>
                <p>Users are responsible for maintaining the confidentiality of their login access.</p>
                <p>CUCKOO HOLIDAYS™ is not responsible for unauthorized access resulting from user negligence.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">14</span>
                External Links
              </h2>
              <p className="pl-11 text-gray-400">The website may contain links to third-party websites. CUCKOO HOLIDAYS™ does not control and is not responsible for their content or policies.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">15</span>
                Changes to Terms
              </h2>
              <p className="pl-11 text-gray-400">CUCKOO HOLIDAYS™ reserves the right to modify these Terms and Conditions at any time. Updated terms will be posted on this page and will take effect immediately.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-3">
                <span className="bg-cuckoo-red/20 text-cuckoo-red w-8 h-8 rounded-full flex items-center justify-center text-sm">16</span>
                Governing Law
              </h2>
              <p className="pl-11 text-gray-400">These Terms and Conditions shall be governed by and interpreted in accordance with the laws of India. Any disputes shall be subject to the jurisdiction of the appropriate courts in India.</p>
            </section>
          </div>

          {/* Section 17 - Contact */}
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
