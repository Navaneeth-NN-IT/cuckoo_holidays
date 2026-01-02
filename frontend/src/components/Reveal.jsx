import React, {useRef, useEffect} from 'react'

export default function Reveal({children, className = '', threshold = 0.12, rootMargin = '0px', delay = 0, ...props}){
  const ref = useRef()

  useEffect(()=>{
    const el = ref.current
    if(!el) return

    const obs = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          setTimeout(()=> el.classList.add('reveal-visible'), delay)
          obs.unobserve(el)
        }
      })
    },{threshold, rootMargin})

    obs.observe(el)
    return ()=> obs.disconnect()
  },[delay, threshold, rootMargin])

  return (
    <div ref={ref} className={`reveal ${className}`} {...props}>{children}</div>
  )
}
