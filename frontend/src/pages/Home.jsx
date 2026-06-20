import React from "react";
import { Link } from "react-router-dom";
import { HOME } from "@/constants/testIds";
import { 
  Flame, 
  Smile, 
  Award, 
  MapPin, 
  CheckSquare, 
  Accessibility, 
  Clock, 
  UtensilsCrossed 
} from "lucide-react";

export default function Home() {
  const accessibilityList = [
    "Wheelchair-accessible car park",
    "Wheelchair-accessible entrance",
    "Wheelchair-accessible seating",
    "Wheelchair-accessible toilet"
  ];

  const highlights = [
    { title: "Fast Service", desc: "Expert hibachi masters & prompt buffet refilling.", icon: Flame },
    { title: "Great Beer Selection", desc: "Craft Japanese, Chinese & domestic options.", icon: Award },
    { title: "Great Dessert", desc: "Matcha crepe cakes, soft serve, fresh tarts.", icon: Smile },
    { title: "Great Tea Selection", desc: "Traditional Oolong, Jasmine, Green tea pots.", icon: UtensilsCrossed }
  ];

  const offerings = [
    "Unlimited sushi bar", "Live iron grill hibachi", "Golden roasted Peking duck",
    "Sichuan hot spicy beef", "Salt & pepper calamari", "Gourmet dim sum cart",
    "Fresh oysters & snow crab", "Decadent dessert selection", "Comforting ramen noodle soups",
    "Vegetarian stir fry dishes", "Artisanal cocktails & mocktails", "Espresso coffee bar"
  ];

  return (
    <div className="bg-[#FDFBF7]">
      {/* 1. Hero Landing Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-black overflow-hidden">
        {/* Visual background image with warm gradient overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.pexels.com/photos/17785784/pexels-photo-17785784.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt="Blazing Hibachi Chef cooking"
            className="w-full h-full object-cover opacity-70 scale-105 hover:scale-100 transition-transform duration-[4000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-transparent to-black/50" />
        </div>

        {/* Content container */}
        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center text-white space-y-8 py-20">
          <span className="font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.4em] text-[#E8DCC4] block animate-fadeIn">
            An Unlimited Sensation of Flavors
          </span>
          <h1
            data-testid={HOME.heroTitle}
            className="font-serif text-5xl sm:text-7xl lg:text-8xl tracking-tight leading-none text-white font-extrabold"
          >
            Hibachi Grill <br className="hidden sm:block" />
            <span className="text-[#E8DCC4]">& Supreme Buffet</span>
          </h1>
          <p
            data-testid={HOME.heroSubtitle}
            className="font-sans text-base sm:text-xl text-[#FDFBF7]/90 max-w-2xl mx-auto leading-relaxed font-light"
          >
            Step into our spacious modern venue and savor unlimited premium Chinese, Japanese & American favorites. 
            From sizzling custom-grilled hibachi meats to fresh masterfully rolled sushi platters.
          </p>
          <div className="pt-6 flex flex-col sm:flex-row justify-center items-center gap-5">
            <Link
              to="/order"
              data-testid={HOME.menuCTA}
              className="w-full sm:w-auto bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-bold px-10 py-5 hover:bg-[#C9302C] transition-all text-center"
            >
              Order Takeaway Now
            </Link>
            <Link
              to="/reservations"
              data-testid={HOME.reservationsCTA}
              className="w-full sm:w-auto bg-transparent border border-white text-white font-sans text-xs uppercase tracking-widest font-bold px-10 py-5 hover:bg-white hover:text-black transition-all text-center"
            >
              Reserve a Table
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Highlights Section (Bento layout style) */}
      <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-12 mx-auto max-w-7xl">
        <div className="text-center space-y-4 mb-20 max-w-3xl mx-auto">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">
            Why Dine With Us
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#1A1A1A]">
            The Supreme Standard of Hospitality
          </h2>
          <div className="h-[1px] w-24 bg-[#D9534F] mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {highlights.map((h, idx) => {
            const IconComponent = h.icon;
            return (
              <div 
                key={idx} 
                className="bg-white p-8 border border-[#E3DCD2] hover:border-[#1A1A1A] transition-all group flex flex-col justify-between min-h-[220px]"
              >
                <div className="space-y-4">
                  <IconComponent className="h-7 w-7 text-[#D9534F] stroke-1.5" />
                  <h3 className="font-serif text-xl text-[#1A1A1A] group-hover:text-[#D9534F] transition-colors">
                    {h.title}
                  </h3>
                  <p className="font-sans text-sm text-[#6B6A68] leading-relaxed">
                    {h.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Unlimited Buffet Section (Double-column image focal) */}
      <section className="bg-[#2E473B] text-[#FDFBF7] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        <div className="lg:col-span-5 relative min-h-[350px] lg:min-h-full">
          <img
            src="https://images.pexels.com/photos/7103710/pexels-photo-7103710.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt="Golden Chinese Buffet Layout"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-16 sm:py-24 space-y-8">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#E8DCC4] font-bold">
            All-You-Can-Eat Buffet
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#FDFBF7] leading-tight">
            Over 200 Handcrafted Fresh Buffet Delicacies Daily
          </h2>
          <p className="font-sans text-base text-[#FDFBF7]/80 leading-relaxed font-light">
            Our gourmet buffet stations feature premium carving meat counters, dim sum steamers, wok specialities, 
            healthy soups, freshly shucked raw oysters, prime snow crab legs, and sweet pastry counters. 
            All prepared fresh continuously so you experience ultimate food freshness.
          </p>
          
          <div className="grid grid-cols-2 gap-4 pt-4 font-sans text-xs uppercase tracking-widest text-[#E8DCC4]">
            <div className="flex items-center gap-3">
              <CheckSquare className="h-4 w-4 text-[#E8DCC4]" /> Live Teppanyaki station
            </div>
            <div className="flex items-center gap-3">
              <CheckSquare className="h-4 w-4 text-[#E8DCC4]" /> Premium raw sushi bar
            </div>
            <div className="flex items-center gap-3">
              <CheckSquare className="h-4 w-4 text-[#E8DCC4]" /> Unlimited meat carvings
            </div>
            <div className="flex items-center gap-3">
              <CheckSquare className="h-4 w-4 text-[#E8DCC4]" /> Decadent ice creams
            </div>
          </div>
        </div>
      </section>

      {/* 4. Offering & Popularity Section */}
      <section className="py-24 sm:py-32 px-6 sm:px-10 lg:px-12 mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div 
          data-testid={HOME.popularForSection} 
          className="lg:col-span-4 space-y-8 bg-[#F3EFE6] p-10 sm:p-12 border border-[#E3DCD2]"
        >
          <div className="space-y-2">
            <span className="font-sans text-xs uppercase tracking-widest text-[#D9534F] font-bold">Popular For</span>
            <h3 className="font-serif text-3xl text-[#1A1A1A]">Perfect For Any Occasion</h3>
          </div>
          <div className="space-y-4 font-sans text-sm text-[#6B6A68]">
            <p className="flex items-center gap-3 border-b border-[#E3DCD2] pb-3">
              <Clock className="h-4 w-4 text-[#D9534F]" />
              <span><strong>Solo Dining:</strong> Quick, fresh, counter service options.</span>
            </p>
            <p className="flex items-center gap-3 border-b border-[#E3DCD2] pb-3">
              <Clock className="h-4 w-4 text-[#D9534F]" />
              <span><strong>Business Lunch:</strong> Fast service for tight schedules.</span>
            </p>
            <p className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-[#D9534F]" />
              <span><strong>Family Dinners & Groups:</strong> Free parking & spacious tables.</span>
            </p>
          </div>
          <div className="space-y-3 font-sans text-xs uppercase tracking-wider text-[#1A1A1A]">
            <p>✔ Private dining room available</p>
            <p>✔ High chairs for children</p>
            <p>✔ Free premium onsite parking lot</p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-10">
          <div className="space-y-2">
            <span className="font-sans text-xs uppercase tracking-widest text-[#D9534F] font-bold">Special Offerings</span>
            <h2 className="font-serif text-4xl text-[#1A1A1A]">Authentic Favorites & Comfort Foods</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 font-sans text-sm text-[#1A1A1A] border-t border-[#E3DCD2] pt-8">
            {offerings.map((offering, idx) => (
              <div key={idx} className="flex items-center gap-3.5 py-1 border-b border-[#E3DCD2]/30">
                <div className="h-1.5 w-1.5 bg-[#D9534F]" />
                <span className="font-medium">{offering}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Accessibility Section (Ensuring verified restaurant details are featured) */}
      <section 
        data-testid={HOME.amenitiesSection} 
        className="bg-[#F3EFE6] border-y border-[#E3DCD2] py-20 sm:py-28 px-6 sm:px-10 lg:px-12"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold flex items-center gap-2">
              <Accessibility className="h-4 w-4" /> Comprehensive Accessibility
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A]">
              We Are Proud to Welcome Everyone
            </h2>
            <p className="font-sans text-[#6B6A68] text-sm sm:text-base leading-relaxed">
              At Hibachi Supreme Buffet, complete hospitality means creating a venue that is universally welcoming 
              and effortless to navigate for all our valued guests.
            </p>
          </div>
          
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accessibilityList.map((feature, idx) => (
              <div 
                key={idx}
                data-testid={HOME.accessibilityFeature}
                className="bg-white p-6 border border-[#E3DCD2] hover:border-[#1A1A1A] transition-all flex items-center gap-4"
              >
                <div className="bg-[#2E473B] text-white p-2.5">
                  <Accessibility className="h-4 w-4" />
                </div>
                <span className="font-sans text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#1A1A1A]">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Visual Interior Break section */}
      <section className="relative h-[450px] bg-black">
        <img
          src="https://images.pexels.com/photos/37996941/pexels-photo-37996941.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
          alt="Elegant restaurant interior seating"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-[#2E473B]/20 mix-blend-multiply" />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-[#FDFBF7] px-6 space-y-4">
          <p className="font-serif text-3xl sm:text-4xl tracking-wide max-w-xl">
            "An unmatched casual, cozy, and trendy atmosphere perfect for family outings & group tour events."
          </p>
          <span className="font-sans text-xs uppercase tracking-widest text-[#E8DCC4] font-semibold">
            - Elegant Dining Lounge
          </span>
        </div>
      </section>
    </div>
  );
}
