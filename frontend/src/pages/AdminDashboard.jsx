import React, { useState, useEffect } from "react";
import axios from "axios";
import { ADMIN } from "@/constants/testIds";
import { toast } from "sonner";
import { 
  Users, 
  CalendarDays, 
  ShoppingBag, 
  DollarSign, 
  Activity, 
  RefreshCw, 
  Check, 
  X,
  Clock
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "https://sushi-buffet-hub.preview.emergentagent.com";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminData = async () => {
    try {
      const statsRes = await axios.get(`${BACKEND_URL}/api/admin/stats`, { withCredentials: true });
      const bookingsRes = await axios.get(`${BACKEND_URL}/api/reservations`, { withCredentials: true });
      const ordersRes = await axios.get(`${BACKEND_URL}/api/orders`, { withCredentials: true });

      setStats(statsRes.data);
      setBookings(bookingsRes.data);
      setOrders(ordersRes.data);
    } catch (e) {
      console.error("Admin data load failure", e);
      toast.error("Failed to load secure admin data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadAdminData();
  };

  const handleUpdateBookingStatus = async (bookingId, nextStatus) => {
    try {
      await axios.patch(
        `${BACKEND_URL}/api/reservations/${bookingId}`,
        { status: nextStatus },
        { withCredentials: true }
      );
      toast.success(`Booking status updated to ${nextStatus}.`);
      loadAdminData();
    } catch (e) {
      toast.error("Failed to update reservation status.");
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      await axios.patch(
        `${BACKEND_URL}/api/orders/${orderId}`,
        { status: nextStatus },
        { withCredentials: true }
      );
      toast.success(`Order status updated to ${nextStatus}.`);
      loadAdminData();
    } catch (e) {
      toast.error("Failed to update takeaway order status.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center font-serif text-2xl tracking-widest animate-pulse uppercase">
          Verifying Admin Credentials...
        </div>
      </div>
    );
  }

  return (
    <div 
      data-testid={ADMIN.dashboard}
      className="bg-[#FDFBF7] min-h-screen py-16 sm:py-24 px-6 sm:px-10 lg:px-12"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Title and Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-[#E3DCD2] pb-8">
          <div className="space-y-2 text-left">
            <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">Secure Backoffice Control</span>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1A1A]">Admin Manager Dashboard</h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-[#1A1A1A] text-white px-6 py-3.5 font-sans text-xs uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-[#D9534F] transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> 
            {refreshing ? "Refreshing..." : "Refresh Live Data"}
          </button>
        </div>

        {/* Stats Bento Grid */}
        {stats && (
          <div 
            data-testid={ADMIN.statsContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {/* Total Revenue */}
            <div className="bg-white p-8 border border-[#E3DCD2] space-y-4">
              <div className="flex justify-between items-center text-[#6B6A68]">
                <span className="font-sans text-xs uppercase tracking-wider font-bold">Total Sales</span>
                <DollarSign className="h-5 w-5 text-[#D9534F]" />
              </div>
              <p 
                data-testid={ADMIN.totalRevenue}
                className="font-serif text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]"
              >
                ${stats.total_revenue.toFixed(2)}
              </p>
              <p className="text-[10px] font-sans text-emerald-800 uppercase tracking-widest font-bold">✔ Realtime Takeaway Sales</p>
            </div>

            {/* Total Bookings */}
            <div className="bg-white p-8 border border-[#E3DCD2] space-y-4">
              <div className="flex justify-between items-center text-[#6B6A68]">
                <span className="font-sans text-xs uppercase tracking-wider font-bold">Total Reservations</span>
                <CalendarDays className="h-5 w-5 text-[#2E473B]" />
              </div>
              <p 
                data-testid={ADMIN.totalBookings}
                className="font-serif text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]"
              >
                {stats.total_bookings}
              </p>
              <p className="text-[10px] font-sans text-[#D9534F] uppercase tracking-widest font-bold">● Active table bookings</p>
            </div>

            {/* Total Takeaways */}
            <div className="bg-white p-8 border border-[#E3DCD2] space-y-4">
              <div className="flex justify-between items-center text-[#6B6A68]">
                <span className="font-sans text-xs uppercase tracking-wider font-bold">Takeaway Orders</span>
                <ShoppingBag className="h-5 w-5 text-indigo-800" />
              </div>
              <p 
                data-testid={ADMIN.totalOrders}
                className="font-serif text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]"
              >
                {stats.total_orders}
              </p>
              <p className="text-[10px] font-sans text-[#6B6A68] uppercase tracking-widest font-bold">● Total processed carts</p>
            </div>

            {/* Total Users */}
            <div className="bg-white p-8 border border-[#E3DCD2] space-y-4">
              <div className="flex justify-between items-center text-[#6B6A68]">
                <span className="font-sans text-xs uppercase tracking-wider font-bold">Registered Users</span>
                <Users className="h-5 w-5 text-[#1A1A1A]" />
              </div>
              <p className="font-serif text-3xl sm:text-4xl font-extrabold text-[#1A1A1A]">
                {stats.total_users}
              </p>
              <p className="text-[10px] font-sans text-emerald-800 uppercase tracking-widest font-bold">✔ Secure custom signups</p>
            </div>
          </div>
        )}

        {/* Dynamic Data Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Table Bookings controller */}
          <div className="lg:col-span-6 bg-white border border-[#E3DCD2] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E3DCD2] pb-4 flex justify-between items-center">
              <h3 className="font-serif text-2xl text-[#1A1A1A]">Live Reservations</h3>
              <span className="bg-[#2E473B] text-[#FDFBF7] text-[10px] font-sans font-bold uppercase tracking-widest px-3 py-1">
                {bookings.length} BOOKINGS
              </span>
            </div>

            {bookings.length === 0 ? (
              <p className="text-center py-12 font-sans text-sm text-[#6B6A68]">No reservations booked yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table 
                  data-testid={ADMIN.bookingsTable}
                  className="w-full text-left font-sans text-sm border-collapse"
                >
                  <thead>
                    <tr className="border-b border-[#E3DCD2] text-xs uppercase tracking-widest text-[#6B6A68]">
                      <th className="py-3 font-semibold">Guest</th>
                      <th className="py-3 font-semibold">Date/Time</th>
                      <th className="py-3 font-semibold">Guests</th>
                      <th className="py-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr 
                        key={booking.id} 
                        data-testid={ADMIN.bookingRow}
                        className="border-b border-[#E3DCD2]/40 last:border-0 hover:bg-[#FDFBF7]"
                      >
                        <td className="py-4 font-semibold text-[#1A1A1A]">
                          {booking.guest_name}
                          <span className="block text-xs font-normal text-[#6B6A68] mt-0.5">{booking.guest_phone}</span>
                        </td>
                        <td className="py-4 text-[#1A1A1A]">
                          {booking.date}
                          <span className="block text-xs text-[#6B6A68] mt-0.5">{booking.time_slot}</span>
                        </td>
                        <td className="py-4 font-bold text-center sm:text-left">{booking.num_guests}</td>
                        <td className="py-4 text-right">
                          <select
                            data-testid={ADMIN.bookingStatusSelect}
                            value={booking.status}
                            onChange={(e) => handleUpdateBookingStatus(booking.id, e.target.value)}
                            className="bg-[#F3EFE6] border border-[#E3DCD2] text-xs font-bold uppercase tracking-widest p-2 focus:outline-none cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Takeaway Orders controller */}
          <div className="lg:col-span-6 bg-white border border-[#E3DCD2] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E3DCD2] pb-4 flex justify-between items-center">
              <h3 className="font-serif text-2xl text-[#1A1A1A]">Takeaway Orders</h3>
              <span className="bg-[#D9534F] text-white text-[10px] font-sans font-bold uppercase tracking-widest px-3 py-1">
                {orders.length} ORDERS
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="text-center py-12 font-sans text-sm text-[#6B6A68]">No orders submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table 
                  data-testid={ADMIN.ordersTable}
                  className="w-full text-left font-sans text-sm border-collapse"
                >
                  <thead>
                    <tr className="border-b border-[#E3DCD2] text-xs uppercase tracking-widest text-[#6B6A68]">
                      <th className="py-3 font-semibold">Customer</th>
                      <th className="py-3 font-semibold">Items</th>
                      <th className="py-3 font-semibold">Total</th>
                      <th className="py-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr 
                        key={order.id} 
                        data-testid={ADMIN.orderRow}
                        className="border-b border-[#E3DCD2]/40 last:border-0 hover:bg-[#FDFBF7]"
                      >
                        <td className="py-4 font-semibold text-[#1A1A1A]">
                          {order.guest_name}
                          <span className="block text-xs font-normal text-[#6B6A68] mt-0.5">{order.guest_phone}</span>
                        </td>
                        <td className="py-4">
                          <div className="max-w-[200px] truncate text-xs text-[#6B6A68]" title={order.items.map((i) => `${i.name} (${i.quantity})`).join(", ")}>
                            {order.items.map((i) => `${i.name} (x${i.quantity})`).join(", ")}
                          </div>
                        </td>
                        <td className="py-4 font-bold text-[#D9534F]">${order.total_amount.toFixed(2)}</td>
                        <td className="py-4 text-right">
                          <select
                            data-testid={ADMIN.orderStatusSelect}
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className="bg-[#F3EFE6] border border-[#E3DCD2] text-xs font-bold uppercase tracking-widest p-2 focus:outline-none cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="preparing">Preparing</option>
                            <option value="ready">Ready</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
