import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Modal, Spinner, Form } from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import taskService from "services/taskService";
import dashboardService from "services/dashboardService";
import "../../../assets/css/projects/cashing/memberDetailsModal.scss";

const parseNumber = (v) => {
    if (typeof v === "number") return v;
    if (v == null) return 0;
    const cleaned = String(v).replace(/[^\d.-]/g, "");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
};

const monthLabel = (m) => new Date(2000, m - 1).toLocaleString("fr-FR", { month: "short" });

const getCurrentYear = () => new Date().getFullYear();

const extractRoles = (u) => {
    if (!u) return [];
    const out = [];

    if (typeof u.roles === "string") {
        out.push(
            ...u.roles
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
        );
    }

    if (u.role) out.push(String(u.role).trim());
    if (u.role_name) out.push(String(u.role_name).trim());
    if (u.roleLabel) out.push(String(u.roleLabel).trim());

    if (u.pivot?.role) out.push(String(u.pivot.role).trim());

    if (Array.isArray(u.roles)) {
        u.roles.forEach((r) => {
            if (!r) return;
            if (typeof r === "string") out.push(r.trim());
            else if (r.name) out.push(String(r.name).trim());
            else if (r.label) out.push(String(r.label).trim());
            else if (r.title) out.push(String(r.title).trim());
        });
    }

    return [...new Set(out.filter(Boolean))];
};

const MemberPointsDetaislModal = ({ show, onClose, user, projectId }) => {
    const currentYear = getCurrentYear();
    const [year, setYear] = useState(currentYear);
    const [validYears, setValidYears] = useState([currentYear]);
    const [loading, setLoading] = useState(false);
    const [series, setSeries] = useState([]);
    const [error, setError] = useState("");
    const yearsOptions = useMemo(() => validYears, [validYears]);

    const normalizeMonthly = (monthly) => {
        const byMonth = new Map(
            (Array.isArray(monthly) ? monthly : []).map((d) => [Number(d?.month), parseNumber(d?.points)]),
        );
        const arr = [];
        for (let m = 1; m <= 12; m++) {
            arr.push({
                month: m,
                label: monthLabel(m),
                points: byMonth.has(m) ? byMonth.get(m) : 0,
            });
        }
        return arr;
    };

    useEffect(() => {
        let alive = true;
        if (!show) return;
        if (!projectId) return;

        (async () => {
            try {
                const yrs = await dashboardService.getValideYear(projectId);
                const list = (Array.isArray(yrs) ? yrs : [])
                    .map(Number)
                    .filter((n) => Number.isFinite(n))
                    .sort((a, b) => b - a);

                if (!alive) return;

                if (list.length) {
                    setValidYears(list);
                    setYear((prev) => (list.includes(Number(prev)) ? prev : list[0]));
                } else {
                    setValidYears([currentYear]);
                    setYear(currentYear);
                }
            } catch {
                if (!alive) return;
                setValidYears([currentYear]);
                setYear(currentYear);
            }
        })();

        return () => {
            alive = false;
        };
    }, [show, projectId, currentYear]);

    const userId = user?.user_id;

    const fetchHistory = useCallback(async () => {
        if (!show) return;
        if (!projectId || !userId) return;
        setError("");
        setLoading(true);
        try {
            const res =
                (await taskService.getUserPointsHistory(projectId, userId, year)) ??
                (await taskService.getUserPointsDetails(projectId, userId, year));
            const monthly = res?.monthly ?? res?.data?.monthly ?? [];
            setSeries(normalizeMonthly(monthly));
        } catch (e) {
            const msg = e?.response?.data?.message || e?.message || "Impossible de charger l'historique des points.";
            setError(msg);
            setSeries([]);
        } finally {
            setLoading(false);
        }
    }, [show, projectId, userId, year]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    useEffect(() => {
        if (!show) setYear(currentYear);
    }, [show, currentYear]);

    const handleClose = () => {
        setYear(currentYear);
        if (typeof onClose === "function") onClose();
    };

    const chartData = {
        labels: series.map((d) => d.label),
        datasets: [
            {
                label: `Points ${year} (Points)`,
                data: series.map((d) => d.points),
                backgroundColor: "#5E17EB",
            },
        ],
    };

    const chartOptions = {
        maintainAspectRatio: false,
        scales: {
            yAxes: [
                {
                    ticks: {
                        beginAtZero: true,
                        callback: (value) => new Intl.NumberFormat("fr-FR").format(value),
                    },
                },
            ],
        },
        tooltips: {
            callbacks: {
                label: (t) => new Intl.NumberFormat("fr-FR").format(t.yLabel),
            },
        },
    };

    const allZero = series.length > 0 && series.every((s) => s.points === 0);
    const fullName = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || "—";

    const roles = extractRoles(user);
    const rolesText = roles.length ? roles.join(", ") : "—";

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="md"
            centered
            dialogClassName="member-details-modal__dialog"
            contentClassName="member-details-modal"
        >
            <Modal.Header className="header text-white d-flex align-items-center">
                <h4 className="text-light mb-0">Détails du membre</h4>
                <i className="bi bi-x-lg ms-auto text-white fs-3" style={{ cursor: "pointer" }} onClick={handleClose} />
            </Modal.Header>

            <Modal.Body>
                <div className="d-flex align-items-center member-details-modal__info">
                    <div className="me-3">
                        <i className="bi bi-person UserLogo"></i>
                    </div>
                    <div>
                        <p className="mb-1">
                            <strong>Nom :</strong> {fullName}
                        </p>
                        <p className="mb-1">
                            <strong>Profil :</strong> {user?.profil ?? "—"}
                        </p>
                        <p className="mb-0">
                            <strong>Rôle{roles.length > 1 ? "s" : ""} :</strong> {rolesText}
                        </p>
                    </div>
                </div>

                <div className="member-details-modal__toolbar">
                    <h6 className="mb-0">
                        <span className="evolution">Évolution</span> des points
                    </h6>
                    <Form.Select
                        size="sm"
                        className="member-details-modal__year-select"
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                    >
                        {(yearsOptions.length ? yearsOptions : [currentYear]).map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </Form.Select>
                </div>

                <div className="card shadow-sm border-0 member-details-modal__chart-card">
                    <div className="card-body">
                        {loading ? (
                            <div className="text-center py-3">
                                <Spinner animation="border" size="sm" />
                            </div>
                        ) : error ? (
                            <div className="alert alert-danger">{error}</div>
                        ) : allZero ? (
                            <div
                                className="text-muted text-center d-flex justify-content-center align-items-center"
                                style={{ minHeight: 30 }}
                            >
                                <p className="noSalary">Aucun enregistrement de salaire disponible pour cette année.</p>
                            </div>
                        ) : (
                            <div className="member-details-modal__chart">
                                <Bar data={chartData} options={chartOptions} />
                            </div>
                        )}
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default MemberPointsDetaislModal;
