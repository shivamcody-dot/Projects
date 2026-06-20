import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { NAV } from "@/constants/testIds";
import { Menu, X, ShoppingBag, User, LogOut, ShieldAlert } from "lucide-react";

export default function Header() {
  const { user, logout } = useAuth();
  const { totalItems, cart, totalPrice } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinks = [
    { name: "Home", path: "/", testId: NAV.homeLink },
    { name: "Our Menu", path: "/menu", testId: NAV.menuLink },
    { name: "Book Table", path: "/reservations", testId: NAV.reservationsLink },
    { name: "Takeaway", path: "/order", testId: NAV.orderLink },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E3DCD2]/50 bg-[#FDFBF7]/80 backdrop-blur-xl transition-all duration-300">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-12">
        {/* Brand Logo */}
        <Link
          to="/"
          data-testid={NAV.logo}
          className="flex items-center gap-3 font-serif text-xl sm:text-2xl font-bold uppercase tracking-widest text-[#1A1A1A] hover:opacity-90"
        >
          <img
            src="https://images.pexels.com/photos/4725638/pexels-photo-4725638.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt="Sushi Icon"
            className="h-8 w-8 object-cover rounded-full border border-[#E3DCD2]"
          />
          <span className="leading-none text-left">
            Hibachi Grill
            <span className="block text-xs font-sans tracking-[0.3em] text-[#D9534F] font-normal mt-0.5">
              & Supreme Buffet
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10 font-sans text-sm uppercase tracking-widest font-medium text-[#1A1A1A]">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              data-testid={link.testId}
              className={`hover:text-[#D9534F] transition-colors relative py-2 ${
                location.pathname === link.path
                  ? "text-[#D9534F] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:bg-[#D9534F]"
                  : "text-[#1A1A1A]"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-5">
          {/* Takeaway Cart Quick Indicator */}
          <Link
            to="/order"
            className="relative p-2.5 hover:text-[#D9534F] transition-colors border border-[#E3DCD2] hover:border-[#1A1A1A]"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#D9534F] text-white text-[10px] font-sans font-bold h-4 w-4 flex items-center justify-center rounded-none animate-bounce">
                {totalItems}
              </span>
            )}
          </Link>

          {/* User Auth States */}
          {user ? (
            <div className="flex items-center gap-4">
              <span
                data-testid={NAV.userGreeting}
                className="text-xs font-sans uppercase tracking-widest text-[#6B6A68] border-r border-[#E3DCD2] pr-4 hidden lg:inline"
              >
                Welcome, {user.name}
              </span>
              
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  data-testid={NAV.adminLink}
                  className="p-2.5 text-[#2E473B] border border-[#2E473B] hover:bg-[#2E473B] hover:text-[#FDFBF7] transition-all uppercase text-[10px] tracking-widest font-bold flex items-center gap-1.5"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Admin
                </Link>
              )}

              <button
                onClick={handleLogout}
                data-testid={NAV.logoutButton}
                className="bg-[#2E473B] text-white font-sans text-[11px] uppercase tracking-widest font-semibold px-5 py-2.5 hover:bg-[#1C2C24] transition-colors flex items-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              data-testid={NAV.loginLink}
              className="bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-semibold px-6 py-3 hover:bg-[#C9302C] transition-colors flex items-center gap-2"
            >
              <User className="h-4 w-4" /> Login
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-4">
          <Link to="/order" className="relative p-2.5 text-[#1A1A1A] border border-[#E3DCD2]">
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#D9534F] text-white text-[10px] font-sans font-bold h-4 w-4 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 border border-[#E3DCD2] text-[#1A1A1A]"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="md:hidden border-t border-[#E3DCD2] bg-[#FDFBF7] py-6 px-6 space-y-4 shadow-lg animate-fadeIn">
          <nav className="flex flex-col gap-4 font-sans text-sm uppercase tracking-widest font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={link.testId}
                onClick={() => setIsOpen(false)}
                className={`hover:text-[#D9534F] py-2 border-b border-[#E3DCD2]/30 ${
                  location.pathname === link.path ? "text-[#D9534F]" : "text-[#1A1A1A]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="pt-4 flex flex-col gap-4 border-t border-[#E3DCD2]">
            {user ? (
              <>
                <div className="text-xs font-sans uppercase tracking-widest text-[#6B6A68]">
                  Logged in as <span className="font-bold text-[#1A1A1A]">{user.name}</span>
                </div>
                {user.role === "admin" && (
                  <Link
                    to="/admin"
                    data-testid={NAV.adminLink}
                    onClick={() => setIsOpen(false)}
                    className="border border-[#2E473B] text-[#2E473B] text-center font-sans text-xs uppercase tracking-widest font-semibold py-3 flex items-center justify-center gap-2"
                  >
                    <ShieldAlert className="h-4 w-4" /> Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  data-testid={NAV.logoutButton}
                  className="bg-[#2E473B] text-white text-center font-sans text-xs uppercase tracking-widest font-semibold py-3 flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                data-testid={NAV.loginLink}
                onClick={() => setIsOpen(false)}
                className="bg-[#D9534F] text-white text-center font-sans text-xs uppercase tracking-widest font-semibold py-3.5 flex items-center justify-center gap-2"
              >
                <User className="h-4 w-4" /> Login / Signup
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
