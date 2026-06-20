import React, { useState, useEffect } from "react";
import axios from "axios";
import { RESERVATIONS } from "@/constants/testIds";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Clock, Users, BookOpen, AlertCircle } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "https://sushi-buffet-hub.preview.emergentagent.com";

export default function Reservations() {
  const { user } = useAuth();
  
  // Reservation Form State
  const [guestName, setGuestName] = useState(user ? user.name : "");
  const [guestEmail, setGuestEmail] = useState(user ? user.email : "");
  const [guestPhone, setGuestPhone] = useState("");
  const [numGuests, setNumGuests] = useState(2);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("18:00");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [err, setErr] = useState("");

  // Existing user reservations
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Default Time slots (11:00 AM to 9:30 PM)
  const timeSlots = [
    { value: "11:30", label: "11:30 AM (Lunch)" },
    { value: "12:30", label: "12:30 PM (Lunch)" },
    { value: "13:30", label: "01:30 PM (Lunch)" },
    { value: "14:30", label: "02:30 PM (Lunch)" },
    { value: "16:00", label: "04:00 PM (Dinner)" },
    { value: "17:00", label: "05:00 PM (Dinner)" },
    { value: "18:00", label: "06:00 PM (Dinner)" },
    { value: "19:00", label: "07:00 PM (Dinner)" },
    { value: "20:00", label: "08:00 PM (Dinner)" },
    { value: "21:00", label: "09:00 PM (Dinner)" }
  ];

  const fetchUserBookings = async () => {
    if (!user) return;
    setLoadingBookings(true);
    try {
      const { data } = await axios.get(`${BACKEND_URL}/api/reservations`, {
        withCredentials: true
      });
      setBookings(data);
    } catch (e) {
      console.error("Failed to fetch user bookings", e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr("");
    setSuccess(false);

    if (!guestName || !guestEmail || !guestPhone || !date || !timeSlot) {
      setErr("Please fill out all required fields.");
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone,
        num_guests: parseInt(numGuests, 10),
        date,
        time_slot: timeSlot,
        special_requests: specialRequests
      };

      await axios.post(`${BACKEND_URL}/api/reservations`, payload, {
        withCredentials: true
      });

      setSuccess(true);
      toast.success("Table reserved successfully!");
      
      // Clear form inputs
      if (!user) {
        setGuestName("");
        setGuestEmail("");
      }
      setGuestPhone("");
      setNumGuests(2);
      setDate("");
      setSpecialRequests("");
      
      // Refresh reservation list
      fetchUserBookings();
    } catch (error) {
      const msg = error.response?.data?.detail || "Failed to make table reservation. Please try again.";
      setErr(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen py-16 sm:py-24 px-6 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-16">
        
        {/* Title */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">Secure Your Experience</span>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#1A1A1A]">Online Table Reservations</h1>
          <p className="font-sans text-[#6B6A68] text-sm sm:text-base leading-relaxed">
            Planning a family lunch, private dinner, or large group gathering? Book your dining table 
            hassle-free. Walk-ins are always welcome, but reservations ensure immediate seating.
          </p>
          <div className="h-[1px] w-24 bg-[#D9534F] mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Reservation Booking Form Column */}
          <div className="lg:col-span-7 bg-white border border-[#E3DCD2] p-8 sm:p-12 space-y-8">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A]">Table Booking Request</h2>
              <p className="font-sans text-xs uppercase tracking-wider text-[#6B6A68]">
                Please complete the form below. * Indicates required fields.
              </p>
            </div>

            {err && (
              <div 
                data-testid={RESERVATIONS.errorMessage}
                className="bg-red-50 text-[#C9302C] text-sm p-4 font-sans flex items-start gap-3 border border-red-200"
              >
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{err}</span>
              </div>
            )}

            {success && (
              <div 
                data-testid={RESERVATIONS.successMessage}
                className="bg-emerald-50 text-[#2E473B] text-sm p-5 font-sans border border-emerald-200"
              >
                <p className="font-bold uppercase tracking-wider text-xs mb-1">Reservation Confirmed!</p>
                <p>Your table booking request has been securely processed. We look forward to dining with you!</p>
              </div>
            )}

            <form 
              onSubmit={handleSubmit} 
              data-testid={RESERVATIONS.form}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Guest Name */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    data-testid={RESERVATIONS.guestNameInput}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter guest name"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>

                {/* Guest Email */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    data-testid={RESERVATIONS.guestEmailInput}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Phone number */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    data-testid={RESERVATIONS.guestPhoneInput}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="e.g. 555-888-9999"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>

                {/* Total Guests count */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Number of Guests *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="1"
                      max="40"
                      data-testid={RESERVATIONS.numGuestsInput}
                      value={numGuests}
                      onChange={(e) => setNumGuests(e.target.value)}
                      className="w-full bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm pr-8"
                    />
                    <Users className="absolute right-0 top-3 h-4 w-4 text-[#6B6A68]" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Date select */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Booking Date *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      data-testid={RESERVATIONS.dateInput}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm text-[#1A1A1A]"
                    />
                  </div>
                </div>

                {/* Time slot select */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Preferred Time *
                  </label>
                  <div className="relative">
                    <select
                      required
                      data-testid={RESERVATIONS.timeSlotSelect}
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm appearance-none pr-8 cursor-pointer"
                    >
                      {timeSlots.map((slot) => (
                        <option key={slot.value} value={slot.value} className="text-[#1A1A1A]">
                          {slot.label}
                        </option>
                      ))}
                    </select>
                    <Clock className="absolute right-0 top-3.5 h-4 w-4 text-[#6B6A68] pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div className="flex flex-col space-y-1.5">
                <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                  Special Requests / Dietary Notes
                </label>
                <textarea
                  rows="3"
                  data-testid={RESERVATIONS.specialRequestsInput}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="E.g. high chairs needed, gluten allergy, anniversary celebration..."
                  className="bg-transparent border border-[#E3DCD2] rounded-none p-4 focus:outline-none focus:border-[#D9534F] focus:ring-0 font-sans text-sm placeholder:text-[#6B6A68]"
                />
              </div>

              {/* Submit Reservation CTA */}
              <button
                type="submit"
                disabled={submitting}
                data-testid={RESERVATIONS.submitButton}
                className="w-full bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-bold py-5 hover:bg-[#C9302C] transition-all disabled:opacity-50"
              >
                {submitting ? "Booking Table..." : "Submit Reservation"}
              </button>
            </form>
          </div>

          {/* User Reservations History Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#2E473B] text-[#FDFBF7] p-8 border border-[#1C2C24]">
              <h3 className="font-serif text-2xl mb-4 text-[#E8DCC4]">Dining Venue Amenity Perks</h3>
              <ul className="space-y-3 font-sans text-xs sm:text-sm text-[#FDFBF7]/90">
                <li className="flex items-center gap-3">✔ Private dining room for special groups</li>
                <li className="flex items-center gap-3">✔ Over 300 free car parks onsite</li>
                <li className="flex items-center gap-3">✔ Wheelchair seating & toilet facilities</li>
                <li className="flex items-center gap-3">✔ Complete kid-friendly setup (High chairs)</li>
              </ul>
            </div>

            {/* List User Bookings */}
            <div className="bg-white border border-[#E3DCD2] p-8 space-y-6">
              <h3 className="font-serif text-xl text-[#1A1A1A] border-b border-[#E3DCD2] pb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#D9534F]" /> Your Bookings
              </h3>

              {!user ? (
                <div className="text-center py-6 font-sans text-xs text-[#6B6A68] space-y-3">
                  <p>Please register or sign in to track and view your active table bookings.</p>
                </div>
              ) : loadingBookings ? (
                <div className="text-center py-6 font-sans text-xs text-[#6B6A68]">
                  Loading your bookings...
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-6 font-sans text-xs text-[#6B6A68]">
                  No reservations found under your account.
                </div>
              ) : (
                <div 
                  data-testid={RESERVATIONS.listContainer}
                  className="space-y-4 max-h-[350px] overflow-y-auto pr-2"
                >
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      data-testid={RESERVATIONS.listItem}
                      className="p-4 border border-[#E3DCD2] space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[#1A1A1A] uppercase tracking-wider font-sans">
                          {booking.num_guests} Guests Table
                        </span>
                        <span className={`px-2 py-0.5 font-sans font-bold text-[9px] uppercase tracking-wider ${
                          booking.status === "confirmed" 
                            ? "bg-emerald-100 text-emerald-800" 
                            : booking.status === "cancelled" 
                            ? "bg-red-100 text-red-800" 
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                      <p className="font-sans text-[#6B6A68]">
                        Date: <strong className="text-[#1A1A1A]">{booking.date}</strong> | Time: <strong className="text-[#1A1A1A]">{booking.time_slot}</strong>
                      </p>
                      {booking.special_requests && (
                        <p className="font-sans text-[#6B6A68] italic border-t border-dashed border-[#E3DCD2] pt-1 mt-1">
                          " {booking.special_requests} "
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
