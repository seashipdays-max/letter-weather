// Letter Weather · settings, worlds, words and icons
// Plain JavaScript, loaded in order by index.html. Files share one global scope.
const $ = id => document.getElementById(id);
let COLS = 8, ROWS = 9;
// Set true for local testing with every stage unlocked.
const TESTING = false;          // true unlocks every level (for playtests); false = real progression
const PACK_PREVIEW = true;      // playtest: Far Skies is open without buying. Switch off once Play billing is in.
// grid size for each stage: puzzles start small and grow
const SIZES = {park: [[8, 9], [8, 9], [9, 10], [9, 10], [9, 10]], jungle: [[8, 9], [8, 9], [9, 10], [9, 10], [9, 10]], snow: [[8, 9], [8, 9], [9, 10], [9, 10], [9, 10]], tornado: [[8, 9], [8, 9], [9, 10], [9, 10], [9, 10]], beach: [[7, 8], [7, 8], [8, 9], [8, 9], [8, 9]], hurricane: [[8, 9], [9, 10], [9, 10], [9, 10], [9, 10]], station: [[9, 10], [9, 10], [9, 10], [9, 10], [9, 10]], city: [[6, 7], [6, 7], [7, 8], [7, 8], [8, 9]], desert: [[8, 9], [9, 10], [9, 10], [9, 10], [9, 10]], volcano: [[8, 9], [9, 10], [9, 10], [9, 10], [9, 10]], fjord: [[9, 10], [9, 10], [9, 10], [9, 10], [9, 10]]};
let rand = Math.random;

