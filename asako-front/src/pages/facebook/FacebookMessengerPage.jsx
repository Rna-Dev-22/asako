import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Spinner, Alert } from "react-bootstrap";
import getAxiosInstance from "config/axiosConfig";
import FacebookMessenger from "../facebook/FacebookMessenger";

const FacebookMessengerPage = () => {
  const { projectId } = useParams();
  const [savedPage, setSavedPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  let isMounted = true;

  const loadSavedPage = async () => {
    try {
      const response = await getAxiosInstance().get(
        `/v1/projects/${projectId}/facebook/page`
      );

      if (!isMounted) return;

      if (response.data && response.data.data) {
        setSavedPage(response.data.data);
      } else {
        setError("Aucune page Facebook connectée. Veuillez d'abord connecter une page.");
      }
    } catch (err) {
      if (!isMounted) return;

      if (err.response?.status === 404) {
        setError("Aucune page Facebook connectée. Veuillez d'abord connecter une page.");
      } else {
        setError("Erreur lors du chargement de la page Facebook");
      }
    } finally {
      if (isMounted) setLoading(false);
    }
  };

  loadSavedPage();

  return () => {
    isMounted = false;
  };
}, [projectId]);


  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Chargement...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <Alert variant="warning">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {savedPage && (
        <FacebookMessenger
          pageId={savedPage.page_id}
          pageAccessToken={savedPage.page_access_token}
          pageName={savedPage.page_name}
        />
      )}
    </div>
  );
};

export default FacebookMessengerPage;