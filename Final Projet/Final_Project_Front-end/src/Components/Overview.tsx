import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import StatsCards from "../Components/StatsCards.tsx";
import TotalUsers from "../Components/Total_Users.tsx";
import TrafficByDevices from "../Components/TraficByDevices.tsx";
import TrafficByLocation from "../Components/TrafficByLocation.tsx";
import vec from "../assets/Icon.svg";
import fle from "../assets/Vector.svg";
import { getDashboardOverview } from "../lib/api";
import type { DashboardOverview } from "../lib/api";
import { readStoredToken } from "../lib/auth";
import type { DashboardOutletContext } from "./Page";

const emptyOverview: DashboardOverview = {
    stats: [
        { id: "views", title: "Views", value: 0, change: "+0%", trend: "up" },
        { id: "visits", title: "Visits", value: 0, change: "+0%", trend: "up" },
        { id: "newUsers", title: "New Users", value: 0, change: "+0%", trend: "up" },
        { id: "activeUsers", title: "Active Users", value: 0, change: "+0%", trend: "up" },
    ],
    totalUsers: {
        labels: ["Jan", "Fev", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        thisYear: Array(12).fill(0),
        lastYear: Array(12).fill(0),
    },
    trafficByDevice: {
        labels: ["iOS", "Android", "Windows", "Mac", "Linux", "Other"],
        values: Array(6).fill(0),
    },
    trafficByLocation: {
        labels: [],
        values: [],
    },
};

const formatNumber = (value: number) => new Intl.NumberFormat("fr-FR").format(value);

export default function Overview() {
    const { isDark } = useOutletContext<DashboardOutletContext>();
    const [data, setData] = useState<DashboardOverview>(emptyOverview);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadOverview = async () => {
            try {
                const token = readStoredToken();

                if (!token) {
                    throw new Error("Session manquante.");
                }

                const response = await getDashboardOverview(token);
                if (isMounted) {
                    setData(response);
                    setError("");
                }
            } catch {
                if (isMounted) {
                    setError("Impossible de charger les données depuis l'API.");
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadOverview();

        return () => {
            isMounted = false;
        };
    }, []);

    const cardIcons = useMemo(() => [vec, fle, vec, vec], []);
    const cardColors = useMemo(() => ["bg-blue-100", "bg-purple-100", "bg-orange-100", "bg-red-100"], []);

    return (
        <div className="dashboard-content min-h-screen bg-white px-4 pb-6 pt-20 dark:bg-gray-950 sm:px-6 lg:pt-21">
            <div>
                <h2 className="font-bold text-black dark:text-white">Overview</h2>
                {isLoading ? (
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Chargement des données...</p>
                ) : null}
                {error ? (
                    <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
                        {error}
                    </p>
                ) : null}
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {data.stats.map((stat, index) => (
                        <StatsCards
                            key={stat.id}
                            title={stat.title}
                            value={formatNumber(stat.value)}
                            color={cardColors[index % cardColors.length]}
                            percent={stat.change}
                            icon={cardIcons[index % cardIcons.length]}
                        />
                    ))}
                </div>
            </div>
            <TotalUsers isDark={isDark} chartData={data.totalUsers} />
            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
                <TrafficByDevices isDark={isDark} chartData={data.trafficByDevice} />
                <TrafficByLocation isDark={isDark} chartData={data.trafficByLocation} />
            </div>
        </div>
    );
}