// ================= worlds and stages =================
const WORLDS = [
  {id: 'city', name: 'Sunny City', blurb: 'Sunny streets, breezy avenues', color: '#d08a12', music: 6, tile2: '#fff6e0', edge: '#ecd49a', bonus: ['CAB', 'PEN', 'CUP', 'CAR', 'DOOR', 'BIN', 'LOT', 'VAN', 'SIGN', 'TOWN'],
   stages: [
    {name: 'Rush hour', night: false, words: ['TAXI', 'SUBWAY', 'COMMUTE', 'TROLLEY', 'PARK', 'HONK', 'BUS', 'TICKET', 'METRO', 'CURB', 'BIKE', 'SKYLINE', 'AVENUE', 'STREET', 'CORNER', 'SIGNAL', 'TRAIN', 'OFFICE', 'LOBBY', 'COFFEE']},
    {name: 'Lunch break', night: false, words: ['PRETZEL', 'NOODLES', 'HOTDOG', 'NAPKIN', 'PIGEON', 'BAKERY', 'VENDOR', 'SUNNY', 'SALAD', 'PLAZA', 'MENU', 'SODA', 'LUNCH', 'BENCH', 'CAFE', 'BAGEL', 'SNACK', 'PIZZA', 'DELI', 'WRAPS']},
    {name: 'Rainy commute', night: false, words: ['UMBRELLA', 'PUDDLE', 'GUTTER', 'DRIZZLE', 'SPLASH', 'AWNING', 'RAINCOAT', 'SOAKED', 'GALOSHES', 'DRAIN', 'GLOOMY', 'SHELTER', 'DOORWAY', 'WIPERS', 'TAXICAB', 'HURRY', 'DAMP', 'STREAM', 'SLICK', 'MIST']},
    {name: 'City lights', night: true, words: ['NEON', 'BILLBOARD', 'LAMPPOST', 'ROOFTOP', 'TOWER', 'MIDNIGHT', 'DINER', 'JAZZ', 'THEATER', 'MARQUEE', 'WINDOW', 'GLOW', 'BRIDGE', 'HARBOR', 'STARS', 'CROWD', 'NIGHTOWL', 'ARCADE', 'ALLEY', 'ECHO']},
    {name: 'Sunday morning', night: false, words: ['STOOP', 'BRUNCH', 'NEWSPAPER', 'BICYCLE', 'MARKET', 'FLOWERS', 'CROISSANT', 'BALCONY', 'LAUNDRY', 'SWEEPER', 'BROOM', 'TIDY', 'RECYCLE', 'LITTER', 'PIGEONS', 'SUNRISE', 'QUIET', 'PARADE', 'DOGWALK', 'PORCH']}],
   pool: n => [['wind', 'litter', 'birds'], ['litter', 'pigeons', 'wind', 'birds'], ['rain', 'litter', 'tunnel', 'pigeons', 'wind', 'bolt'], ['tunnel', 'litter', 'pigeons', 'bolt', 'wind', 'birds'], ['litter', 'pigeons', 'tunnel', 'wind', 'sun', 'litter']][n]},
  {id: 'beach', name: 'Breezy Beach', blurb: 'Sun, surf and sudden squalls', color: '#16a9c4', music: 3, tile2: '#e8f8fb', edge: '#aee0ea', bonus: ['WADE', 'DIVE', 'COD', 'RAY', 'SKIM', 'BAY', 'EEL', 'FIN', 'REEF', 'TAN'],
   stages: [
    {name: 'Sunny morning', night: false, words: ['SAND', 'SHELL', 'WAVE', 'TIDE', 'SURF', 'BEACH', 'TOWEL', 'PICNIC', 'BUCKET', 'SPADE', 'DUNE', 'OCEAN', 'SWIM', 'SEAGRASS', 'SUNHAT', 'COVE', 'FLIP', 'SALT', 'SANDBAR', 'VISOR']},
    {name: 'Midday', night: false, words: ['CRAB', 'STARFISH', 'SEAGULL', 'CORAL', 'PIER', 'KITE', 'VOLLEY', 'SHADE', 'COOLER', 'FLIPPER', 'SNORKEL', 'LIFEBOAT', 'URCHIN', 'CLAM', 'SHRIMP', 'DOCK', 'SURFER', 'LOBSTER', 'TOWELS', 'LEMONADE']},
    {name: 'Sea breeze', night: false, words: ['BREEZE', 'SAIL', 'YACHT', 'BUOY', 'ANCHOR', 'SPRAY', 'FOAM', 'KELP', 'DRIFT', 'DOLPHIN', 'CATAMARAN', 'MAST', 'ROPE', 'KNOTS', 'WINDY', 'SEABIRD', 'CANVAS', 'JETTY', 'SALTY', 'WINDSURF']},
    {name: 'Moonlit tide', night: true, words: ['MOON', 'BONFIRE', 'EMBERS', 'LAPPING', 'PEBBLE', 'TURTLE', 'SHORELINE', 'PLANKTON', 'NIGHT', 'MOONBEAM', 'WHISPER', 'LANTERN', 'CRICKET', 'STARRY', 'SEAFOAM', 'SILVER', 'DRIFTWOOD', 'FIREFLIES', 'RIPPLES', 'GLINT']},
    {name: 'Sunset', night: false, words: ['SUNSET', 'GOLDEN', 'HORIZON', 'PALM', 'POSTCARD', 'SEASHELL', 'ISLAND', 'LAGOON', 'PARADISE', 'MANGO', 'COCONUT', 'BREEZY', 'TWILIGHT', 'AMBER', 'HAMMOCK', 'SEABREEZE', 'AFTERGLOW', 'SUNBURNT', 'PELICAN', 'SUNDOWN']}],
   pool: n => [['wave', 'wind', 'birds'], ['wave', 'crab', 'birds', 'wind'], ['wave', 'wind', 'crab', 'rain', 'birds'], ['wave', 'crab', 'wind', 'bolt', 'wave'], ['wave', 'crab', 'birds', 'wind', 'sun', 'rain']][n]},
  {id: 'jungle', name: 'Monsoon Jungle', blurb: 'Monsoon season in the rainforest', color: '#2f9a4a', music: 1, tile2: '#eef8ea', edge: '#b6dcb0', bonus: ['APE', 'ANT', 'NUT', 'CUB', 'LIME', 'BUG', 'FIG', 'BEE', 'YAM', 'KIWI'],
   stages: [
    {name: 'Misty morning', night: false, words: ['TIGER', 'PARROT', 'MONKEY', 'SNAKE', 'FROG', 'TOUCAN', 'JAGUAR', 'SLOTH', 'GECKO', 'LIZARD', 'IGUANA', 'TAPIR', 'PUMA', 'OTTER', 'TERMITE', 'OCELOT', 'BEETLE', 'COBRA', 'TOAD', 'BIRD']},
    {name: 'Midday', night: false, words: ['VINE', 'FERN', 'ORCHID', 'MOSS', 'BAMBOO', 'CANOPY', 'ROOT', 'BANANA', 'LEAF', 'LIANA', 'SEED', 'BLOOM', 'LICHEN', 'BARK', 'STEM', 'GINGER', 'PAPAYA', 'MACAW', 'FRONDS', 'PYTHON']},
    {name: 'Monsoon', night: false, words: ['MONSOON', 'DELUGE', 'HUMID', 'STEAM', 'RIVER', 'MUDDY', 'SWAMP', 'SOAK', 'DRENCH', 'CREEK', 'TROPICS', 'RAIN', 'SOGGY', 'STORM', 'CLOUD', 'WATERY', 'DRIPPING', 'ROOTS', 'LEAKY', 'TORRENTS']},
    {name: 'Jungle night', night: true, words: ['FIREFLY', 'OWL', 'BAT', 'PANTHER', 'MOTH', 'SHADOW', 'HOWL', 'PROWL', 'CICADA', 'EYES', 'CROAK', 'HOOT', 'SPIDER', 'HUSH', 'DARK', 'TREEFROG', 'NOCTURNAL', 'GLOWWORM', 'NIGHTJAR', 'RUSTLE']},
    {name: 'Golden dawn', night: false, words: ['EXPLORE', 'TEMPLE', 'RUINS', 'TREASURE', 'MAP', 'TRAIL', 'COMPASS', 'JOURNEY', 'CAMP', 'IDOL', 'LEGEND', 'MACHETE', 'RELIC', 'GOLD', 'JEWEL', 'SCROLL', 'CLIFF', 'STATUE', 'QUEST', 'BIRDSONG']}],
   pool: n => [['frond', 'rain', 'wind'], ['frond', 'wind', 'monkey', 'birds'], ['rain', 'frond', 'wind', 'monkey', 'birds'], ['frond', 'monkey', 'bolt', 'rain', 'wind', 'birds'], ['frond', 'monkey', 'bolt', 'wind', 'rain', 'sun', 'birds']][n]},
  {id: 'snow', name: 'Snowy Peak', blurb: 'Winter on the mountain', color: '#4a86d0', music: 2, tile2: '#edf4fc', edge: '#bcd0ea', bonus: ['ICE', 'SKI', 'YAK', 'MITT', 'MUSH', 'FUR', 'ELK', 'LUGE', 'BRR', 'POLE'],
   stages: [
    {name: 'Alpine morning', night: false, words: ['SNOW', 'FROST', 'PINE', 'SLOPE', 'SLED', 'CABIN', 'SCARF', 'BOOTS', 'TRACKS', 'CHALET', 'SPRUCE', 'WINTER', 'SKIS', 'CHAIRLIFT', 'MOUNTAIN', 'FIREWOOD', 'COLD', 'BOBSLED', 'HUSKY', 'GONDOLA']},
    {name: 'Snowfall', night: false, words: ['FLAKE', 'POWDER', 'GLACIER', 'ICICLE', 'SLEET', 'FREEZE', 'CRYSTAL', 'MITTEN', 'IGLOO', 'SNOWMAN', 'FLURRY', 'SNOWBALL', 'SLUSH', 'SHOVEL', 'CHILLY', 'BLANKET', 'HAT', 'SLEIGH', 'ICY', 'SNOWDRIFT']},
    {name: 'Blizzard', night: false, words: ['BLIZZARD', 'WHITEOUT', 'GALE', 'HOWLING', 'AVALANCHE', 'BITTER', 'FROZEN', 'SHIVER', 'NUMB', 'ARCTIC', 'POLAR', 'WINDCHILL', 'FRIGID', 'STINGING', 'SNOWPACK', 'CRUST', 'DRIFTS', 'GUSTING', 'TUNDRA', 'SNOWSTORM']},
    {name: 'Starry night', night: true, words: ['AURORA', 'COMET', 'SILENT', 'EMBER', 'FIRESIDE', 'SKY', 'NORTH', 'COCOA', 'GLIMMER', 'HEARTH', 'CANDLE', 'WOLF', 'NIGHTFALL', 'TWINKLE', 'LODGE', 'KETTLE', 'MOONLIT', 'TWINKLING', 'CRISP', 'SNOWGLOBE']},
    {name: 'Sunrise peak', night: false, words: ['SUMMIT', 'PEAK', 'CLIMB', 'RIDGE', 'THAW', 'VALLEY', 'EAGLE', 'TRIUMPH', 'VISTA', 'ALPINE', 'CRAMPON', 'BASECAMP', 'CORNICE', 'MORNING', 'SUNLIT', 'ALPENGLOW', 'PINK', 'SUNUP', 'ROSEATE', 'HIKER']}],
   pool: n => [['snow', 'wind'], ['snow', 'wind', 'birds', 'wind'], ['blizzard', 'snow', 'wind', 'birds', 'wind'], ['snow', 'blizzard', 'wind', 'birds', 'sun'], ['snow', 'blizzard', 'wind', 'sun', 'birds', 'sun']][n]},
  {id: 'tornado', name: 'Tornado Alley', blurb: 'Twister season on the plains', color: '#d9822b', music: 3, tile2: '#fdf3e4', edge: '#ecd0a4', bonus: ['COW', 'SOW', 'RYE', 'EWE', 'MULE', 'OAT', 'PIG', 'HEN', 'COB', 'RAKE'],
   stages: [
    {name: 'Prairie morning', night: false, words: ['FARM', 'BARN', 'TRACTOR', 'WHEAT', 'FIELD', 'FENCE', 'SILO', 'CATTLE', 'PRAIRIE', 'HARVEST', 'WINDMILL', 'RANCH', 'CORN', 'HAY', 'ROOSTER', 'PASTURE', 'PLOW', 'ORCHARD', 'SADDLE', 'PONY']},
    {name: 'Dust devil', night: false, words: ['DUST', 'DEVIL', 'SWIRL', 'GRIT', 'DROUGHT', 'TUMBLE', 'BRAMBLE', 'PLAINS', 'SPIN', 'GUSTY', 'THIRSTY', 'DUSTY', 'TWIRL', 'DRY', 'CACTUS', 'HEAT', 'GRAVEL', 'SCRUB', 'WHIRLWIND', 'CLODS']},
    {name: 'Supercell', night: false, words: ['SUPERCELL', 'ANVIL', 'FUNNEL', 'ROTATE', 'VORTEX', 'SIREN', 'CELLAR', 'WARNING', 'RADAR', 'CHASE', 'HAIL', 'THUNDER', 'WALLCLOUD', 'SPOTTER', 'GUSTFRONT', 'DOPPLER', 'UPDRAFT', 'LIGHTNING', 'HAILSTONE', 'MAMMATUS']},
    {name: 'Twister night', night: true, words: ['TWISTER', 'DEBRIS', 'FLASH', 'ROOF', 'SHUTTER', 'ROAR', 'BUNKER', 'SCATTER', 'RATTLE', 'GROAN', 'TOSS', 'FLYING', 'SHATTER', 'CREAK', 'DARKNESS', 'THUMP', 'BASEMENT', 'HUDDLE', 'RUMBLING', 'SHAKING']},
    {name: 'Clear skies', night: false, words: ['RAINBOW', 'REBUILD', 'SUNSHINE', 'CALM', 'TRUCK', 'MEADOW', 'BLUEBIRD', 'FARMER', 'PEACE', 'HOPE', 'LADYBUG', 'SUNFLOWER', 'GREEN', 'PEACEFUL', 'SKYLARK', 'HAYSTACK', 'SMILE', 'GENTLE', 'SUNBEAMS', 'CLOVER']}],
   pool: n => [['wind', 'debris', 'rain'], ['wind', 'twister', 'debris'], ['twister', 'bolt', 'rain', 'wind', 'debris'], ['twister', 'debris', 'bolt', 'wind', 'twister'], ['wind', 'debris', 'sun', 'twister', 'rain']][n]},
  {id: 'hurricane', name: 'Hurricane Bay', blurb: 'The big one makes landfall', color: '#4f6d8c', music: 4, tile2: '#eef2f7', edge: '#bcc8d8', bonus: ['KEEL', 'HULL', 'CREW', 'DECK', 'SWAB', 'HELM', 'PORT', 'RAFT', 'TUG', 'BOW'],
   stages: [
    {name: 'Gathering clouds', night: false, words: ['FORECAST', 'BATTEN', 'BOARD', 'PLYWOOD', 'SUPPLIES', 'BATTERY', 'RADIO', 'EVACUATE', 'ROUTE', 'BAROMETER', 'SHUTTERS', 'WATER', 'GROCERY', 'CHECKLIST', 'PANTRY', 'ALERT', 'SANDBAGS', 'BRACE', 'STOCKPILE', 'GENERATOR']},
    {name: 'Outer bands', night: false, words: ['BANDS', 'GUST', 'SQUALL', 'DOWNPOUR', 'SURGE', 'SWELL', 'CHOPPY', 'WHITECAP', 'BREAKER', 'TORRENT', 'LASHING', 'LASH', 'OUTBAND', 'SHOWERS', 'ROUGH', 'BLUSTERY', 'TEMPEST', 'DRENCHED', 'WHIPPING', 'BUFFET']},
    {name: 'Landfall', night: true, words: ['LANDFALL', 'CATEGORY', 'IMPACT', 'FLOOD', 'LEVEE', 'SANDBAG', 'POWER', 'OUTAGE', 'RESCUE', 'WINDSTORM', 'FLOODING', 'BREACH', 'UPROOT', 'WRECKAGE', 'HIGHWATER', 'STRUCK', 'SEAWALL', 'BATTER', 'BREAKWATER', 'POUNDING']},
    {name: 'The eye', night: false, words: ['EYE', 'EERIE', 'CENTER', 'WALL', 'SPIRAL', 'CYCLONE', 'PRESSURE', 'ROTATION', 'WAIT', 'STILLNESS', 'PAUSE', 'WAITING', 'EYEWALL', 'CLEAR', 'BREATHE', 'CALMNESS', 'OPENING', 'HALFWAY', 'QUIETUDE', 'SERENE']},
    {name: 'Aftermath', night: false, words: ['CLEANUP', 'REPAIR', 'NEIGHBOR', 'HELPER', 'RECOVER', 'STRONG', 'TOGETHER', 'MEND', 'RENEW', 'VOLUNTEER', 'CHARITY', 'REPAINT', 'HEALING', 'UNITED', 'SWEEPING', 'RELIEF', 'CLEARING', 'HAMMER', 'NAILS', 'TARP']}],
   pool: n => [['wind', 'rain', 'surge', 'debris'], ['surge', 'wind', 'rain', 'debris', 'bolt'], ['surge', 'bolt', 'wind', 'debris', 'rain', 'surge'], ['eye', 'surge', 'debris', 'eye', 'wind', 'bolt'], ['surge', 'wind', 'debris', 'sun', 'eye', 'rain']][n]},
  {id: 'station', name: 'Weather Station', blurb: 'The finale: every storm at once', color: '#7a5cc9', music: 5, tile2: '#f3efff', edge: '#cfc2f0', bonus: ['FOG', 'TEMP', 'GRID', 'LENS', 'TAPE', 'BEEP', 'CODE', 'NOTE', 'AIR', 'LOG'],
   stages: [
    {name: 'Calibration', night: false, words: ['GAUGE', 'SENSOR', 'METER', 'DIAL', 'RECORD', 'LOGBOOK', 'DATA', 'CHART', 'SCALE', 'NEEDLE', 'ANTENNA', 'RAINGAUGE', 'CLIPBOARD', 'SETTINGS', 'VANE', 'CALIPER', 'LEVEL', 'ADJUST', 'MANUAL', 'CALIBRATE']},
    {name: 'Readings', night: false, words: ['HUMIDITY', 'DEWPOINT', 'DEGREES', 'CELSIUS', 'VALUE', 'READING', 'SAMPLE', 'ISOBAR', 'ALTITUDE', 'CLIMATE', 'BAROMETRIC', 'MILLIBAR', 'KELVIN', 'WINDSPEED', 'HEADING', 'INCHES', 'SURVEY', 'ANEMOMETER', 'THERMOSTAT', 'MEASURE']},
    {name: 'Severe alert', night: false, words: ['SEVERE', 'WATCH', 'CELL', 'BULLETIN', 'ADVISORY', 'URGENT', 'ALARM', 'TORNADO', 'EMERGENCY', 'BROADCAST', 'NOTICE', 'HAZARD', 'TRACKER', 'ACTION', 'BEEPING', 'BEACONS', 'SHELTERING', 'BLARING', 'SIRENS', 'TICKER']},
    {name: 'Night watch', night: true, words: ['SATELLITE', 'ORBIT', 'MONITOR', 'SCREEN', 'STATIC', 'BEACON', 'VIGIL', 'PATROL', 'CONSOLE', 'BLINK', 'STARLIGHT', 'TELESCOPE', 'TRANSMIT', 'RECEIVER', 'SWEEP', 'FLICKER', 'WATCHMAN', 'PULSAR', 'MOONRISE', 'OVERNIGHT']},
    {name: 'Forecast clear', night: false, words: ['MILD', 'FAIR', 'OUTLOOK', 'PREDICT', 'BRIGHT', 'WEEKEND', 'BALMY', 'PERFECT', 'PLEASANT', 'CLOUDLESS', 'SPRINGTIME', 'HOLIDAY', 'OUTDOORS', 'CHEERFUL', 'SUNNIER', 'HIGHS', 'LOWS', 'UPDATE', 'CHEERY', 'WARMING']}],
   pool: n => [['wind', 'rain', 'snow', 'birds'], ['wind', 'twister', 'rain', 'snow', 'debris'], ['bolt', 'twister', 'blizzard', 'wind', 'surge', 'rain'], ['bolt', 'snow', 'twister', 'debris', 'blizzard', 'surge', 'wind'], ['wind', 'twister', 'snow', 'bolt', 'sun', 'surge', 'birds', 'debris']][n]},
  // ---- World pack 1: Far Skies ($0.99) ----,
  {id: 'park', pack: true, name: 'Cherry Storm', blurb: 'Thunderstorms in the cherry blossoms', color: '#e86a92', music: 0, tile2: '#fdeff4', edge: '#f2bfd0', bonus: ['ROSE', 'TWIG', 'IRIS', 'ZEN', 'SWAN', 'DUCK', 'FLY', 'JOY', 'WREN', 'SOFT'],
   stages: [
    {name: 'Morning', night: false, words: ['BLOSSOM', 'PETAL', 'SPRING', 'BRANCH', 'DEW', 'TEA', 'SAKURA', 'FLOWER', 'GRASS', 'POND', 'KOI', 'NEST', 'BUDS', 'CHERRY', 'TULIP', 'TWIGS', 'PEONY', 'LILAC', 'ROBIN', 'CROCUS']},
    {name: 'Afternoon', night: false, words: ['CHILL', 'WIND', 'SHOWER', 'GREY', 'OVERCAST', 'COAT', 'HAZE', 'WET', 'RAINDROP', 'PATTER', 'SPRINKLE', 'RAINCLOUD', 'PUDDLES', 'SPLATTER', 'RAINY', 'CLOUDY', 'DROPLET', 'MISTY', 'TRICKLE', 'DRIZZLING']},
    {name: 'Dusk', night: false, words: ['DUSK', 'STROLL', 'PATH', 'GATE', 'WILLOW', 'PAVILION', 'PETALS', 'PAGODA', 'SHRINE', 'TEAHOUSE', 'MAPLE', 'STONE', 'CRANE', 'FOUNTAIN', 'LAWN', 'HEDGE', 'GARDEN', 'LAMPLIGHT', 'HUSHED', 'LANTERNS']},
    {name: 'Night', night: true, words: ['BOLT', 'STORMY', 'ZAPPING', 'BLAST', 'RUMBLE', 'CHAOS', 'WILD', 'ZAPPED', 'FLASHES', 'KABOOM', 'STRIKE', 'JOLT', 'SPARK', 'BOOMING', 'JAGGED', 'STROBE', 'BRANCHES', 'ELECTRIC', 'FORKED', 'RIPPLED']},
    {name: 'Dawn', night: false, words: ['DAWN', 'SUNLIGHT', 'WARMTH', 'SUNBEAM', 'CHIRP', 'DAYBREAK', 'FRESH', 'SHINE', 'BLUE', 'WAKE', 'DEWY', 'SUNWARD', 'SUNRAYS', 'RENEWAL', 'LIVELY', 'GLEAMING', 'BIRDBATH', 'MORNINGS', 'CHORUS', 'HATCHLING']}],
   pool: n => [['wind', 'rain', 'bolt'], ['wind', 'rain', 'bolt', 'birds'], ['rain', 'bolt', 'wind', 'birds', 'bolt'], ['bolt', 'wind', 'rain', 'bolt', 'birds'], ['wind', 'rain', 'bolt', 'sun', 'birds', 'bolt']][n]},
  {id: 'desert', pack: true, name: 'Sandstorm Mesa', blurb: 'Heat haze and blowing sand', color: '#c2703d', music: 7, tile2: '#fdf0e2', edge: '#e7c2a0', bonus: ['BURRO', 'HOOF', 'FOX', 'ADOBE', 'OPAL', 'HOT', 'WEST', 'GILA', 'ROAM', 'CLAY'],
   stages: [
    {name: 'Dawn ride', night: false, words: ['MESA', 'CANYON', 'HORSE', 'SPURS', 'HAWK', 'COYOTE', 'MESAS', 'ARROYO', 'SAGE', 'WAGON', 'CORRAL', 'LASSO', 'STIRRUP', 'COWBOY', 'TRAILHEAD', 'MUSTANG', 'BRONCO', 'HOOFBEAT', 'COWGIRL', 'WRANGLER']},
    {name: 'High noon', night: false, words: ['SCORCH', 'SUNBURN', 'THIRST', 'CANTEEN', 'SWELTER', 'BAKING', 'BLAZING', 'SAGUARO', 'YUCCA', 'SCORPION', 'RATTLER', 'VULTURE', 'BADLANDS', 'GLARE', 'ARID', 'SUNBAKED', 'WILT', 'SUNSTROKE', 'MIRAGES', 'SWEATY']},
    {name: 'Sandstorm', night: false, words: ['SANDSTORM', 'BURY', 'SHIFTING', 'WHIRL', 'GOGGLES', 'BANDANA', 'BLINDING', 'DUSTDEVIL', 'GRAINS', 'ERODE', 'SCOUR', 'SANDBLAST', 'BILLOW', 'BLOWING', 'ABRASIVE', 'PELTING', 'WHIPPED', 'BLINDED', 'BLASTING', 'STINGS']},
    {name: 'Starry desert', night: true, words: ['CAMPFIRE', 'GALAXY', 'MILKYWAY', 'ORION', 'SILENCE', 'TENT', 'STARGAZE', 'STARLIT', 'JACKAL', 'TWINKLES', 'TARANTULA', 'STARFIELD', 'ARMADILLO', 'GECKOS', 'COYOTES', 'CRICKETS', 'STARGAZING', 'NIGHTHAWK', 'METEOR', 'CAMPSITE']},
    {name: 'Oasis', night: false, words: ['OASIS', 'POOL', 'DATES', 'CAMEL', 'CARAVAN', 'MIRAGE', 'WELL', 'FIGS', 'REST', 'REEDS', 'TRADER', 'SHADY', 'RIPPLE', 'GREENERY', 'TEAPOT', 'PALMS', 'SPRINGS', 'MINT', 'FRUIT', 'DRINK']}],
   pool: n => [['wind', 'drift', 'mirage'], ['mirage', 'devil', 'drift', 'wind', 'sun'], ['drift', 'devil', 'wind', 'drift', 'mirage', 'devil'], ['mirage', 'devil', 'birds', 'drift', 'wind'], ['mirage', 'drift', 'devil', 'wind', 'sun', 'mirage']][n]},
  {id: 'volcano', pack: true, name: 'Ember Island', blurb: 'The mountain is waking up', color: '#d1453b', music: 8, tile2: '#fdecea', edge: '#e8b0aa', bonus: ['TUFF', 'FUME', 'FIRE', 'IRON', 'CRAG', 'BOIL', 'CHAR', 'SEAR', 'COAL', 'BURN'],
   stages: [
    {name: 'Smoke rising', night: false, words: ['SMOKE', 'PLUME', 'VENT', 'CRATER', 'CONE', 'SULFUR', 'GEYSER', 'HOTSPRING', 'FUMES', 'BOULDER', 'SHORE', 'CALDERA', 'SMOKY', 'RUMBLES', 'HISSING', 'STEAMING', 'SIMMER', 'SLOPES', 'TREMBLE', 'HEATWAVE']},
    {name: 'Ash cloud', night: false, words: ['ASH', 'CINDER', 'SOOT', 'PUMICE', 'COVER', 'MASK', 'LAYER', 'SETTLE', 'GLOOM', 'MURKY', 'SHROUD', 'SIFT', 'GRITTY', 'SMOG', 'FALLOUT', 'DARKENED', 'SMUDGE', 'DUSTED', 'GRAYISH', 'BLANKETED']},
    {name: 'Eruption', night: false, words: ['ERUPT', 'MAGMA', 'LAVA', 'EXPLODE', 'MOLTEN', 'FISSURE', 'TREMOR', 'QUAKE', 'BOOM', 'SPARKS', 'FIERY', 'BLAZE', 'INFERNO', 'FLOW', 'BURST', 'GLOWING', 'RUPTURE', 'SPEW', 'SPATTER', 'BOULDERS']},
    {name: 'Lava night', night: true, words: ['OBSIDIAN', 'BASALT', 'CRIMSON', 'SIZZLING', 'SMOLDER', 'SIZZLE', 'HISS', 'ORANGE', 'RADIANT', 'COOLING', 'ROCK', 'FLAMES', 'SEETHE', 'SCORCHED', 'REDDISH', 'GLOWED', 'FIREWORK', 'BURNING', 'GLOWER', 'BLAZES']},
    {name: 'New land', night: false, words: ['COAST', 'SEEDLING', 'SPROUT', 'FERTILE', 'GROWTH', 'BLACKSAND', 'TIDEPOOL', 'GULL', 'NEWBORN', 'SAPLING', 'MOSSY', 'FERNS', 'VERDANT', 'ISLET', 'BUDDING', 'GREENING', 'SEEDS', 'LUSH', 'TERNS', 'HATCHING']}],
   pool: n => [['ash', 'tremor', 'wind'], ['ash', 'tremor', 'crack', 'wind', 'ash'], ['crack', 'tremor', 'ash', 'wind', 'bolt', 'crack'], ['crack', 'ash', 'tremor', 'wind', 'bolt', 'rain', 'crack'], ['ash', 'crack', 'tremor', 'wind', 'sun', 'birds']][n]},
  {id: 'fjord', pack: true, name: 'Aurora Fjord', blurb: 'Polar night and northern lights', color: '#2e9a7c', music: 9, tile2: '#eaf7f3', edge: '#a9dccd', bonus: ['SKIFF', 'HAUL', 'SAGA', 'RUNE', 'HORN', 'SEA', 'CAPE', 'TROLL', 'LYNX', 'TUSK'],
   stages: [
    {name: 'Blue hour', night: false, words: ['FJORD', 'VILLAGE', 'CHIMNEY', 'BOAT', 'OAR', 'SNOWY', 'KAYAK', 'NET', 'FISHER', 'STRAIT', 'FERRY', 'LIGHTHOUSE', 'COBALT', 'GLOAMING', 'MARINA', 'INLET', 'NAVY', 'SAPPHIRE', 'TWILIT', 'HARBORS']},
    {name: 'Ice floes', night: false, words: ['ICEBERG', 'FLOE', 'SEAL', 'WALRUS', 'ORCA', 'NARWHAL', 'PUFFIN', 'CURRENT', 'SHEET', 'SPLIT', 'FLOAT', 'ICEFIELD', 'BRASH', 'CHUNKS', 'GLASSY', 'CRUNCH', 'DRIFTING', 'ICEBREAKER', 'FRACTURE', 'SPLINTER']},
    {name: 'Polar night', night: true, words: ['LONG', 'HIBERNATE', 'BUNDLED', 'SAUNA', 'MOONGLOW', 'WOODSTOVE', 'KNITTED', 'WHALE', 'FURS', 'TORCH', 'DIM', 'SNOWFALL', 'MOOSE', 'SCARVES', 'PARKA', 'ANTLERS', 'FIRELIGHT', 'CHILLED', 'MUKLUK', 'WOOLEN']},
    {name: 'Northern lights', night: true, words: ['LIGHTS', 'RIBBON', 'VIOLET', 'SHIMMER', 'DANCE', 'CURTAIN', 'SPARKLE', 'MAGIC', 'WONDER', 'BOREALIS', 'COSMIC', 'SOLAR', 'GLEAM', 'DREAM', 'EMERALD', 'SWIRLS', 'DANCING', 'SPECTRUM', 'AURORAS', 'RIPPLING']},
    {name: 'Midnight sun', night: false, words: ['SUN', 'SUMMER', 'MELT', 'REINDEER', 'CAIRN', 'HIKE', 'WATERFALL', 'BERRY', 'ENDLESS', 'SOLSTICE', 'DAYLIGHT', 'FIELDS', 'WILDFLOWER', 'BERRIES', 'BRIGHTNESS', 'MEADOWS', 'GOLDENROD', 'BONFIRES', 'PICNICS', 'SAILING']}],
   pool: n => [['floe', 'snow', 'wind'], ['floe', 'ice', 'floe', 'wind'], ['night', 'ice', 'floe', 'wind', 'snow'], ['night', 'floe', 'ice', 'wind', 'night'], ['ice', 'floe', 'night', 'snow', 'wind', 'sun']][n]}
];
const COLORS = ['#ff7aa2', '#7aa8ff', '#ffb547', '#8bd17c', '#b48cff', '#ff8f6b', '#4cc9c0', '#e67ad8', '#f2c94c'];
// Colorblind-friendly set (Okabe-Ito based, light enough for dark letters), used when that option is on; each also gets its own stripe pattern
const COLORS_CB = ['#e69f00', '#56b4e9', '#f0e442', '#009e73', '#cc79a7', '#d55e00', '#9ad0f5', '#e0c27a', '#bfbfbf'];
// Words that must never show up on a board, even by accident from random letters: adult, drug, gang, crime and slur words.
const BLOCK = ('SEX PORN GAY FUCK FUK FCK SHIT CUM CUNT TITS TITTY BOOB DICK COCK PENIS VAGINA ANAL ANUS BUTT NUDE NAKED SLUT WHORE HOE PIMP RAPE BITCH BASTARD DAMN HELL CRAP PISS FART HORNY KINKY ORGY THONG XXX SUCK ' +
  'WEED METH COKE CRACK DOPE BONG HEROIN STONED BLUNT JOINT LSD OPIUM DRUG PILL SNORT DEALER STASH VAPE BEER BOOZE DRUNK VODKA ' +
  'GANG THUG CRIP KILL MURDER GUN SHOOT SHOT STAB THIEF STEAL CRIME JAIL DEAD BLOOD BOMB TERROR NAZI KKK FAG NIGGA NIGGER NIGGE SPIC CHINK KIKE RETARD COON DYKE TRANNY HOMO LESBO GORE').split(' ');
