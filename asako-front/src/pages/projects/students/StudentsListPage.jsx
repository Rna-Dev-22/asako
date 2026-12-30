import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Card, Table, Spinner } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination";
import CreateStudentModal from "components/students/CreateStudentModal";
import ModifyStudentModal from "components/students/ModifyStudentModal";
import RemoveStudentModal from "components/students/RemoveStudentModal";
import StudentLine from "components/students/StudentLine";
import InfoStudentModal from "components/students/InfoStudentModal";
import teamService from "services/teamService";
import { toast } from "react-toastify";
import "../../../assets/css/projects/trainings/training-list-page.scss";
import "../../../assets/css/projects/students/students-list-page.scss";

const StudentsListPage = () => {
    const { projectId } = useParams();
    const [students, setStudents] = useState([]);
    const [onLoad, setOnLoad] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [editStudent, setEditStudent] = useState(null);
    const [showRemove, setShowRemove] = useState(false);
    const [removeStudent, setRemoveStudent] = useState(null);
    const [showView, setShowView] = useState(false);
    const [viewStudent, setViewStudent] = useState(null);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, page: 1, perPage: 20, last_page: 1 });

    const [filters, setFilters] = useState({
        nom_prenom: "",
        facebook: "",
        email: "",
    });

    const perPage = 20;

    const loadData = useCallback(() => {
        setOnLoad(true);
        teamService
            .getStudentsPaginated(projectId, page, perPage, filters)
            .then((res) => {
                setStudents(Array.isArray(res.data) ? res.data : []);
                setPagination({
                    total: res.total || 0,
                    page: res.page || page,
                    perPage: res.perPage || perPage,
                    last_page: res.totalPages || res.last_page || Math.ceil((res.total || 0) / (res.perPage || 1)),
                });
                setOnLoad(false);
            })
            .catch(() => {
                setStudents([]);
                setPagination({ total: 0, page: 1, perPage: perPage, last_page: 1 });
                setOnLoad(false);
            });
    }, [projectId, page, perPage, filters]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleChangeFilter = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
        setPage(1);
    };

    const resetFilters = () => {
        setFilters({ nom_prenom: "", facebook: "", email: "" });
        setPage(1);
    };

    const handleDeleteStudent = async (projectId, studentId) => {
        try {
            await teamService.deleteStudent(projectId, studentId);
            toast.success("Apprenant supprimé !");
            loadData();
        } catch (error) {
            toast.error("Erreur lors de la suppression.");
        }
    };

    const handleAdd = async (data) => {
        try {
            const res = await teamService.createStudent(projectId, data);
            setShowCreate(false);
            return res;
        } catch (error) {
            if (error.response?.status !== 422) {
                toast.error("Erreur lors de l'ajout.");
            }
            throw error;
        }
    };

    const handleEditSuccess = () => {
        toast.success("Apprenant modifié !");
        loadData();
        setShowEdit(false);
        setEditStudent(null);
    };

    const handleEditError = () => {
        toast.error("Erreur lors de la modification.");
    };

    const handleShowRemove = (student) => {
        setRemoveStudent(student);
        setShowRemove(true);
    };

    const handleShowEdit = (student) => {
        setEditStudent(student);
        setShowEdit(true);
    };

    const handleShowView = (student) => {
        setViewStudent(student);
        setShowView(true);
    };

    return (
        <>
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header d-flex justify-content-between align-items-center">
                        <h1>Apprenant(s)</h1>
                    </div>
                </div>
            </div>

            <div className="card mb-4">
                <div className="card-header">
                    <strong>Filtrer les apprenants</strong>
                </div>
                <div className="card-body">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            setPage(1);
                        }}
                        className="mb-0"
                    >
                        <div className="row">
                            <div className="col-md-3 mb-2">
                                <label htmlFor="nom_prenom">Nom & Prénom</label>
                                <input
                                    type="text"
                                    name="nom_prenom"
                                    className="form-control"
                                    placeholder="Rechercher nom ou prénom"
                                    value={filters.nom_prenom}
                                    onChange={handleChangeFilter}
                                />
                            </div>
                            <div className="col-md-3 mb-2">
                                <label htmlFor="facebook">Facebook (nom ou lien)</label>
                                <input
                                    type="text"
                                    name="facebook"
                                    className="form-control"
                                    placeholder="Nom Facebook ou lien"
                                    value={filters.facebook}
                                    onChange={handleChangeFilter}
                                />
                            </div>
                            <div className="col-md-3 mb-2">
                                <label htmlFor="email">Email</label>
                                <input
                                    type="text"
                                    name="email"
                                    className="form-control"
                                    placeholder="Adresse email"
                                    value={filters.email}
                                    onChange={handleChangeFilter}
                                />
                            </div>
                            <div className="col-md-3 mb-2 d-flex align-items-end ms-auto">
                                <button
                                    type="button"
                                    className="btn btn-secondary w-100 py-2 btn-erase-filters"
                                    onClick={resetFilters}
                                >
                                    Effacer les filtres
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            <Card className="mb-4 training-list-card">
                <Card.Header>
                    <div className="training-header-title">
                        <strong>Liste des apprenants</strong>
                        <span className="formations-total ms-3">
                            <small>
                                <strong>{pagination.total} </strong> apprenant(s) au total.
                            </small>
                        </span>
                    </div>
                    <button onClick={() => setShowCreate(true)} className="btn-formation" type="button">
                        Nouvel apprenant
                    </button>
                </Card.Header>

                <Card.Body>
                    <div className="table-responsive-students">
                        <Table bordered striped className="training-list__table">
                            <thead>
                                <tr>
                                    <th className="col-fullname">Nom & Prénom</th>
                                    <th className="col-phone">Tel.</th>
                                    <th className="col-email">E-mail</th>
                                    <th className="col-birthdate">Année de naissance</th>
                                    <th className="col-remark">Remarque</th>
                                    <th className="col-facebook">Facebook</th>
                                    <th className="col-formation">Formation</th>
                                    <th className="action">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {onLoad ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-4">
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            Chargement des apprenants...
                                        </td>
                                    </tr>
                                ) : Array.isArray(students) && students.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center">
                                            Aucun apprenant disponible.
                                        </td>
                                    </tr>
                                ) : (
                                    students.map((student) => (
                                        <StudentLine
                                            key={student.id}
                                            student={student}
                                            projectId={projectId}
                                            onView={handleShowView}
                                            onEdit={handleShowEdit}
                                            onRemove={handleShowRemove}
                                        />
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </div>
                    <AsakoPagination page={pagination.page} setPage={setPage} pagination={pagination} />
                </Card.Body>
            </Card>

            <CreateStudentModal
                show={showCreate}
                setShow={setShowCreate}
                onSave={handleAdd}
                onDone={loadData}
                projectId={projectId}
            />
            {editStudent && (
                <ModifyStudentModal
                    show={showEdit}
                    setShow={setShowEdit}
                    student={editStudent}
                    onSuccess={handleEditSuccess}
                    onError={handleEditError}
                    loadData={loadData}
                    projectId={projectId}
                />
            )}
            {removeStudent && (
                <RemoveStudentModal
                    show={showRemove}
                    setShow={setShowRemove}
                    projectId={projectId}
                    student={removeStudent}
                    onDelete={handleDeleteStudent}
                />
            )}
            {viewStudent && (
                <InfoStudentModal show={showView} setShow={setShowView} student={viewStudent} projectId={projectId} />
            )}
        </>
    );
};

export default StudentsListPage;
