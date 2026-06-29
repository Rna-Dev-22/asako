import React, { createContext, useContext, useState, useCallback } from 'react';
import clientService from 'services/clientService';
import projectService from 'services/projectService';

const ProfilContext = createContext();

export const ProfilProvider = ({ children }) => {
  const PROFIL_ADMIN_ID = 1; 
  const ROLE_MANAGER_ID = 1; 
  const ROLE_CAISSIER_ID = 3; 

  const [onCheckAdmin, setOnCheckAdmin] = useState(false);
  const [projectType, setProjectType] = useState(null);

  const [profil, setProfil] = useState({
    id: undefined,
    name: undefined
  });

  const [rolesByProject, setRolesByProject] = useState({});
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

  let userCache = null;
  let userPromise = null;

  const getUser = async () => {
    if (userCache) return userCache;

    if (!userPromise) {
      userPromise = clientService.me()
        .then(user => {
          userCache = user;
          setUserInfo(user);
          return user;
        })
        .finally(() => {
          userPromise = null;
        });
    }

    return userPromise;
  };

  const rolesCache = {};
  const rolesPromise = {};
  const loadMyRoles = useCallback(async (projectIdParam) => {
    const pid = projectIdParam ?? getProjectId();
    if (!pid) {
        return [];
    }
    // cache mémoire
    if (rolesCache[pid]) {
        return rolesCache[pid];
    }
    // une requête est déjà en cours
    if (rolesPromise[pid]) {
        return rolesPromise[pid];
    }
    rolesPromise[pid] = (async () => {
      try {
          const user = await getUser();
          const ids = await projectService.getUserRoles(user.id, pid);
          const norm = Array.isArray(ids)
              ? ids.map(Number).filter(Number.isFinite)
              : [];
          rolesCache[pid] = norm;
          setRoles(norm);
          setRolesByProject(prev => ({
              ...prev,
              [pid]: norm
          }));
          return norm;
      } finally {
          delete rolesPromise[pid];
      }
    })();
    return rolesPromise[pid];
  }, []);

  const setProjectId = (projectId) => {
    sessionStorage.setItem('AsakoProject', projectId);
  };

  const getProjectId = () => {
    return sessionStorage.getItem('AsakoProject');
  };

  const getProjectType = async () => {
    const projectId = getProjectId();
    if (!projectId) return null;
    try {
      const type = await projectService.getProjectType(projectId);
      setProjectType(type);
      return type;
    } catch (error) {
      console.error("Erreur lors de la récupération du type de projet profil context:", error);
      setProjectType(null);
      return null;
    }
  };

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

  const isMe = async (user_id) => {
    return user_id === userInfo.id;
  };

  const isAdmin = async (project_id) => {
    try {
      const checkUserProfile = async (projId) => {
        setOnCheckAdmin(true);
        try {
          const user = await getUser();
          const result = await projectService.getUserProfil(user.id, projId);
          setProfil({
            id: result?.profil_id,
            name: result?.profil_name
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
          while (onCheckAdmin) {            
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          return Number(profil.id) === Number(PROFIL_ADMIN_ID);
        }
      }

      return Number(profil.id) === Number(PROFIL_ADMIN_ID);
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const isThisProfilAdmin = (profil_id) => {
    return Number(profil_id) === Number(PROFIL_ADMIN_ID);
  };


  const hasRole = async (roleId, projectIdParam) => {
    const list = await loadMyRoles(projectIdParam);
    return list.includes(Number(roleId));
  };

  const isManager = async (projectIdParam) => hasRole(ROLE_MANAGER_ID, projectIdParam);
  const isCaissier = async (projectIdParam) => hasRole(ROLE_CAISSIER_ID, projectIdParam);

  const isAdminOrManagerOrCaissier = async (projectIdParam) => {
    const [admin, manager, caissier] = await Promise.all([
      isAdmin(projectIdParam),
      isManager(projectIdParam),
      isCaissier(projectIdParam),
    ]);
    return admin || manager || caissier;
  };

  return (
    <ProfilContext.Provider value={{      
      profil,
      setProfil,
      isThisProfilAdmin,
    
      roles, 
      loadMyRoles,
      hasRole,
      isManager,
      isCaissier,
      isAdminOrManagerOrCaissier,
      ROLE_MANAGER_ID,
      ROLE_CAISSIER_ID,

      userInfo,
      setUserInfo,
      isMe,

   
      setProjectId,
      getProjectId,
      getProjectType,
      projectType,
      setProjectType,
    
      refreshUserInfo,
    }}>
      {children}
    </ProfilContext.Provider>
  );
};

export const useProfil = () => useContext(ProfilContext);
