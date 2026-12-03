import type { Translations } from './en.ts';

export const fr: Translations = {
    common: {
        loading: 'Chargement...',
        back: 'Retour',
        retry: 'Réessayer',
    },
    errors: {
        messages: {
            NETWORK_ERROR: 'Impossible de joindre le serveur. Vérifiez votre connexion internet.',
            INTERNAL_SERVER_ERROR: 'Une erreur est survenue de notre côté. Veuillez réessayer plus tard.',
            ROUTE_NOT_FOUND: "Cette page n'existe pas.",
            TOO_MANY_REQUESTS: 'Trop de tentatives en peu de temps. Veuillez patienter un instant.',
            PAYLOAD_TOO_LARGE: 'Les données envoyées sont trop volumineuses.',
            UNSUPPORTED_MEDIA_TYPE: "Le format des données envoyées n'est pas pris en charge.",
            BAD_REQUEST: 'Les données envoyées sont invalides.',
            UNPROCESSABLE_CONTENT: 'Les données envoyées ne respectent pas les règles attendues.',
            UNAUTHORIZED: 'Vous devez être connecté pour faire cela.',
            FORBIDDEN: "Vous n'avez pas accès à cette ressource.",

            CREDENTIALS_INVALID: 'Email ou mot de passe incorrect.',
            EMAIL_ALREADY_IN_USE: 'Un compte existe déjà avec cette adresse email.',

            EMAIL_ALREADY_VERIFIED: 'Votre adresse email est déjà vérifiée.',
            EMAIL_VERIFICATION_COOLDOWN_ACTIVE:
                'Un email de vérification a été envoyé récemment. Veuillez patienter quelques minutes.',
            EMAIL_VERIFICATION_EXPIRED: 'Ce lien de vérification a expiré. Demandez-en un nouveau depuis votre profil.',
            EMAIL_VERIFICATION_NOT_FOUND: "Ce lien de vérification n'est pas valide, ou a déjà été utilisé.",

            TRANSACTION_NOT_FOUND: "Cette transaction n'existe pas, ou a été supprimée.",
        },
        titles: {
            NETWORK_ERROR: 'Connexion perdue',
            INTERNAL_SERVER_ERROR: 'Erreur du serveur',
            ROUTE_NOT_FOUND: 'Page introuvable',
            TOO_MANY_REQUESTS: 'Trop de requêtes',
            FORBIDDEN: 'Accès refusé',
        },
        defaultTitle: 'Une erreur est survenue',
    },
};
