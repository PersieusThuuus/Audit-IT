// ============================================================================
//  Audit Lab — TechFinance Corp
//  Données de simulation d'audit (logs ERP, constats, mapping COSO/SOX)
// ============================================================================

export type Severity = "info" | "warning" | "critical";

export type AuditProblem = "sod" | "pam" | "override" | null;

export interface ErpLog {
  id: number;
  time: string;          // HH:MM
  user: string;
  department: string;
  action: string;
  module: string;
  ip: string;
  ipSuspicious?: boolean;
  afterHours?: boolean;
  severity: Severity;
  problem: AuditProblem;  // à quel problème ce log appartient
  auditorNote?: string;   // note pédagogique révélée à l'analyse
}

// ---------------------------------------------------------------------------
//  JOURNAL D'ACTIVITÉ ERP — 15 Octobre 2023
// ---------------------------------------------------------------------------
export const erpLogs: ErpLog[] = [
  {
    id: 1,
    time: "03:00",
    user: "Admin_IT",
    department: "Direction Informatique",
    action: "Connexion au module d'administration (hors heures ouvrées)",
    module: "Administration",
    ip: "41.203.77.14",
    ipSuspicious: true,
    afterHours: true,
    severity: "critical",
    problem: "pam",
    auditorNote:
      "Connexion nocturne (03:00) depuis une IP externe inhabituelle. Pattern typique d'intrusion ou d'usage abusif d'un compte privilégié. Aucune alerte SIEM déclenchée = défaut de monitoring.",
  },
  {
    id: 2,
    time: "03:08",
    user: "Admin_IT",
    department: "Direction Informatique",
    action: "Ajout du rôle « Validation des paiements » au compte M.Dubois",
    module: "Sécurité / Droits d'accès",
    ip: "41.203.77.14",
    ipSuspicious: true,
    afterHours: true,
    severity: "critical",
    problem: "pam",
    auditorNote:
      "Modification de droits à privilèges SANS contrôle des 4 yeux. Cette action a directement permis le conflit SoD observé plus tard dans la journée (logs #3, #4, #6).",
  },
  {
    id: 3,
    time: "08:12",
    user: "M.Dubois",
    department: "Comptabilité Fournisseurs",
    action: "Création de la fiche fournisseur « ConsultingPro SARL »",
    module: "Fournisseurs (AP)",
    ip: "192.168.1.45",
    severity: "warning",
    problem: "sod",
    auditorNote:
      "Création de fournisseur = tâche à haut risque (risque de fournisseur fictif / ghost vendor). Doit toujours être séparée de la saisie de facture et du paiement.",
  },
  {
    id: 4,
    time: "08:45",
    user: "M.Dubois",
    department: "Comptabilité Fournisseurs",
    action: "Saisie de la facture FA-2023-8842 — 12 500 €",
    module: "Factures fournisseurs",
    ip: "192.168.1.45",
    severity: "warning",
    problem: "sod",
    auditorNote:
      "Même utilisateur (M.Dubois) saisit la facture du fournisseur qu'il vient de créer. Absence de contrôle Maker-Checker : aucune tierce personne ne valide l'existence réelle du service.",
  },
  {
    id: 5,
    time: "09:30",
    user: "M.Petit",
    department: "Trésorerie",
    action: "Connexion au module de paiement (consultation, aucune action)",
    module: "Trésorerie",
    ip: "192.168.1.78",
    severity: "info",
    problem: null,
    auditorNote:
      "Activité neutre. M.Petit (Trésorerie) consulte sans agir — c'est précisément ce que M.Dubois aurait dû NE PAS pouvoir faire lui-même.",
  },
  {
    id: 6,
    time: "10:15",
    user: "M.Dubois",
    department: "Comptabilité Fournisseurs",
    action: "Validation et lancement du virement FA-2023-8842",
    module: "Paiements",
    ip: "192.168.1.45",
    severity: "critical",
    problem: "sod",
    auditorNote:
      "Point culminant du conflit SoD : M.Dubois a créé le fournisseur (#3), saisi la facture (#4) ET lancé le paiement (#6). Schéma complet de fraude au fournisseur fictif rendu possible.",
  },
  {
    id: 7,
    time: "10:22",
    user: "Système",
    department: "— (processus automatique)",
    action: "🚫 Paiement bloqué : dépassement de seuil (contrôle automatique > 10 000 €)",
    module: "Contrôles automatiques",
    ip: "—",
    severity: "info",
    problem: "override",
    auditorNote:
      "Le contrôle automatique a correctement fonctionné (key control SOX). MAIS il a été contourné manuellement 18 minutes plus tard (log #8). C'est ce contournement qui est le vrai problème.",
  },
  {
    id: 8,
    time: "10:40",
    user: "Admin_IT",
    department: "Direction Informatique",
    action: "🔓 Déblocage manuel du paiement FA-2023-8842 (contournement du contrôle)",
    module: "Contrôles / Paramétrage",
    ip: "192.168.1.10",
    severity: "critical",
    problem: "override",
    auditorNote:
      "Contournement manuel d'un contrôle clé SOX par un administrateur IT. Cela transforme une simple 'deficiency' en 'material weakness' potentielle. Un admin technique ne doit JAMAIS pouvoir intervenir sur une transaction financière.",
  },
  {
    id: 9,
    time: "11:05",
    user: "M.Lambert",
    department: "Achats",
    action: "Saisie d'une commande fournisseur C-2023-3321",
    module: "Achats",
    ip: "192.168.1.92",
    severity: "info",
    problem: null,
    auditorNote: "Activité normale. Sert de point de comparaison pour les logs anormaux.",
  },
  {
    id: 10,
    time: "14:20",
    user: "M.Garcia",
    department: "Comptabilité Clients",
    action: "Validation d'une remise commerciale client (-5%)",
    module: "Clients (AR)",
    ip: "192.168.1.61",
    severity: "info",
    problem: null,
    auditorNote:
      "Activité a priori normale, mais un auditeur vérifierait le seuil d'autorisation des remises (conflit SoD potentiel sur le cycle revenus).",
  },
];

