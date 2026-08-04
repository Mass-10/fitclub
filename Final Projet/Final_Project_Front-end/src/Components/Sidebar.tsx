import { useEffect, useState } from "react";
import Logo from "../assets/ByeWind Avatar.png";
import iconOverview from "../assets/Icon (1).png";
import iconCourses from "../assets/Icon (3).png";
import iconUserProfile from "../assets/Icon (5).png";
import iconAccount from "../assets/Icon (6).png";
import iconCorporate from "../assets/Icon (7).png";
import iconSocial from "../assets/ChatsTeardrop.png";
import iconChevron from "../assets/ArrowLineRight-s.png";
import iconBlog from "../assets/Notebook.png";
import { Link, NavLink } from "react-router-dom";
import { readStoredToken, readStoredUser, userIsAdmin, userIsCoach } from "../lib/auth";
import { getFavoriteCourses, getPhotoUrl, type Course } from "../lib/api";

type MenuItem = {
    label: string;
    icon: string;
    to: string;
    end?: boolean;
};

const dashboardItems: MenuItem[] = [
    { label: "Overview", icon: iconOverview, to: "/page-dashboard", end: true },
    { label: "Courses", icon: iconCourses, to: "/page-dashboard/courses" },
    { label: "Mes favoris", icon: iconCourses, to: "/page-dashboard/favorites" },
    { label: "Bookings", icon: iconCourses, to: "/page-dashboard/bookings" },
];

const pageItems: MenuItem[] = [
    { label: "User Profile", icon: iconUserProfile, to: "/page-dashboard/user-profile" },
    { label: "Account", icon: iconAccount, to: "/page-dashboard/account" },
    { label: "Entreprises", icon: iconCorporate, to: "/page-dashboard/corporate" },
    { label: "Articles", icon: iconBlog, to: "/page-dashboard/blog" },
    { label: "Reseaux sociaux", icon: iconSocial, to: "/page-dashboard/social" },
];

const adminItems: MenuItem[] = [
    { label: "Clients", icon: iconUserProfile, to: "/page-dashboard/clients" },
    { label: "Coachs par cours", icon: iconCourses, to: "/page-dashboard/course-coaches" },
];

const coachItems: MenuItem[] = [
    { label: "Mes cours", icon: iconCourses, to: "/page-dashboard/my-courses" },
];

// Largeurs de la sidebar (doivent correspondre à --sidebar-w dans index.css)
const SIDEBAR_WIDTH_OPEN = "13.5rem";
const SIDEBAR_WIDTH_COLLAPSED = "5rem";
const COLLAPSE_STORAGE_KEY = "sidebarCollapsed";

function SidebarItem({
    label,
    icon,
    to,
    onSelect,
    end = false,
    isCollapsed = false,
}: {
    label: string;
    icon: string;
    to: string;
    onSelect: () => void;
    end?: boolean;
    isCollapsed?: boolean;
}) {
    return (
        <NavLink
            to={to}
            end={end}
            onClick={onSelect}
            title={isCollapsed ? label : undefined}
            className={({ isActive }) =>
                isActive
                    ? `flex h-9 items-center gap-3 rounded-xl bg-[#e9e9ea] px-4 dark:bg-gray-800 ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`
                    : `flex h-9 items-center gap-2.5 rounded-xl px-2 hover:bg-gray-100 dark:hover:bg-gray-900 ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`
            }
        >
            {({ isActive }) => (
                <>
                    {!isActive && <img src={iconChevron} alt="" className={`h-4 w-4 shrink-0 ${isCollapsed ? "lg:hidden" : ""}`} />}
                    <img src={icon} alt="" className="h-5 w-5 shrink-0" />
                    <span className={`text-[16px] ${isCollapsed ? "lg:hidden" : ""}`}>{label}</span>
                </>
            )}
        </NavLink>
    );
}

type SidebarProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const user = readStoredUser();
    const adminMenuItems = userIsAdmin(user) ? adminItems : [];
    const coachMenuItems = userIsCoach(user) ? coachItems : [];
    const userPhotoUrl = getPhotoUrl(user?.photoUrl);

    const [isCollapsed, setIsCollapsed] = useState(
        () => typeof window !== "undefined" && localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true"
    );
    const [favoriteCourses, setFavoriteCourses] = useState<Course[]>([]);

    // Répercute l'état replié/déplié sur la variable CSS lue par .dashboard-content
    useEffect(() => {
        document.documentElement.style.setProperty(
            "--sidebar-w",
            isCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_OPEN
        );
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(isCollapsed));
    }, [isCollapsed]);

    // Charge les cours favoris et se met à jour quand ils changent (depuis la page Courses)
    useEffect(() => {
        const token = readStoredToken();
        if (!token) return;

        const loadFavorites = async () => {
            try {
                const response = await getFavoriteCourses(token);
                setFavoriteCourses(response.courses);
            } catch (err) {
                console.error("Erreur chargement favoris (sidebar)", err);
            }
        };

        void loadFavorites();
        window.addEventListener("favorites-changed", loadFavorites);
        return () => window.removeEventListener("favorites-changed", loadFavorites);
    }, []);

    return (
        <>
            <button
                type="button"
                aria-label="Fermer le menu"
                onClick={onClose}
                className={`fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
            />

            <aside
                className={`fixed inset-y-0 left-0 z-40 w-54 overflow-y-auto overflow-x-hidden bg-white px-4 pt-6 text-[#1f1f1f] transition-[transform,width] dark:bg-gray-950 dark:text-gray-100 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"} ${isCollapsed ? "lg:w-20 lg:px-2" : "lg:w-54"}`}
            >
                <div className={`flex items-center justify-between gap-3 ${isCollapsed ? "lg:justify-center" : ""}`}>
                    <div className={`flex items-center gap-3 ${isCollapsed ? "lg:gap-0" : ""}`}>
                        {userPhotoUrl ? (
                            <img src={userPhotoUrl} alt="Photo de profil" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                        ) : (
                            <img src={Logo} alt="Avatar par défaut" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                        )}
                        <p className={`text-base font-medium ${isCollapsed ? "lg:hidden" : ""}`}>{user?.name ?? "Invité"}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-gray-700 dark:border-gray-700 dark:text-gray-200 lg:hidden"
                        aria-label="Fermer"
                    >
                        <span aria-hidden="true">x</span>
                    </button>
                </div>

                {/* Bouton pour replier/déplier la sidebar (desktop uniquement) */}
                <button
                    type="button"
                    onClick={() => setIsCollapsed((prev) => !prev)}
                    aria-label={isCollapsed ? "Déplier le menu" : "Replier le menu"}
                    title={isCollapsed ? "Déplier le menu" : "Replier le menu"}
                    className="mt-3 hidden h-7 w-7 items-center justify-center rounded-md border border-gray-300 text-gray-500 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-900 lg:flex"
                >
                    <span aria-hidden="true" className={`inline-block transition-transform ${isCollapsed ? "rotate-180" : ""}`}>
                        «
                    </span>
                </button>

                {favoriteCourses.length > 0 && (
                    <div className="mt-4">
                        <div className={`mb-2 px-2 text-[16px] text-[#b9b9ba] dark:text-gray-500 ${isCollapsed ? "lg:hidden" : ""}`}>
                            <span>Favoris</span>
                        </div>

<div className="space-y-1.5">
                            {favoriteCourses.map((course) => (
                                <NavLink
                                    key={course.id}
                                    to="/page-dashboard/favorites"
                                    onClick={onClose}
                                    title={isCollapsed ? course.title : undefined}
                                    className={({ isActive }) =>
                                        `flex h-8 items-center gap-3 rounded-xl px-2 ${isCollapsed ? "lg:justify-center lg:px-0" : ""} ${
                                            isActive ? "bg-[#e9e9ea] dark:bg-gray-800" : "hover:bg-gray-100 dark:hover:bg-gray-900"
                                        }`
                                    }
                                >
                                    <span aria-hidden="true">★</span>
                                    <span className={`truncate text-[16px] ${isCollapsed ? "lg:hidden" : ""}`}>{course.title}</span>
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-4">
                    <h2 className={`mb-2 px-2 text-[16px] text-[#99999b] dark:text-gray-500 ${isCollapsed ? "lg:hidden" : ""}`}>Dashboards</h2>
                    <div className="space-y-1.5">
                        {dashboardItems.map((item) => (
                            <SidebarItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                to={item.to}
                                end={item.end}
                                onSelect={onClose}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-4">
                    <h2 className={`mb-2 px-2 text-[16px] text-[#99999b] dark:text-gray-500 ${isCollapsed ? "lg:hidden" : ""}`}>Pages</h2>
                    <div className="space-y-1.5">
                        {pageItems.map((item) => (
                            <SidebarItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                to={item.to}
                                onSelect={onClose}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                        {adminMenuItems.map((item) => (
                            <SidebarItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                to={item.to}
                                onSelect={onClose}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                        {coachMenuItems.map((item) => (
                            <SidebarItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                to={item.to}
                                onSelect={onClose}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                    </div>
                </div>

                <Link
                    to="/"
                    onClick={onClose}
                    className={`mt-6 inline-flex items-center rounded-md border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 ${isCollapsed ? "lg:hidden" : ""}`}
                >
                    Retour Accueil
                </Link>
            </aside>
        </>
    );
}
