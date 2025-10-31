import React, { useCallback, useEffect, useState } from "react";
import { Card, Col, Form, Row, Table } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { useProfil } from "contexts/ProfilContext.jsx";
import CashMovementLine from "components/projects/cashing/CashMovementLine.jsx";
import cashingService from "services/cashingService";
import AddCashMovementLine from "components/projects/cashing/AddCashMovementLine.jsx";
import AsakoPagination from "components/AsakoPagination.jsx";
import FormMultiSelect from "components/FormMultiSelect.jsx";
import FormText from "components/FormText.jsx";
import CashMovementDashboard from "components/projects/cashing/CashMovementDashboard.jsx";
import CashRegisterFlow from "components/projects/cashing/CashRegisterFlow.jsx";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import CashMovementModalBilletage from "./CashMovementModalBilletage.jsx";
import "../../../assets/css/projects/cashing/cash-movement-page.scss";
import { useRef } from "react";
import { Spinner } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faSearch } from "@fortawesome/free-solid-svg-icons";

const CashMovement = () => {
    const history = useHistory();
    const { isAdmin } = useProfil();
    const { projectId } = useParams();
    const [cashMovements, setCashMovements] = useState([]);
    const [page, setPage] = useState(1);
    const [showBilletageModal, setShowBilletageModal] = useState(false);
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
    }, []);

    const handleChangeFilter = (event) => {
        const { name, value } = event.target;
        setFilters({
            ...filters,
            [name]: value
        });
    };

    const handleChangeMultipleFilter = (selected, name) => {
        const temp = selected ? selected.map(item => item.value) : [];
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: temp
        }));
        setSelectedFilters(prevFilters => ({
            ...prevFilters,
            [name]: selected
        }));
    };

    const [showFilter, setShowFilter] = useState(true);
    const toggleFilter = () => setShowFilter(prevShowFilter => !prevShowFilter);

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
        loadData();
    }, [projectId, page, loadData, loadOptions, loadProducts]);

    const handleDesignationChange = (e) => {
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
        }, 3000);
    };

    const handleResetdesign = () => {
        setFilters({ product: "" });
        setdesignsearch("");
        setLoadingspinner(false);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        loadData();
    };

    const handleFilter = (event) => {
        event.preventDefault();
        loadData();
    };

    const redirectToParameter = () => {
        history.push('parameters');
    }

    useEffect(() => {
        if (!projectType) {
            getProjectType();
        }
    }, []);

    const redirectToCashParameters = () => {
        history.push(`/projects/${projectId}/cash-movements/parameters`);
    };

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
                                className="asako-btn-primary-reverse"
                                onClick={redirectToCashParameters}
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
            <div className="card-caisse-projet">
                <Row>
                    <Col xs={12} xl={8}>
                        <CashRegisterFlow loadData={loadData} />
                    </Col>
                    <Col xs={12} xl={4}>
                        <CashMovementDashboard loadData={loadData} />
                    </Col>
                </Row> 
            </div>      
                <Card className="mb-4 cash-movement-filter__card">
                    <Card.Header>
                        <h4 className="semi-bold" onClick={toggleFilter}>Filtre</h4>
                    </Card.Header>
                    <Card.Body className={`body ${showFilter ? 'show' : 'hide'}`}>
                        <Form onSubmit={handleFilter}>
                            <Row>
                                <Col xs={12} md={6} lg={3}>
                                    <FormText
                                        type="date"
                                        label={"Avant le:"}
                                        name={"end_date"}
                                        value={filters.end_date}
                                        handleChange={handleChangeFilter}
                                    />
                                </Col>
                                <Col xs={12} md={6} lg={3}>
                                    <FormText
                                        type="date"
                                        label={"Après le:"}
                                        name={"start_date"}
                                        value={filters.start_date}
                                        handleChange={handleChangeFilter}
                                    />
                                </Col>
                                <Col xs={12} md={6} lg={3}>
                                    <FormMultiSelect
                                        name={"cash_registers"}
                                        label={"Caisse"}
                                        options={filterOptions.cash_registers}
                                        handleChange={handleChangeMultipleFilter}
                                        placeholder={"Caisse"}
                                        formClass={"multi-select"}
                                        value={selectedFilters.cash_registers}
                                    />
                                </Col>
                                <Col xs={12} md={6} lg={3}>
                                    <FormMultiSelect
                                        name={"cash_movements_types"}
                                        label={"Type de Mouvement"}
                                        options={filterOptions.cash_movements_types}
                                        handleChange={handleChangeMultipleFilter}
                                        placeholder={"Type de mouvement"}
                                        value={selectedFilters.cash_movements_types}
                                        formClass={"multi-select"}
                                    />
                                </Col>
                                <Col md={12}>
                                    <label htmlFor="designation"><strong>Désignation</strong></label>
                                    <div className="input-group">
                                        <input
                                            list="designationList"
                                            id="designation"
                                            name="product"
                                            placeholder="Chercher une désignation..."
                                            value={filters.product || ""}
                                            onChange={handleDesignationChange}
                                            className="form-control"
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={filters.product ? handleResetdesign : undefined}
                                        >
                                            {loadingspinner ? (
                                                <Spinner animation="border" size="sm" />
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
                            </Row>
                        </Form>
                    </Card.Body>
                </Card> 
                <Card className="cash-movement__card">
                    <Card.Body className="body">
                        <Card.Title>
                            <h4 className="semi-bold">Mouvement de Caisse</h4>
                        </Card.Title>
                        <ul>
                            <li><strong>Qte: </strong>Quantité</li>
                            <li><strong>PU: </strong>Prix Unitaire ( en Ariary )</li>
                            {(options.cash_movements_types.length === 0) &&
                                <li>
                                    Aucun type de mouvement n'est encore enregistrée.
                                    Veuillez en créer dans <em onClick={() => redirectToParameter()} style={{ color: '#3498db', cursor: 'pointer' }}>paramétrage caisse</em>
                                </li>
                            }
                            {(options.cash_registers.length === 0) &&
                                <li>
                                    Aucune caisse n'est encore enregistrée.
                                    Veuillez en créer dans <em onClick={() => redirectToParameter()} style={{ color: '#3498db', cursor: 'pointer' }}>paramétrage caisse</em>
                                </li>
                            }
                        </ul>
                        <div className="cash-movement__table-wrapper">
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
                                                    <td colSpan={hideSupplierColumn ? 10 : 11} style={{ textAlign: 'center' }}>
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
                        </div>
                        <AsakoPagination page={page} setPage={setPage} pagination={pagination} />
                    </Card.Body>
                </Card>
            {/* </div> */}
            <CashMovementModalBilletage
                show={showBilletageModal}
                handleClose={() => setShowBilletageModal(false)}
                onSave={(billetageData) => {
                }}
            />
        </>
    );
};
export default CashMovement;
