export interface CommonTranslations {
  appName: string;
  tagline: string;
  studioName: string;
  studioDescription: string;
  buttons: {
    submit: string;
    cancel: string;
    send: string;
    sending: string;
    learnMore: string;
    getInTouch: string;
    partnerWithUs: string;
    aboutUs: string;
    ourProjects: string;
    joinOurTeam: string;
    viewProject: string;
    back: string;
    close: string;
  };
  status: {
    live: string;
    inDevelopment: string;
    planning: string;
    beta: string;
    launched: string;
  };
  labels: {
    name: string;
    email: string;
    subject: string;
    message: string;
    firstName: string;
    lastName: string;
    company: string;
    partnerType: string;
    location: string;
    required: string;
  };
  forms: {
    contactSuccessTitle: string;
    contactSuccessMessage: string;
    partnerSuccessTitle: string;
    partnerSuccessMessage: string;
    errorDefault: string;
    selectType: string;
  };
  loading: string;
  madeWith: string;
  inMontreal: string;
  tryQuestHunt: string;
  digitalStudio: string;
  toggleNavigation: string;
  closeMenu: string;
  skipToContent: string;
  toggleTheme: string;
}

export interface NavTranslations {
  home: string;
  about: string;
  products: string;
  partners: string;
  contact: string;
  careers: string;
  blog: string;
  sponsors: string;
  simulator: string;
  upcoming: string;
  legal: string;
  privacy: string;
  terms: string;
  cookies: string;
  menu: string;
}

export interface HomeTranslations {
  hero: {
    studioName: string;
    subtitle: string;
    description: string;
    ctaAbout: string;
    ctaProjects: string;
    scrollExplore: string;
  };
  portfolio: {
    title: string;
    subtitle: string;
    visitProject: string;
    questhuntDesc: string;
    gamehubDesc: string;
    storyforgeDesc: string;
    librakeeperDesc: string;
    velvetgalaxyDesc: string;
    ascentlegacyDesc: string;
    glyphweaverDesc: string;
    questhuntmobileDesc: string;
    collectometalDesc: string;
    claimcompassDesc: string;
  };
  values: {
    title: string;
    subtitle: string;
    innovationTitle: string;
    innovationDesc: string;
    qualityTitle: string;
    qualityDesc: string;
    ethicsTitle: string;
    ethicsDesc: string;
    montrealTitle: string;
    montrealDesc: string;
  };
  cta: {
    title: string;
    subtitle: string;
    contactButton: string;
    partnerButton: string;
  };
}

export interface PartnersTranslations {
  title: string;
  subtitle: string;
  benefitsTitle: string;
  benefitAudiences: string;
  benefitAudiencesDesc: string;
  benefitVisibility: string;
  benefitVisibilityDesc: string;
  benefitTechnology: string;
  benefitTechnologyDesc: string;
  benefitData: string;
  benefitDataDesc: string;
  howItWorksTitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  formTitle: string;
}

export interface ContactTranslations {
  title: string;
  subtitle: string;
  generalTitle: string;
  generalDesc: string;
  partnersTitle: string;
  partnersDesc: string;
  supportTitle: string;
  supportDesc: string;
  formTitle: string;
}

export interface AboutTranslations {
  title: string;
  subtitle: string;
  storyTitle: string;
  story1: string;
  story2: string;
  story3: string;
  valuesTitle: string;
  valueInnovation: string;
  valueInnovationDesc: string;
  valueQuality: string;
  valueQualityDesc: string;
  valueCommunity: string;
  valueCommunityDesc: string;
  valueGlobal: string;
  valueGlobalDesc: string;
  teamTitle: string;
  teamFounderName: string;
  teamFounderRole: string;
  teamFounderBio: string;
  locationTitle: string;
  locationAddress: string;
  ctaTitle: string;
  ctaSubtitle: string;
  ctaContact: string;
  ctaCareers: string;
}

export interface FooterTranslations {
  about: string;
  products: string;
  contact: string;
  careers: string;
  legal: string;
  privacy: string;
  terms: string;
  cookies: string;
  copyright: string;
}

export interface ErrorTranslations {
  notFoundTitle: string;
  notFoundMessage: string;
  notFoundBackHome: string;
  errorTitle: string;
  errorMessage: string;
  errorRetry: string;
}