// ---------------------------------------------------------------------------
//  CONSTATS D'AUDIT
// ---------------------------------------------------------------------------
export type RiskSeverity = "critical" | "high" | "medium";

export interface Constat {
  id: number;
  code: string;
  title: string;
  icon: string;
  severity: Severity;
  logIds: number[];
  summary: string;
  risks: { label: string; detail: string; severity: RiskSeverity }[];
  fraudType?: string;
  recommendations: { action: string; detail?: string }[];
  framework: "SoD" | "PAM" | "SOX/COSO";
}

export const constats: Constat[] = [
  {
    id: 1,
    code: "C1",
    title: "Conflit de Séparation des Tâches (SoD)",
    icon: "users",
    severity: "critical",
    logIds: [3, 4, 6],
    summary:
      "M.Dubois a réalisé trois tâches incompatibles sur le cycle fournisseurs : création du fournisseur, saisie de la facture (12 500 €) et lancement du paiement.",
    risks: [
      {
        label: "Fraude au fournisseur fictif (ghost vendor)",
        detail:
          "Rien n'empêche M.Dubois de créer un fournisseur dont il contrôle le RIB, de saisir une fausse facture, puis de la payer lui-même. Schéma classique de détournement d'actifs.",
        severity: "critical",
      },
      {
        label: "Auto-validation de factures",
        detail:
          "Sans contrôle Maker-Checker, aucune tierce personne ne vérifie la réalité du service rendu ou de la marchandise reçue.",
        severity: "high",
      },
      {
        label: "Altération du référentiel fournisseurs",
        detail:
          "La création et la modification des données bancaires (RIB/IBAN) sont des tâches à très haut risque — elles doivent toujours être séparées de la saisie et du paiement.",
        severity: "high",
      },
      {
        label: "Impact comptable",
        detail:
          "La charge est enregistrée à tort : surstatement des charges et passifs, résultat minoré, états financiers erronés.",
        severity: "medium",
      },
    ],
    fraudType: "Asset misappropriation — détournement d'actifs via le cycle achats/fournisseurs (ACFE)",
    recommendations: [
      {
        action: "Instaurer une matrice d'incompatibilité des rôles (SoD Matrix)",
        detail:
          "Interdire à un même utilisateur de cumuler : création fournisseur + saisie facture, saisie facture + validation paiement, création fournisseur + modification RIB.",
      },
      {
        action: "Principe du « Maker-Checker »",
        detail:
          "Toute création de fournisseur et tout paiement > seuil doivent être approuvés par un second validateur d'un service différent.",
      },
      {
        action: "Revue périodique mensuelle du référentiel fournisseurs",
        detail:
          "Par un responsable indépendant, avec contrôle de cohérence RIB / raison sociale.",
      },
      {
        action: "Rapprochement automatique 3-way matching",
        detail:
          "Bons de commande / bons de réception / factures doivent être rapprochés automatiquement.",
      },
      {
        action: "Tests d'audit SoD trimestriels",
        detail:
          "Via un outil de revue des droits (Fastpath, Curina, AuditLCS).",
      },
    ],
    framework: "SoD",
  },
  {
    id: 2,
    code: "C2",
    title: "Accès à Privilège Suspect (PAM)",
    icon: "shield",
    severity: "critical",
    logIds: [1, 2, 8],
    summary:
      "Le compte Admin_IT s'est connecté à 03h00 depuis une IP externe inhabituelle, a modifié les droits de M.Dubois sans contrôle des 4 yeux, puis a contourné manuellement un contrôle automatique de paiement.",
    risks: [
      {
        label: "Délégation abusive",
        detail:
          "Un administrateur peut s'attribuer ou attribuer à autrui des droits hors de son périmètre légitime, sans traçabilité ni contrôle.",
        severity: "high",
      },
      {
        label: "Piratage / compromission de compte",
        detail:
          "Connexion nocturne + IP externe = pattern typique d'intrusion (MITRE ATT&CK — Valid Accounts, T1078). Le compte admin a pu être volé.",
        severity: "critical",
      },
      {
        label: "Contournement de contrôle (control override)",
        detail:
          "En débloquant manuellement un paiement que le système avait bloqué, Admin_IT a neutralisé un contrôle clé — situation parmi les plus dangereuses en audit interne.",
        severity: "critical",
      },
      {
        label: "Absence de séparation admin IT / métier",
        detail:
          "Un administrateur technique ne devrait jamais avoir la capacité d'intervenir sur des transactions financières.",
        severity: "high",
      },
    ],
    recommendations: [
      {
        action: "Coffre-fort de comptes privilégiés (PAM Vault)",
        detail:
          "CyberArk, BeyondTrust, HashiCorp Vault. Mots de passe générés à la volée, jamais connus de l'utilisateur.",
      },
      {
        action: "Accès « Just-In-Time » (JIT)",
        detail:
          "Élévation de privilèges temporaire et limitée dans le temps, avec justification et approbation.",
      },
      {
        action: "Authentification multifacteur (MFA) obligatoire",
        detail:
          "Pour tous les comptes à privilèges, idéalement par clé matérielle FIDO2.",
      },
      {
        action: "Enregistrement de session (session recording)",
        detail: "Et relecture possible a posteriori.",
      },
      {
        action: "Liste blanche d'IP (allowlist) pour les consoles d'admin",
        detail: "Interdiction des connexions externes hors VPN d'entreprise.",
      },
      {
        action: "Alertes automatiques sur connexions hors heures",
        detail: "Et sur toute modification de droits à privilèges.",
      },
      {
        action: "Principe des « 4 yeux » (dual control)",
        detail:
          "Toute modification de droits à privilèges doit être approuvée par un second administrateur.",
      },
      {
        action: "Revue trimestrielle des droits privilégiés par le RSSI",
        detail: "Avec attestation formelle.",
      },
      {
        action: "Séparation stricte admin IT / métier",
        detail:
          "Un compte administrateur ne doit pas pouvoir modifier des transactions financières.",
      },
    ],
    framework: "PAM",
  },
  {
    id: 3,
    code: "C3",
    title: "Lien avec les normes SOX & le référentiel COSO",
    icon: "book",
    severity: "warning",
    logIds: [1, 2, 3, 4, 6, 7, 8],
    summary:
      "Les systèmes d'information génèrent les chiffres des états financiers. Si les contrôles IT sont défaillants, on ne peut pas faire confiance aux données comptables — c'est le principe de l'audit basé sur les risques.",
    risks: [
      {
        label: "SOX Section 302",
        detail:
          "La direction doit certifier la fiabilité des états financiers. Les défauts de SoD et de PAM mettent en péril cette certification.",
        severity: "high",
      },
      {
        label: "SOX Section 404",
        detail:
          "L'entreprise doit documenter, tester et certifier l'efficacité de ses contrôles internes sur le reporting financier (ICFR). L'auditeur externe émet une opinion indépendante.",
        severity: "critical",
      },
      {
        label: "Deficiency vs Material Weakness",
        detail:
          "Le contournement manuel d'un contrôle clé (log #8) est une deficiency. S'il est récurrent, il devient une material weakness — exigence de disclosure publique.",
        severity: "critical",
      },
      {
        label: "COSO — 5 composantes",
        detail:
          "Le cadre COSO est le référentiel reconnu par la SEC/PCAOB pour SOX 404. Nos constats touchent les 5 composantes (voir mapping ci-dessous).",
        severity: "medium",
      },
    ],
    recommendations: [
      {
        action: "Intégrer les contrôles IT dans la portée de l'audit SOX annuel",
        detail: "ITGC + Application Controls.",
      },
      {
        action: "Cartographier les contrôles clés (key controls)",
        detail: "Sur les cycles financiers significatifs (achats, trésorerie, revenus, clôture).",
      },
      {
        action: "Tester l'efficacité conceptionnelle (design) et opérationnelle (effectiveness)",
        detail: "De chaque contrôle clé.",
      },
      {
        action: "Documenter formellement les matrices SoD et les revues de droits privilégiés",
        detail: "Comme preuves d'audit.",
      },
      {
        action: "Mettre en place un monitoring continu (continuous controls monitoring)",
        detail: "Pour détecter les contournements en temps réel.",
      },
    ],
    framework: "SOX/COSO",
  },
];

