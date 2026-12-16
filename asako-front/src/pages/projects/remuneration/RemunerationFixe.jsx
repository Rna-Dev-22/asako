import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Table, Alert, Button, Spinner, Modal } from "react-bootstrap";
import { useParams } from "react-router-dom";
import teamService from "services/teamService";
import profilService from "services/profilService";
import remunerationFixeService from "services/remunerationFixeService";
import notify from "services/notifyService";
import AsakoPagination from "components/AsakoPagination";
import RemunerationFixePaiementModal from "./RemunerationFixePaiementModal";
import cashingService from "services/cashingService";
import MemberDetailsModal from "./memberDetailsModal";
import dashboardService from "services/dashboardService";
import "../../../assets/css/projects/cashing/remunerationFixe.scss";
import { formatMGA } from "utils/NumberFormatter";

const ConfirmModal = ({ show, title = "Confirmation", message, onCancel, onConfirm, loading }) => (
    <Modal show={show} onHide={onCancel} centered>
        <Modal.Header className="modal-header-custom">
            <Modal.Title className="modal-title-custom">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
            <p className="mb-0">{message}</p>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="secondary" onClick={onCancel} disabled={loading}>
                Annuler
            </Button>
            <Button variant="danger" onClick={onConfirm} disabled={loading}>
                {loading ? <Spinner animation="border" size="sm" className="me-2 ConfirmButton" /> : null}
                Confirmer
            </Button>
        </Modal.Footer>
    </Modal>
);

