import React from "react";
import { Link } from "react-router-dom";
import { HOME } from "@/constants/testIds";

export default function Footer() {
  return (
    <footer className="bg-[#2E473B] text-[#FDFBF7] py-16 sm:py-20 border-t border-[#1C2C24]">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-16">
        
        {/* Brand & Address info */}
        <div className="space-y-6">
          <div className="font-serif text-2xl font-bold uppercase tracking-widest leading-none">
            Hibachi Grill
            <span className="block text-xs font-sans tracking-[0.3em] text-[#E8DCC4] font-normal mt-1">
              & Supreme Buffet
            </span>
          </div>
          <p className="font-sans text-sm text-[#FDFBF7]/80 leading-relaxed max-w-sm">
            Sizable, modern dining venue bringing you unlimited portions of Chinese & Japanese favorites, 
            crafted fresh by our elite chefs. Grill meats, prime sushi, and hand-rolled dim sum.
          </p>
          <div className="space-y-1 font-sans text-xs uppercase tracking-widest text-[#E8DCC4]">
            <p>1200 Buffet Grand Boulevard</p>
            <p>Phone: (555) 888-9999</p>
          </div>
        </div>

        {/* Operating Hours and Booking */}
        <div className="space-y-6">
          <h4 className="font-serif text-lg uppercase tracking-wider text-[#E8DCC4]">Operating Hours</h4>
          <div className="space-y-3 font-sans text-sm">
            <div className="flex justify-between border-b border-[#FDFBF7]/10 pb-2">
              <span className="text-[#FDFBF7]/70 uppercase tracking-wider text-xs">Mon - Thu</span>
              <span className="font-medium text-xs">11:00 AM - 10:00 PM</span>
            </div>
            <div className="flex justify-between border-b border-[#FDFBF7]/10 pb-2">
              <span className="text-[#FDFBF7]/70 uppercase tracking-wider text-xs">Fri - Sat</span>
              <span className="font-medium text-xs">11:00 AM - 11:30 PM</span>
            </div>
            <div className="flex justify-between border-b border-[#FDFBF7]/10 pb-2">
              <span className="text-[#FDFBF7]/70 uppercase tracking-wider text-xs">Sunday Brunch</span>
              <span className="font-medium text-xs">10:30 AM - 10:00 PM</span>
            </div>
          </div>
          <p className="font-sans text-xs text-[#E8DCC4] tracking-wide uppercase italic">
            * Lunch rate applies 11:00 AM - 3:30 PM daily.
          </p>
        </div>

        {/* Quick Links & Platform badge */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-serif text-lg uppercase tracking-wider text-[#E8DCC4]">Quick Actions</h4>
            <div className="flex flex-wrap gap-4 font-sans text-xs uppercase tracking-widest">
              <Link to="/menu" className="hover:text-[#E8DCC4] border border-[#FDFBF7]/20 px-4 py-2 hover:border-[#E8DCC4] transition-all">
                Browse Menu
              </Link>
              <Link to="/reservations" className="hover:text-[#E8DCC4] border border-[#FDFBF7]/20 px-4 py-2 hover:border-[#E8DCC4] transition-all">
                Book a Table
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-[#FDFBF7]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-sans text-xs text-[#FDFBF7]/60 uppercase tracking-wider">
              &copy; {new Date().getFullYear()} Hibachi Supreme Buffet. All rights reserved.
            </p>
            <a
              data-testid={HOME.emergentLink}
              href="https://emergent.sh"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E8DCC4] hover:underline font-sans text-xs uppercase tracking-widest font-bold"
            >
              Powered by Emergent
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