// ---------------------------------------------------------------------------
//  MAPPING COSO — 5 composantes
// ---------------------------------------------------------------------------
export interface CosoMapping {
  component: string;
  description: string;
  linkToCase: string;
  status: "broken" | "weak" | "ok";
}

export const cosoMapping: CosoMapping[] = [
  {
    component: "1. Environnement de contrôle",
    description: "Culture, intégrité, structure organisationnelle.",
    linkToCase:
      "La culture ne valorise pas suffisamment la SoD ; un admin peut outrepasser les règles sans sanction.",
    status: "broken",
  },
  {
    component: "2. Évaluation des risques",
    description: "Identification et analyse des risques atteignant les objectifs.",
    linkToCase:
      "Le risque de fraude fournisseur et le risque de compromission PAM ne sont pas correctement cartographiés.",
    status: "weak",
  },
  {
    component: "3. Activités de contrôle",
    description: "Politiques et procédures pour maîtriser les risques.",
    linkToCase:
      "Absence de Maker-Checker / SoD matrix + possibilité de contournement manuel = design deficiency.",
    status: "broken",
  },
  {
    component: "4. Information & communication",
    description: "Circulation de l'information pertinente en temps voulu.",
    linkToCase:
      "Aucune alerte automatique déclenchée lors de la connexion nocturne de Admin_IT à 03:00.",
    status: "weak",
  },
  {
    component: "5. Surveillance (Monitoring)",
    description: "Surveillance continue et évaluations ponctuelles des contrôles.",
    linkToCase:
      "Les revues de logs et de droits privilégiés ne sont pas opérées en continu.",
    status: "broken",
  },
];

