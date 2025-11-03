import React, { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { Card, Col, Row, Table, Spinner } from "react-bootstrap";
import { useParams, useHistory } from "react-router-dom";
import { useProfil } from "contexts/ProfilContext.jsx";
import CashMovementLine from "components/projects/cashing/CashMovementLine.jsx";
import cashingService from "services/cashingService";
import AddCashMovementLine from "components/projects/cashing/AddCashMovementLine.jsx";
import AsakoPagination from "components/AsakoPagination.jsx";
import CashMovementDashboard from "components/projects/cashing/CashMovementDashboard.jsx";
import CashRegisterFlow from "components/projects/cashing/CashRegisterFlow.jsx";
import CashMovementModalBilletage from "./CashMovementModalBilletage.jsx";
import CashMovementModalFilter from "./CashMovementModalFilter.jsx";
import "../../../assets/css/projects/cashing/cash-movement-page.scss";

const CashMovement = () => {
    const history = useHistory();
    const { isAdmin } = useProfil();
    const { projectId } = useParams();
    const [cashMovements, setCashMovements] = useState([]);
    const [page, setPage] = useState(1);
    const [showBilletageModal, setShowBilletageModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const { projectType, getProjectType } = useProfil();
    const [designsearch, setdesignsearch] = useState("");
    const FORMATION = 1;
    const debounceRef = useRef(null);
    const [loadingspinner, setLoadingspinner] = useState(false);
    const [pagination, setPagination] = useState({
        per_page: 1,
        total: 0,
        current_page: 1,
        last_page: 1
    });
    const [options, setOptions] = useState({
        members: [],
        suppliers: [],
        cash_registers: [],
        cash_movements_types: []
    });
    const [filterOptions, setFilterOptions] = useState({});
    const [filters, setFilters] = useState({
        start_date: "",
        end_date: "",
        cash_registers: [],
        cash_movements_types: [],
        product: designsearch
    });

    const [selectedFilters, setSelectedFilters] = useState({
        cash_registers: [],
        cash_movements_types: [],
    });
    const [admin, setAdmin] = useState(false);

    useEffect(() => {
        isAdmin(projectId)
            .then(result => setAdmin(result))
            .catch(error => console.log(error));
    }, [projectId, isAdmin]);

    const handleChangeFilter = useCallback((event) => {
        const { name, value } = event.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    const handleChangeMultipleFilter = useCallback((selected, name) => {
        const temp = selected ? selected.map(item => item.value) : [];
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: temp
        }));
        setSelectedFilters(prevFilters => ({
            ...prevFilters,
            [name]: selected
        }));
    }, []);

    const loadData = useCallback(() => {
        cashingService.getCashMovementFilteredByProject(projectId, filters, page)
            .then(result => {
                setCashMovements(result.data);
                setPagination(result);
            })
            .catch(error => console.error('Error fetching cash movements:', error));
    }, [projectId, filters, page]);

    const loadOptions = useCallback(() => {
        cashingService.getCashMovementsOptionsByProject(projectId)
            .then(result => {
                setOptions({
                    members: result.members,
                    suppliers: result.suppliers,
                    cash_registers: result.cash_registers,
                    cash_movements_types: result.cash_movements_types,
                });
                setFilterOptions({
                    cash_registers: result.cash_registers.map(cashRegister => ({ label: cashRegister.name, value: cashRegister.id })),
                    cash_movements_types: result.cash_movements_types.map(cashMovementType => ({ label: cashMovementType.name, value: cashMovementType.id }))
                });
            })
            .catch(error => console.error(error));
    }, [projectId]);

    const [products, setProducts] = useState([]);

    const loadProducts = useCallback(() => {
        cashingService.getAllDesignation(projectId)
            .then(result => {
                setProducts(result);
            })
            .catch(error => console.error(error));
    }, [projectId]);

    useEffect(() => {
        loadOptions();
        loadProducts();
    }, [projectId, loadOptions, loadProducts]);

    useEffect(() => {
        loadData();
    }, [projectId, page, loadData]);

    const handleDesignationChange = useCallback((e) => {
        const value = e.target.value;
        setFilters(prev => ({ ...prev, product: value }));
        setdesignsearch(value);
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
            setLoadingspinner(true);
        }
        debounceRef.current = setTimeout(() => {
            loadData();
            setLoadingspinner(false);
        }, 800);
    }, [loadData]);

    const handleResetdesign = useCallback(() => {
        setFilters(prev => ({ ...prev, product: "" }));
        setdesignsearch("");
        setLoadingspinner(false);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        loadData();
    }, [loadData]);

    const handleFilter = useCallback((event) => {
        event.preventDefault();
        loadData();
    }, [loadData]);

    const redirectToParameter = () => {
        history.push('parameters');
    }

    useEffect(() => {
        if (!projectType) {
            getProjectType();
        }
    }, [projectType, getProjectType]);

    const redirectToCashParameters = () => {
        history.push(`/projects/${projectId}/cash-movements/parameters`);
    };

    // Mémorisation des options de filtre
    const memorizedFilterOptions = useMemo(() => filterOptions, [filterOptions]);

    // Limitation des produits à 200 pour améliorer les performances
    const limitedProducts = useMemo(() => products.slice(0, 200), [products]);

    const hideSupplierColumn = projectType === FORMATION;
    const isFormationProject = projectType === FORMATION;

    return (
        <>
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header d-flex justify-content-between align-items-center">
                        <h1>Caisses</h1>
                        <div className="d-flex buttons-space">
                            <button
                                className="asako-btn-primary-reverse "
                                onClick={() => history.push(`/projects/${projectId}/cash-movements/parameters`)}
                            >
                                Paramètre de caisse
                            </button>
                            <button
                                className="btn-billetage"
                                onClick={() => setShowBilletageModal(true)}
                            >
                                Billetage
                            </button>
                        </div>

                    </div>

                </div>
            </div>
            <Row>
                <Col md={8}>
                    <CashRegisterFlow loadData={loadData} />
                </Col>
                <Col md={4}>
                    <CashMovementDashboard loadData={loadData} />
                </Col>
            </Row>

            <Card className="cash-movement__card">
                <Card.Body className="body">
                    <Card.Title>
                        <h4 className="semi-bold">Mouvement de Caisse</h4>
                    </Card.Title>
                    <div className="d-flex justify-content-between align-items-center">
                        <ul>
                            <li><strong>Qte: </strong>Quantité</li>
                            <li><strong>PU: </strong>Prix Unitaire ( en Ariary )</li>
                            {(options.cash_movements_types.length === 0) &&
                                <li>
                                    Aucun type de mouvement n'est encore enregistrée.
                                    Veuillez en créer dans <em onClick={() => redirectToParameter()}>paramétrage caisse</em>
                                </li>
                            }
                            {(options.cash_registers.length === 0) &&
                                <li>
                                    Aucune caisse n'est encore enregistrée.
                                    Veuillez en créer dans <em onClick={() => redirectToParameter()}>paramétrage caisse</em>
                                </li>
                            }
                        </ul>
                        <div className="mb-4">
                            <button
                                className="asako-btn asako-btn-primary"
                                onClick={() => setShowFilterModal(true)}
                            >
                                <i className="bi bi-funnel-fill me-2"></i>
                                Filtres avancés
                            </button>
                        </div>
                    </div>
                    <Table bordered striped className="cash-movement__table">
                        <thead>
                            <tr>
                                <th className="movement_date">Date</th>
                                <th className="responsable">Responsable</th>
                                <th className="cash_register">Caisse</th>
                                <th className="type">Type</th>
                                <th className={`product ${isFormationProject ? 'product-wide' : ''}`}>Désignation</th>
                                {!hideSupplierColumn && <th>Fournisseur</th>}
                                <th className="quantity">Qte</th>
                                <th className="unit_price">PU</th>
                                <th className="total_inflow">Entrée totale</th>
                                <th className="total_outflow">Sortie totale</th>
                                {admin &&
                                    <th>Action</th>
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {admin &&
                                <>
                                    <tr className="input-line">
                                        <AddCashMovementLine
                                            options={options}
                                            loadData={loadData}
                                            hideSupplierColumn={hideSupplierColumn}
                                        />
                                    </tr>
                                    {cashMovements.length === 0 && (
                                        <tr>
                                            <td colSpan={hideSupplierColumn ? 10 : 11}>
                                                Aucun mouvement
                                            </td>
                                        </tr>
                                    )}
                                </>
                            }
                            {cashMovements.map((cashMovement) => (
                                <CashMovementLine
                                    key={cashMovement.id}
                                    cashMovement={cashMovement}
                                    options={options}
                                    loadData={loadData}
                                    hideSupplierColumn={hideSupplierColumn}
                                />
                            ))}
                        </tbody>
                    </Table>
                    <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
                </Card.Body>
            </Card>

            <CashMovementModalBilletage
                show={showBilletageModal}
                handleClose={() => setShowBilletageModal(false)}
                onSave={(billetageData) => {
                }}
            />

            <CashMovementModalFilter
                show={showFilterModal}
                handleClose={() => setShowFilterModal(false)}
                filters={filters}
                selectedFilters={selectedFilters}
                filterOptions={memorizedFilterOptions}
                products={limitedProducts}
                loadingspinner={loadingspinner}
                handleChangeFilter={handleChangeFilter}
                handleChangeMultipleFilter={handleChangeMultipleFilter}
                handleDesignationChange={handleDesignationChange}
                handleResetdesign={handleResetdesign}
                handleFilter={handleFilter}
            />
        </>
    );
};

export default CashMovement;