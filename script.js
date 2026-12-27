// login to your account
// paste this absolute vibecoded slop in console
// mute them

const subreddits = `20sIndiaReal
20sIndiaRelationships
ABCDesis
accenture_india
AI_India
AirTravelIndia
AncientIndia
anime_titties
AppleIndia
ArtefactPorn
AskAnIndian
AskFitnessIndia
AskHistorians
AskIndia
AskIndianMen
AskIndianWomen
AskWomenIndia
atheismindia
AwwwIndia
backtoindia
bakchodi
BitcoinIndia
BollyBlindsNGossip
BuyItForLifeIndia
canconfirmiamindian
carIndia
CarsIndia
ChildfreeIndia
CityPorn
CleanfitsTeenIndia
ConcertsIndia_
Coronavirus
CreditCardsIndia
Cricket
CricketShitpost
CriticalThinkingIndia
CryptoIndia
Damnthatsinteresting
dankinindia
delhi
DesignIndia
DesiMeta
developersIndia
DoctorsofIndia
EarthPorn
EquityResearchIndia
EverydayCarry_India
FashionforIndia
FashionTeenIndia
Fitness_India
ForeignTravelIndia
formula1
FreedomTeenagersIndia
FreelanceIndia
FresherTechJobsIndia
Frugal_Ind
funnyIndia
GadgetsIndia
GameDevelopersOfIndia
GatedCommunitiesIndia
GenZIndia
geopolitics
GeopoliticsIndia
GoldIndia
GoodNewsIndia
Hotels_India
incredible_indians
IncredibleIndia
india
India4all
India_Bharat_
india_cycling
India_Investments
india_tourism
IndiaAlgoTrading
IndiaBusiness
IndiaBuySell
IndiaBytes
IndiaCareers
IndiaCart
IndiaChronicle
IndiaCoffee
IndiaCricket
IndiaCricketGossips
IndiaDealsExchange
indiadiscussion
IndiaEntertainment
IndiaFinance
IndiaFitClub
indiafood
IndiaFragMarketplace
IndiaGlobalInvesting
IndiaGrowthStocks
IndiaInfrastructure
IndiaInvestments
IndiaLaw
indiameme
IndiaMemes
IndiaMentalHealth
IndiaMoney
indian
Indian_Academia
Indian_flex
IndianArtAndThinking
indianaviation
IndianCivicFails
IndianConversation
indianeconomy
IndianFails
IndianFashion
IndianFashionAddicts
IndianFestivals
IndianFocus
IndianFood
IndianFootball
IndianFranchise
IndianGaming
IndianGeography
IndianHistory
IndianModerate
IndiaNonPolitical
IndiaNostalgia
IndianRelationships
IndiansofIndia
indiansports
IndiansSpeak
IndianStockMarket
IndianStocks
IndianStreetBets
IndianUrbanism
IndianWorkers
IndianWorkplace
IndiaPlace
indiapolitics
IndiaPS5
IndiaReferral
IndiaSerious
Indiashopping
IndiaSkincare
indiasocial
IndiaSpeaks
IndiaStartups
IndiaStatistics
indiaStockMarket
IndiaStocks
IndiaTax
IndiaTech
IndiaTechnology
IndiaThriftCorner
IndiaThriftStore
IndiaTodayGlobalLIVE
IndiaTodayLIVE
indiatravel
IndiaTrending
IndiaTripPlanning
IndiaUncensored
IndiaUnfilter
IndiaUsedTech
IndiaVibes
IndiaVisualizations
IndiaWeather
IndicKnowledgeSystems
inIndiannews
interestingasfuck
InternationalTravelIN
InternshipsIndia
IPO_India
IsThisAScamIndia
Kerala
LaptopDealsIndia
LegalAdviceIndia
LGBTindia
librandu
ManufacturingInIndia
MapPorn
MechanicAdviceIndia
MidTwentiesIndia
MotivateIndia
MusicIndia
MutualfundsIndia
NailsIndia
Neet_india
neoliberal
news
Northeastindia
NorthernIndia
NotThePyaaz
OffMyChestIndia
PerfumeIndia
PewdiepieSubmissions
Philosophy_India
PhotographyIndia
pics
PositiveIndians
Psychology_India
RecluseIndia
RelationshipIndia
RepFamIndia
returnToIndia
RightWingIndia
Science_India
SFWr4rIndia
sidehustleIndia
SideHustlesIndia
SnacksIndia
SneakerheadsIndia
SneakersIndia
SoloTravel_India
Solotravelindia
SouthernIndia
southindia_
SpotifyIndia
StartUpIndia
StockMarketIndia
StreetwearIndia
TattoosIndia
TCS_India
techIndia
TechnologyNewsIndia
TeenHerIndia
TeenIndia
TheBetterIndia
TheCroreClub
TheIndianRepublic
ThirtiesIndia
ThriftIndia
TigersofIndia
todayilearned
ToddlerIndia
travel
TravelBuddiesIndia
travelindia
TravelInIndia
trekkingIndia
TwentiesIndia
TwentiesIndiaLove
TwentiesofIndia
TwoXIndia
TwoXIndia_Over25
unitedstatesofindia
Watches_India
WatchesIndiaExchange
Watchit_India
whatsthissnake
WorkationIndia
worldnews
XboxIndia
Youth_India
YouthInIndia`;

const subredditNames = subreddits
  .split(/\r?\n/)
  .map(x => x.trim())
  .filter(Boolean);

const endpoint = "/svc/shreddit/graphql";

const csrfToken = document.cookie
  .split("; ")
  .find(x => x.startsWith("csrf_token="))
  ?.split("=")[1];

if (!csrfToken) throw new Error("CSRF token unavailable");

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function graphql(payload) {
  const response = await fetch(endpoint, {
    method: "POST",
    credentials: "include",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      ...payload,
      csrf_token: decodeURIComponent(csrfToken)
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

const results = [];

for (const name of subredditNames) {
  try {
    const lookup = await graphql({
      operation: "SubredditByName",
      variables: { name }
    });

    const subreddit = lookup.data?.subredditInfoByName;

    if (!subreddit?.id) {
      console.error("Lookup response:", name, lookup);
      throw new Error("Subreddit ID not found");
    }

    const mute = await graphql({
      operation: "UpdateSubredditMuteSettings",
      variables: {
        input: {
          subredditId: subreddit.id
        }
      }
    });

    const success =
      mute.data?.updateSubredditMuteSettings?.ok === true;

    results.push({
      name,
      id: subreddit.id,
      success,
      response: mute
    });

    console.log(success ? "MUTED" : "FAILED", name, mute);

  } catch (error) {
    results.push({
      name,
      success: false,
      error: error.message
    });

    console.error("FAILED", name, error);
  }

  await sleep(500);
}

console.table(results);
