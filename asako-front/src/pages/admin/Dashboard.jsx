import React, { useEffect, useState } from "react";
import { Card, Col, Dropdown, Row } from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import dashboardService from "services/dashboardService";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import orderService from "services/orderService";
import teamService from "services/teamService";
import { useProfil } from "contexts/ProfilContext.jsx";
import "../../assets/css/admin/dashboard.scss";
import { formatNumber } from "utils/formatNumber";
import DashboardStatCardSkeleton from "components/DashboardStatCardSkeleton";

const FORMATION = 1;

const Dashboard = () => {
    const { projectId } = useParams();
    const { projectType, getProjectType } = useProfil();
    const [profitsOverview, setProfitsOverview] = useState([]);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [overview, setOverview] = useState({
        members: 0,
        orders: 0,
        students: 0,
        trainers: 0,
    });
    const [years, setYears] = useState([]);
    const [load, setLoad] = useState(false);
    const [loadProfit, setLoadProfit] = useState(false);

    useEffect(() => {
        if (!projectType) {
            getProjectType();
        }
    }, [projectType, getProjectType]);

    const isFormationProject = projectType === FORMATION;

    useEffect(() => {
        setLoad(true);
        if (isFormationProject) {
            Promise.all([
                dashboardService.getValideYear(projectId),
                teamService.getStudentsPaginated(projectId, 1, 1),
                teamService.getMembersByProjectId(projectId),
            ])
                .then(([yearsResult, studentsResult, membersResult]) => {
                    setYears(yearsResult);
                    const trainersCount = (membersResult || []).filter((member) =>
                        member.roles?.some((role) => role.name?.toLowerCase() === "formateur"),
                    ).length;
                    setOverview((prev) => ({
                        ...prev,
                        students: studentsResult?.total || 0,
                        trainers: trainersCount,
                    }));
                    setLoad(false);
                })
                .catch((error) => {
                    console.log(error);
                    setLoad(false);
                })
                .finally(() => setLoad(false));
        } else {
            Promise.all([
                dashboardService.getValideYear(projectId),
                orderService.getFilteredTaskCardOrders(projectId, { page: 1, per_page: 9999 }),
                orderService.getFilteredOrderByProject(projectId),
                dashboardService.getNbMemberInProject(projectId),
            ])
                .then(([yearsResult, taskOrdersResult, customOrdersResult, membersResult]) => {
                    setYears(yearsResult);
                    const taskOrdersCount = taskOrdersResult?.data?.length || 0;
                    const customOrdersCount = customOrdersResult?.data?.length || 0;
                    const totalOrders = taskOrdersCount + customOrdersCount;

                    setOverview((prev) => ({
                        ...prev,
                        orders: totalOrders,
                        members: membersResult,
                    }));
                    setLoad(false);
                })
                .catch((error) => {
                    console.log(error);
                    setLoad(false);
                })
                .finally(() => setLoad(false));
        }
    }, [projectId, isFormationProject]);

    useEffect(() => {
        setLoadProfit(true);
        dashboardService
            .getProfitsGraphe(projectId, selectedYear)
            .then((result) => {
                setProfitsOverview(result);
                setLoadProfit(false);
            })
            .catch((error) => {
                console.error(error);
                setLoadProfit(false);
            })
            .finally(() => setLoadProfit(false));
    }, [selectedYear, projectId]);

    const marketingOverviewData = {
        labels: ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"],
        datasets: [
            {
                label: "BÉNÉFICE",
                data: profitsOverview.map((item) => (item.total_profit > 0 ? item.total_profit : 0)),
                backgroundColor: "#4709c2",
                borderColor: "#4709c2",
                borderWidth: 0,
            },
            {
                label: "PERTE",
                data: profitsOverview.map((item) => (item.total_profit < 0 ? item.total_profit : 0)),
                backgroundColor: "#DC3545",
                borderColor: "#DC3545",
                borderWidth: 0,
            },
        ],
    };
    const profitOverviewOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: {
                left: 0,
                right: 0,
                top: 20,
                bottom: 0,
            },
        },
        tooltips: {
            callbacks: {
                label: function (tooltipItem) {
                    let value = tooltipItem.yLabel;
                    return value.toLocaleString() + " Ariary";
                },
            },
        },
        scales: {
            yAxes: [
                {
                    ticks: {
                        max: 1_000_000,
                        min: -500_000,
                        display: true,
                        beginAtZero: false,
                        fontColor: "#b9b8b8",
                    },
                    gridLines: {
                        display: true,
                        color: "#dde4eb",
                        zeroLineColor: "#111",
                    },
                },
            ],
            xAxes: [
                {
                    stacked: true,
                    ticks: {
                        beginAtZero: true,
                        fontColor: "#b9b8b8",
                        color: "#dde4eb",
                    },
                    gridLines: {
                        display: true,
                        color: "#dde4eb",
                        zeroLineColor: "#dde4eb",
                    },
                    barPercentage: 1,
                },
            ],
        },
    };

    const totalBenefice = profitsOverview
        .filter((item) => Number(item.total_profit) > 0)
        .reduce((sum, item) => sum + Number(item.total_profit), 0);

    const totalPerte = profitsOverview
        .filter((item) => Number(item.total_profit) < 0)
        .reduce((sum, item) => sum + Number(item.total_profit), 0);

    const netResult = totalBenefice + totalPerte;

    return (
        <div className="dashboard-container">
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header">
                        <h1>Tableau de bord</h1>
                    </div>
                </div>
            </div>

            <Row>
                <Col md={12}>
                    <Row>
                        <div className="col-xl-6 col-lg-12 grid-margin stretch-card">
                            {load ? (
                                <DashboardStatCardSkeleton />
                            ) : (
                                <div className="card">
                                    <div className="card-body pb-0">
                                        <div className="d-flex justify-content-between">
                                            <h4 className="card-title-asako mb-0">
                                                {isFormationProject
                                                    ? "Nombre d'apprenants"
                                                    : "Nombre de personnes dans l'équipe"}
                                            </h4>
                                        </div>
                                        <h3 className="font-weight-medium mb-4">
                                            {(isFormationProject
                                                ? overview.students
                                                : overview.members
                                            ).toLocaleString()}
                                        </h3>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="col-xl-6 col-lg-12 grid-margin stretch-card">
                            {load ? (
                                <DashboardStatCardSkeleton />
                            ) : (
                                <div className="card">
                                    <div className="card-body pb-0">
                                        <div className="d-flex justify-content-between">
                                            <h4 className="card-title-asako mb-0">
                                                {isFormationProject ? "Nombre de formateurs" : "Nombre de commandes"}
                                            </h4>
                                        </div>
                                        <h3 className="font-weight-medium">
                                            {(isFormationProject
                                                ? overview.trainers
                                                : overview.orders
                                            ).toLocaleString()}
                                        </h3>
                                    </div>
                                </div>
                            )}
                        </div>
                        <Col md={12} className="mb-4">
                            <Row>
                                <Col md={4} className="grid-margin stretch-card">
                                    {loadProfit ? (
                                        <DashboardStatCardSkeleton withIcon />
                                    ) : (
                                        <div className="card">
                                            <div className="card-body pb-0">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <h4 className="card-title-asako text-muted mb-0 text-uppercase">
                                                        Total Bénéfices
                                                    </h4>
                                                    <i
                                                        className="bi bi-arrow-up-circle-fill fs-4"
                                                        style={{ color: "var(--primary-color)" }}
                                                    ></i>
                                                </div>
                                                <h3
                                                    className="font-weight-medium mb-4"
                                                    style={{ color: "var(--primary-color)" }}
                                                >
                                                    {formatNumber(totalBenefice)} Ar
                                                </h3>
                                            </div>
                                        </div>
                                    )}
                                </Col>
                                <Col md={4} className="grid-margin stretch-card">
                                    {loadProfit ? (
                                        <DashboardStatCardSkeleton withIcon />
                                    ) : (
                                        <div className="card">
                                            <div className="card-body pb-0">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <h4 className="card-title-asako text-muted mb-0 text-uppercase">
                                                        Total Pertes
                                                    </h4>
                                                    <i
                                                        className="bi bi-arrow-down-circle-fill fs-4"
                                                        style={{ color: "var(--danger-color)" }}
                                                    ></i>
                                                </div>
                                                <h3
                                                    className="font-weight-medium mb-4"
                                                    style={{ color: "var(--danger-color)" }}
                                                >
                                                    {formatNumber(Math.abs(totalPerte))} Ar
                                                </h3>
                                            </div>
                                        </div>
                                    )}
                                </Col>
                                <Col md={4} className="grid-margin stretch-card">
                                    {loadProfit ? (
                                        <DashboardStatCardSkeleton withIcon />
                                    ) : (
                                        <div className="card">
                                            <div className="card-body pb-0">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <h4 className="card-title-asako text-muted mb-0 text-uppercase">
                                                        {netResult >= 0 ? "Bénéfice Net" : "Perte Nette"}
                                                    </h4>
                                                    <i
                                                        className={`bi fs-4 ${netResult >= 0 ? "bi-graph-up-arrow" : "bi-graph-down-arrow"}`}
                                                        style={{
                                                            color:
                                                                netResult >= 0
                                                                    ? "var(--primary-color)"
                                                                    : "var(--danger-color)",
                                                        }}
                                                    ></i>
                                                </div>
                                                <h3
                                                    className="font-weight-medium mb-4"
                                                    style={{
                                                        color:
                                                            netResult >= 0
                                                                ? "var(--primary-color)"
                                                                : "var(--danger-color)",
                                                    }}
                                                >
                                                    {netResult < 0 ? "-" : ""}
                                                    {formatNumber(Math.abs(netResult))} Ar
                                                </h3>
                                            </div>
                                        </div>
                                    )}
                                </Col>
                            </Row>
                        </Col>
                        <Col md={12} className="grid-margin chart-section">
                            <Card>
                                <Card.Body>
                                    <div className="d-flex align-items-center justify-content-between w-100 flex-wrap ">
                                        <h4 className="card-title mb-0">
                                            Évolution des bénéfices au cours de l'année{" "}
                                            <span style={{ color: "var(--primary-color)" }}>{selectedYear}</span>
                                        </h4>
                                        <div className="dropdown">
                                            <Dropdown>
                                                <Dropdown.Toggle
                                                    variant="btn btn-outline-secondary dropdown-toggle"
                                                    id="dropdownMenuButton4"
                                                >
                                                    {selectedYear}
                                                </Dropdown.Toggle>
                                                <Dropdown.Menu>
                                                    <Dropdown.Header>Année</Dropdown.Header>
                                                    {years.map((year) => (
                                                        <Dropdown.Item key={year} onClick={() => setSelectedYear(year)}>
                                                            {year}
                                                        </Dropdown.Item>
                                                    ))}
                                                </Dropdown.Menu>
                                            </Dropdown>
                                        </div>
                                    </div>
                                    <div className="chart-wrapper">
                                        <Bar
                                            data={marketingOverviewData}
                                            options={profitOverviewOptions}
                                            height={100}
                                            id="profitsOverview"
                                        />
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </div>
    );
};
export default Dashboard;
