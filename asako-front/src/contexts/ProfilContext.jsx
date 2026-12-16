import React, { createContext, useContext, useState, useCallback, useRef, useMemo } from "react";
import clientService from "services/clientService";
import projectService from "services/projectService";

const ProfilContext = createContext();
const PROFIL_ADMIN_ID = 1;
const ROLE_MANAGER_ID = 1;
const ROLE_CAISSIER_ID = 3;

// Fonctions pures : définies hors du composant pour rester stables
const setProjectId = (projectId) => {
    sessionStorage.setItem("AsakoProject", projectId);
};

const getProjectId = () => {
    return sessionStorage.getItem("AsakoProject");
};

const isThisProfilAdmin = (profil_id) => {
    return Number(profil_id) === Number(PROFIL_ADMIN_ID);
};

export const ProfilProvider = ({ children }) => {
    const [onCheckAdmin, setOnCheckAdmin] = useState(false);
    const [projectType, setProjectType] = useState(null);

    const [profil, setProfil] = useState({
        id: undefined,
        name: undefined,
    });

    const [roles, setRoles] = useState([]);

    const [userInfo, setUserInfo] = useState({
        id: undefined,
        first_name: undefined,
        last_name: undefined,
        mail: undefined,
        contact: {
            phone: undefined,
            facebook_username: undefined,
        },
    });

    let userCache = useRef(null);
    let userPromise = useRef(null);

    const getUser = useCallback(async () => {
        if (userCache.current) {
            return Promise.resolve(userCache.current);
        }

        if (!userPromise.current) {
            userPromise.current = clientService
                .me()
                .then((user) => {
                    userCache.current = user;
                    setUserInfo(user);
                    return user;
                })
                .finally(() => {
                    userPromise.current = null;
                });
        }

        return userPromise.current;
    }, []);

    const rolesCache = useRef({});
    const rolesPromise = useRef({});
    const loadMyRoles = useCallback(
        async (projectIdParam) => {
            const pid = projectIdParam ?? getProjectId();
            if (!pid) {
                return [];
            }
            // cache mémoire
            if (rolesCache.current[pid]) {
                return rolesCache.current[pid];
            }
            // une requête est déjà en cours
            if (rolesPromise.current[pid]) {
                return rolesPromise.current[pid];
            }
            rolesPromise.current[pid] = (async () => {
                try {
                    const user = await getUser();
                    const ids = await projectService.getUserRoles(user.id, pid);
                    const norm = Array.isArray(ids) ? ids.map(Number).filter(Number.isFinite) : [];
                    rolesCache.current[pid] = norm;
                    setRoles(norm);
                    return norm;
                } finally {
                    delete rolesPromise.current[pid];
                }
            })();
            return rolesPromise.current[pid];
        },
        [getUser],
    );

    const projectTypeCache = useRef({});
    const projectTypePromise = useRef({});
    const getProjectType = useCallback(async () => {
        const projectId = getProjectId();
        if (!projectId) return null;

        // 1. cache hit
        if (projectTypeCache.current[projectId]) {
            return projectTypeCache.current[projectId];
        }

        // 2. requête déjà en cours
        if (projectTypePromise.current[projectId]) {
            return projectTypePromise.current[projectId];
        }

        // 3. nouvelle requête
        projectTypePromise.current[projectId] = projectService
            .getProjectType(projectId)
            .then((type) => {
                projectTypeCache.current[projectId] = type;
                setProjectType(type);
                return type;
            })
            .catch((error) => {
                console.error("Erreur getProjectType:", error);
                setProjectType(null);
                return null;
            })
            .finally(() => {
                delete projectTypePromise.current[projectId];
            });

        return projectTypePromise.current[projectId];
    }, []);

    const refreshUserInfo = useCallback(async () => {
        try {
            const result = await clientService.me();
            setUserInfo(result);
            return result;
        } catch (error) {
            console.error("Erreur lors du chargement de l'utilisateur :", error);
            return null;
        }
    }, []);

    const isMe = useCallback(
        (user_id) => {
            return user_id === userInfo.id;
        },
        [userInfo.id],
    );

    const isAdmin = useCallback(
        async (project_id) => {
            try {
                const checkUserProfile = async (projId) => {
                    setOnCheckAdmin(true);
                    try {
                        const user = await getUser();
                        const result = await projectService.getUserProfil(user.id, projId);
                        setProfil({
                            id: result?.profil_id,
                            name: result?.profil_name,
                        });
                        return Number(result?.profil_id) === Number(PROFIL_ADMIN_ID);
                    } catch (error) {
                        console.error(error);
                        return false;
                    } finally {
                        setOnCheckAdmin(false);
                    }
                };

                if (profil.id === undefined) {
                    if (!onCheckAdmin) {
                        return await checkUserProfile(project_id);
                    } else {
                        return Number(profil.id) === Number(PROFIL_ADMIN_ID);
                    }
                }

                return Number(profil.id) === Number(PROFIL_ADMIN_ID);
            } catch (error) {
                console.error(error);
                return false;
            }
        },
        [getUser, onCheckAdmin, profil.id],
    );

    const isAdminOrManagerOrCaissier = useCallback(
        async (projectIdParam) => {
            const hasRole = async (roleId) => {
                const list = await loadMyRoles(projectIdParam);
                return list.includes(Number(roleId));
            };
            const [admin, manager, caissier] = await Promise.all([
                isAdmin(projectIdParam),
                hasRole(ROLE_MANAGER_ID),
                hasRole(ROLE_CAISSIER_ID),
            ]);
            return admin || manager || caissier;
        },
        [isAdmin, loadMyRoles],
    );

    const value = useMemo(
        () => ({
            setProfil,
            setProjectId,
            isAdminOrManagerOrCaissier,
            isAdmin,
            isMe,
            setProjectType,
            loadMyRoles,
            setUserInfo,
            getProjectType,
            refreshUserInfo,
            getProjectId,
            isThisProfilAdmin,
            userInfo,
            projectType,
            profil,
            roles,
            ROLE_MANAGER_ID,
            ROLE_CAISSIER_ID,
        }),
        [
            userInfo,
            projectType,
            profil,
            roles,
            loadMyRoles,
            isAdmin,
            isAdminOrManagerOrCaissier,
            getProjectType,
            refreshUserInfo,
            isMe,
        ],
    );
    return <ProfilContext.Provider value={value}>{children}</ProfilContext.Provider>;
};

export const useProfil = () => useContext(ProfilContext);
