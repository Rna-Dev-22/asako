import React, { createContext, useContext, useState } from 'react';
import clientService from 'services/clientService';
import projectService from 'services/projectService';

const ProfilContext = createContext();

export const ProfilProvider = ({ children }) => {
  const PROFIL_ADMIN_ID = 1;

  const [profil, setProfil] = useState({
    id: undefined,
    name: undefined
  });

  const [projectId, setProjectId] = useState(undefined);

  const [userInfo, setUserInfo] = useState({
    id: undefined,
    first_name: undefined,
    last_name: undefined,
    mail: undefined,
  });

  const loadUser = async () => {
    if (userInfo.id === undefined && clientService.connected()) {
      try {
        const result = await clientService.me();
        setUserInfo(result);
        return result;
      } catch (error) {
        console.error("Erreur lors du chargement de l'utilisateur:", error);
      }
    }
    return userInfo;
  };

  const isMe = async (user_id) => {
    return user_id === userInfo.id;
  }

  const isAdmin = async (project_id) => {
    try {
      const user = await loadUser();
      if (project_id !== projectId) {
        return projectService.getUserProfil(user.id, project_id)
          .then(result => {
            setProjectId(project_id);
            setProfil({
              id: result.profil_id,
              name: result.profil_name
            });
            return result.profil_id === PROFIL_ADMIN_ID;
          })
          .catch(error => {
            console.error(error);
            return false;
          });
      }
    } catch (error) {
      console.error(error);
    }
    return profil.id === PROFIL_ADMIN_ID;
  };


  const isThisProfilAdmin = (profil_id) => {
    return profil_id === PROFIL_ADMIN_ID;
  }

  return (
    <ProfilContext.Provider value={{ profil,isThisProfilAdmin, setProfil, isAdmin, userInfo, setUserInfo, isMe }}>
      {children}
    </ProfilContext.Provider>
  );
};

export const useProfil = () => useContext(ProfilContext);
