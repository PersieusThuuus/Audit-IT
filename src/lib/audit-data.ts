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
export interface Constat {
  id: number;
  code: string;
  title: string;
  icon: string;
  severity: Severity;
  logIds: number[];
  summary: string;
  risks: { label: string; detail: string }[];
  fraudType?: string;
  recommendations: string[];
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
      },
      {
        label: "Auto-validation de factures",
        detail:
          "Sans contrôle Maker-Checker, aucune tierce personne ne vérifie la réalité du service rendu ou de la marchandise reçue.",
      },
      {
        label: "Altération du référentiel fournisseurs",
        detail:
          "La création et la modification des données bancaires (RIB/IBAN) sont des tâches à très haut risque — elles doivent toujours être séparées de la saisie et du paiement.",
      },
      {
        label: "Impact comptable",
        detail:
          "La charge est enregistrée à tort : surstatement des charges et passifs, résultat minoré, états financiers erronés.",
      },
    ],
    fraudType: "Asset misappropriation — détournement d'actifs via le cycle achats/fournisseurs (ACFE)",
    recommendations: [
      "Instaurer une matrice d'incompatibilité des rôles (SoD Matrix) dans l'ERP, interdisant à un même utilisateur de cumuler : création fournisseur + saisie facture, saisie facture + validation paiement, création fournisseur + modification RIB.",
      "Principe du « Maker-Checker » : toute création de fournisseur et tout paiement > seuil doivent être approuvés par un second validateur d'un service différent.",
      "Revue périodique mensuelle du référentiel fournisseurs par un responsable indépendant, avec contrôle de cohérence RIB / raison sociale.",
      "Rapprochement automatique bons de commande / bons de réception / factures (3-way matching).",
      "Tests d'audit SoD trimestriels via un outil de revue des droits (Fastpath, Curina, AuditLCS).",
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
      },
      {
        label: "Piratage / compromission de compte",
        detail:
          "Connexion nocturne + IP externe = pattern typique d'intrusion (MITRE ATT&CK — Valid Accounts, T1078). Le compte admin a pu être volé.",
      },
      {
        label: "Contournement de contrôle (control override)",
        detail:
          "En débloquant manuellement un paiement que le système avait bloqué, Admin_IT a neutralisé un contrôle clé — situation parmi les plus dangereuses en audit interne.",
      },
      {
        label: "Absence de séparation admin IT / métier",
        detail:
          "Un administrateur technique ne devrait jamais avoir la capacité d'intervenir sur des transactions financières.",
      },
    ],
    recommendations: [
      "Coffre-fort de comptes privilégiés (PAM Vault) : CyberArk, BeyondTrust, HashiCorp Vault. Mots de passe générés à la volée, jamais connus de l'utilisateur.",
      "Accès « Just-In-Time » (JIT) : élévation de privilèges temporaire et limitée dans le temps, avec justification et approbation.",
      "Authentification multifacteur (MFA) obligatoire pour tous les comptes à privilèges, idéalement par clé matérielle FIDO2.",
      "Enregistrement de session (session recording) et relecture possible a posteriori.",
      "Liste blanche d'IP (allowlist) pour l'accès aux consoles d'administration + interdiction des connexions externes hors VPN.",
      "Alertes automatiques sur connexions hors heures ouvrées et sur toute modification de droits.",
      "Principe des « 4 yeux » (dual control) : toute modification de droits à privilèges doit être approuvée par un second administrateur.",
      "Revue trimestrielle des droits privilégiés par le RSSI (CISO) avec attestation formelle.",
      "Séparation stricte admin IT / métier : un compte administrateur ne doit pas pouvoir modifier des transactions financières.",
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
      },
      {
        label: "SOX Section 404",
        detail:
          "L'entreprise doit documenter, tester et certifier l'efficacité de ses contrôles internes sur le reporting financier (ICFR). L'auditeur externe émet une opinion indépendante.",
      },
      {
        label: "Deficiency vs Material Weakness",
        detail:
          "Le contournement manuel d'un contrôle clé (log #8) est une deficiency. S'il est récurrent, il devient une material weakness — exigence de disclosure publique.",
      },
      {
        label: "COSO — 5 composantes",
        detail:
          "Le cadre COSO est le référentiel reconnu par la SEC/PCAOB pour SOX 404. Nos constats touchent les 5 composantes (voir mapping ci-dessous).",
      },
    ],
    recommendations: [
      "Intégrer les contrôles IT (ITGC + Application Controls) dans la portée de l'audit SOX annuel.",
      "Cartographier les contrôles clés (key controls) sur les cycles financiers significatifs (achats, trésorerie, revenus, clôture).",
      "Tester l'efficacité conceptionnelle (design) et opérationnelle (effectiveness) de chaque contrôle clé.",
      "Documenter formellement les matrices de risques SoD et les revues de droits privilégiés comme preuves d'audit.",
      "Mettre en place un programme de monitoring continu (continuous controls monitoring) pour détecter les contournements en temps réel.",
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
];