export interface BlogTranslations {
  title: string;
  subtitle: string;
  backToBlog: string;
  allPosts: string;
  noPosts: string;
  noPostsMessage: string;
  postNotFound: string;
}

export interface CareersTranslations {
  title: string;
  subtitle: string;
  hiringPaused: string;
  hiringPausedMessage: string;
  contactInstead: string;
  whyTitle: string;
  reason1: string;
  reason2: string;
  reason3: string;
  reason4: string;
  reason5: string;
}

export interface NewsletterTranslations {
  title: string;
  subtitle: string;
  placeholder: string;
  button: string;
  success: string;
}

export interface SponsorsTranslations {
  title: string;
  subtitle: string;
  whyTitle: string;
  benefit1Title: string;
  benefit1Desc: string;
  benefit2Title: string;
  benefit2Desc: string;
  benefit3Title: string;
  benefit3Desc: string;
  benefit4Title: string;
  benefit4Desc: string;
  tiersTitle: string;
  tierLabel: {
    platinum: string;
    gold: string;
    silver: string;
    partner: string;
  };
  tierDesc: {
    platinum: string;
    gold: string;
    silver: string;
    partner: string;
  };
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface ProjectDetailTranslations {
  backToPortfolio: string;
  status: string;
  category: string;
  features: string;
  technologies: string;
  liveDemo: string;
  notFound: string;
  notFoundDesc: string;
  statusLabel: {
    planning: string;
    development: string;
    beta: string;
    launched: string;
  };
}

export interface SimulatorTranslations {
  title: string;
  subtitle: string;
  badge: string;
  scenarios: string;
  overview: string;
  advanced: string;
  kpis: string;
  distribution: string;
  gini: string;
  giniCaption: string;
  decilesTable: string;
  citizenProfile: string;
  citizenResult: string;
  customizeProfile: string;
  applyProfile: string;
  giniAfter: string;
  giniAfterTooltip: string;
  top1: string;
  top1Tooltip: string;
  taxRevenue: string;
  taxRevenueTooltip: string;
  budgetBalance: string;
  budgetBalanceTooltip: string;
  surplus: string;
  deficit: string;
  povertyRate: string;
  povertyRateTooltip: string;
  socialSpending: string;
  socialSpendingTooltip: string;
  ubiCost: string;
  ubiCostTooltip: string;
  ubiInactive: string;
  ubiPerMonth: string;
  medianPurchasing: string;
  medianPurchasingTooltip: string;
  nationalizations: string;
  nationalizationsTooltip: string;
  none: string;
  loopholesRecovered: string;
  loopholesRecoveredTooltip: string;
  gdpGrowth: string;
  gdpGrowthTooltip: string;
  capitalFlight: string;
  capitalFlightTooltip: string;
  capitalCtrlActive: string;
  capitalCtrlInactive: string;
  incomeTaxBrackets: string;
  wealthTaxBrackets: string;
  indirectTaxes: string;
  socialRedistribution: string;
  dynamicModel: string;
  toggleDynamic: string;
  toggleDynamicHint: string;
  lafferElasticity: string;
  capitalFlightElasticity: string;
  capitalControls: string;
  toggleCapitalControls: string;
  toggleCapitalControlsHint: string;
  nationalizationsSection: string;
  nationalizeHQ: string;
  nationalizeHQHint: string;
  dividendCaptured: string;
  nationalizeBanks: string;
  nationalizeBanksHint: string;
  capitalizationSeized: string;
  loopholesSection: string;
  closeTrusts: string;
  closeTrustsHint: string;
  beneficialRegistry: string;
  beneficialRegistryHint: string;
  closeOffshore: string;
  closeOffshoreHint: string;
  taxArtCollections: string;
  taxArtCollectionsHint: string;
  exemptPrimaryResidence: string;
  exemptPrimaryResidenceHint: string;
  inheritanceTax: string;
  inheritanceTaxHint: string;
  exitTax: string;
  exitTaxHint: string;
  rentControlSection: string;
  toggleRentControl: string;
  toggleRentControlHint: string;
  rentCap: string;
  rentCapHint: string;
  vacancyDecontrol: string;
  vacancyDecontrolHint: string;
  rentRegistry: string;
  rentRegistryHint: string;
  expropriateAirbnb: string;
  expropriateAirbnbHint: string;
  rentSavings: string;
  rentSocialHousing: string;
  vsActual: string;
  actual: string;
  pts: string;
  addBracket: string;
  customNote: string;
  dynamicEstimate: string;
  sourcesLabel: string;
  sourcesText: string;
  methodologyLabel: string;
  methodologyText: string;
  // Nationalization Panel
  nationalizationPanel: string;
  natActiveCount: string;
  natInactive: string;
  natTotalRevenue: string;
  natInvestment: string;
  natJobs: string;
  natCO2: string;
  natSocialImpact: string;
  natServiceShare: string;
  natCurrentShare: string;
  natRevenue: string;
  natSavings: string;
  natSocialROI: string;
  natCatInfrastructure: string;
  natCatSocial: string;
  natCatResources: string;
  natCatTechnology: string;
  natMethodology: string;

