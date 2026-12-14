import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import {
  Mail,
  Phone,
  //MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const CONTACT_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID ||
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email",
    value: "shiporaworld@gmail.com",
    href: "mailto:shiporaworld@gmail.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+1 (754) 314-7822",
    href: "tel:+17543147822",
  },
  //   {
  //     icon: MapPin,
  //     label: "Office",
  //     value: "12 Ikeja Way, Lagos, Nigeria",
  //   },
  {
    icon: Clock,
    label: "Hours",
    value: "Mon–Sat, 8:00 AM – 7:00 PM",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    from_name: "",
    from_email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'failed'
  const [error, setError] = useState("");

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setError("");

    if (!SERVICE_ID || !CONTACT_TEMPLATE_ID || !PUBLIC_KEY) {
      setStatus("failed");
      setError("Email service is not configured. Please contact the admin.");
      return;
    }

    try {
      await emailjs.send(
        SERVICE_ID,
        CONTACT_TEMPLATE_ID,
        {
          from_name: form.from_name.trim(),
          from_email: form.from_email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          to_email: "support@swiftex.com", // admin destination
        },
        PUBLIC_KEY,
      );
      setStatus("sent");
      setForm({ from_name: "", from_email: "", subject: "", message: "" });
    } catch (err) {
      console.error("Contact email failed:", err);
      setStatus("failed");
      setError(
        err?.text || "Could not send your message. Please try again later.",
      );
    }
  };

  return (
    <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-col gap-2 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Get in <span className="text-[#4D148C]">Touch</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-500">
          Questions about a shipment, pricing, or partnership? Our team is ready
          to help you.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Form */}
        <div className="w-full lg:w-2/3 bg-white rounded-md border border-slate-200 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="Jane Doe"
                  value={form.from_name}
                  onChange={handleChange("from_name")}
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
              </div>
              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="jane@example.com"
                  value={form.from_email}
                  onChange={handleChange("from_email")}
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Subject
              </label>
              <input
                required
                type="text"
                placeholder="How can we help?"
                value={form.subject}
                onChange={handleChange("subject")}
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Message
              </label>
              <textarea
                required
                rows={6}
                placeholder="Write your message here..."
                value={form.message}
                onChange={handleChange("message")}
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C] resize-y"
              />
            </div>

            {status === "sent" && (
              <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Your message has been sent. We'll get back to you soon.
                </span>
              </div>
            )}

            {status === "failed" && (
              <div className="p-3.5 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error || "Could not send your message."}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full sm:w-auto bg-[#4D148C] hover:bg-[#3d0f70] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {status === "sending" ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </div>

        {/* Contact info cards */}
        <aside className="w-full lg:w-1/3 flex flex-col gap-3">
          {CONTACT_INFO.map((item) => {
            const Icon = item.icon;
            const content = (
              <div className="bg-white rounded-md border border-slate-200 p-4 flex items-start gap-3 hover:border-[#4D148C] transition">
                <div className="w-9 h-9 rounded bg-purple-50 text-[#4D148C] flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </span>
                  <span className="text-sm text-slate-800 font-medium">
                    {item.value}
                  </span>
                </div>
              </div>
            );
            return item.href ? (
              <a key={item.label} href={item.href} className="block">
                {content}
              </a>
            ) : (
              <div key={item.label}>{content}</div>
            );
          })}

          {/* <div className="mt-2 p-4 rounded-md bg-[#4D148C] text-white flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
              Need urgent help?
            </span>
            <p className="text-sm leading-relaxed text-purple-50">
              For time-sensitive shipments, call our 24/7 hotline and quote your
              tracking number.
            </p>
            <a
              href="tel:+2348001234567"
              className="mt-1 text-xs font-bold uppercase tracking-wider text-[#FF6600] hover:text-orange-300"
            >
              Call +1 →
            </a>
          </div> */}
        </aside>
      </div>
    </section>
  );
}
