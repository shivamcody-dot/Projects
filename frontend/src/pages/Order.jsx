import React, { useState, useEffect } from "react";
import axios from "axios";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { CART, CHECKOUT, MENU } from "@/constants/testIds";
import { toast } from "sonner";
import { Plus, Minus, Trash2, ShoppingBag, ShoppingCart, UserCheck, CreditCard, ShieldCheck } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "https://sushi-buffet-hub.preview.emergentagent.com";

export default function OrderPage() {
  const { user } = useAuth();
  const { cart, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart();
  
  // Checkout Modal / Form State
  const [showCheckout, setShowCheckout] = useState(false);
  const [guestName, setGuestName] = useState(user ? user.name : "");
  const [guestEmail, setGuestEmail] = useState(user ? user.email : "");
  const [guestPhone, setGuestPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [err, setErr] = useState("");

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr("");
    setSuccess(false);

    if (!guestName || !guestEmail || !guestPhone) {
      setErr("Please complete all checkout fields.");
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        guest_name: guestName,
        guest_email: guestEmail,
        guest_phone: guestPhone,
        items: cart.map((i) => ({
          menu_item_id: i.id,
          name: i.name,
          quantity: i.quantity,
          price: i.price,
        })),
        total_amount: totalPrice,
        order_type: "takeaway"
      };

      await axios.post(`${BACKEND_URL}/api/orders`, payload, {
        withCredentials: true,
      });

      setSuccess(true);
      toast.success("Takeaway order placed successfully!");
      clearCart();
    } catch (error) {
      const msg = error.response?.data?.detail || "Failed to place takeaway order. Please try again.";
      setErr(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen py-16 sm:py-24 px-6 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-5xl space-y-12">
        
        {/* Title */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">Takeway Shopping Cart</span>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#1A1A1A]">Your Takeaway Order</h1>
          <p className="font-sans text-[#6B6A68] text-sm sm:text-base leading-relaxed">
            Review your gourmet buffet passes and individual Chinese/Japanese takeaway dishes before checkout.
          </p>
          <div className="h-[1px] w-24 bg-[#D9534F] mx-auto mt-4" />
        </div>

        {/* Success Banner */}
        {success ? (
          <div 
            data-testid={CHECKOUT.successMessage}
            className="bg-emerald-50 text-[#2E473B] text-center p-12 sm:p-16 border border-emerald-200 space-y-4 max-w-2xl mx-auto"
          >
            <ShieldCheck className="h-16 w-16 text-[#2E473B] mx-auto stroke-1" />
            <h2 className="font-serif text-3xl font-bold text-[#1A1A1A]">Order Placed Successfully!</h2>
            <p className="font-sans text-sm text-[#6B6A68] leading-relaxed max-w-md mx-auto">
              Thank you for ordering with Hibachi Supreme Buffet. Your hot meal will be prepared immediately 
              for fresh takeaway collection. Please collect in 15-20 minutes.
            </p>
            <div className="pt-4">
              <button
                onClick={() => {
                  setSuccess(false);
                  setShowCheckout(false);
                }}
                className="bg-[#2E473B] text-[#FDFBF7] font-sans text-xs uppercase tracking-widest font-semibold px-8 py-3.5 hover:bg-[#1C2C24] transition-colors"
              >
                Order Something Else
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          /* Empty Cart state */
          <div 
            data-testid={CART.emptyMessage}
            className="text-center py-20 bg-white border border-[#E3DCD2] space-y-6 max-w-2xl mx-auto"
          >
            <ShoppingBag className="h-16 w-16 text-[#6B6A68] mx-auto stroke-1" />
            <h3 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A]">Your Takeaway Cart is Empty</h3>
            <p className="font-sans text-sm text-[#6B6A68] max-w-md mx-auto leading-relaxed">
              Add some of our freshly prepared flame-grilled hibachi, premium sushi combos or crispy starters.
            </p>
            <div className="pt-2">
              <a
                href="/menu"
                className="bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-bold px-8 py-4 hover:bg-[#C9302C] transition-colors inline-block"
              >
                Browse Our Menu
              </a>
            </div>
          </div>
        ) : (
          /* Cart active layout */
          <div 
            data-testid={CART.container}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            {/* Cart Items list */}
            <div className="lg:col-span-7 bg-white border border-[#E3DCD2] p-6 sm:p-10 space-y-6">
              <h2 className="font-serif text-2xl text-[#1A1A1A] border-b border-[#E3DCD2] pb-3">Takeaway Items ({cart.length})</h2>
              
              <div className="space-y-4 division-y division-[#E3DCD2]">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    data-testid={`cart-item-${item.id}`}
                    className="flex items-center justify-between gap-4 py-4 border-b border-[#E3DCD2]/50 last:border-0"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-16 w-16 object-cover bg-muted border border-[#E3DCD2]"
                      />
                      <div className="space-y-1">
                        <h4 className="font-serif text-base sm:text-lg font-bold text-[#1A1A1A] leading-tight">
                          {item.name}
                        </h4>
                        <p className="font-sans text-xs text-[#D9534F] font-semibold">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Quantity adjusting controls */}
                      <div className="flex items-center border border-[#E3DCD2]">
                        <button
                          data-testid={CART.itemDecrement}
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-2 hover:bg-[#F3EFE6] transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span 
                          data-testid={CART.itemQuantity}
                          className="px-3 font-sans text-xs font-bold text-[#1A1A1A]"
                        >
                          {item.quantity}
                        </span>
                        <button
                          data-testid={CART.itemIncrement}
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-2 hover:bg-[#F3EFE6] transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Remove item button */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-[#6B6A68] hover:text-[#C9302C] transition-colors border border-transparent hover:border-[#E3DCD2]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Summary & Checkout activator */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#F3EFE6] border border-[#E3DCD2] p-8 space-y-6">
                <h3 className="font-serif text-xl sm:text-2xl text-[#1A1A1A]">Summary of Order</h3>
                
                <div className="space-y-3 font-sans text-sm border-t border-b border-[#E3DCD2] py-4">
                  <div className="flex justify-between text-[#6B6A68]">
                    <span>Items Subtotal</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B6A68]">
                    <span>Sales Tax (8.25%)</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between text-[#6B6A68]">
                    <span>Takeaway Packaging</span>
                    <span className="font-semibold text-emerald-800 uppercase tracking-widest text-[10px]">Free</span>
                  </div>
                </div>

                <div className="flex justify-between items-center font-serif text-xl sm:text-2xl font-bold">
                  <span>Grand Total</span>
                  <span data-testid={CART.totalPrice} className="text-[#D9534F]">${totalPrice.toFixed(2)}</span>
                </div>

                {!showCheckout ? (
                  <button
                    data-testid={CART.checkoutButton}
                    onClick={() => setShowCheckout(true)}
                    className="w-full bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-bold py-5 hover:bg-[#C9302C] transition-colors flex items-center justify-center gap-2"
                  >
                    <UserCheck className="h-4 w-4" /> Proceed to Checkout
                  </button>
                ) : (
                  <button
                    onClick={() => setShowCheckout(false)}
                    className="w-full border border-[#1A1A1A] text-[#1A1A1A] font-sans text-xs uppercase tracking-widest font-semibold py-4 hover:bg-[#1A1A1A] hover:text-white transition-colors"
                  >
                    Cancel Checkout
                  </button>
                )}
              </div>

              {/* Secure ordering disclaimer */}
              <div className="bg-white border border-[#E3DCD2] p-6 text-xs text-[#6B6A68] space-y-2">
                <p className="font-sans font-bold text-[#1A1A1A] uppercase tracking-wider">✔ Fresh Takeaway Guarantee</p>
                <p className="font-sans leading-relaxed">
                  All takeaway lunch and dinner items are packed in eco-friendly insulated packaging to preserve 
                  warmth and flavor freshness until you arrive.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Checkout Form Section */}
        {showCheckout && !success && cart.length > 0 && (
          <div 
            data-testid={CHECKOUT.modal}
            className="bg-white border border-[#E3DCD2] p-8 sm:p-12 space-y-8 animate-fadeIn"
          >
            <div className="space-y-2 border-b border-[#E3DCD2] pb-4">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A]">Secure Takeaway Checkout</h3>
              <p className="font-sans text-xs uppercase tracking-wider text-[#6B6A68]">
                Provide your contact details. Pay securely at the counter upon pickup.
              </p>
            </div>

            {err && (
              <div 
                data-testid={CHECKOUT.errorMessage}
                className="bg-red-50 text-[#C9302C] text-sm p-4 font-sans border border-red-200"
              >
                {err}
              </div>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Full Name */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    data-testid={CHECKOUT.nameInput}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="E.g. John Doe"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>

                {/* Email Address */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    data-testid={CHECKOUT.emailInput}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>

                {/* Contact Phone */}
                <div className="flex flex-col space-y-1.5">
                  <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    data-testid={CHECKOUT.phoneInput}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="e.g. 555-888-9999"
                    className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
                  />
                </div>
              </div>

              <div className="bg-[#F3EFE6] p-6 text-xs text-[#1A1A1A] font-sans flex items-start gap-4 border border-[#E3DCD2]">
                <CreditCard className="h-5 w-5 text-[#2E473B] mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold uppercase tracking-wider mb-1">Pay Securely At The Counter</p>
                  <p className="text-[#6B6A68]">
                    We accept credit cards, debit cards, and NFC mobile payments (Apple Pay / Google Pay) at the counter. 
                    No upfront online payment required!
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid={CHECKOUT.submitButton}
                className="w-full bg-[#2E473B] text-white font-sans text-xs uppercase tracking-widest font-bold py-5 hover:bg-[#1C2C24] transition-colors disabled:opacity-50"
              >
                {submitting ? "Processing Order..." : "Confirm Takeaway Order"}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
