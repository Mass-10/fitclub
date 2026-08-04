import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { readStoredToken } from "../lib/auth";
import { getBookingById, getCourseById, type Booking, type Course } from "../lib/api";

const contentClassName =
  "dashboard-content min-h-screen bg-white px-4 pb-6 pt-20 dark:bg-gray-950 sm:px-6 lg:pt-21";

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
      <div className={contentClassName}>
        <p className="text-gray-600 dark:text-gray-300">Chargement du détail...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={contentClassName}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-500/10">
          <p className="mb-4 text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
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
    <div className={contentClassName}>
      <div className="mx-auto max-w-4xl">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Détails de la réservation
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Suivi de votre réservation de cours.
              </p>
            </div>
            <button
              onClick={() => navigate("/page-dashboard/bookings")}
              className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Retour aux réservations
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-6 dark:bg-gray-800/60">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500 dark:text-orange-400">
                Réservation
              </p>
              <div className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Réservation :</span>{" "}
                  #{booking.id.slice(0, 8)}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Créée le :</span>{" "}
                  {new Date(booking.createdAt).toLocaleDateString("fr-FR")}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Abonnement :</span>{" "}
                  {booking.subscriptionType}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Montant :</span>{" "}
                  {booking.amount} FCFA
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Méthode :</span>{" "}
                  {booking.paymentMethod ?? "Non définie"}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Statut :</span>{" "}
                  <span
                    className={
                      booking.paymentStatus === "completed" ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"
                    }
                  >
                    {booking.paymentStatus === "completed" ? "Payé" : "En attente"}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-6 dark:bg-gray-800/60">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500 dark:text-orange-400">
                Cours
              </p>
              <div className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Titre :</span>{" "}
                  {course.title}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Horaires :</span>{" "}
                  {course.schedule.day} · {course.schedule.time}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Places restantes :</span>{" "}
                  {course.availableSpots ?? "—"}
                </p>
                <p>
                  <span className="font-semibold text-gray-900 dark:text-white">Description :</span>{" "}
                  {course.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}