import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Receipt, ArrowLeft, CheckCircle, Printer } from "lucide-react";
import axios from "../api/axios";

export default function PaymentReceipt() {
  const { paymentId } = useParams();
  const navigate = useNavigate();

  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReceipt = async () => {
      try {
        const { data } = await axios.get(`/payments/receipt/${paymentId}`);
        setPayment(data.payment);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load receipt.");
      } finally {
        setLoading(false);
      }
    };

    loadReceipt();
  }, [paymentId]);

  if (loading) {
    return <p className="p-8 text-center text-slate-500">Loading receipt...</p>;
  }

  if (error || !payment) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="font-semibold text-red-500">{error || "Receipt not found."}</p>
        <button onClick={() => navigate("/wallet")} className="mt-5 rounded-xl bg-teal px-5 py-3 text-white">
          Back to Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        onClick={() => navigate("/wallet")}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-navy"
      >
        <ArrowLeft size={18} /> Back to Wallet
      </button>

      <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm print:shadow-none">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal/10 text-teal">
            <CheckCircle size={34} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy">Payment Successful</h1>
          <p className="mt-2 text-sm text-slate-500">Your Sahulat payment receipt</p>
        </div>

        <div className="my-8 border-t border-dashed border-slate-200" />

        <div className="text-center">
          <p className="text-sm text-slate-500">Amount Paid</p>
          <h2 className="mt-2 text-4xl font-bold text-navy">
            Rs. {Number(payment.amount).toLocaleString()}
          </h2>
          <span className="mt-3 inline-block rounded-full bg-teal/10 px-4 py-1 text-xs font-semibold text-teal">
            {payment.status}
          </span>
        </div>

        <div className="my-8 border-t border-dashed border-slate-200" />

        <div className="space-y-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Receipt Number</span>
            <span className="font-semibold text-navy">{payment.receiptNumber}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Booking Tracking</span>
            <span className="font-semibold text-navy">
              {payment.booking?.trackingNumber || "N/A"}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Service</span>
            <span className="font-semibold text-navy">
              {payment.booking?.serviceName || "Service"}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Payment Method</span>
            <span className="font-semibold text-navy">{payment.method}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Date</span>
            <span className="font-semibold text-navy">
              {new Date(payment.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 font-semibold text-white hover:bg-navy/90"
        >
          <Printer size={18} /> Print Receipt
        </button>
      </div>
    </div>
  );
}
