import React, { useState, useEffect, useCallback } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import projectSettingsService from 'services/projectSettingsService';
import "../../../assets/css/projects/cashing/allowed-profile-settings.scss";

const AllowedProfilesSettings = ({ onProfilesUpdated }) => {
    const { projectId } = useParams();
    const [allProfiles, setAllProfiles] = useState([]);
    const [selectedProfileIds, setSelectedProfileIds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const loadSettings = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await projectSettingsService.getCashMovementSettings(projectId);
            
            setAllProfiles(data.all_profiles || []);
            setSelectedProfileIds(data.allowed_profiles || []);
            
        } catch (error) {
            setMessage({
                type: 'danger',
                text: 'Erreur lors du chargement des paramètres'
            });
        } finally {
            setIsLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        loadSettings();
    }, [projectId, loadSettings]);

    const handleCheckboxChange = (profileId) => {    
        setSelectedProfileIds(prevIds => {
            const newIds = prevIds.includes(profileId)
                ? prevIds.filter(id => id !== profileId)
                : [...prevIds, profileId];
            return newIds;
        });
    };
    
    const handleSave = async (e) => {
        e.preventDefault();
        
        try {
            setIsSaving(true);
            setMessage({ type: '', text: '' });

            await projectSettingsService.updateAllowedProfiles(projectId, selectedProfileIds);
            setMessage({
                type: 'success',
                text: selectedProfileIds.length === 0 
                    ? 'Tous les profils sont maintenant autorisés'
                    : `${selectedProfileIds.length} profil(s) autorisé(s) mis à jour avec succès`
            });
            
            if (onProfilesUpdated && typeof onProfilesUpdated === 'function') {
                onProfilesUpdated();
            }

            setTimeout(() => setMessage({ type: '', text: '' }), 3000);

        } catch (error) {
            console.error('❌ Save error:', error);
            
            setMessage({
                type: 'danger',
                text: error.response?.data?.message || 'Erreur lors de l\'enregistrement des paramètres'
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Chargement des paramètres...</p>
            </div>
        );
    }

    return (
        <div className="allowed-profiles-settings">
            <h2 className="mb-3">Liste des profils pouvant être responsable d'un mouvement de caisse:</h2>
            
            {message.text && (
                <Alert 
                    variant={message.type} 
                    dismissible 
                    onClose={() => setMessage({ type: '', text: '' })}
                >
                    {message.text}
                </Alert>
            )}

            <Form>
                <div className="mb-3">
                    <p className="text-muted">
                        {selectedProfileIds.length === 0 
                            ? '⚠️ Aucun profil sélectionné : tous les profils sont autorisés par défaut'
                            : `✅ ${selectedProfileIds.length} profil(s) sélectionné(s)`
                        }
                    </p>
                </div>

                {allProfiles.length === 0 ? (
                    <Alert variant="info">
                        Aucun profil disponible.
                    </Alert>
                ) : (
                    <div className="profiles-list">
                        {allProfiles.map(profile => (
                            <Form.Check
                                key={profile.id}
                                type="checkbox"
                                id={`profile-${profile.id}`}
                                label={profile.name}
                                checked={selectedProfileIds.includes(profile.id)}
                                onChange={() => handleCheckboxChange(profile.id)}
                                className="mb-2"
                            />
                        ))}
                    </div>
                )}

                <div className="mt-4">
                    <Button 
                        variant="asako-btn asako-btn-primary" 
                        onClick={handleSave}
                        disabled={isSaving || allProfiles.length === 0}
                    >
                        {isSaving ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    className="me-2"
                                />
                                Enregistrement...
                            </>
                        ) : (
                            'Enregistrer'
                        )}
                    </Button>
                </div>
            </Form>

            <div className="mt-3 p-3 bg-light border rounded">
                <small className="text-muted">
                    <strong>Notes: </strong>
                    <ul className="mb-0 mt-2">
                        <li>Cochez les profils qui peuvent être responsables de mouvements de caisse</li>
                        <li>Si aucun profil n'est coché, tous les membres du projet pourront être responsables</li>
                        <li>Les modifications s'appliquent immédiatement après l'enregistrement</li>
                    </ul>
                </small>
            </div>
        </div>
    );
};

export default AllowedProfilesSettings;