// ---------------------------------------------------------------------------
//  MATRICE SoD — tâches incompatibles
// ---------------------------------------------------------------------------
export interface SodConflict {
  taskA: string;
  taskB: string;
  user: string;
  present: boolean;
}

export const sodConflicts: SodConflict[] = [
  {
    taskA: "Création fournisseur",
    taskB: "Saisie facture",
    user: "M.Dubois",
    present: true,
  },
  {
    taskA: "Saisie facture",
    taskB: "Validation paiement",
    user: "M.Dubois",
    present: true,
  },
  {
    taskA: "Création fournisseur",
    taskB: "Modification RIB",
    user: "M.Dubois",
    present: true,
  },
  {
    taskA: "Admin IT (paramétrage)",
    taskB: "Transaction financière",
    user: "Admin_IT",
    present: true,
  },
];

// ---------------------------------------------------------------------------
//  MATRICE SoD 2D — rôles × tâches (vue "cartographie d'accès")
// ---------------------------------------------------------------------------
// Permet une visualisation en grille : quel utilisateur a quelle tâche,
// et où sont les conflits (cumuls interdits).
export type SodTaskKey =
  | "createVendor"
  | "editRib"
  | "enterInvoice"
  | "approvePayment"
  | "adminConfig"
  | "financialTx";