  // ── Immigration Panel ──
  immigrationPanel: string;
  immigrationSubtitle: string;
  immGDP: string;
  immTaxRev: string;
  immDependency: string;
  immParams: string;
  immMyths: string;
  immTargets: string;
  immPR: string;
  immTFW: string;
  immStudents: string;
  immTFWReform: string;
  immAbolishTied: string;
  immAbolishTiedHint: string;
  immOpenPermits: string;
  immOpenPermitsHint: string;
  immPathPR: string;
  immPathPRHint: string;
  immIntegration: string;
  immCredentials: string;
  immCredentialsHint: string;
  immAntiDiscrim: string;
  immAntiDiscrimHint: string;
  immMythLabel: string;
  immRealityLabel: string;
  immEvidenceLabel: string;

  // ── Worker Exploitation Panel ──
  workerPanel: string;
  workerSubtitle: string;
  workerTheft: string;
  workerProtected: string;
  workerScore: string;
  workerReforms: string;
  workerStats: string;
  workerTFWP: string;
  workerOpenPermits: string;
  workerOpenPermitsHint: string;
  workerPathCitizen: string;
  workerPathCitizenHint: string;
  workerRecruitBan: string;
  workerRecruitBanHint: string;
  workerInspections: string;
  workerInspectionsHint: string;
  workerPrecarious: string;
  workerGig: string;
  workerGigHint: string;
  workerAgency: string;
  workerAgencyHint: string;
  workerInterns: string;
  workerInternsHint: string;
  workerProtections: string;
  workerSickDays: string;
  workerSickDaysHint: string;
  workerPortable: string;
  workerPortableHint: string;
  workerLivingWage: string;
  workerLivingWageHint: string;
  workerAntiTheft: string;
  workerAntiTheftHint: string;
  workerPayTransp: string;
  workerPayTranspHint: string;
  workerMaxWeek: string;

  // ── Agriculture Panel ──
  agriPanel: string;
  agriInactive: string;
  agriActiveCount: string;
  agriSelfSuff: string;
  agriCO2: string;
  agriJobs: string;
  agriIncome: string;
  agriBiodiv: string;
  agriPrice: string;
  agriReforms: string;
  agriStats: string;
  agriAgroecology: string;
  agriTransition: string;
  agriTransitionHint: string;
  agriSubsidy: string;
  agriPesticides: string;
  agriPesticidesHint: string;
  agriOrganic: string;
  agriOrganicHint: string;
  agriLocalFood: string;
  agriInfra: string;
  agriInfraHint: string;
  agriFarmSchool: string;
  agriFarmSchoolHint: string;
  agriPublicProc: string;
  agriPublicProcHint: string;
  agriLand: string;
  agriFarmland: string;
  agriFarmlandHint: string;
  agriCoopConv: string;
  agriCoopConvHint: string;
  agriNewFarmers: string;
  agriNewFarmersHint: string;
  agriSpecTax: string;
  agriSpecTaxHint: string;

