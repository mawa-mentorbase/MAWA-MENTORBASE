import { MessageCircle } from "lucide-react";

export function SubmitButton() {
  return (
    <div>
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 py-3.5 font-bold text-white hover:bg-navy-deep">
        <MessageCircle className="size-5" /> Continue to WhatsApp
      </button>
      <p className="mt-2 text-center text-xs text-slate-600">WhatsApp opens with your message ready. Press <strong>Send</strong> there to submit it.</p>
    </div>
  );
}
