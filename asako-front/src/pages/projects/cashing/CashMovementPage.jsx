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
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch } from "@fortawesome/free-solid-svg-icons";
import ExportButtons from "components/ExportButtons.jsx";
import "../../../assets/css/projects/cashing/cash-movement-page.scss";

const CashMovement = () => {
    const history = useHistory();
    const { projectId } = useParams();
    const [cashMovements, setCashMovements] = useState([]);
    const [page, setPage] = useState(1);
    const [showBilletageModal, setShowBilletageModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const { isAdmin, projectType, getProjectType } = useProfil();
    const FORMATION = 1;
    const debounceRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchValue, setSearchValue] = useState("");
    const [isSearching, setIsSearching] = useState(false);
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
    const [filterOptions, setFilterOptions] = useState({
        cash_registers: [],
        cash_movements_types: [],
        suppliers: []
    });
    // DÉFINI L'ÉTAT INITIAL DES FILTRES 
    const initialFiltersState = {
        start_date: "",
        end_date: "",
        cash_registers: [],
        cash_movements_types: [],
        suppliers: [],
        product: ""
    };

    const initialSelectedFiltersState = {
        cash_registers: [],
        cash_movements_types: [],
        suppliers: [],
    };
    const [filters, setFilters] = useState({
        start_date: "",
        end_date: "",
        cash_registers: [],
        cash_movements_types: [],
        suppliers: [],
        product: "",
        initialFiltersState
    });

    const [selectedFilters, setSelectedFilters] = useState({
        cash_registers: [],
        cash_movements_types: [],
        suppliers: [],
        initialSelectedFiltersState
    });

    const [admin, setAdmin] = useState(false);
    const [products, setProducts] = useState([]);

    const [dashboard, setDashboard] = useState({
        total_inflow: 0,
        total_outflow: 0,
        total_profit: 0,
    });

    const [filterCashRegister, setFilterCashRegister] = useState({
        order: "asc",
        orderBy: "name"
    });
    const [pageCashRegister, setPageCashRegister] = useState(1);
    const [cashRegisterData, setCashRegisterData] = useState([]);
    const [paginationCashRegister, setPaginationCashRegister] = useState({
        per_page: 1,
        total: 0,
        current_page: 1,
        last_page: 1
    });

    const loadDashboard = useCallback(() => {
        Promise.all([
            cashingService.getProjectFlow(projectId),
            cashingService.getCashRegistersFlowByProjectAndName(projectId, filterCashRegister, pageCashRegister)
        ])
            .then(([dashboardData, cashRegisterData]) => {
                setDashboard({
                    total_inflow: dashboardData.total_inflow ?? 0,
                    total_outflow: dashboardData.total_outflow ?? 0,
                    total_profit: dashboardData.total_profit ?? 0,
                });
                setCashRegisterData(cashRegisterData.data);
                setPaginationCashRegister(cashRegisterData);
            })
            .catch((error) => {
                console.error(error);
            });
    }, [projectId, pageCashRegister, filterCashRegister ]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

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
        setIsLoading(true);
        cashingService.getCashMovementFilteredByProject(projectId, filters, page)
            .then(result => {
                setCashMovements(result.data);
                setPagination(result);
            })
            .catch(error => console.error('Error fetching cash movements:', error))
            .finally(() => {
                setIsLoading(false);
                setIsSearching(false);
            });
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
                    cash_registers: result.cash_registers.map(cashRegister => ({
                        label: cashRegister.name,
                        value: cashRegister.id
                    })),
                    cash_movements_types: result.cash_movements_types.map(cashMovementType => ({
                        label: cashMovementType.name,
                        value: cashMovementType.id
                    })),
                    suppliers: result.suppliers.map(supplier => ({
                        label: supplier.name,
                        value: supplier.id
                    }))
                });
            })
            .catch(error => console.error('Error loading options:', error));
    }, [projectId]);

    useEffect(() => {
        loadOptions();
    }, [loadOptions, projectId]);

    useEffect(() => {
        cashingService.getAllDesignation(projectId)
            .then(result => {
                setProducts(result);
            })
            .catch(error => console.error(error));
    }, [projectId]);

    // Chargement des données quand filters ou page changent
    useEffect(() => {
        loadData();
    }, [projectId, filters, page]);

    const handleDesignationChange = useCallback((e) => {
        setSearchValue(e.target.value);
        setIsSearching(true);
    }, []);

    const handleResetdesign = useCallback(() => {
        setSearchValue("");
        setIsSearching(true);
        setFilters(prev => ({ ...prev, product: "" }));
        setPage(1);
    }, []);


    const handleFilter = useCallback((event) => {
        event.preventDefault();
        setPage(1);
    }, []);

    // POUR EFFACER LES FILTRES
    const handleClearFilters = useCallback(() => {
        setFilters(initialFiltersState);
        setSelectedFilters(initialSelectedFiltersState);
        setPage(1);
        setShowFilterModal(false);
    }, []);

    const redirectToParameter = useCallback(() => {
        history.push(`/projects/${projectId}/parametre`);
    }, [history, projectId]);

    useEffect(() => {
        if (!projectType) {
            getProjectType();
        }
    }, [projectType, getProjectType]);

    // Mémorisation stricte des options
    const memorizedFilterOptions = useMemo(() => ({
        cash_registers: filterOptions.cash_registers || [],
        cash_movements_types: filterOptions.cash_movements_types || [],
        suppliers: filterOptions.suppliers || []
    }), [filterOptions.cash_registers, filterOptions.cash_movements_types, filterOptions.suppliers]);

    const hideSupplierColumn = projectType === FORMATION;
    const isFormationProject = projectType === FORMATION;

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            setFilters(prev => ({
                ...prev,
                product: searchValue
            }));
            setPage(1);
        }, 400);

        return () => clearTimeout(debounceRef.current);
    }, [searchValue]);

    const wrapperRef = useRef(null);
    const topScrollRef = useRef(null);

    const handleScrollSync = useCallback((scrolledElement) => {
        const topDiv = topScrollRef.current;
        const wrapperDiv = wrapperRef.current;

        if (!topDiv || !wrapperDiv) return;

        if (scrolledElement === topDiv) {
            wrapperDiv.scrollLeft = topDiv.scrollLeft;
        } else {
            topDiv.scrollLeft = wrapperDiv.scrollLeft;
        }
    }, []);

    // Fonction pour mettre à jour les dimensions du scrollbar
    const updateScrollbarDimensions = useCallback(() => {
        const topDiv = topScrollRef.current;
        const wrapperDiv = wrapperRef.current;
        const tableElement = wrapperDiv?.querySelector('.cash-movement__table');

        if (!topDiv || !wrapperDiv || !tableElement) {
            return;
        }

        // Obtenir les dimensions
        const wrapperWidth = wrapperDiv.clientWidth;
        const tableWidth = tableElement.scrollWidth;

        // Appliquer la largeur au conteneur scrollbar
        topDiv.style.width = `${wrapperWidth}px`;
        topDiv.style.overflowX = 'auto';
        topDiv.style.overflowY = 'hidden';
        topDiv.style.height = '17px';

        // Créer ou récupérer le filler
        let filler = topDiv.querySelector('.filler');

        if (!filler) {
            filler = document.createElement('div');
            filler.className = 'filler';
            filler.style.pointerEvents = 'none';
            topDiv.appendChild(filler);
        }

        // Appliquer les dimensions au filler
        filler.style.width = `${tableWidth}px`;
        filler.style.height = '17px';
        filler.style.background = 'transparent';
    }, []);

    // Mettre à jour quand les données changent
    useEffect(() => {
        // Délai pour s'assurer que le DOM est rendu
        const timeoutId = setTimeout(() => {
            updateScrollbarDimensions();
        }, 100);

        return () => clearTimeout(timeoutId);
    }, [cashMovements, updateScrollbarDimensions]);

    // Mettre à jour au redimensionnement
    useEffect(() => {
        const handleResize = () => {
            updateScrollbarDimensions();
        };

        window.addEventListener('resize', handleResize);

        // Mise à jour initiale
        const timeoutId = setTimeout(updateScrollbarDimensions, 150);

        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(timeoutId);
        };
    }, [updateScrollbarDimensions]);

    // Observer les changements de taille
    useEffect(() => {
        const wrapperDiv = wrapperRef.current;
        if (!wrapperDiv) return;

        const resizeObserver = new ResizeObserver(() => {
            updateScrollbarDimensions();
        });

        resizeObserver.observe(wrapperDiv);

        return () => {
            resizeObserver.disconnect();
        };
    }, [updateScrollbarDimensions]);


    return (
        <>
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header d-flex justify-content-between align-items-center">
                        <h1>Caisses</h1>
                        <button
                            className="btn-billetage"
                            onClick={() => setShowBilletageModal(true)}
                        >
                            Billetage
                        </button>
                    </div>

                </div>
            </div>
            <Row>
                <Col md={8}>
                    <CashRegisterFlow
                        cashRegisterData={ cashRegisterData }
                        paginationCashRegister={ paginationCashRegister }
                        pageCashRegister={ pageCashRegister }
                        filterCashRegister={ filterCashRegister }
                        setFilterCashRegister={ setFilterCashRegister }
                        setPageCashRegister={ setPageCashRegister }
                    />
                </Col>
                <Col md={4}>
                    <CashMovementDashboard 
                        dashboard={dashboard}
                    />
                </Col>
            </Row>

            <Card className="cash-movement__card">
                <Card.Body className="body">
                    <Card.Title>
                        <Row className="justify-content-between align-items-center">
                            <Col md="auto">
                                <h4 className="semi-bold">Mouvement de Caisse</h4>
                            </Col>
                            <Col md="5">
                                <div className="input-group">
                                    <input
                                        list="designationList"
                                        id="designation"
                                        name="product"
                                        placeholder="Chercher une désignation..."
                                        value={searchValue}
                                        onChange={handleDesignationChange}
                                        className="form-control filter-search-input"
                                    />

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary filter-search-button"
                                        onClick={filters.product ? handleResetdesign : undefined}
                                        disabled={isLoading || isSearching}
                                    >
                                        {isLoading || isSearching ? (
                                            <Spinner animation="border" variant="primary" size="lg" />
                                        ) : filters.product ? (
                                            <FontAwesomeIcon icon={faTimes} />
                                        ) : (
                                            <FontAwesomeIcon icon={faSearch} />
                                        )}
                                    </button>

                                    <datalist id="designationList">
                                        {products.map((p, idx) => (
                                            <option key={idx} value={p} />
                                        ))}
                                    </datalist>
                                </div>
                            </Col>
                            <Col md="auto">
                                <button
                                    className="asako-btn asako-btn-primary btn-filtre mr-5"
                                    onClick={() => setShowFilterModal(true)}
                                >
                                    <i className="bi bi-funnel-fill mr-2"></i>
                                    Filtres avancés
                                </button>
                                <ExportButtons type="movements" filters={filters} />
                            </Col>
                        </Row>
                    </Card.Title>
                    <ul>
                        <li><strong>Qte: </strong>Quantité</li>
                        <li><strong>PU: </strong>Prix Unitaire ( en Ariary )</li>
                        {(options.cash_movements_types.length === 0) &&
                            <li>
                                Aucun type de mouvement n'est encore enregistrée.
                                Veuillez en créer dans <em onClick={redirectToParameter} className="cash-parameter-link">paramétrage caisse</em>
                            </li>
                        }
                        {(options.cash_registers.length === 0) &&
                            <li>
                                Aucune caisse n'est encore enregistrée.
                                Veuillez en créer dans <em onClick={redirectToParameter} className="cash-parameter-link">paramétrage caisse</em>
                            </li>
                        }
                    </ul>

                    {isLoading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="primary" size="lg" />
                            <p className="mt-3">Chargement en cours...</p>
                        </div>
                    ) : (
                        <>
                            <div ref={topScrollRef}
                                className="cash-movement__scrollbar-top"
                                onScroll={() => handleScrollSync(topScrollRef.current)}
                            >
                            </div>
                            <div ref={wrapperRef}
                                className="cash-movement__table-wrapper"
                                onScroll={() => handleScrollSync(wrapperRef.current)}
                            >
                                <Table bordered striped className="cash-movement__table ">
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
                                            <th className="discount_amount">Remise (Ar)</th>
                                            <th className="discount_percentage">Remise (%)</th>
                                            <th className="total_inflow">Entrée totale</th>
                                            <th className="total_outflow">Sortie totale</th>
                                            {admin && <th>Action</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {admin &&
                                            <tr className="input-line">
                                                <AddCashMovementLine
                                                    options={options}
                                                    loadData={loadData}
                                                    onMovementAdded={loadDashboard}
                                                    hideSupplierColumn={hideSupplierColumn}
                                                />
                                            </tr>
                                        }
                                        {cashMovements.length === 0 ? (
                                            <tr>
                                                <td colSpan={hideSupplierColumn ? 12 : 13}>
                                                    Aucun mouvement
                                                </td>
                                            </tr>
                                        ) : (
                                            cashMovements.map((cashMovement) => (
                                                <CashMovementLine
                                                    key={cashMovement.id}
                                                    cashMovement={cashMovement}
                                                    options={options}
                                                    loadData={loadData}
                                                    onMovementUpdated={loadDashboard}
                                                    hideSupplierColumn={hideSupplierColumn}
                                                />
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                            <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
                        </>
                    )}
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
                handleChangeFilter={handleChangeFilter}
                handleChangeMultipleFilter={handleChangeMultipleFilter}
                handleFilter={handleFilter}
                handleClearFilters={handleClearFilters}
            />
        </>
    );
};

export default CashMovement;