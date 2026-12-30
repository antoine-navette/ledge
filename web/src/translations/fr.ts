import type { Translations } from './en.ts';

// French puts a space before ?, !, : and ;. A non-breaking one (\u00a0), so that the sign never ends up alone on the
// next line
export const fr: Translations = {
    common: {
        loading: 'Chargement...',
        back: 'Retour',
        retry: 'Réessayer',
        email: 'Email',
        password: 'Mot de passe',
        saving: 'Enregistrement...',
        cancel: 'Annuler',
        close: 'Fermer',
        showPassword: 'Afficher le mot de passe',
        hidePassword: 'Masquer le mot de passe',
    },
    login: {
        title: 'Connexion',
        submit: 'Se connecter',
        submitting: 'Connexion...',
        noAccount: 'Pas encore de compte\u00a0?',
        register: 'Créer un compte',
        forgotPassword: 'Mot de passe oublié\u00a0?',
        remember: 'Se souvenir de moi',
        passwordReset: 'Mot de passe modifié. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.',
    },
    register: {
        title: 'Créer un compte',
        instructions: 'Indiquez votre email\u00a0: nous vous enverrons un lien pour choisir votre mot de passe.',
        submit: 'Recevoir le lien',
        submitting: 'Envoi...',
        checkInbox: 'Vérifiez votre boîte mail',
        sentTo: "Un email vient d'être envoyé à",
        linkValidity:
            "Le lien qu'il contient est valable une heure. Vous ne le trouvez pas\u00a0? Regardez dans vos spams.",
        hasAccount: 'Déjà un compte\u00a0?',
        login: 'Se connecter',
    },
    completeRegistration: {
        title: 'Choisissez votre mot de passe',
        submit: 'Créer mon compte',
        submitting: 'Création...',
        requestNewLink: 'Demander un nouveau lien',
    },
    forgotPassword: {
        title: 'Mot de passe oublié\u00a0?',
        instructions: 'Indiquez votre email\u00a0: nous vous enverrons un lien pour choisir un nouveau mot de passe.',
        backToLogin: 'Retour à la connexion',
    },
    resetPassword: {
        title: 'Choisissez un nouveau mot de passe',
        submit: 'Modifier mon mot de passe',
    },
    completeEmailChange: {
        title: 'Confirmez votre nouvelle adresse',
        description: "Votre compte utilisera désormais l'adresse email",
        submit: 'Confirmer',
        changed: (email: string) => `Votre compte utilise désormais ${email}.`,
        goToProfile: 'Aller à mon profil',
        requestNewLink: 'Demander un nouveau lien depuis mon profil',
    },
    alreadySignedIn: {
        signedInAs: 'Vous êtes déjà connecté en tant que',
        home: "Aller à l'accueil",
    },
    navigation: {
        home: 'Accueil',
        statistics: 'Statistiques',
        profile: 'Profil',
    },
    dateNavigator: {
        previous: 'Précédent',
        today: "Aujourd'hui",
        next: 'Suivant',
    },
    monthPicker: {
        previousYear: 'Année précédente',
        nextYear: 'Année suivante',
    },
    profile: {
        title: 'Profil',
        logout: 'Se déconnecter',
        loggingOut: 'Déconnexion...',
        logoutFailed: (error: string) => `La déconnexion a échoué, votre session est toujours active. ${error}`,
        account: 'Compte',
        memberSince: 'Membre depuis',
        preferences: 'Préférences',
        preferencesHint: 'Enregistrées sur votre compte, sur tous vos appareils.',
        locale: 'Langue et format',
        currency: 'Devise',
        currencyHint: 'Change seulement le symbole affiché\u00a0: les montants ne sont pas convertis.',
        currencies: {
            EUR: 'Euro (€)',
            USD: 'Dollar américain ($)',
            GBP: 'Livre sterling (£)',
            CHF: 'Franc suisse (CHF)',
        },
        preferencesSaved: 'Préférences enregistrées.',
        save: 'Enregistrer',
        password: 'Mot de passe',
        currentPassword: 'Mot de passe actuel',
        newPassword: 'Nouveau mot de passe',
        changePassword: 'Modifier le mot de passe',
        passwordChanged: 'Mot de passe modifié. Vos autres appareils ont été déconnectés.',
        passwordResetSent: (email: string) =>
            `Un email vient d'être envoyé à ${email}, avec un lien pour choisir un nouveau mot de passe. Il est valable une heure.`,
        sessions: 'Appareils connectés',
        email: 'Adresse email',
        newEmail: 'Nouvelle adresse email',
        changeEmail: "Modifier l'adresse email",
        emailChangeSent: (email: string) =>
            `Un email vient d'être envoyé à ${email}, avec un lien pour la confirmer. Il est valable une heure\u00a0: votre adresse actuelle est conservée d'ici là.`,
    },
    sessions: {
        title: 'Appareils connectés',
        backToProfile: 'Profil',
        device: (browser: string | null, os: string | null) =>
            browser && os ? `${browser} sur ${os}` : (browser ?? os ?? 'Appareil inconnu'),
        signedInOn: (date: string) => `Connecté le ${date}`,
        lastActiveOn: (date: string) => `Dernière activité le ${date}`,
        thisDevice: 'Cet appareil',
        logout: 'Déconnecter',
        logoutOthers: 'Déconnecter tous les autres appareils',
    },
    transaction: {
        types: {
            income: {
                title: 'Revenus',
                add: 'Revenu',
                empty: 'Aucun revenu ce mois-ci.',
                addTitle: 'Ajouter un revenu',
                editTitle: 'Modifier un revenu',
            },
            expense: {
                title: 'Dépenses',
                add: 'Dépense',
                empty: 'Aucune dépense ce mois-ci.',
                addTitle: 'Ajouter une dépense',
                editTitle: 'Modifier une dépense',
            },
            investment: {
                title: 'Investissements',
                add: 'Investissement',
                empty: 'Aucun investissement ce mois-ci.',
                addTitle: 'Ajouter un investissement',
                editTitle: 'Modifier un investissement',
            },
        },
        categories: {
            need: 'Besoin',
            want: 'Envie',
        },
        categoryTotals: {
            need: 'Besoins',
            want: 'Envies',
        },
    },
    month: {
        savings: 'Épargne',
        edit: 'Modifier',
        delete: 'Supprimer',
        // A noun rather than a past participle, which would have to agree with a name of unknown gender
        toast: {
            added: 'Ajout\u00a0:',
            updated: 'Modification\u00a0:',
            deleted: 'Suppression\u00a0:',
            date: (date) => `le ${date}`,
        },
    },
    statistics: {
        lastTwelveMonths: '12 derniers mois',
        byYear: 'Par année',
        average: (amount) => `${amount} par mois en moyenne`,
        averagesHint: (count) =>
            count === 1
                ? 'Moyennes sur le seul mois qui a des transactions.'
                : `Moyennes sur les ${count} mois qui ont des transactions.`,
        breakdown: 'Répartition des revenus',
        byMonth: 'Mois par mois',
        month: 'Mois',
        savingsRate: "Taux d'épargne",
        empty: 'Aucune transaction sur cette période.',
    },
    upsertTransaction: {
        day: 'Jour',
        selectDay: 'Choisissez un jour',
        name: 'Nom',
        amount: (currencySymbol) => `Montant (${currencySymbol})`,
        category: 'Catégorie',
        add: 'Ajouter',
        update: 'Modifier',
    },
    passwordRules: {
        length: 'Au moins 8 caractères',
        uppercase: 'Une majuscule',
        lowercase: 'Une minuscule',
        digit: 'Un chiffre',
        special: 'Un caractère spécial (ni lettre ni chiffre)',
    },
    validation: {
        TRANSACTION_DATE_REQUIRED: 'Choisissez un jour.',
        TRANSACTION_NAME_REQUIRED: 'Indiquez un nom.',
        TRANSACTION_AMOUNT_REQUIRED: 'Indiquez un montant.',
        TRANSACTION_AMOUNT_TOO_SMALL: 'Le montant doit être supérieur à zéro.',
        TRANSACTION_CATEGORY_REQUIRED: 'Choisissez une catégorie.',
        EMAIL_REQUIRED: 'Indiquez votre email.',
        EMAIL_INVALID: 'Indiquez un email valide, par exemple nom@exemple.fr.',
        PASSWORD_REQUIRED: 'Indiquez votre mot de passe.',
        EMAIL_UNCHANGED: "C'est déjà votre adresse email.",
    },
    deleteTransaction: {
        title: 'Supprimer la transaction',
        confirmBefore: 'Voulez-vous vraiment supprimer',
        confirmAfter: (amount) => `(${amount})\u00a0?`,
        irreversible: 'Cette action est irréversible.',
        delete: 'Supprimer',
        deleting: 'Suppression...',
    },
    errors: {
        messages: {
            NETWORK_ERROR: 'Impossible de joindre le serveur. Vérifiez votre connexion internet.',
            INTERNAL_SERVER_ERROR: 'Une erreur est survenue de notre côté. Veuillez réessayer plus tard.',
            ROUTE_NOT_FOUND: "Cette page n'existe pas.",
            TOO_MANY_REQUESTS: 'Trop de tentatives en peu de temps. Veuillez réessayer plus tard.',
            PAYLOAD_TOO_LARGE: 'Les données envoyées sont trop volumineuses.',
            UNSUPPORTED_MEDIA_TYPE: "Le format des données envoyées n'est pas pris en charge.",
            BAD_REQUEST: 'Les données envoyées sont invalides.',
            UNPROCESSABLE_CONTENT: 'Les données envoyées ne respectent pas les règles attendues.',
            UNAUTHORIZED: 'Vous devez être connecté pour faire cela.',
            FORBIDDEN: "Vous n'avez pas accès à cette ressource.",

            CREDENTIALS_INVALID: 'Email ou mot de passe incorrect.',
            PASSWORD_INCORRECT: 'Le mot de passe actuel est incorrect.',
            EMAIL_ALREADY_IN_USE: 'Un compte existe déjà avec cette adresse email.',

            REGISTRATION_COOLDOWN_ACTIVE:
                'Un email a été envoyé à cette adresse récemment. Veuillez patienter quelques minutes.',
            REGISTRATION_NOT_FOUND: "Ce lien n'est pas valide, ou a déjà été utilisé.",
            REGISTRATION_EXPIRED: 'Ce lien a expiré.',

            PASSWORD_RESET_COOLDOWN_ACTIVE:
                'Un email a été envoyé à cette adresse récemment. Veuillez patienter quelques minutes.',
            PASSWORD_RESET_NOT_FOUND: "Ce lien n'est pas valide, ou a déjà été utilisé.",
            PASSWORD_RESET_EXPIRED: 'Ce lien a expiré.',
            USER_NOT_FOUND: "Ce compte n'existe plus.",

            EMAIL_CHANGE_COOLDOWN_ACTIVE:
                "Vous avez demandé un changement d'adresse récemment. Veuillez patienter quelques minutes.",
            EMAIL_CHANGE_NOT_FOUND: "Ce lien n'est pas valide, ou a déjà été utilisé.",
            EMAIL_CHANGE_EXPIRED: 'Ce lien a expiré.',

            SESSION_NOT_FOUND: 'Cet appareil est déjà déconnecté.',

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
