// Public-source research candidates. Dates are calendar dates; midnight UTC is a sorting convention, not a reported publication time.
// Observed events are announcements, meetings and issued forecasts; predictions are not observations.
const rows = [
  [
    "cop29",
    "climate-negotiations",
    "2024-11-24",
    "2024-11-24",
    "COP29 agrees new climate-finance goal",
    "Countries adopted a new finance goal for developing countries and launched the Baku Adaptation Road Map.",
    "UNFCCC",
    "https://unfccc.int/news/cop29-un-climate-conference-agrees-to-triple-finance-to-developing-countries-protecting-lives-and",
    "Asia",
    "Climate & Science",
    "AZ",
    "Baku",
    [
      49.87,
      40.41
    ]
  ],
  [
    "cop30",
    "climate-negotiations",
    "2025-11-22",
    "2025-11-22",
    "COP30 adopts Belém package",
    "Parties agreed on adaptation and a just transition mechanism, continuing work under the climate convention.",
    "COP30 Presidency",
    "https://cop30.br/en/news-about-cop30/cop30-approves-belem-package1",
    "Latin America & Caribbean",
    "Climate & Science",
    "BR",
    "Belém",
    [
      -48.49,
      -1.46
    ]
  ],
  [
    "precop31",
    "climate-negotiations",
    "2026-10-08",
    "2026-10-08",
    "Pacific Pre-COP concludes in Fiji",
    "Australia worked with Fiji, Tuvalu and Türkiye to bring Pacific priorities to the COP31 negotiations.",
    "UNFCCC",
    "https://unfccc.int/news/pre-cop-closing-day-wrap",
    "Oceania",
    "Climate & Science",
    "FJ",
    "Fiji",
    null,
    [
      [
        "country:AU",
        "country:FJ",
        "Negotiations convened with Australia and Pacific partners."
      ],
      [
        "country:FJ",
        "country:TR",
        "Pre-COP prepared for the Türkiye climate summit."
      ]
    ]
  ],
  [
    "cop31",
    "climate-negotiations",
    "2026-11-22",
    "2026-11-23",
    "COP31 advances just transition but cover decision remains unresolved",
    "The closing outcome advanced the mechanism agreed in Belém and reinforced Baku adaptation work; the cover decision did not secure agreement.",
    "UNFCCC",
    "https://unfccc.int/news/cop31-delivers-important-progress-across-negotiations-and-action-agenda-advancing-implementation-but",
    "Asia",
    "Climate & Science",
    "TR",
    "Antalya",
    [
      30.71,
      36.9
    ],
    [
      [
        "country:BR",
        "country:TR",
        "COP31 took forward the just transition mechanism initiated at COP30."
      ],
      [
        "country:AZ",
        "country:TR",
        "COP31 reinforced the Baku Adaptation Road Map."
      ]
    ]
  ],
  [
    "pandemic-adoption",
    "pandemic-agreement",
    "2025-05-20",
    "2025-05-20",
    "World Health Assembly adopts pandemic agreement",
    "Member states adopted the pandemic agreement; further work on pathogen access and benefit sharing remained necessary.",
    "WHO",
    "https://www.who.int/news/item/20-05-2025-world-health-assembly-adopts-historic-pandemic-agreement-to-make-the-world-more-equitable-and-safer-from-future-pandemics",
    "Europe",
    "Health",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "pabs-extension",
    "pandemic-agreement",
    "2026-05-01",
    "2026-05-01",
    "WHO members extend PABS negotiations",
    "Member states agreed that additional time was needed to finalize the annex.",
    "WHO",
    "https://www.who.int/news/item/01-05-2026-who-member-states-agree-to-extend-negotiations-on-pathogen-access-and-benefit-sharing-annex",
    "Europe",
    "Health",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "pabs-july",
    "pandemic-agreement",
    "2026-07-20",
    "2026-07-20",
    "WHO members continue PABS negotiations",
    "Members reaffirmed their aim of rapid pathogen sharing and equitable access to resulting health products.",
    "WHO",
    "https://www.who.int/news/item/20-07-2026-who-member-states-continue-negotiations-on-the-pathogen-access-and-benefit-sharing-annex",
    "Europe",
    "Health",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "pabs-nov",
    "pandemic-agreement",
    "2026-11-13",
    "2026-11-13",
    "WHO members reaffirm May 2027 target for PABS annex",
    "Negotiations advanced; the target is future consideration by the World Health Assembly, not completed adoption.",
    "WHO",
    "https://www.who.int/news/item/13-11-2026-member-states-reiterate-commitment-to-finalize-pandemic-agreement-pabs-annex-by-may-2027",
    "Europe",
    "Health",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "g20-johannesburg",
    "g20-africa",
    "2025-11-22",
    "2025-11-22",
    "G20 leaders adopt Johannesburg declaration",
    "The first G20 leaders' summit on the African continent adopted its declaration.",
    "SAnews",
    "https://www.sanews.gov.za/south-africa/g20-leaders-summit-adopts-declaration",
    "Africa",
    "Politics & Policy",
    "ZA",
    "Johannesburg",
    [
      28.04,
      -26.2
    ]
  ],
  [
    "g20-atlanta",
    "g20-africa",
    "2026-10-31",
    "2026-11-11",
    "African Union raises energy and trade priorities at G20 Atlanta meeting",
    "The AU called for resilient supply chains, energy access and fair trade and expressed concern about South Africa's absence.",
    "African Union",
    "https://www.au.int/en/pressreleases/20261111/g20-au-calls-stronger-global-cooperation-energy-security-and-fairer-trade",
    "United States",
    "Politics & Policy",
    "US",
    "Atlanta",
    [
      -84.39,
      33.75
    ],
    [
      [
        "country:ZA",
        "country:US",
        "The AU raised South Africa's absence at the Atlanta meeting; this is diplomatic context, not a causal or transport flow."
      ]
    ]
  ],
  [
    "elnino-july",
    "el-nino",
    "2026-07-03",
    "2026-07-03",
    "WMO warns El Niño could intensify",
    "The July outlook forecast rapid development into strong El Niño conditions.",
    "WMO",
    "https://wmo.int/news/media-centre/el-nino-forecast-intensify",
    "International context",
    "Climate & Science",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "elnino-sept",
    "el-nino",
    "2026-09-03",
    "2026-09-03",
    "WMO warns of very strong El Niño",
    "The September update reported strengthening conditions and warned of extreme-weather risks.",
    "WMO",
    "https://public.wmo.int/news/media-centre/el-nino-set-become-very-strong-raising-risks-of-extreme-weather-2027",
    "International context",
    "Climate & Science",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "elnino-dec",
    "el-nino",
    "2026-12-03",
    "2026-12-03",
    "WMO forecasts El Niño persistence into 2027",
    "The December outlook projected persistence through March 2027; this records the issued forecast, not future weather as fact.",
    "WMO",
    "https://wmo.int/news/media-centre/record-breaking-el-nino-set-continue-until-least-march-2027",
    "International context",
    "Climate & Science",
    "CH",
    "Geneva",
    [
      6.15,
      46.2
    ]
  ],
  [
    "elnino-impacts",
    "el-nino",
    "2026-12-03",
    "2026-12-03",
    "AP reports El Niño-related impacts and preparedness",
    "AP reported flooding in Peru and Ecuador and cited warnings of effects in Fiji; forecasts of further effects remain uncertain.",
    "Associated Press",
    "https://apnews.com/article/61710070bc0a95cc7d2c08d31334972f",
    "Latin America & Caribbean",
    "Climate & Science",
    "PE",
    "Peru",
    null,
    [
      [
        "country:PE",
        "country:EC",
        "AP reported overflowing rivers in northern Peru and coastal Ecuador."
      ],
      [
        "country:PE",
        "country:FJ",
        "AP reports impacts in South America and Fiji; this is shared climate context, not a causal claim between countries."
      ]
    ]
  ],
  ["ai-site-selection","us-ai-federal-land","2025-07-24","2025-07-24","DOE selects four priority federal sites","DOE identified Idaho National Laboratory, Oak Ridge Reservation, Paducah and Savannah River as priorities for AI and power projects after receiving industry input. Solicitations were forthcoming, not construction approvals.","U.S. Department of Energy","https://www.energy.gov/articles/doe-announces-site-selection-ai-data-center-and-energy-infrastructure-development-federal","United States","AI Infrastructure & Policy","US","Washington, DC",[-77.04,38.91]],
  ["ai-idaho-solicitation","us-ai-federal-land","2025-09-08","2025-09-08","DOE announces Idaho National Laboratory solicitation","DOE's announcement sought private proposals combining computing facilities with power and storage. A solicitation does not establish a lease or operating facility.","U.S. Department of Energy","https://www.energy.gov/ne/articles/energy-department-seeks-proposals-ai-data-centers-energy-projects-idaho-national","United States","AI Infrastructure & Policy","US","Idaho National Laboratory area",[-112.85,43.52]],
  ["ai-savannah-solicitation","us-ai-federal-land","2025-09-30","2025-09-30","NNSA requests Savannah River proposals","NNSA issued a request for private proposals for AI infrastructure and associated power on the Savannah River site; the announcement also records Oak Ridge's proposal request that day.","DOE / National Nuclear Security Administration","https://www.energy.gov/nnsa/articles/nnsa-seeks-proposals-ai-data-centers-energy-projects-savannah-river-site-0","United States","AI Infrastructure & Policy","US","Savannah River area",[-81.7,33.3]],
  ["ai-paducah-solicitation","us-ai-federal-land","2025-11-04","2025-11-04","Paducah opens proposal process","DOE's environmental management office requested offers for AI computing facilities and their power infrastructure on the Paducah site.","U.S. Department of Energy","https://www.energy.gov/em/articles/us-energy-department-seeks-proposals-ai-data-centers-energy-projects-paducah-site","United States","AI Infrastructure & Policy","US","Paducah",[-88.6,37.08]],
  ["ai-paducah-partnership","us-ai-federal-land","2026-07-29","2026-07-29","DOE announces Paducah development partnership","DOE named Brookfield and NextEra Energy among the partners for a proposed computing campus and energy development. The power service agreement required regulatory approval; the campus was not reported as operational.","U.S. Department of Energy","https://www.energy.gov/articles/energy-department-announces-partnership-expand-reliable-affordable-energy-access-and-power","United States","AI Infrastructure & Policy","US","Paducah",[-88.6,37.08]],
  ["ai-paducah-environment","us-ai-federal-land","2026-11-02","2026-11-02","Environmental record confirms Paducah parcel lease","A DOE environmental determination published November 2 records an executed lease for Parcel B and describes planned environmental assessment work. The exact lease-signing date is not established by this record.","U.S. Department of Energy / NEPA","https://www.energy.gov/nepa/articles/cx-271104-site-characterization-and-environmental-monitoring-parcel-b-paducah-gaseous","United States","AI Infrastructure & Policy","US","Paducah",[-88.6,37.08]],
  ["scotland-zone","scotland-data-centres","2026-01-29","2026-01-29","Lanarkshire named AI Growth Zone","The UK government designated Lanarkshire for AI infrastructure growth around DataVita's existing site. Expected jobs and investment are projections, not completed outcomes.","UK Government","https://www.gov.uk/government/news/more-than-3400-jobs-and-targeted-support-for-local-communities-to-help-tackle-the-cost-of-living-as-lanarkshire-named-latest-ai-growth-zone","Europe","AI Infrastructure & Policy","GB","Airdrie",[-3.98,55.87]],
  ["scotland-funding","scotland-data-centres","2026-08-18","2026-08-18","Lanarkshire expansion receives funding backing","The National Wealth Fund announced backing for DataVita's £300 million expansion plan. This records financing support, not completion of new facilities.","UK Government","https://www.gov.uk/government/news/lanarkshire-ai-growth-zone-secures-300-million-investment-as-dell-establishes-scottish-base","Europe","AI Infrastructure & Policy","GB","Airdrie",[-3.98,55.87]],
  ["scotland-eia","scotland-data-centres","2026-09-17","2026-09-16","Environmental assessment direction takes effect","Scotland's new planning direction requires environmental impact assessments for specified data centre developments exceeding 50 MW. Smaller developments remain subject to case-by-case assessment.","Scottish Government","https://www.gov.scot/publications/chief-planner-letter-eia-direction-on-data-centres/","Europe","AI Infrastructure & Policy","GB","Scotland area",[-4.1,56.5]],
  ["scotland-framework","scotland-data-centres","2026-12-08","2026-12-08","Scottish data centre planning proposals reported","The Financial Times reported proposals to restrict new data centre developments. The proposals and competing views are not proof of a blanket ban or final planning decision.","Financial Times","https://www.ft.com/content/90fd63b5-b68b-4a38-bbc5-f0eee85bdbee","Europe","AI Infrastructure & Policy","GB","Scotland area",[-4.1,56.5]],
  ["eu-ai-entry","eu-ai-act","2024-08-01","2024-08-01","EU AI Act enters into force","The EU's risk-based AI regulation entered into force, with obligations to apply in phases.","European Commission","https://commission.europa.eu/news-and-media/news/ai-act-enters-force-2024-08-01_en","Europe","Technology & AI","BE","Brussels",[4.35,50.85]],
  ["eu-ai-gpai","eu-ai-act","2025-08-02","2025-08-02","General-purpose AI obligations begin applying","New obligations for providers of general-purpose AI models entered into application, subject to transitional arrangements.","European Commission","https://digital-strategy.ec.europa.eu/en/news/eu-rules-general-purpose-ai-models-start-apply-bringing-more-transparency-safety-and-accountability","Europe","Technology & AI","BE","Brussels",[4.35,50.85]],
  ["eu-ai-omnibus","eu-ai-act","2026-06-29","2026-06-29","Council approves simplification of AI rules","The Council gave final approval to revised rules, including changes to high-risk application dates and regulatory coordination.","Council of the EU","https://www.consilium.europa.eu/en/press/press-releases/2026/06/29/artificial-intelligence-council-gives-final-green-light-to-simplify-and-streamline-rules/","Europe","Technology & AI","BE","Brussels",[4.35,50.85]]
];
export const GLOBAL_TIMELINE_ITEMS=rows.map(([key,thread_id,event_date,publication_date,title,summary,publisher,url,region,category,country,place,center,links=[]])=>({
 id:'global:'+key,source_id:'curated:'+publisher,publisher,source_home:new URL(url).origin,title,summary,url,region,category,
 published_at:publication_date+'T00:00:00.000Z',publication_precision:'day',retrieved_at:'2026-12-08T00:00:00.000Z',retrieval_precision:'day',
 thread_id,curated_event:{event_date,country,place,center,links},editorial_status:'research_candidate'
}));
