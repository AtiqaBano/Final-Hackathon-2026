
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet as WalletIcon,
  CreditCard,
  Receipt,
  History,
  ExternalLink,
} from "lucide-react";
import axios from "../api/axios";

export default function Wallet() {
  const navigate = useNavigate();

  const [balance, setBalance] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");
  const [loadingId, setLoadingId] = useState("");

  const loadWallet = async () => {
    try {
      const [walletRes, bookingRes, historyRes] = await Promise.all([
        axios.get("/payments/wallet"),
        axios.get("/bookings/my"),
        axios.get("/payments/history"),
      ]);

      setBalance(walletRes.data.walletBalance || 0);
      setBookings(
        Array.isArray(bookingRes.data)
          ? bookingRes.data
          : bookingRes.data.bookings || []
      );
      setPayments(historyRes.data.payments || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load wallet.");
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const payNow = async (booking) => {
    setLoadingId(booking._id);
    setMessage("");

    try {
      const key = `${booking._id}-${Date.now()}`;

      const { data } = await axios.post(
        `/payments/pay/${booking._id}`,
        {},
        { headers: { "Idempotency-Key": key } }
      );

      setMessage(data.message || "Payment successful.");
      await loadWallet();
    } catch (error) {
      setMessage(error.response?.data?.message || "Payment failed.");
    } finally {
      setLoadingId("");
    }
  };

  const payable = bookings.filter(
    (b) => b.paymentStatus !== "Paid" && b.status !== "Cancelled"
  );

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-navy">My Wallet</h1>
        <p className="mt-2 text-slate-500">
          Manage your simulated wallet payments.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-navy p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-teal/20" />
        <div className="relative">
          <div className="flex items-center gap-3 text-teal">
            <WalletIcon size={23} />
            <span className="font-semibold">Available Balance</span>
          </div>
          <h2 className="mt-5 text-4xl font-bold">
            Rs. {Number(balance).toLocaleString()}
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Sahulat simulated wallet
          </p>
        </div>
      </section>

      {message && (
        <p className="rounded-xl bg-teal/10 p-4 text-sm font-medium text-navy">
          {message}
        </p>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-bold text-navy">Pending Payments</h2>

        {payable.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No pending payments.
          </p>
        ) : (
          <div className="space-y-4">
            {payable.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-navy">
                    {booking.serviceName || "Service"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {booking.trackingNumber} · {booking.status}
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy">
                    Rs. {Number(booking.amount).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => payNow(booking)}
                  disabled={loadingId === booking._id}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-teal/90 disabled:opacity-60"
                >
                  <CreditCard size={17} />
                  {loadingId === booking._id ? "Processing..." : "Pay Now"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <History size={20} className="text-teal" />
          <h2 className="text-lg font-bold text-navy">Payment History</h2>
        </div>

        {payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No payment transactions yet.
          </p>
        ) : (
          <div className="space-y-4">
            {payments.map((payment) => (
              <div
                key={payment._id}
                className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-navy">
                    {payment.booking?.serviceName || "Service Payment"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {payment.booking?.trackingNumber || "Booking"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Receipt: {payment.receiptNumber}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(payment.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <div className="sm:text-right">
                    <p className="font-bold text-navy">
                      Rs. {Number(payment.amount).toLocaleString()}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">
                      {payment.status}
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      navigate(`/wallet/receipt/${payment._id}`)
                    }
                    className="flex items-center gap-1 rounded-lg border border-teal px-3 py-2 text-xs font-semibold text-teal hover:bg-teal/10"
                  >
                    <ExternalLink size={14} />
                    View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Receipt size={16} />
        Payments are simulated for hackathon demonstration.
      </div>
    </div>
  );
}
