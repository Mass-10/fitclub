import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { readStoredToken } from "../lib/auth";
import { getBookingById, getCourseById, type Booking, type Course } from "../lib/api";

export default function BookingDetailPage() {
  const navigate = useNavigate();
  const { bookingId } = useParams<{ bookingId: string }>();
  const token = readStoredToken();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDetail = async () => {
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
        const response = await getBookingById(token, bookingId);
        setBooking(response.booking);
        const courseResponse = await getCourseById(response.booking.courseId);
        setCourse(courseResponse.course);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Impossible de charger le détail de réservation.");
      } finally {
        setLoading(false);
      }
    };

    void loadDetail();
  }, [bookingId, navigate, token]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#181818]">
        <p className="text-white">Chargement du détail...</p>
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
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-[#222222] p-8 shadow-lg">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Détails de la réservation</h1>
              <p className="mt-2 text-gray-400">Suivi de votre réservation de cours.</p>
            </div>
            <button
              onClick={() => navigate("/page-dashboard/bookings")}
              className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Retour aux réservations
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-[#1c1c1c] p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-orange-300">Réservation</p>
              <div className="mt-4 space-y-3 text-sm text-gray-300">
                <p>
                  <span className="font-semibold text-white">Réservation :</span> #{booking.id.slice(0, 8)}
                </p>
                <p>
                  <span className="font-semibold text-white">Créée le :</span> {new Date(booking.createdAt).toLocaleDateString("fr-FR")}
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

            <div className="rounded-xl bg-[#1c1c1c] p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-orange-300">Cours</p>
              <div className="mt-4 space-y-3 text-sm text-gray-300">
                <p>
                  <span className="font-semibold text-white">Titre :</span> {course.title}
                </p>
                <p>
                  <span className="font-semibold text-white">Horaires :</span> {course.schedule.day} · {course.schedule.time}
                </p>
                <p>
                  <span className="font-semibold text-white">Places restantes :</span> {course.availableSpots ?? "—"}
                </p>
                <p>
                  <span className="font-semibold text-white">Description :</span> {course.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