  // ── Ecology Panel ──
  ecologyPanel: string;
  ecoInactive: string;
  ecoActiveCount: string;
  ecoGHG: string;
  ecoTrajectory: string;
  ecoJobs: string;
  ecoReforms: string;
  ecoStats: string;
  ecoEnergy: string;
  ecoHydroExpand: string;
  ecoHydroExpandHint: string;
  ecoGeothermal: string;
  ecoGeothermalHint: string;
  ecoSolar: string;
  ecoSolarHint: string;
  ecoBuildings: string;
  ecoRetrofit: string;
  ecoRetrofitHint: string;
  ecoNetZero: string;
  ecoNetZeroHint: string;
  ecoMobility: string;
  ecoFreeTransit: string;
  ecoFreeTransitHint: string;
  ecoBike: string;
  ecoBikeHint: string;
  ecoRail: string;
  ecoRailHint: string;
  ecoEV: string;
  ecoEVHint: string;
  ecoWater: string;
  ecoWaterConst: string;
  ecoWaterConstHint: string;
  ecoWaterBottle: string;
  ecoWaterBottleHint: string;

  // ── Digital Sovereignty Panel ──
  digitalPanel: string;
  digiInactive: string;
  digiActiveCount: string;
  digiSovereign: string;
  digiUSDep: string;
  digiJobs: string;
  digiInfra: string;
  digiCrownCorp: string;
  digiCrownCorpHint: string;
  digiGaiax: string;
  digiGaiaxHint: string;
  digiLocalHost: string;
  digiLocalHostHint: string;
  digiFoss: string;
  digiFossAdmin: string;
  digiFossAdminHint: string;
  digiFossEdu: string;
  digiFossEduHint: string;
  digiOpenDoc: string;
  digiOpenDocHint: string;
  digiAI: string;
  digiPublicAI: string;
  digiPublicAIHint: string;
  digiAICompute: string;
  digiAIComputeHint: string;
  digiTalent: string;
  digiTalentHint: string;
  digiInternet: string;
  digiMuniBB: string;
  digiMuniBBHint: string;
  digiNetNeutrality: string;
  digiNetNeutralityHint: string;
  digiDataRes: string;
  digiDataResHint: string;
  digiInterprov: string;
  digiInterprovPartner: string;
  digiInterprovPartnerHint: string;

  // ── Interprovincial Panel ──
  interprovPanel: string;
  interprovInactive: string;
  interprovActiveCount: string;
  interprovGDP: string;
  interprovTrade: string;
  interprovBarriers: string;
  interprovHydro: string;
  interprovLabor: string;
  interprovProcurement: string;
  interprovCommerce: string;
  interprovMutual: string;
  interprovMutualHint: string;
  interprovEliminate: string;
  interprovEliminateHint: string;
  interprovEnergy: string;
  interprovCorridor: string;
  interprovCorridorHint: string;
  interprovHydroExp: string;
  interprovHydroExpHint: string;
  interprovShare: string;
  interprovShareHint: string;
  interprovWorkforce: string;
  interprovMobility: string;
  interprovMobilityHint: string;
  interprovCert: string;
  interprovCertHint: string;
  interprovHealth: string;
  interprovHealthHint: string;
  interprovFiscal: string;
  interprovFiscalCoord: string;
  interprovFiscalCoordHint: string;
  interprovProcure: string;
  interprovProcureHint: string;
  interprovInfraBank: string;
  interprovInfraBankHint: string;

  // ── Crime & Precarity Panel ──
  crimePanel: string;
  crimeInactive: string;
  crimeActiveCount: string;
  crimeBudget: string;
  crimeIncarcRed: string;
  crimeScore: string;
  crimeReforms: string;
  crimeMythsTab: string;
  crimeAlternatives: string;
  crimeRedirect: string;
  crimeRedirectHint: string;
  crimeCrisis: string;
  crimeCrisisHint: string;
  crimeRestorative: string;
  crimeRestorativeHint: string;
  crimeDecrim: string;
  crimeDrugs: string;
  crimeDrugsHint: string;
  crimeSexWork: string;
  crimeSexWorkHint: string;
  crimePrevention: string;
  crimeHousingFirst: string;
  crimeHousingFirstHint: string;
  crimeYouthCenter: string;
  crimeYouthCenterHint: string;
  crimePrisonAlt: string;
  crimePrisonAltHint: string;
  crimeMythLabel: string;
  crimeRealityLabel: string;

