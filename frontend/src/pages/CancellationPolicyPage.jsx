import React from 'react'
import { AlertTriangle, CheckCircle, Calendar, FileText, ShieldAlert } from 'lucide-react'

export default function CancellationPolicyPage() {
  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-cuckoo-red mb-4">Cancellation Policy</h1>
          <p className="text-xl text-gray-400">CUCKOO HOLIDAYS™</p>
        </div>

        {/* Introduction */}
        <div className="bg-zinc-900/50 rounded-2xl p-8 mb-12 border border-zinc-800 text-center">
          <p className="text-gray-300 leading-relaxed text-lg">
            At CUCKOO HOLIDAYS™, all bookings are planned based on advance commitments made with hotels, transport providers, and service partners.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          
          {/* Guest-Initiated Cancellations */}
          <section className="bg-red-900/10 border border-red-900/30 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-red-500" />
              Guest-Initiated Cancellations
            </h2>
            <div className="space-y-4 text-gray-300">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-1 flex-shrink-0" />
                <p>The advance amount paid is <span className="text-red-400 font-bold">strictly non-refundable</span> under any circumstances.</p>
              </div>
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-1 flex-shrink-0" />
                <p>If a guest cancels a booking at any time after confirmation, the advance amount will be forfeited.</p>
              </div>
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-1 flex-shrink-0" />
                <p>No refund will be provided for no-shows, early departures, or unused services.</p>
              </div>
            </div>
          </section>

          {/* Company-Initiated Cancellations */}
          <section className="bg-green-900/10 border border-green-900/30 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-500" />
              Company-Initiated Cancellations
            </h2>
            <div className="space-y-4 text-gray-300">
              <p className="mb-4">If a tour is cancelled by CUCKOO HOLIDAYS™ due to operational, safety, or unavoidable circumstances:</p>
              <ul className="space-y-3 pl-2">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-2"></span>
                  <p>Guests will receive a <span className="text-green-400 font-bold">100% full refund</span> of the amount paid, or</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-2"></span>
                  <p>May choose to reschedule the tour to a later date, as per their preference.</p>
                </li>
              </ul>
            </div>
          </section>

          {/* Special Packages */}
          <section className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-cuckoo-red" />
              Special Packages
            </h2>
            <div className="space-y-2 text-gray-400">
              <p>Cancellation terms may vary for seasonal, promotional, or customized packages.</p>
              <p>Any such variations will be clearly communicated at the time of booking.</p>
            </div>
          </section>

          {/* Acceptance */}
          <section className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
              <FileText className="w-6 h-6 text-cuckoo-red" />
              Acceptance of Policy
            </h2>
            <p className="text-gray-400">
              By confirming a booking with CUCKOO HOLIDAYS™, the guest acknowledges and agrees to this Cancellation Policy.
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
