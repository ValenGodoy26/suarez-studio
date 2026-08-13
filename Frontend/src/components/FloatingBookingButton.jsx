import { CalendarDays } from "lucide-react";

export default function FloatingBookingButton() {
  return (
    <a href="#reserva" className="floating-booking-btn" aria-label="Reservar turno">
      <CalendarDays size={22} />
    </a>
  );
}