  // ── Linguistic Diversity Panel ──
  lingPanel: string;
  lingInactive: string;
  lingActive: string;
  lingCohesion: string;
  lingNewcomer: string;
  lingIndigenous: string;
  lingReforms: string;
  lingMyths: string;
  lingFrench: string;
  lingFrancisation: string;
  lingFrancisationHint: string;
  lingWorkplace: string;
  lingWorkplaceHint: string;
  lingFrenchCulture: string;
  lingFrenchCultureHint: string;
  lingIndigenousLang: string;
  lingImmersion: string;
  lingImmersionHint: string;
  lingOfficial: string;
  lingOfficialHint: string;
  lingIndigMedia: string;
  lingIndigMediaHint: string;
  lingDecolonize: string;
  lingAntiRacism: string;
  lingAntiRacismHint: string;
  lingColonialHist: string;
  lingColonialHistHint: string;
  lingWelcome: string;
  lingWelcomeHint: string;
  lingDiscrimBan: string;
  lingDiscrimBanHint: string;

  // ── Media Democracy Panel ──
  mediaPanel: string;
  mediaInactive: string;
  mediaActive: string;
  mediaTrust: string;
  mediaJournalists: string;
  mediaScore: string;
  mediaReforms: string;
  mediaMythsTab: string;
  mediaPublic: string;
  mediaCbcFund: string;
  mediaCbcFundHint: string;
  mediaIndependence: string;
  mediaIndependenceHint: string;
  mediaLocalFund: string;
  mediaLocalFundHint: string;
  mediaAntiConc: string;
  mediaCap: string;
  mediaCapHint: string;
  mediaCrossBan: string;
  mediaCrossBanHint: string;
  mediaAntitrust: string;
  mediaAntitrustHint: string;
  mediaCoops: string;
  mediaCoopSupport: string;
  mediaCoopSupportHint: string;
  mediaTaxCredit: string;
  mediaTaxCreditHint: string;
  mediaNonprofit: string;
  mediaNonprofitHint: string;
  mediaLiteracy: string;
  mediaCurriculum: string;
  mediaCurriculumHint: string;
  mediaFactCheck: string;
  mediaFactCheckHint: string;
  mediaPlatformTransp: string;
  mediaPlatformTranspHint: string;
}

export interface GlossaryUITranslations {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  expandAll: string;
  collapseAll: string;
  resultsFor: string;
  backToSimulator: string;
  learnMore: string;
  footerCount1: string;
  footerCount2: string;
  footerSources: string;
  categories: Record<string, string>;
}

export interface LegalTranslations {
  lastUpdated: string;
  terms: {
    title: string;
    description: string;
    heading1: string;
    content1: string;
    heading2: string;
    content2: string;
    heading3: string;
    content3: string;
    heading4: string;
    content4: string;
    heading5: string;
    content5: string;
    heading6: string;
    content6: string;
    heading7: string;
    content7: string;
    heading8: string;
    content8: string;
  };
  privacy: {
    title: string;
    description: string;
    heading1: string;
    content1: string;
    heading2: string;
    content2: string;
    heading3: string;
    content3: string;
    heading4: string;
    content4: string;
    heading5: string;
    content5: string;
    heading6: string;
    content6: string;
    heading7: string;
    content7: string;
  };
  cookies: {
    title: string;
    description: string;
    heading1: string;
    content1: string;
    heading2: string;
    content2: string;
    heading3: string;
    content3: string;
    heading4: string;
    content4: string;
    heading5: string;
    content5: string;
    heading6: string;
    content6: string;
  };
}

export interface Translations {
  common: CommonTranslations;
  nav: NavTranslations;
  home: HomeTranslations;
  partners: PartnersTranslations;
  contact: ContactTranslations;
  about: AboutTranslations;
  footer: FooterTranslations;
  errors: ErrorTranslations;
  blog: BlogTranslations;
  careers: CareersTranslations;
  newsletter: NewsletterTranslations;
  sponsors: SponsorsTranslations;
  projectDetail: ProjectDetailTranslations;
  simulator: SimulatorTranslations;
  glossary: GlossaryUITranslations;
  legal: LegalTranslations;
  [key: string]: unknown;
}
