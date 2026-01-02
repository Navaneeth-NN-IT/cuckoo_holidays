import React from 'react'
import Contact from '../components/Contact'
import { Helmet } from 'react-helmet-async'

export default function ContactPage(){
  return (
    <div>
      <Helmet>
        <title>Contact Us - Cuckoo Holidays | Coimbatore</title>
        <meta name="description" content="Get in touch with Cuckoo Holidays for your next trip. Call us at +91 73738 25020 or visit our office in Coimbatore. We are ready to plan your dream vacation." />
        <link rel="canonical" href="https://cuckooholidays.com/contact" />
      </Helmet>
      <Contact />
    </div>
  )
}
