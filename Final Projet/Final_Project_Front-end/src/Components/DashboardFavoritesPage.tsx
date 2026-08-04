import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import img1 from "../assets/img (1).jpg";
import img2 from "../assets/img (2).avif";
import img3 from "../assets/img (3).webp";
import img4 from "../assets/photo (1).jpg";
import img5 from "../assets/photo (2).jpg";
import img8 from "../assets/photo (5).jpg";
import { getFavoriteCourses, removeFavoriteCourse, addFavoriteCourse, type Course } from "../lib/api";
import { readStoredToken, readStoredUser, userIsAdmin } from "../lib/auth";
import { getCourseSlugFromId } from "../lib/courses";

const contentClassName =
    "dashboard-content min-h-screen bg-white px-4 pb-6 pt-20 dark:bg-gray-950 sm:px-6 lg:pt-21";

// Mêmes images locales que la page publique "Cours" : l'API ne les connaît pas,
// on les associe ici via l'identifiant fixe du cours (course_1..course_12).
const COURSE_IMAGES: Record<string, string> = {
    course_1: img1,
    course_2: img2,
    course_3: img3,
    course_4: img4,
    course_5: img8,
    course_6: img5,
};

export default function DashboardFavoritesPage() {
    const token = readStoredToken();
    const user = readStoredUser();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            if (!token) {
                if (isMounted) setError("Session invalide.");
                if (isMounted) setIsLoading(false);
                return;
            }

            try {
                const response = await getFavoriteCourses(token);
                if (isMounted) {
                    setCourses(response.courses);
                    setError("");
                }
            } catch (loadError) {
                if (isMounted) {
                    const message =
                        loadError instanceof Error
                            ? loadError.message
                            : "Impossible de charger vos cours favoris.";
                    setError(message);
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };

        void load();

        // Se met à jour quand un favori est ajouté/retiré depuis une autre page
        // (ex: page publique "Cours", page dashboard "Courses").
        const onFavoritesChanged = () => {
            void load();
        };
        window.addEventListener("favorites-changed", onFavoritesChanged);

        return () => {
            isMounted = false;
            window.removeEventListener("favorites-changed", onFavoritesChanged);
        };
    }, [token]);

    const handleRemoveFavorite = async (courseId: string) => {
        if (!token) return;

        // Mise à jour optimiste : on retire la carte immédiatement
        const previous = courses.filter((course) => course.id !== courseId);
        setCourses((current) => current.filter((course) => course.id !== courseId));

        try {
            await removeFavoriteCourse(token, courseId);
            window.dispatchEvent(new Event("favorites-changed"));
        } catch (removeError) {
            // En cas d'échec, on remet le cours dans la liste
            setCourses(previous);
            const message =
                removeError instanceof Error
                    ? removeError.message
                    : "Impossible de retirer ce cours des favoris.";
            setError(message);
        }
    };

    const handleToggleFavorite = async (course: Course) => {
        if (!token) return;

        const isFavorite = courses.some((c) => c.id === course.id);

        if (isFavorite) {
            await handleRemoveFavorite(course.id);
        } else {
            // Ajout depuis une courseCards cliquable (prévu pour un éventuel retour après retrait)
            setCourses((current) => [...current, course]);
            try {
                await addFavoriteCourse(token, course.id);
                window.dispatchEvent(new Event("favorites-changed"));
            } catch (addError) {
                setCourses((current) => current.filter((c) => c.id !== course.id));
                const message =
                    addError instanceof Error ? addError.message : "Impossible d'ajouter ce cours aux favoris.";
                setError(message);
            }
        }
    };

    const courseImage = (course: Course) => COURSE_IMAGES[course.id] ?? COURSE_IMAGES.course_1;

    return (
        <div className={contentClassName}>
            <header className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Mes favoris</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Retrouvez ici les cours que vous avez mis en favori.
                </p>
            </header>

            {error ? (
                <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                    {error}
                </p>
            ) : null}

            {isLoading ? (
                <p className="text-sm text-gray-600 dark:text-gray-300">Chargement de vos favoris...</p>
            ) : null}

            {!isLoading && courses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-12 text-center dark:border-gray-800">
                    <p className="mb-2 text-4xl">☆</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Vous n'avez encore aucun cours favori.
                    </p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Ajoutez des cours en favori depuis la page{" "}
                        <Link to="/cours" className="font-semibold text-orange-500 hover:underline">
                            Nos cours
                        </Link>{" "}
                        ou depuis le tableau des cours du dashboard.
                    </p>
                </div>
            ) : null}

            {!isLoading && courses.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {courses.map((course) => (
                        <article
                            key={course.id}
                            className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                        >
                            <div className="relative">
                                <img
                                    src={courseImage(course)}
                                    alt={course.title}
                                    className="h-44 w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRemoveFavorite(course.id)}
                                    aria-label={`Retirer ${course.title} des favoris`}
                                    title="Retirer des favoris"
                                    className="absolute top-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-lg text-orange-300 transition hover:bg-black/70"
                                >
                                    ★
                                </button>
                            </div>

                            <div className="flex flex-1 flex-col space-y-3 p-5">
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                                        {course.title}
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        {course.schedule.day} · {course.schedule.time} · {course.duration} min
                                    </p>
                                </div>

                                <p className="flex-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
                                    {course.description}
                                </p>

                                {course.instructor ? (
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Coach : {course.instructor}
                                    </p>
                                ) : null}

                                {typeof course.availableSpots === "number" ? (
                                    <p
                                        className={`text-xs font-semibold ${
                                            course.availableSpots > 0
                                                ? "text-green-600 dark:text-green-400"
                                                : "text-red-600 dark:text-red-400"
                                        }`}
                                    >
                                        {course.availableSpots > 0
                                            ? `${course.availableSpots} places disponibles`
                                            : "Complet"}
                                    </p>
                                ) : null}

                                <div className="mt-2 flex items-center gap-3">
                                    {!userIsAdmin(user) && course.availableSpots !== 0 ? (
                                        <Link
                                            to={`/booking/${getCourseSlugFromId(course.id) ?? course.id}`}
                                            className="inline-flex flex-1 items-center justify-center rounded-md bg-orange-500 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-orange-600"
                                        >
                                            Réserver
                                        </Link>
                                    ) : null}
                                    {!userIsAdmin(user) ? (
                                        <button
                                            type="button"
                                            onClick={() => handleToggleFavorite(course)}
                                            aria-label={`Retirer ${course.title} des favoris`}
                                            className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-orange-700 dark:hover:text-orange-400"
                                        >
                                            ★ Favori
                                        </button>
                                    ) : null}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