export interface SodMatrixRow {
  user: string;
  department: string;
  tasks: Record<SodTaskKey, boolean>;
}

export const sodTaskLabels: { key: SodTaskKey; label: string; short: string }[] = [
  { key: "createVendor", label: "Création fournisseur", short: "Créer Fourn." },
  { key: "editRib", label: "Modification RIB", short: "Modif RIB" },
  { key: "enterInvoice", label: "Saisie facture", short: "Saisie Fact." },
  { key: "approvePayment", label: "Validation paiement", short: "Valider Paiement" },
  { key: "adminConfig", label: "Admin IT / Paramétrage", short: "Admin IT" },
  { key: "financialTx", label: "Transaction financière", short: "Tx Financière" },
];

export const sodMatrixRows: SodMatrixRow[] = [
  {
    user: "M.Dubois",
    department: "Comptabilité Fournisseurs",
    tasks: {
      createVendor: true,
      editRib: true,
      enterInvoice: true,
      approvePayment: true,
      adminConfig: false,
      financialTx: false,
    },
  },
  {
    user: "M.Petit",
    department: "Trésorerie",
    tasks: {
      createVendor: false,
      editRib: false,
      enterInvoice: false,
      approvePayment: true,
      adminConfig: false,
      financialTx: true,
    },
  },
  {
    user: "Admin_IT",
    department: "Direction Informatique",
    tasks: {
      createVendor: false,
      editRib: false,
      enterInvoice: false,
      approvePayment: false,
      adminConfig: true,
      financialTx: true, // ⚠️ CONFLIT — admin IT ne doit pas toucher aux tx financières
    },
  },
];

// Couples de tâches mutuellement exclusives (conflits SoD)
export const sodExclusivePairs: [SodTaskKey, SodTaskKey][] = [
  ["createVendor", "enterInvoice"],
  ["createVendor", "editRib"],
  ["enterInvoice", "approvePayment"],
  ["adminConfig", "financialTx"],
];


