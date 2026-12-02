"use client";

import { useState } from "react";
import { X, Copy, Check, QrCode, Share2, MessageCircle } from "lucide-react";
import { type Trip } from "@/lib/api/client";

interface ShareTripModalProps {
  isOpen: boolean;
  trip: Trip;
  canEdit: boolean;
  onClose: () => void;
}

export function ShareTripModal({ isOpen, trip, canEdit, onClose }: ShareTripModalProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || !canEdit) return null;

  const joinCode = (trip.joinCode || trip.id.substring(0, 8)).toUpperCase();
  const inviteUrl = `https://wanderwith.online/join/${joinCode}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(inviteUrl)}&margin=10`;

  function handleCopyCode() {
    navigator.clipboard.writeText(joinCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  function handleWhatsAppShare() {
    const text = `Hey! Join my trip "${trip.name}" on WanderWith! 🎒\n\nJoin Code: ${joinCode}\n\nJoin Link: ${inviteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: trip.name,
          text: `Join my trip "${trip.name}" on WanderWith! Join Code: ${joinCode}`,
          url: inviteUrl,
        });
      } catch {}
    } else {
      handleCopyLink();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-slate-200/80 space-y-5 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center">
              <QrCode size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Invite Travel Crew</h3>
              <p className="text-xs text-slate-500 font-medium">{trip.location}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* QR Code */}
        <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center space-y-2">
          <div className="w-48 h-48 bg-white p-2.5 rounded-xl shadow-xs border border-slate-200 flex items-center justify-center">
            <img
              src={qrCodeUrl}
              alt={`QR Code for ${trip.name}`}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Scan with phone camera to join trip
          </span>
        </div>

        {/* Join Code Box */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Trip Join Code
            </span>
            <span className="font-mono text-lg font-bold text-blue-600 tracking-wider">
              {joinCode}
            </span>
          </div>
          <button
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
          >
            {copiedCode ? <Check size={13} /> : <Copy size={13} />}
            {copiedCode ? "Copied" : "Copy Code"}
          </button>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleWhatsAppShare}
            className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
          >
            <MessageCircle size={15} className="text-emerald-600" />
            WhatsApp
          </button>

          <button
            onClick={handleNativeShare}
            className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Share2 size={15} />
            Share Link
          </button>
        </div>
      </div>
    </div>
  );
}
