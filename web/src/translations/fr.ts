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
    },
    login: {
        title: 'Connexion',
        submit: 'Se connecter',
        submitting: 'Connexion...',
        noAccount: 'Pas encore de compte\u00a0?',
        register: 'Créer un compte',
    },
    register: {
        title: 'Créer un compte',
        submit: "S'inscrire",
        submitting: 'Inscription...',
        hasAccount: 'Déjà un compte\u00a0?',
        login: 'Se connecter',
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
    profile: {
        title: 'Profil',
        logout: 'Se déconnecter',
        loggingOut: 'Déconnexion...',
        logoutFailed: (error: string) => `La déconnexion a échoué, votre session est toujours active. ${error}`,
        account: 'Compte',
        emailVerified: 'Email vérifié',
        yes: 'Oui',
        notYet: 'Pas encore',
        memberSince: 'Membre depuis',
        requestVerification: "Recevoir l'email de vérification",
        sending: 'Envoi...',
        verificationSent: 'Email envoyé\u00a0!',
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
    home: {
        thisMonth: 'Ce mois-ci',
        thisYear: 'Cette année',
        savingsSinceJanuary: 'Épargne depuis janvier',
        noTransactions: 'Aucune transaction pour le moment.',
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
    deleteTransaction: {
        title: 'Supprimer la transaction',
        confirmBefore: 'Voulez-vous vraiment supprimer',
        confirmAfter: (amount) => `(${amount})\u00a0?`,
        irreversible: 'Cette action est irréversible.',
        delete: 'Supprimer',
        deleting: 'Suppression...',
    },
    verifyEmail: {
        title: 'Vérification de votre email',
        instructions: 'Cliquez sur le bouton ci-dessous pour vérifier votre adresse email.',
        submit: 'Vérifier mon email',
        submitting: 'Vérification...',
        verified: 'Email vérifié\u00a0!',
        canLeave: 'Vous pouvez maintenant quitter cette page.',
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
