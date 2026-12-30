// Dietary needs and allergies people can pick.
// avoid = ingredients that rule a product out. says = words on a listing that confirm it fits.
// apart = things that can't be in the same recipe.
// A product with neither is shown as "not verified". We never call anything safe.
const NEEDS=[
 {id:'halal',label:'Halal',avoid:['pork','alcohol'],says:['halal']},
 {id:'kosher',label:'Kosher',avoid:['pork','shellfish'],apart:['meat','milk'],says:['kosher']},
 {id:'vegetarian',label:'Vegetarian',avoid:['meat','fish','shellfish','rennet'],says:['vegetarian','vegan']},
 {id:'vegan',label:'Vegan',avoid:['meat','fish','shellfish','milk','eggs','honey','rennet'],says:['vegan']},
 {id:'pescatarian',label:'Pescatarian',avoid:['meat'],says:['pescatarian','vegetarian','vegan']},
 {id:'no-beef',label:'No beef',avoid:['beef'],plain:true},
 {id:'no-pork',label:'No pork',avoid:['pork'],plain:true},
 {id:'gluten-free',label:'Gluten-free',avoid:['wheat'],says:['gluten-free']},
 // Health Canada's priority food allergens
 ...['Peanuts','Tree nuts','Milk','Eggs','Soy','Wheat','Sesame','Fish','Shellfish','Mustard','Sulphites'].map(l=>
  ({id:'allergy-'+l.toLowerCase().replace(' ','-'),label:l,one:l.toLowerCase().replace(/(nut|egg|sulphite)s$/,'$1'),allergy:true,avoid:[l.toLowerCase()],says:[l.toLowerCase().replace(/(nut|egg|sulphite)s$/,'$1')+'-free']}))];

// ---------- Allergies people type in themselves ----------
// We can only look for words, so this casts a wide net: "corn" also finds cornstarch, grits and tortillas.
// [what they typed, other words to look for, ingredients from the list above that go with it]
const RELATED=[
 [/^(corn|maize)$/,'maize polenta grits hominy masa tortilla cornstarch popcorn'],
 [/^(almond|cashew|walnut|pecan|hazelnut|pistachio|macadamia|brazil nut|pine nut|chestnut)$/,'marzipan praline nutella pesto',['tree nuts']],
 [/^(shrimp|prawn|crab|lobster|crayfish|clam|mussel|oyster|scallop|squid|octopus)$/,'seafood',['shellfish']],
 [/^(salmon|tuna|cod|tilapia|haddock|trout|halibut|anchovy|sardine|mackerel|bass|pollock)$/,'worcestershire seafood',['fish']],
 [/^(garlic|onion|allium|shallot|leek|chive)$/,'garlic onion shallot leek chive scallion bouillon broth soup salsa'],
 [/^(tomato|nightshade)$/,'tomato ketchup salsa marinara pizza'],[/^nightshade$/,'potato pepper eggplant paprika chili chile cayenne'],
 [/^(chickpea|legume|pea|lentil|bean|lupin)$/,'chickpea garbanzo hummus lentil falafel'],[/^legume$/,'bean pea dal peanut',['peanuts','soy']],
 [/^(citrus)$/,'lemon lime orange grapefruit mandarin'],[/^(coriander|cilantro)$/,'coriander cilantro'],[/^(avocado)$/,'guacamole'],[/^(gelatin)$/,'jello marshmallow gummy'],
 [/^(berry)$/,'strawberry blueberry raspberry blackberry cranberry'],[/^(meat|red meat)$/,'',['meat']],[/^(chicken|poultry)$/,'chicken turkey poultry'],[/^alcohol$/,'wine beer rum brandy vodka sherry',['alcohol']]];
// These are already on the list, so typing them ticks the box instead.
const SAME=[[/^(milk|dairy|lactose|casein|whey)$/,'allergy-milk'],[/^(egg)$/,'allergy-eggs'],[/^(peanut|groundnut)$/,'allergy-peanuts'],[/^(tree nut|nut)$/,'allergy-tree-nuts'],[/^nut$/,'allergy-peanuts'],[/^(soy|soya|soybean)$/,'allergy-soy'],
 [/^(wheat)$/,'allergy-wheat'],[/^(gluten|celiac|coeliac|barley|rye)$/,'gluten-free'],[/^(sesame|tahini)$/,'allergy-sesame'],[/^(fish)$/,'allergy-fish'],[/^(shellfish|seafood)$/,'allergy-shellfish'],[/^seafood$/,'allergy-fish'],
 [/^(mustard)$/,'allergy-mustard'],[/^(sulphite|sulfite)$/,'allergy-sulphites'],[/^pork$/,'no-pork'],[/^beef$/,'no-beef']];
const single=w=>w.replace(/ies$/,'y').replace(/(o|ch|sh|x|ss)es$/,'$1').replace(/([^su])s$/,'$1');
const forms=w=>{const x=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return w.endsWith('y')?x.slice(0,-1)+'(?:y|ies)':x};
const ownNeeds={};
function ownNeed(word){return ownNeeds[word]??=(()=>{const w=single(word),near=RELATED.filter(([x])=>x.test(w)),all=[...new Set([w,...near.flatMap(x=>x[1].split(' ').filter(Boolean))])].map(forms).join('|');
 // the word can start a longer one (cornstarch) or, from four letters up, end one (popcorn)
 return {id:'own-'+word,label:word,one:w,allergy:true,avoid:near.flatMap(x=>x[2]||[]),says:[w+'-free'],find:new RegExp(`(?<![a-zà-ÿ])(?:${all})${w.length>3?`|${forms(w)}(?![a-zà-ÿ])`:''}`,'i')}})()}
