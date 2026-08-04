import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { readStoredToken } from "../lib/auth";
import { getMyBookings, type Booking } from "../lib/api";

const contentClassName =
  "dashboard-content min-h-screen bg-white px-4 pb-6 pt-20 dark:bg-gray-950 sm:px-6 lg:pt-21";

export default function DashboardBookingsPage() {
  const token = readStoredToken();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true);
        if (!token) {
          setError("Token non trouvé");
          return;
        }
        const response = await getMyBookings(token);
        setBookings(response.bookings);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement des réservations");
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [token]);

  const getSubscriptionLabel = (type: string) => {
    const labels: Record<string, string> = {
      session: "Par séance",
      monthly: "Mensuel",
      annual: "Annuel",
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: string) => {
    if (status === "completed") {
      return (
        <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700 dark:bg-green-500/20 dark:text-green-300">
          Payé
        </span>
      );
    }
    return (
      <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300">
        En attente
      </span>
    );
  };

  if (loading) {
    return (
      <div className={contentClassName}>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Mes Réservations</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className={contentClassName}>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Mes Réservations</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Gestion de vos réservations de cours et abonnements
        </p>
      </header>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-lg border border-gray-200 p-12 text-center dark:border-gray-800">
          <p className="mb-4 text-gray-500 dark:text-gray-400">Aucune réservation pour le moment</p>
          <p className="text-sm text-gray-400 dark:text-gray-600">
            Commencez par réserver un cours dans la section "Cours"
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">
                    Réservation #{booking.id.slice(0, 8)}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Créée le {new Date(booking.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                {getStatusBadge(booking.paymentStatus)}
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Type d'abonnement</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {getSubscriptionLabel(booking.subscriptionType)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Montant</p>
                  <p className="font-semibold text-orange-500 dark:text-orange-400">
                    {booking.amount} FCFA
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Méthode de paiement</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {booking.paymentMethod ? (
                      booking.paymentMethod === "wave"
                        ? "Wave"
                        : booking.paymentMethod === "orange_money"
                          ? "Orange Money"
                          : "Carte Bancaire"
                    ) : (
                      "Non défini"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Statut</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {booking.paymentStatus === "completed" ? "Confirmé" : "En attente"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/page-dashboard/bookings/${booking.id}`)}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Voir le détail
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}