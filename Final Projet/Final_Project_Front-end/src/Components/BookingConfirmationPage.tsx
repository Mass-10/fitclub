import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { readStoredToken } from "../lib/auth";
import { getBookingById, getCourseById, getPaymentStatus, type Booking, type Course } from "../lib/api";

export default function BookingConfirmationPage() {
  const navigate = useNavigate();
  const { bookingId } = useParams<{ bookingId: string }>();

  const token = readStoredToken();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    const loadConfirmation = async () => {
      try {
        if (!token) {
          navigate("/login", { replace: true });
          return;
        }
        if (!bookingId) {
          setError("Aucun identifiant de réservation fourni.");
          return;
        }

        setLoading(true);
        const bookingResponse = await getBookingById(token, bookingId);
        setBooking(bookingResponse.booking);

        const courseResponse = await getCourseById(bookingResponse.booking.courseId);
        setCourse(courseResponse.course);
        setError("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Impossible de charger la confirmation.");
      } finally {
        setLoading(false);
      }
    };

    void loadConfirmation();
  }, [bookingId, navigate, token]);

  const refreshPaymentStatus = async () => {
    if (!token || !booking?.paymentId) return;

    try {
      setStatusLoading(true);
      const statusResponse = await getPaymentStatus(token, booking.paymentId);
      setBooking((current) =>
        current
          ? {
              ...current,
              paymentStatus: statusResponse.status as Booking["paymentStatus"],
            }
          : current
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de rafraîchir le statut de paiement.");
    } finally {
      setStatusLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#181818]">
        <p className="text-white">Chargement de la confirmation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#181818]">
        <div className="rounded-lg bg-[#222222] p-8 text-center text-white shadow-lg">
          <p className="mb-4 text-red-400">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg bg-orange-500 px-4 py-3 font-bold text-white transition hover:bg-orange-600"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  if (!booking || !course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#181818] py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-[#222222] p-8 shadow-lg">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">Réservation confirmée</h1>
            <p className="mt-2 text-gray-400">Votre inscription est bien enregistrée.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-[#1c1c1c] p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-orange-300">Cours</p>
              <h2 className="mt-3 text-xl font-semibold text-white">{course.title}</h2>
              <p className="mt-2 text-gray-400">{course.description}</p>
              <div className="mt-4 space-y-2 text-sm text-gray-300">
                <p>
                  <span className="font-semibold text-white">Horaires :</span> {course.schedule.day} · {course.schedule.time}
                </p>
                {course.availableSpots !== undefined && (
                  <p>
                    <span className="font-semibold text-white">Places restantes :</span> {course.availableSpots}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-[#1c1c1c] p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-orange-300">Détails de la réservation</p>
              <div className="mt-4 space-y-3 text-sm text-gray-300">
                <p>
                  <span className="font-semibold text-white">Réservation :</span> #{booking.id.slice(0, 8)}
                </p>
                <p>
                  <span className="font-semibold text-white">Abonnement :</span> {booking.subscriptionType}
                </p>
                <p>
                  <span className="font-semibold text-white">Montant :</span> {booking.amount} FCFA
                </p>
                <p>
                  <span className="font-semibold text-white">Méthode :</span> {booking.paymentMethod ?? "Non définie"}
                </p>
                <p>
                  <span className="font-semibold text-white">Statut :</span>{" "}
                  <span className={booking.paymentStatus === "completed" ? "text-green-300" : "text-yellow-300"}>
                    {booking.paymentStatus === "completed" ? "Payé" : "En attente"}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {booking.paymentStatus !== "completed" && booking.paymentId && (
              <button
                onClick={refreshPaymentStatus}
                disabled={statusLoading}
                className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
              >
                {statusLoading ? "Rafraîchissement..." : "Rafraîchir le statut"}
              </button>
            )}

            <div className="grid gap-3 sm:auto-cols-max sm:grid-flow-col">
              <button
                onClick={() => navigate("/page-dashboard/bookings")}
                className="rounded-lg bg-gray-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-gray-600"
              >
                Voir mes réservations
              </button>
              <button
                onClick={() => navigate(`/booking/${course.id}`)}
                className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Retour aux cours
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
