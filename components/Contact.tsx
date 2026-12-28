import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Phone, Mail, ArrowRight, Navigation, Loader2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { BUSINESS } from '../lib/business';
import { trackLead } from '../lib/tracking';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    details: ''
  });
  
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [formErrorMsg, setFormErrorMsg] = useState<string>('');
  const [loadMap, setLoadMap] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Performance: Lazy load map only when in view + Fade In Animation
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Trigger Fade In
          if (entry.target.classList.contains('fade-in-section')) {
             entry.target.classList.add('is-visible');
          }
          // Load Map if it's the map container
          if (entry.target === mapContainerRef.current) {
             setLoadMap(true);
          }
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "200px" });

    if (mapContainerRef.current) observer.observe(mapContainerRef.current);
    
    // Observe all fade-in sections within this component
    if (sectionRef.current) {
        const fadeEls = sectionRef.current.querySelectorAll('.fade-in-section');
        fadeEls.forEach(el => observer.observe(el));
    }

    return () => observer.disconnect();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('LOADING');
    setFormErrorMsg('');

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            access_key: "faed6a10-57e8-4faa-b1ec-74c37345ea30",
            subject: `New Lead: ${formData.firstName} ${formData.lastName}`,
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            phone: formData.phone,
            message: formData.details
        })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && (data.success === "true" || data.success === true)) {
        setStatus('SUCCESS');
        trackLead('contact-section');
        setFormData({ firstName: '', lastName: '', email: '', phone: '', details: '' });
        setTimeout(() => setStatus('IDLE'), 5000);
      } else {
        setStatus('ERROR');
        setFormErrorMsg(data.message || "There was a problem submitting the form. Please try again or call us at (678) 428-7630.");
      }
    } catch (error) {
      console.error("Form Error:", error);
      setStatus('ERROR');
      setFormErrorMsg("Network error. Please check your connection and try again.");
    }
  };

  return (
    <section ref={sectionRef} id="contact" className="relative bg-paper py-20 text-soot md:py-28">
      <div className="relative mx-auto max-w-[1560px] px-5 sm:px-8">
        
        <div className="mb-10 md:mb-14 fade-in-section">
            <h2 className="h-section">Tell us about your project</h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">Send the details below or call <a href={BUSINESS.phoneHref} className="font-bold text-brand-dark underline decoration-brand-gold underline-offset-4">{BUSINESS.phoneDisplay}</a>. We will set up a time to look at the property and give you a written quote.</p>
        </div>

        <div className="grid lg:grid-cols-[1.15fr_1fr] gap-[5px]">
          
          {/* Enhanced Glass Form */}
          <div className="fade-in-section">
            <div data-lead-form className="relative overflow-hidden border-t-[10px] border-soot bg-white p-6 sm:p-8 md:p-10">
                
                {status === 'SUCCESS' ? (
                  <div className="absolute inset-0 bg-white z-20 flex flex-col items-center justify-center text-center p-8 animate-[fadeIn_0.5s_ease-out]">
                    <CheckCircle2 className="mb-4 h-10 w-10 text-clay" aria-hidden="true" />
                    <h3 className="font-serif text-2xl font-bold text-brand-dark mb-2">Request Received!</h3>
                    <p className="text-gray-500">
                      Thank you, {formData.firstName || 'Customer'}. We have received your project details and will contact you shortly.
                    </p>
                    <button 
                      onClick={() => setStatus('IDLE')}
                      className="mt-6 link-line"
                    >
                      Send Another Request
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-display text-3xl font-bold uppercase text-brand-dark mb-6">Request a free estimate</h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                          <div className="space-y-2">
                            <label htmlFor="firstName" className="text-[15px] font-semibold text-soot">First Name</label>
                            <input 
                              id="firstName" 
                              name="firstName" 
                              type="text" 
                              required
                              value={formData.firstName}
                              onChange={handleChange}
                              className="w-full border border-joint bg-[#fbf9f4] p-3.5 text-base outline-none transition-colors placeholder-slate-500 focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot" 
                              placeholder="John" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="lastName" className="text-[15px] font-semibold text-soot">Last Name</label>
                            <input 
                              id="lastName" 
                              name="lastName" 
                              type="text" 
                              required
                              value={formData.lastName}
                              onChange={handleChange}
                              className="w-full border border-joint bg-[#fbf9f4] p-3.5 text-base outline-none transition-colors placeholder-slate-500 focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot" 
                              placeholder="Doe" 
                            />
                          </div>
                      </div>
                      
                      <div className="space-y-2">
                          <label htmlFor="email" className="text-[15px] font-semibold text-soot">Email Address</label>
                          <input 
                            id="email" 
                            name="email" 
                            type="email" 
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full border border-joint bg-[#fbf9f4] p-3.5 text-base outline-none transition-colors placeholder-slate-500 focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot" 
                            placeholder="john@example.com" 
                          />
                      </div>

                      <div className="space-y-2">
                          <label htmlFor="phone" className="text-[15px] font-semibold text-soot">Phone Number</label>
                          <input 
                            id="phone" 
                            name="phone" 
                            type="tel" 
                            required
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full border border-joint bg-[#fbf9f4] p-3.5 text-base outline-none transition-colors placeholder-slate-500 focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot" 
                            placeholder="(555) 000-0000" 
                          />
                      </div>

                      <div className="space-y-2">
                          <label htmlFor="details" className="text-[15px] font-semibold text-soot">Project Details</label>
                          <textarea 
                            id="details" 
                            name="details" 
                            rows={4} 
                            required
                            value={formData.details}
                            onChange={handleChange}
                            className="w-full border border-joint bg-[#fbf9f4] p-3.5 text-base outline-none transition-colors placeholder-slate-500 focus:border-soot focus:bg-white focus:ring-1 focus:ring-soot resize-none" 
                            placeholder="I'm interested in a paver patio with a fire pit..."
                          ></textarea>
                      </div>

                      {status === 'ERROR' && (
                        <div className="flex flex-col gap-2 p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">
                          <div className="flex items-center gap-2 font-bold select-none text-red-800">
                            <AlertCircle size={16} />
                            <span>Error Submitting</span>
                          </div>
                          <p className="leading-relaxed">
                            {formErrorMsg || "Something went wrong. Please try again or call us directly at (678) 428-7630."}
                          </p>
                        </div>
                      )}

                      <button 
                        type="submit"
                        disabled={status === 'LOADING'}
                        className="btn btn-gold group mt-4 w-full disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                          {status === 'LOADING' ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Sending Request...
                            </>
                          ) : (
                            <>
                              <span>Get my free estimate</span>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </>
                          )}
                      </button>
                    </form>
                  </>
                )}
            </div>
          </div>

          {/* Enhanced Service Area Layout */}
          <div className="fade-in-section flex flex-col gap-[5px]">
             
             {/* Map Container - Full Width in this column */}
             <div ref={mapContainerRef} className="relative w-full h-[300px] md:h-[360px] lg:flex-1 overflow-hidden bg-[#d9cfbe]">
                {loadMap ? (
                  <iframe 
                    title="AGS Stones - Driveway Pavers & Retaining Wall Contractor in Duluth, GA"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(`${BUSINESS.address.street}, ${BUSINESS.address.city}, ${BUSINESS.address.region} ${BUSINESS.address.postalCode}`)}&output=embed`}
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen={true} 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 w-full h-full "
                  ></iframe>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                    <div className="text-gray-400 flex flex-col items-center">
                       <MapPin size={32} className="mb-2 opacity-50"/>
                       <span className="text-sm">Loading Map...</span>
                    </div>
                  </div>
                )}
             </div>

             {/* SEO Location List - Glass */}
             <div className="bg-soot p-6 text-white md:p-8">
                 <div className="mb-6 grid gap-3 border-b border-white/10 pb-6 sm:grid-cols-2">
                   <a href={BUSINESS.phoneHref} className="flex items-center justify-center gap-2 btn btn-gold"><Phone size={17} /> {BUSINESS.phoneDisplay}</a>
                   <span className="flex items-center justify-center gap-2 text-sm text-white/70"><Clock size={15} className="text-brand-gold" /> {BUSINESS.hours.display}</span>
                 </div>
                 <h3 className="font-display font-bold uppercase text-2xl text-white mb-4">
                    Service Areas
                 </h3>
                 <div className="grid grid-cols-2 md:grid-cols-2 gap-y-3 gap-x-4">
                    {BUSINESS.areaServed.map(({ name: city }, index) => (
                       <div key={index} className="flex items-center gap-2 group cursor-default">
                          <span className="text-sm font-semibold text-white/85">
                             {city}, GA
                          </span>
                       </div>
                    ))}
                 </div>
                 <p className="mt-6 text-sm text-white/70 border-t border-white/10 pt-3">
                    Based at {BUSINESS.address.street}, {BUSINESS.address.city}, {BUSINESS.address.region}.
                 </p>
             </div>

          </div>

        </div>
      </div>
    </section>
  );
};