const FILL = 'EEEEAAAIIOOTTNNSSRRLLHDDCMUPGBYWFK';
const ICON = {
  litter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5l11 2-2 12L3 17z"/><path d="M7 9l6 1M6.5 12l6 1"/></svg>',
  tunnel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V8M19 21V5"/><path d="M12 4v16M9 7l3-3 3 3M9 17l3 3 3-3"/></svg>',
  pigeons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15c3-6 9-7 13-4l3-1-2 3c0 3-3 5-7 5H6z"/><circle cx="16" cy="11" r=".8" fill="currentColor"/><path d="M9 18v3M12 18v3"/></svg>',
  drift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h10M3 13h16M3 17h8"/><circle cx="17" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="17" r="1" fill="currentColor"/></svg>',
  mirage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>',
  devil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14M7 9h10M9 13h6M10.5 17h3"/><path d="M12 17v4"/></svg>',
  ash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6z"/><circle cx="9" cy="19" r="1" fill="currentColor"/><circle cx="14" cy="20" r="1" fill="currentColor"/></svg>',
  crack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l-3 6 4 3-4 5 3 6"/><path d="M4 20h16"/></svg>',
  tremor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-5 3 10 3-12 3 9 2-2h4"/></svg>',
  night: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  ice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 5-3 4-3-4zM12 11l4 4-4 7-4-7z"/></svg>',
  floe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15l3-5h9l4 5z"/><path d="M2 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/></svg>',
  wind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/></svg>',
  rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1 0 6z"/><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M13 2L5 13h6l-1 9 8-12h-6z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',
  frond: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20C8 10 14 6 21 4c-2 7-6 13-17 16z"/><path d="M4 20l9-9"/></svg>',
  monkey: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="6"/><circle cx="5" cy="10" r="2.2"/><circle cx="19" cy="10" r="2.2"/><path d="M9.5 14.5q2.5 2 5 0"/></svg>',
  snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M4 7l16 10M20 7L4 17"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
  birds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9q3-3 6 0 3-3 6 0"/><path d="M10 16q2.5-2.5 5 0 2.5-2.5 5 0"/></svg>',
  twister: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 4h18M5 8h14M7 12h9M9 16h5M11 20h2"/></svg>',
  debris: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="12" height="4" rx="1" transform="rotate(-20 9 11)"/><circle cx="18" cy="16" r="3"/><path d="M4 19h4"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 14c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-3 5 0"/><path d="M2 19c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-3 5 0"/><path d="M8 9c1-4 6-5 8-2"/></svg>',
  crab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><ellipse cx="12" cy="14" rx="6" ry="4"/><path d="M6 12L3 8M18 12l3-4M7 17l-3 2M17 17l3 2M10 10V8M14 10V8"/></svg>',
  surge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v10M8 9l4 4 4-4"/><path d="M2 18c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-3 5 0"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 4a8 8 0 1 0 8 8"/><path d="M12 8a4 4 0 1 0 4 4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  blizzard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 8h13a3 3 0 1 0-3-3"/><path d="M3 13h17"/><path d="M3 18h9"/><circle cx="18" cy="18" r="1.2" fill="currentColor"/></svg>'
};
const WX_NAME = {litter: 'Litter', tunnel: 'Wind tunnel', pigeons: 'Pigeons', drift: 'Sand drift', mirage: 'Mirage', devil: 'Dust devil', ash: 'Ash fall', crack: 'Lava crack', tremor: 'Tremor', night: 'Polar night', ice: 'Ice lock', floe: 'Ice floe', wind: 'Wind', rain: 'Rain', bolt: 'Lightning', sun: 'Sunshine', frond: 'Palm frond', monkey: 'Monkey', snow: 'Snowfall', blizzard: 'Blizzard', birds: 'Birds', twister: 'Twister', debris: 'Debris', wave: 'Big wave', crab: 'Crab', surge: 'Storm surge', eye: 'The eye', gale: 'Gale'};
const SND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h4l5-4v12l-5-4H4z"/><path d="M16 9l6 6M22 9l-6 6"/></svg>';