const RemunerationFixe = () => {
    const { projectId } = useParams();
    const [showDetails, setShowDetails] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);

    const openMemberDetails = (m) => {
        setSelectedMember(m);
        setShowDetails(true);
    };
    // ----- Caisse totale (uniquement) -----
    const [cashTotal, setCashTotal] = useState(0);
    const [cashLoading, setCashLoading] = useState(false);

    const fetchCashTotal = useCallback(async () => {
        if (!projectId) return;
        setCashLoading(true);
        try {
            const res = await cashingService.getProjectFlow(projectId);
            const d = res?.data ?? res;
            setCashTotal(Number(d?.total_profit ?? 0));
        } catch {
            setCashTotal(0);
        } finally {
            setCashLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchCashTotal();
    }, [fetchCashTotal]);

    const now = new Date();
    const currentYear = String(now.getFullYear());
    const currentMonth = String(now.getMonth() + 1);

    const [filters, setFilters] = useState({
        search: "",
        profil: "",
        role: "",
        year: currentYear,
        month: currentMonth,
    });

    const [validYears, setValidYears] = useState([]);

    const [roleOptions, setRoleOptions] = useState([{ value: "", label: "Tous les rôles" }]);
    const [profilOptions, setProfilOptions] = useState([{ value: "", label: "Tous les profils" }]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [rows, setRows] = useState([]);

    // montants éditables localement par userId (clé = user_id)
    const [edits, setEdits] = useState({});

    // indicateurs de sauvegarde par ligne (clé = user_id)
    const [savingLine, setSavingLine] = useState({});

    // totaux calculés côté back après save (clé = user_id)
    const [serverTotals, setServerTotals] = useState({});

    // pagination serveur
    const [page, setPage] = useState(1);
    const perPage = 10;
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: perPage,
        total: 0,
    });

    // format mois
    // modal paiement
    const [showPay, setShowPay] = useState(false);
    const [payMember, setPayMember] = useState(null);

    // si tu as un type de mouvement "Salaire", mets son ID ici
    const SALAIRE_MOVEMENT_TYPE_ID = null;

    // --- Confirmation annulation paiement ---
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmMember, setConfirmMember] = useState(null);
    const openConfirm = (member) => {
        setConfirmMember(member);
        setShowConfirm(true);
    };
    const closeConfirm = () => {
        setShowConfirm(false);
        setConfirmMember(null);
    };

    const isAnyFilterActive = () =>
        filters.search !== "" ||
        filters.profil !== "" ||
        filters.role !== "" ||
        filters.year !== currentYear ||
        filters.month !== currentMonth;

    // options rôles/profils
    useEffect(() => {
        let alive = true;
        Promise.all([teamService.getAllRole(), profilService.getAllProfil()])
            .then(([roles, profils]) => {
                if (!alive) return;
                const roleOpts = [{ value: "", label: "Tous les rôles" }].concat(
                    (Array.isArray(roles) ? roles : []).filter(Boolean).map((r) => ({
                        value: String(r.id),
                        label: r.name ?? `#${r.id}`,
                    })),
                );
                const profilOpts = [{ value: "", label: "Tous les profils" }].concat(
                    (Array.isArray(profils) ? profils : []).filter(Boolean).map((p) => ({
                        value: String(p.id),
                        label: p.name ?? `#${p.id}`,
                    })),
                );
                setRoleOptions(roleOpts);
                setProfilOptions(profilOpts);
            })
            .catch(() => {
                /* ignore */
            });
        return () => {
            alive = false;
        };
    }, []);

    useEffect(() => {
        let alive = true;
        if (!projectId) return;
        const today = new Date();
        dashboardService
            .getValideYear(projectId)
            .then((yrs) => {
                if (!alive) return;
                const list = (Array.isArray(yrs) ? yrs : [])
                    .map(Number)
                    .filter((n) => Number.isFinite(n))
                    .sort((a, b) => b - a); // tri décroissant

                if (list.length) {
                    setValidYears(list);
                    setFilters((f) => (list.includes(Number(f.year)) ? f : { ...f, year: String(list[0]) }));
                } else {
                    // Fallback: si le back ne renvoie rien → afficher seulement l'année courante
                    const y = today.getFullYear();
                    setValidYears([y]);
                    setFilters((f) => {
                        const maxMonth = today.getMonth() + 1;
                        const nextMonth = Number(f.month) > maxMonth ? String(maxMonth) : f.month;
                        return { ...f, year: String(y), month: nextMonth };
                    });
                }
            })
            .catch(() => {
                // En cas d’erreur, on applique aussi le fallback à l’année courante
                const y = today.getFullYear();
                setValidYears([y]);
                setFilters((f) => {
                    const maxMonth = today.getMonth() + 1;
                    const nextMonth = Number(f.month) > maxMonth ? String(maxMonth) : f.month;
                    return { ...f, year: String(y), month: nextMonth };
                });
            });
        return () => {
            alive = false;
        };
    }, [projectId]);

    // init montants éditables avec valeurs back
    const seedEditsFromRows = useCallback((list) => {
        const next = {};
        (Array.isArray(list) ? list : []).forEach((m) => {
            if (!m) return;
            const prime = Number.isFinite(Number(m.prime)) ? Number(m.prime) : 0;
            const penalite = Number.isFinite(Number(m.penalite)) ? Number(m.penalite) : 0;
            if (m.id != null) next[m.id] = { prime, penalite };
        });
        setEdits(next);
        setServerTotals({});
    }, []);

    /* ---------- AbortController pour éviter les courses de requêtes ---------- */
    const abortRef = useRef(null);

    // chargement paginé
    const loadData = useCallback(
        async (gotoPage = page) => {
            setLoading(true);
            setError("");

            // annule la requête précédente si encore en vol
            if (abortRef.current) {
                try {
                    abortRef.current.abort();
                } catch (_) {}
            }
            const controller = new AbortController();
            abortRef.current = controller;

            // mappe les filtres pour correspondre au backend (name / profils[] / roles[] / year / month)
            const apiFilters = {
                name: filters.search || undefined,
                profils: filters.profil ? [filters.profil] : [],
                roles: filters.role ? [filters.role] : [],
                year: filters.year ? Number(filters.year) : undefined,
                month: filters.month ? Number(filters.month) : undefined,
            };

            try {
                const res = await teamService.getMembersPaginated(projectId, gotoPage, perPage, apiFilters, {
                    signal: controller.signal,
                });

                const data = Array.isArray(res?.data) ? res.data : [];
                setRows(data);
                setPagination({
                    current_page: res?.current_page ?? gotoPage,
                    last_page: res?.last_page ?? 1,
                    per_page: res?.per_page ?? perPage,
                    total: res?.total ?? data.length,
                });
                seedEditsFromRows(data);
            } catch (err) {
                if (err?.name === "CanceledError" || err?.name === "AbortError") {
                    // requête annulée → on ignore
                    return;
                }
                setError("Impossible de charger les rémunérations fixes.");
                setRows([]);
                setEdits({});
                setServerTotals({});
                setPagination({ current_page: 1, last_page: 1, per_page: perPage, total: 0 });
            } finally {
                setLoading(false);
            }
        },
        [
            projectId,
            page,
            perPage,
            filters.search,
            filters.role,
            filters.profil,
            filters.year,
            filters.month,
            seedEditsFromRows,
        ],
    );

    // reset page si filtres changent (inclut année/mois)
    useEffect(() => {
        setPage(1);
    }, [filters.search, filters.role, filters.profil, filters.year, filters.month]);

    // (re)chargement
    useEffect(() => {
        loadData(page);
    }, [loadData, page]);

    const filteredRows = useMemo(() => rows, [rows]);
    const [projectName, setProjectName] = useState("");

    // Nom projet
    useEffect(() => {
        if (!projectId) return;
        remunerationFixeService
            .getProjectDetails(projectId)
            .then((res) => {
                const d = res?.data;
                const name = d?.name ?? d?.project?.name ?? d?.data?.name ?? d?.data?.project?.name ?? "";
                setProjectName(name);
            })
            .catch(() => setProjectName(""));
    }, [projectId]);

    // édition prime/pénalité + total affichage (front si back pas encore revenu)
    const getEdit = (userId) => edits[userId] || { prime: 0, penalite: 0 };

    const computeTotalFront = (m) => {
        if (m.salaire == null) return null;
        const base = Number(m.salaire || 0);
        const { prime, penalite } = getEdit(m.id);
        const p = prime === "" ? 0 : Number(prime || 0);
        const pe = penalite === "" ? 0 : Number(penalite || 0);
        return base + p - pe;
    };

    /* ---------- Handlers de filtres : on extrait value AVANT setState ---------- */
    const onSearchChange = (e) => {
        const v = e?.target?.value ?? "";
        setFilters((f) => ({ ...f, search: v }));
    };
    const onRoleChange = (e) => {
        const v = e?.target?.value ?? "";
        setFilters((f) => ({ ...f, role: v }));
    };
    const onProfilChange = (e) => {
        const v = e?.target?.value ?? "";
        setFilters((f) => ({ ...f, profil: v }));
    };
    const onYearChange = (e) => {
        const yStr = e?.target?.value ?? currentYear;
        const y = Number(yStr);
        setFilters((f) => {
            let nextMonth = f.month;
            if (y === now.getFullYear()) {
                const maxMonth = now.getMonth() + 1; // 1..mois courant
                if (Number(nextMonth) > maxMonth) nextMonth = String(maxMonth);
            }
            return { ...f, year: String(y), month: nextMonth };
        });
    };

    const onMonthChange = (e) => {
        const v = e?.target?.value ?? "";
        setFilters((f) => ({ ...f, month: v || currentMonth }));
    };

    // ouvrir le modal paiement
    const openPayModal = (m) => {
        const e = getEdit(m.id); // valeurs saisies
        const totalBack = serverTotals[m.id];
        const payObj = {
            id: m.id, // ID utilisateur
            user_id: m.id,
            project_id: Number(projectId),
            user: {
                first_name: m.first_name,
                last_name: m.last_name,
                profil: { name: m.profil },
                roles: Array.isArray(m.roles) ? m.roles : [],
            },
            salaire: Number(m.salaire || 0), // base
            prime: Number(e.prime || 0),
            penalite: Number(e.penalite || 0),
            // priorité à total renvoyé par le back si dispo
            salaire_total: Number(totalBack != null ? totalBack : computeTotalFront(m) || 0),
            month: Number(filters.month),
            year: Number(filters.year),
            remuneration_fixe_id: m.remuneration_fixe_id || null,
        };
        setPayMember(payObj);
        setShowPay(true);
    };

    // après paiement
    // result peut contenir { remunerationId, movementId }
    const handleAfterPaiement = async (result) => {
        if (!payMember) return;
        const id = payMember.user_id;
        setRows((prev) =>
            (Array.isArray(prev) ? prev : []).map((r) =>
                r && r.id === id
                    ? {
                          ...r,
                          status: true,
                          prime: payMember.prime,
                          penalite: payMember.penalite,
                          remuneration_fixe_id: result?.remunerationId ?? r.remuneration_fixe_id ?? null,
                          cash_movement_id: result?.movementId ?? r.cash_movement_id ?? null,
                      }
                    : r,
            ),
        );

        await loadData(page);
        fetchCashTotal();
    };

    // annuler le paiement (exécuté après confirmation)
    const handleCancelPayment = async (m) => {
        if (!m.remuneration_fixe_id) {
            notify.error("Aucune rémunération liée à annuler.");
            return;
        }

        try {
            setSavingLine((s) => ({ ...s, [m.id]: true }));
            const remuneration = {
                id: m.remuneration_fixe_id,
                cash_movement_id: m.cash_movement_id || null,
            };
            await remunerationFixeService.cancelPayment(remuneration, Number(projectId));

            setRows((prev) =>
                (Array.isArray(prev) ? prev : []).map((r) =>
                    r && r.id === m.id ? { ...r, status: 0, cash_movement_id: null } : r,
                ),
            );
            notify.success("Paiement annulé et mouvement de caisse supprimé.");

            fetchCashTotal();
        } catch (e) {
            const msg = e?.response?.data?.message || e?.message || "Annulation impossible.";
            notify.error(msg);
        } finally {
            setSavingLine((s) => ({ ...s, [m.id]: false }));
        }
    };

    return (
        <div className="row">
            <div className="col-12">
                <div className="mb-3 d-flex justify-content-between align-items-center">
                    <h3>
                        <span>{projectName}</span> a opté la rémunération <span className="bold">fixe</span>
                    </h3>
                </div>

                <div className="card shadow rounded-4 border-0 mb-4">
                    <div className="card-body p-4">
                        <h4 className="semi-bold mb-1 pl-1">Filtres</h4>
                        <div className="card p-0 cardFilter">
                            <div className="card-body p-2 mt-2">
                                <div className="row align-items-end">
                                    <div className="col-md-3">
                                        <div className="form-group mb-0">
                                            <label className="form-label">Recherche nom :</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={filters.search}
                                                onChange={onSearchChange}
                                                placeholder="Nom, prénom..."
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-3">
                                        <div className="form-group mb-0">
                                            <label className="form-label">Rôle</label>
                                            <select
                                                className="form-control"
                                                value={filters.role}
                                                onChange={onRoleChange}
                                            >
                                                {(Array.isArray(roleOptions) ? roleOptions : [])
                                                    .filter(Boolean)
                                                    .map((opt, idx) => (
                                                        <option
                                                            key={`${opt.value ?? ""}-${idx}`}
                                                            value={opt.value ?? ""}
                                                        >
                                                            {opt.label ?? ""}
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="col-md-3">
                                        <div className="form-group mb-0">
                                            <label className="form-label">Profil</label>
                                            <select
                                                className="form-control"
                                                value={filters.profil}
                                                onChange={onProfilChange}
                                            >
                                                {(Array.isArray(profilOptions) ? profilOptions : [])
                                                    .filter(Boolean)
                                                    .map((opt, idx) => (
                                                        <option
                                                            key={`${opt.value ?? ""}-${idx}`}
                                                            value={opt.value ?? ""}
                                                        >
                                                            {opt.label ?? ""}
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="col-md-3">
                                        <Button
                                            variant="secondary"
                                            onClick={() =>
                                                setFilters({
                                                    search: "",
                                                    profil: "",
                                                    role: "",
                                                    year: currentYear,
                                                    month: currentMonth,
                                                })
                                            }
                                            className="w-100 h-47 btnDeleteFilter"
                                            disabled={!isAnyFilterActive()}
                                        >
                                            Effacer les filtres
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card shadow rounded-4 border-0 mb-4">
                    <div className="card-body p-4 mt-2" style={{ marginTop: "16px" }}>
                        {/* Période (utilisée aussi pour l'upsert auto) */}
                        <div className="d-flex flex-wrap justify-content-between align-items-end mb-3">
                            <h4 className="table-title semi-bold mb-3 mb-sm-0 d-flex align-items-center gap-3">
                                Tableau des rémunérations
                            </h4>
                            <div className="d-flex align-items-center mb-4" style={{ gap: "12px" }}>
                                <h4 className="semi-bold mb-0">Caisse Total</h4>
                                <span className="badge bg-primary text-light fw-semibold p-3 ">
                                    {cashLoading ? (
                                        <Spinner animation="border" size="sm" />
                                    ) : (
                                        `${formatMGA(cashTotal)} Ar`
                                    )}
                                </span>
                            </div>

                            <div className="remuneration-filters m-b-3">
                                <div className="filter-group">
                                    <label className="form-label">Mois</label>
                                    <select
                                        className="form-control form-control-sm"
                                        value={filters.month}
                                        onChange={onMonthChange}
                                    >
                                        {(() => {
                                            const selectedYear = Number(filters.year) || now.getFullYear();
                                            let monthsCount = 12;

                                            if (selectedYear === now.getFullYear()) {
                                                monthsCount = now.getMonth() + 1;
                                            }

                                            return [...Array(monthsCount)].map((_, i) => (
                                                <option key={i + 1} value={String(i + 1)}>
                                                    {new Date(2000, i).toLocaleString("fr-FR", { month: "long" })}
                                                </option>
                                            ));
                                        })()}
                                    </select>
                                </div>

                                <div className="filter-group">
                                    <label className="form-label">Année</label>
                                    <select
                                        className="form-control form-control-sm"
                                        value={filters.year}
                                        onChange={onYearChange}
                                    >
                                        {(validYears.length ? validYears : [now.getFullYear()]).map((year) => (
                                            <option key={year} value={String(year)}>
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {error && <Alert variant="danger">{error}</Alert>}

                        <div className="table-responsive">
                            <Table striped bordered hover>
                                <thead>
                                    <tr>
                                        <th>Nom</th>
                                        <th>Profil</th>
                                        <th>Rôles</th>
                                        <th>Salaire Mensuel (Ar)</th>
                                        <th>Statut</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4">
                                                <Spinner animation="border" size="sm" className="me-2" /> Chargement…
                                            </td>
                                        </tr>
                                    ) : filteredRows.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4">
                                                Aucune donnée disponible
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRows.map((m) => {
                                            if (!m) return null;
                                            const isSaving = !!savingLine[m.id];
                                            const totalFromBack = serverTotals[m.id];
                                            const totalFront = computeTotalFront(m);
                                            const totalDisplay = totalFromBack != null ? totalFromBack : totalFront;

                                            return (
                                                <tr key={m.id}>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="btn btn-link p-0 text-decoration-none"
                                                            onClick={() => openMemberDetails(m)}
                                                            title="Voir les détails du membre"
                                                            style={{ color: "#5E17EB" }}
                                                        >
                                                            {`${m.first_name ?? ""} ${m.last_name ?? ""}`.trim() || "—"}
                                                        </button>
                                                    </td>

                                                    <td>{m.profil ?? "-"}</td>
                                                    <td>
                                                        {Array.isArray(m.roles) && m.roles.length
                                                            ? m.roles
                                                                  .map((r) => r?.name)
                                                                  .filter(Boolean)
                                                                  .join(", ")
                                                            : "-"}
                                                    </td>
                                                    <td>{formatMGA(totalDisplay)}</td>
                                                    <td className="text-center status-column">
                                                        {isSaving ? (
                                                            <div className="d-flex justify-content-center">
                                                                <div
                                                                    className="spinner-border spinner-border-sm text-primary"
                                                                    role="status"
                                                                ></div>
                                                            </div>
                                                        ) : (
                                                            (() => {
                                                                const isPaid = Number(m.status) === 1;
                                                                const canPay = Number(m.salaire) > 0;
                                                                const badgeColorClass = isPaid
                                                                    ? "bg-success"
                                                                    : canPay
                                                                      ? "bg-danger"
                                                                      : "bg-secondary";

                                                                const isClickable = isPaid || canPay;
                                                                const disabled = !isClickable;

                                                                return (
                                                                    <span
                                                                        role="button"
                                                                        className={`badge fs-8 fw-semibold text-center same-width-badge ${badgeColorClass} text-dark ${!disabled ? "cursor-pointer" : "cursor-not-allowed disabled"}`}
                                                                        onClick={
                                                                            !disabled
                                                                                ? () =>
                                                                                      isPaid
                                                                                          ? openConfirm(m)
                                                                                          : openPayModal(m)
                                                                                : undefined
                                                                        }
                                                                    >
                                                                        {isPaid
                                                                            ? "Payé"
                                                                            : canPay
                                                                              ? "Non payé"
                                                                              : "Pas de salaire"}
                                                                    </span>
                                                                );
                                                            })()
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {pagination.last_page > 1 && (
                            <div className="mt-3">
                                <AsakoPagination
                                    page={pagination.current_page}
                                    setPage={(p) => setPage(p)}
                                    pagination={pagination}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal confirmation d'annulation */}
            <ConfirmModal
                show={showConfirm}
                title="Annuler le paiement"
                message={
                    confirmMember
                        ? `Voulez-vous vraiment annuler le paiement pour ${confirmMember.first_name ?? ""} ${confirmMember.last_name ?? ""} ?`
                        : ""
                }
                loading={confirmMember ? !!savingLine[confirmMember.id] : false}
                onCancel={closeConfirm}
                onConfirm={async () => {
                    if (confirmMember) {
                        const fresh = rows.find((r) => r?.id === confirmMember.id) || confirmMember;
                        if (!fresh.cash_movement_id && fresh.remuneration_fixe_id) {
                            await loadData(page);
                        }
                        const reallyFresh = rows.find((r) => r?.id === confirmMember.id) || fresh;

                        await handleCancelPayment(reallyFresh);
                    }
                    closeConfirm();
                }}
            />
            {/* Modal paiement */}
            <RemunerationFixePaiementModal
                show={showPay}
                onClose={() => setShowPay(false)}
                member={payMember}
                projectId={projectId}
                cashMovementTypeId={SALAIRE_MOVEMENT_TYPE_ID}
                afterPaiement={handleAfterPaiement}
            />
            <MemberDetailsModal
                show={showDetails}
                onClose={() => setShowDetails(false)}
                member={selectedMember}
                projectId={projectId}
            />
        </div>
    );
};

export default RemunerationFixe;
