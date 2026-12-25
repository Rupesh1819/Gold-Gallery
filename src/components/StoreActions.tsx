import { MessageCircle, Navigation } from "lucide-react";
import { getWhatsAppUrl, storeDirectionsUrl } from "@/lib/store";

export default function StoreActions() {
  const whatsappUrl = getWhatsAppUrl();

  return (
    <div className="store-actions">
      <a className="btn btn-primary" href={storeDirectionsUrl} target="_blank" rel="noopener noreferrer">
        <Navigation size={16} aria-hidden="true" /> Get Directions
      </a>
      {whatsappUrl && (
        <a className="btn btn-secondary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} aria-hidden="true" /> Chat on WhatsApp
        </a>
      )}
    </div>
  );
}
