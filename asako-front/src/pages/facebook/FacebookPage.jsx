import React, { useEffect, useState } from "react";

const facebookAppId = "1503009857648959"; // Ton App ID Facebook

const FacebookPage = () => {
  const [connected, setConnected] = useState(false);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    // Initialise le SDK Facebook
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: facebookAppId,
        cookie: true,
        xfbml: true,
        version: "v18.0"
      });
    };
    //injecte dynamiquement le script si non présent si SDK déjà dans <body>
    if (!window.FB) {
      const script = document.createElement("script");
      script.src = "https://connect.facebook.net/fr_FR/sdk.js";
      script.async = true;
      script.crossOrigin = "anonymous";
      document.body.appendChild(script);
    }
  }, []);

  //lance le login Facebook
  const handleConnectClick = () => {
    setError("");
    if (!window.FB) {
      setError("Le SDK Facebook n'est pas encore chargé. Merci de réessayer dans quelques secondes.");
      return;
    }
    window.FB.login(
      function (response) {
        if (response.authResponse) {
          setConnected(true);
          fetchUserPages(response.authResponse.accessToken);
        } else {
          setError("Connexion à Facebook annulée ou échouée.");
        }
      },
      {
        scope: "pages_show_list,pages_read_engagement,pages_read_user_content"
      }
    );
  };

  // Récupère les pages de l'utilisateur
  const fetchUserPages = (accessToken) => {
    window.FB.api(
      "/me/accounts",
      "GET",
      { access_token: accessToken },
      function (response) {
        if (response && !response.error) {
          setPages(response.data || []);
        } else {
          setError("Erreur lors de la récupération des pages Facebook.");
        }
      }
    );
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">Connexion Facebook</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <button 
        className="btn btn-primary"
        onClick={handleConnectClick}
        disabled={connected}
      >
        Connecter à une page Facebook
      </button>
      {pages.length > 0 && (
        <div className="mt-4">
          <h5>Pages Facebook disponibles :</h5>
          <ul>
            {pages.map(page => (
              <li key={page.id}>
                <b>{page.name}</b> (ID: {page.id})
              </li>
            ))}
          </ul>
        </div>
      )}
      {connected && pages.length === 0 && (
        <div className="mt-4 text-muted">Aucune page Facebook trouvée sur votre compte.</div>
      )}
    </div>
  );
};

export default FacebookPage;