// ---------------------------------------------------------------------------
//  QUIZ D'AUTO-ÉVALUATION
// ---------------------------------------------------------------------------
export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question:
      "En classant les 3 problèmes par gravité d'audit (mineur → critique), quel est le bon ordre ?",
    options: [
      "Conflit SoD < Accès PAM < Contournement de contrôle",
      "Contournement < SoD < PAM",
      "PAM < SoD < Contournement",
      "SoD < Contournement < PAM",
    ],
    correct: 0,
    explanation:
      "Le conflit SoD est grave mais concevable. L'accès PAM suspect est plus grave (risque de piratage). Le contournement manuel d'un contrôle clé est le plus critique car il annule un key control SOX et peut constituer une material weakness.",
  },
  {
    id: 2,
    question:
      "Quel test d'audit complémentaire lancer pour confirmer/infirmer la fraude au fournisseur fictif ?",
    options: [
      "Analyse de la bande passante réseau",
      "Rapprochement bancaire + confirmation directe des fournisseurs + analyse du RIB",
      "Comptage physique des stocks",
      "Test de performance de l'ERP",
    ],
    correct: 1,
    explanation:
      "Pour détecter un ghost vendor : (1) rapprochement bancaire pour vérifier les virements sortants, (2) confirmation circulaire des fournisseurs (envoi direct d'un courrier), (3) analyse du RIB pour détecter un compte lié à un employé.",
  },
  {
    id: 3,
    question:
      "Pourquoi un auditeur financier s'intéresse-t-il aux contrôles IT (ITGC) ?",
    options: [
      "Parce que l'IT coûte cher à l'entreprise",
      "Parce que les systèmes d'information génèrent les chiffres des états financiers",
      "Parce que la loi l'oblige à auditer l'informatique",
      "Parce que l'IT est un service comme un autre",
    ],
    correct: 1,
    explanation:
      "Sans maîtrise des contrôles IT (accès, changements, exploitation) et applicatifs (SoD, contrôles automatiques), aucune assurance d'audit raisonnable ne peut être émise sur les états financiers. C'est l'approche risk-based audit.",
  },
  {
    id: 4,
    question:
      "Quelle est la différence entre une « deficiency » et une « material weakness » en SOX 404 ?",
    options: [
      "Une deficiency est un petit bug IT, une material weakness est un problème comptable",
      "Une deficiency est un défaut de contrôle ; elle devient material weakness si il existe une probabilité raisonnable qu'une erreur matérielle ne soit pas détectée",
      "Material weakness et deficiency sont synonymes — les deux nécessitent une disclosure publique",
      "Une deficiency affecte seulement l'audit interne, une material weakness affecte l'audit externe",
    ],
    correct: 1,
    explanation:
      "En SOX 404, une deficiency est un défaut dans le design ou l'opération d'un contrôle. Elle devient material weakness s'il existe une reasonable possibility qu'un misstatement matériel des états financiers ne soit pas prévenu ou détecté. Les material weaknesses exigent une disclosure publique (item 4A du 10-K). Le contournement du contrôle de paiement (log #8) constitue une deficiency qui, si récurrente, deviendrait material weakness.",
  },
  {
    id: 5,
    question:
      "Dans ce cas, quel contrôle ITGC spécifique est défaillant pour le problème PAM (logs #1, #2) ?",
    options: [
      "Contrôle de changement (change management) — les modifications de droits ne sont pas documentées/approuvées",
      "Contrôle d'accès logique — absence de MFA, de session recording et de PAM vault pour les comptes privilégiés",
      "Contrôle d'exploitation (IT ops) — les sauvegardes ne sont pas testées",
      "Contrôle de développement — le code de l'ERP a des vulnérabilités",
    ],
    correct: 1,
    explanation:
      "Le problème PAM touche directement le contrôle d'accès logique (ITGC Access Controls) : pas de MFA sur les comptes admin, pas de coffre-fort de privilèges (PAM Vault), pas de session recording, pas de liste blanche d'IP, pas d'alerte automatique sur les connexions hors heures. Ce sont tous des sous-contrôles ITGC d'accès qui sont défaillants.",
  },
  {
    id: 6,
    question:
      "Dans le cas TechFinance, quel contrôle organisationnel spécifique aurait empêché la fraude au fournisseur fictif si il avait été correctement implémenté ?",
    options: [
      "Un contrôle de changement (change management) sur les modifications de l'ERP",
      "Le principe du Maker-Checker (validation par un second collaborateur indépendant) sur la création de fournisseur et le paiement",
      "Un rapprochement automatique des comptes (auto-reconciliation)",
      "Un audit physique des stocks",
    ],
    correct: 1,
    explanation:
      "Le Maker-Checker (ou contrôle des 4 yeux) exige qu'une seconde personne, d'un service différent, valide toute création de fournisseur et tout paiement au-dessus d'un seuil. Sans ce contrôle, M.Dubois a pu créer le fournisseur, saisir la facture et lancer le paiement sans aucune tierce vérification — schéma complet de ghost vendor.",
  },
  {
    id: 7,
    question:
      "Quelle approche d'audit aurait détecté le contournement du contrôle de paiement (log #8) en temps réel plutôt que lors d'un test trimestriel ?",
    options: [
      "Un test d'audit SoD trimestriel avec un outil de revue des droits",
      "Le continuous controls monitoring (CCM) — surveillance automatique en temps réel des contournements de contrôles clés",
      "Une revue annuelle des états financiers par l'auditeur externe",
      "Un inventaire physique tournant des actifs",
    ],
    correct: 1,
    explanation:
      "Le CCM (continuous controls monitoring) surveille en temps réel les événements sensibles — comme le contournement d'un contrôle automatique de paiement. Un test trimestriel SoD aurait détecté le conflit de droits, mais pas le contournement du contrôle SOX en temps réel. Le CCM est la modernisation de l'audit interne : de périodique à continu.",
  },
  {
    id: 8,
    question:
      "La technique MITRE ATT&CK T1078 (Valid Accounts) décrit l'utilisation de comptes légitimes compromis. Comment ce pattern se manifeste-t-il dans le problème PAM de TechFinance ?",
    options: [
      "T1078 ne concerne que les comptes de service automatisés, pas les comptes admin humains",
      "Admin_IT utilise un compte légitime (non compromis par un attaquant externe) depuis une IP suspecte en dehors des heures ouvrées, ce qui correspond au sous-technique T1078.004 (Cloud Accounts) abusive",
      "Admin_IT utilise un compte privilégié légitime depuis une IP externe inhabituelle à 03h00, illustrant T1078.002 (Domain Accounts) — un compte valide est exploité sans MFA ni session recording, rendant l'accès indiscernable d'une activité normale",
      "T1078 s'applique uniquement aux environnements cloud et ne concerne pas les ERP on-premise comme TechFinance",
    ],
    correct: 2,
    explanation:
      "MITRE ATT&CK T1078 (Valid Accounts) couvre l'utilisation de comptes existants (non créés par l'attaquant) pour accéder aux systèmes. Le sous-technique T1078.002 (Domain Accounts) correspond exactement au cas TechFinance : le compte Admin_IT est un compte légitime, mais son utilisation nocturne depuis une IP externe (41.203.77.14) sans MFA ni PAM vault rend cette activité indiscernable d'une intrusion. L'absence de contrôle d'accès logique (ITGC) — pas de whitelist IP, pas de session recording — permet à T1078 de rester non détecté, ce qui est le principe même de cette technique : l'attaquant (ou l'abus interne) utilise un compte valide, donc les alertes SIEM basées sur l'identité ne se déclenchent pas.",
  },
  {
    id: 9,
    question:
      "Le three-way matching (rapprochement triple : commande + facture + bon de livraison) est un contrôle clé du cycle achats. Comment son absence ou défaillance contribue-t-elle au risque de fraude dans le cas TechFinance ?",
    options: [
      "Le three-way matching est un contrôle IT qui vérifie la conformité des données dans l'ERP — il n'a aucune pertinence pour la fraude fournisseur",
      "Le three-way matching aurait détecté que la facture FA-2023-8842 (12 500 €) n'avait ni commande d'achat ni bon de livraison associé, empêchant le paiement d'un fournisseur créé le même jour sans preuve de service réel",
      "Le three-way matching concerne uniquement les quantités physiques reçues et ne s'applique pas aux services de consulting comme ConsultingPro SARL",
      "Le three-way matching est un contrôle cosmétique — la vraie protection est le rapprochement bancaire seul",
    ],
    correct: 1,
    explanation:
      "Le three-way matching (PO + invoice + delivery note) est un contrôle détectif clé du procure-to-pay cycle. Dans le cas TechFinance, M.Dubois a créé le fournisseur ConsultingPro SARL (log #3), saisi la facture FA-2023-8842 de 12 500 € (log #4) et lancé le paiement (log #6) — sans aucune commande d'achat préalable (PO) ni bon de livraison. Un three-way matching automatique aurait bloqué le paiement car les trois documents ne concordent pas : absence de PO = pas de besoin d'achat validé, absence de delivery note = pas de preuve de service reçu. Ce contrôle, combiné au Maker-Checker (Q6), formerait une double barrière contre les ghost vendors. Le contournement (log #8) a neutralisé le contrôle de seuil qui était le seul contrôle automatique en place.",
  },
  {
    id: 10,
    question:
      "Le composant COSO #3 (Control Activities) comprend les politiques et procédures mise en œuvre pour maîtriser les risques. Dans le cas TechFinance, comment la matrice SoD se rapporte-t-elle spécifiquement à ce composant ?",
    options: [
      "La matrice SoD appartient au composant COSO #1 (Control Environment) car elle reflète la culture organisationnelle",
      "La matrice SoD est un Control Activity (COSO #3) : elle est une procédure spécifique de prévention des conflits de tâches — son absence de implémentation et de monitoring constitue une design deficiency et une operating deficiency simultanées",
      "La matrice SoD est un composant de COSO #5 (Monitoring) car elle surveille les droits d'accès en continu",
      "La matrice SoD est un concept purement IT qui n'a pas de place dans le framework COSO",
    ],
    correct: 1,
    explanation:
      "COSO #3 (Control Activities) regroupe les politiques et procédures spécifiques déployées pour traiter les risques identifiés dans COSO #2. La matrice SoD est un Control Activity de type préventif : elle définit quelles tâches sont mutuellement exclusives et empêche leur cumul par un même utilisateur. Dans TechFinance, la matrice SoD (création fournisseur / saisie facture / validation paiement / admin IT / transaction financière) est absente du design (design deficiency — le contrôle n'existe pas dans l'ERP) ET mal opérée (operating deficiency — M.Dubois cumule 4 tâches incompatibles, Admin_IT cumule admin + transaction financière). Ces deux deficiencies simultanées sur un même Control Activity constituent un risque de material weakness au sens SOX 404.",
  },
];
