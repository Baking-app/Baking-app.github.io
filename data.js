'use strict';
// key, label, pattern (English + Dutch), grams per US cup ('ml' = keep as a liquid), shown in the "what I have" list
const ING=[
['starter','sourdough starter',/\bstarter\b|levain|desem/i,0,1],
['gelatine','gelatine',/gelatin/i,0,1],
['glucose','glucose syrup',/glucose/i,340,1],
['praline','praline paste',/pralin/i,270,1],
['tartar','cream of tartar',/cream of tartar|wijnsteen/i,0],
['nutmeg','nutmeg',/nutmeg|nootmuskaat/i,0],
['icing','icing sugar',/powdered sugar|icing sugar|confectioner|poedersuiker|bloemsuiker/i,120,1],
['brownsugar','brown sugar',/brown sugar|basterdsuiker|bruine suiker|muscovado|demerara/i,200,1],
['vanilla','vanilla',/vanil/i,0,1],
['condensed','condensed milk',/condensed|gecondenseerde/i,306],
['peanutbutter','peanut butter',/peanut butter|pindakaas/i,256,1],
['buttermilk','buttermilk',/buttermilk|karnemelk/i,'ml',1],
['applesauce','applesauce',/apple\s?sauce|appelmoes/i,245],
['chocolate','chocolate',/chocola|choc chips/i,170,1],
['cocoa','cocoa',/cocoa|cacao/i,85,1],
['almondflour','ground almonds',/almond (flour|meal)|ground almond|amandelmeel/i,96,1],
['cornstarch','cornflour',/corn\s?starch|corn\s?flour|mai[sz]ena|custard powder|custardpoeder/i,120,1],
['selfraising','self-raising flour',/self[- ]?r(ais|is)ing|zelfrijzend/i,125,1],
['oats','oats',/\boats?\b|oatmeal|haver/i,90,1],
['flour','flour',/flour|\bbloem\b|tarwebloem|\w*meel\b/i,125,1],
['bakingpowder','baking powder',/baking powder|bakpoeder/i,0,1],
['bakingsoda','baking soda',/baking soda|bicarbonate|zuiveringszout/i,0,1],
['yeast','yeast',/yeast|\w*gist\b/i,0,1],
['coconut','coconut',/coconut(?! (oil|milk))|kokos(?!(olie|melk))/i,85,1],
['creamcheese','cream cheese',/cream cheese|roomkaas|mascarpone/i,230,1],
['yogurt','yogurt',/yogh?urt|sour cream|zure room|kwark|cr[eè]me fra[iî]che/i,245,1],
['cream','cream',/\bcream\b|slagroom|kookroom/i,'ml',1],
['butter','butter',/butter(?!nut|scotch)|\w*boter\b|margarine/i,227,1],
['milk','milk',/milk|melk/i,'ml',1],
['oil','oil',/\boil\b|olie\b/i,'ml',1],
['honey','honey or syrup',/honey|honing|syrup|stroop|siroop|molasses/i,330,1],
['jam','jam',/\bjam\b|marmalade/i,320,1],
['sugar','sugar',/sugar|suiker/i,200,1],
['egg','eggs',/\beggs?\b|\beieren\b|\bei\b|yolk|eidooier|eiwit/i,0,1],
['banana','bananas',/banan/i,225,1],
['orange','oranges',/orange|sinaasappel/i,'ml',1],
['apple','apples',/\bapples?\b|\bappels?\b/i,125,1],
['lemon','lemons',/lemon|citroen|\blimes?\b|limoen/i,'ml',1],
['berries','berries',/berr(y|ies)|bessen|aardbei|framboz|bramen|cherr|kers/i,150,1],
['raisins','raisins',/raisin|rozijn|sultana|currants|krenten|cranberr/i,150,1],
['hazelnut','ground hazelnuts',/ground hazelnut|hazelnootmeel/i,96,1],
['nuts','nuts',/\bnuts?\b|walnut|pecan|almond|hazelnut|pistach|\w*noten\b|amandel/i,120,1],
['pumpkin','pumpkin',/pumpkin|pompoen/i,240],
['carrot','carrots',/carrot|wortel/i,110,1],
['cinnamon','cinnamon',/cinnamon|kaneel|speculaas/i,0,1],
['salt','salt',/\bsalt\b|\bzout\b/i,0],
['water','water',/\bwater\b/i,'ml']
].map(([key,label,re,d,p])=>({key,label,re,d,p:!!p}));
const ALWAYS=new Set(['salt','water']);

// amounts are for `per` grams (or one egg / one teaspoon) of the original ingredient
const SWAPS={
butter:{per:100,o:[['oil',80,'g','Neutral oil. Moist and soft, but it can\'t be creamed, so skip it for cookies that need structure.'],['applesauce',80,'g','Lighter cakes and muffins. Bake a few minutes less.'],['plant-based block butter',100,'g','Closest match, dairy-free if the label says so. Use the block kind, not the soft tub.']]},
egg:{per:1,o:[['unsweetened applesauce',60,'g','Good in muffins, brownies and quick breads.'],['ripe banana, mashed',60,'g','Adds banana flavour. Good in pancakes and loaves.'],['ground flaxseed + {45 ml} water',7,'g','Stir and rest 10 minutes until jelly-like. Good in cookies.']]},
buttermilk:{per:100,o:[['milk + {1 tsp} lemon juice',100,'ml','Stir and leave for 10 minutes until it thickens slightly.'],['plain yogurt, thinned with a little milk',100,'g','Same tang, same softness.']]},
milk:{per:100,o:[['oat or soy drink',100,'ml','Works in almost everything.'],['water + a small knob of butter',100,'ml','Fine in bread and simple cakes.']]},
cream:{per:100,o:[['full-fat coconut milk, chilled',100,'ml','Whips if it is really cold. Tastes of coconut.'],['milk + {25 g} melted butter',75,'ml','For baking only. It won\'t whip.']]},
sugar:{per:100,o:[['light brown sugar',100,'g','Moister, with a hint of caramel.'],['honey',75,'g','Use a little less of the other liquid and bake 10 °C cooler.']]},
brownsugar:{per:100,o:[['white sugar + {1 tbsp} syrup or treacle',95,'g','Rub the syrup into the sugar with your fingers.'],['coconut sugar',100,'g','A little drier, deeper flavour.']]},
flour:{per:100,o:[['self-raising flour',100,'g','Leave out the baking powder in the recipe. Not for yeast bread.'],['gluten-free flour blend',100,'g','Choose one with xanthan gum. Rest the batter 20 minutes. Not for yeast bread.'],['half flour, half fine wholemeal',100,'g','Nuttier. Add a splash more liquid.']]},
selfraising:{per:100,o:[['plain flour + {1 tsp} baking powder',100,'g','Whisk together well before using.']]},
bakingpowder:{per:1,o:[['baking soda + {0.5 tsp} cream of tartar',.25,'tsp','Mix right before using.'],['baking soda + {0.5 tsp} lemon juice or vinegar',.25,'tsp','Add the acid to the wet ingredients.']]},
bakingsoda:{per:1,o:[['baking powder',3,'tsp','Works, though the result browns less.']]},
creamcheese:{per:100,o:[['mascarpone',100,'g','Richer and less tangy. Add a squeeze of lemon.'],['thick strained yogurt',100,'g','Lighter. Best for fillings, not for frosting.']]},
yogurt:{per:100,o:[['sour cream',100,'g','Straight swap.'],['buttermilk',90,'ml','Thinner, so use slightly less.']]},
chocolate:{per:100,o:[['cocoa + {45 g} butter',45,'g','For melted chocolate. Add a little sugar if it was sweet chocolate.']]},
cocoa:{per:100,o:[['melted dark chocolate',200,'g','Use a little less butter and sugar to balance it.']]},
almondflour:{per:100,o:[['ground hazelnuts',100,'g','Also a nut.'],['ground sunflower seeds',100,'g','Nut-free. May turn greenish with baking soda, which is harmless.']]},
cornstarch:{per:100,o:[['plain flour',200,'g','For thickening fillings. Cook it a little longer.'],['potato starch',100,'g','Straight swap.']]},
yeast:{per:1,o:[['fresh yeast',3,'x','Use three times the weight of dried yeast. Crumble it into the liquid.']]},
honey:{per:100,o:[['maple syrup',100,'g','Slightly thinner.'],['sugar + {1 tbsp} water',85,'g','Loses some moisture and chew.']]},
nuts:{per:100,o:[['pumpkin or sunflower seeds',100,'g','Nut-free crunch.'],['rolled oats, toasted',70,'g','Softer, still nutty in taste.']]},
gelatine:{per:1,o:[['agar powder',.4,'x','Has to boil for 2 minutes and sets firmer and shorter. Not for mousses or mirror glaze.']]},
raisins:{per:100,o:[['chopped dried apricots or dates',100,'g','Straight swap.']]}
};

const OLD={"s-banana":528,"s-appeltaart":828,"s-cookies":541,"s-brownies":432,"s-boterkoek":447,"s-lemon":511,"s-rolls":652,"s-cupcakes":437,"s-bread":578,"s-scones":445};
const FIXES=[
['Macarons have no feet, or crack',['The skin wasn\'t dry. Rest them until a finger comes away clean.','The meringue was under-whipped, or the batter not deflated enough. It should fall in a ribbon that sinks back in about 20 seconds.','Too much heat from above. Drop 10 °C and move one shelf lower.'],'Cracked shells still taste right. Crush them into a crunchy layer for an entremets.'],
['Macarons are hollow',['Over-whipped meringue or an oven that is too hot, so the shell sets before the inside.','Under-baked. The shell should not slide on its foot when you nudge it.'],'Fill them and leave them in the fridge for 24 hours. The filling softens and closes much of the gap.'],
['Croissants leak butter',['Proofed too warm. Stay under 27 °C, below the point where butter melts.','Under-proofed. They should wobble like jelly when you shake the tray.','The layers tore while rolling. Rest the dough as soon as it resists.'],'Leave them on the tray for 5 minutes, so they take some of the butter back up.'],
['Croissants are bready inside',['The butter was too soft and merged with the dough. Dough and butter should bend equally, with butter at 12–14 °C.','Too many folds. 27 layers is plenty, more gets lost.'],'Turn them into almond croissants: syrup, frangipane, and back in the oven.'],
['Ganache split',['It got too hot, or there is too little liquid for the cocoa butter.'],'Bring it to about 40 °C and blend in warm milk or cream, a teaspoon at a time, with a stick blender.'],
['Meringue buttercream curdled or is soupy',['Curdled means too cold, soupy means too warm. The aim is 21–23 °C.'],'Curdled: warm a few spoonfuls until melted and whip them back in. Soupy: chill the bowl for 20 minutes, then whip.'],
['Choux collapsed',['Opened too early or not dried out. The sides should be golden too, not only the top.','Too much egg. Stop when the paste falls from the spatula in a V.'],'Pierce the base and dry at 150 °C for 10 minutes. This works while they are still warm.'],
['Curd or custard went grainy',['It passed 85 °C and the egg began to scramble.'],'Take it off the heat, blend it at once and pass it through a fine sieve.'],
['Sourdough crumb is gummy',['Cut too soon, or not baked through. Aim for 96–98 °C in the middle.','Under-fermented. The dough should have risen by about half to three quarters, with bubbles at the sides.'],'Put the loaf back at 180 °C for 10 minutes, straight on the rack.'],
['Chocolate has streaks or stays dull',['Out of temper. It got above the working temperature or was not seeded enough.'],'Melt it again and temper from the start. Nothing is lost, as long as no water got in.'],
['Mirror glaze has bubbles or runs off',['Blended with air. Keep the blender head under the surface and rest the glaze overnight.','Poured too warm. Use it at 32–35 °C on a cake straight from the freezer.'],'Sieve it, warm it gently to 40 °C and let it come back down to 32–35 °C.']
];
const TEMPS=[
['Tempering chocolate',[['Dark','melt 45–50, cool 27–28, work 31–32 °C'],['Milk','melt 40–45, cool 26–27, work 29–30 °C'],['White','melt 40–45, cool 25–26, work 28–29 °C']]],
['Cooking sugar',[['Soft ball','112–116 °C, fudge'],['Firm ball','118–121 °C, Italian meringue, soft caramels'],['Hard ball','121–130 °C, nougat'],['Soft crack','132–143 °C, toffee'],['Hard crack','146–154 °C, pulled sugar, brittle'],['Caramel','160–177 °C, light to dark']]],
['Eggs and custard',[['Crème anglaise, curd','82–84 °C'],['Swiss meringue base','71 °C'],['Baked custard tart','70 °C in the middle'],['Baked cheesecake','65–70 °C in the middle']]],
['Done in the middle',[['Lean bread, sourdough','96–98 °C'],['Brioche, enriched dough','88–92 °C'],['Butter cakes','96–99 °C']]]
];
// chocolate : cream
const GANACHE={dark:{glaze:1,filling:2,whipped:.5},milk:{glaze:1.5,filling:2.5,whipped:.7},white:{glaze:2,filling:3,whipped:.8}};

// Cake designer. Bases and fillings: amounts for one layer in a 20 cm round. Covers: a 20 cm cake, 10 cm high.
const PARTS={
base:{
genoise:{name:'Genoise',col:'#F3CF7E',tip:'Light and elastic. Takes syrup well.',ing:[[100,'whole egg'],[60,'sugar'],[60,'flour'],[20,'butter, melted']],steps:['Whisk the egg and sugar over warm water to 45 °C, then whip until it holds a ribbon.','Fold in the sifted flour in three parts, then the butter loosened with a spoon of batter.','Divide over {n} tins, or bake as one and slice. Bake thin layers at 175 °C for 15–18 minutes.']},
butter:{name:'Butter sponge',col:'#EDB95A',tip:'Closer crumb. Carries tall cakes.',ing:[[100,'soft butter'],[100,'sugar'],[100,'whole egg'],[100,'flour'],[4,'baking powder']],steps:['Cream the butter and sugar until pale. Add the egg gradually, at room temperature.','Fold in the flour and baking powder. Divide over {n} tins and bake at 175 °C for 20–25 minutes.']},
dacquoise:{name:'Hazelnut dacquoise',col:'#C98F4E',tip:'Crisp outside, chewy inside. Contains nuts, very little flour.',ing:[[90,'egg white'],[45,'sugar'],[60,'ground hazelnuts'],[45,'icing sugar'],[15,'flour']],steps:['Whip the egg white with the sugar to a firm, glossy meringue.','Fold in the sifted ground hazelnuts, icing sugar and flour. Pipe {n} discs and bake at 170 °C for 20–22 minutes.']},
choc:{name:'Chocolate sponge',col:'#5E2A1C',tip:'Oil-based, so it stays soft straight from the fridge.',ing:[[100,'whole egg'],[100,'sugar'],[70,'flour'],[25,'cocoa'],[4,'baking powder'],[55,'neutral oil'],[60,'buttermilk']],steps:['Whisk the egg and sugar until light. Stream in the oil, then the buttermilk.','Fold in the sifted flour, cocoa and baking powder. Divide over {n} tins and bake at 175 °C for 20–25 minutes.']}},
fill:{
curd:{name:'Lemon curd',col:'#FFD84A',tip:'Sharp. Cuts through butter and meringue.',ing:[[65,'lemon juice'],[70,'sugar'],[75,'whole egg'],[50,'cold butter, cubed']],steps:['Cook the lemon juice, sugar and egg to 82 °C, stirring all the time. Sieve, cool to 45 °C and blend in the butter. Chill for 2 hours.']},
raspberry:{name:'Raspberry insert',col:'#E8294A',tip:'Clean fruit, sliceable. Freeze it to handle it easily.',ing:[[200,'raspberry purée'],[35,'sugar'],[4,'gelatine, soaked in cold water']],steps:['Warm a third of the purée with the sugar to 60 °C and melt in the gelatine. Stir in the rest, pour into a lined ring and freeze for 2 hours.']},
diplomat:{name:'Crème diplomate',col:'#FFF1CC',tip:'Pastry cream lightened with whipped cream.',ing:[[125,'milk'],[20,'egg yolk'],[30,'sugar'],[12,'cornflour'],[2,'gelatine, soaked in cold water'],[75,'whipping cream']],steps:['Boil the milk, yolk, sugar and cornflour into a pastry cream and melt in the gelatine. Chill, beat smooth and fold in the whipped cream.']},
ganache:{name:'Dark ganache',col:'#3B150E',tip:'Equal parts chocolate and cream. Sets firm but cuts cleanly.',ing:[[110,'dark chocolate'],[110,'whipping cream']],steps:['Pour the hot cream over the chocolate, wait a minute and blend smooth. Leave to set at room temperature for 2 hours.']},
praline:{name:'Praline mousseline',col:'#D9A15C',tip:'The Paris-Brest filling. Contains nuts.',ing:[[120,'milk'],[20,'egg yolk'],[25,'sugar'],[10,'cornflour'],[60,'hazelnut praline paste'],[60,'soft butter']],steps:['Boil the milk, yolk, sugar and cornflour into a pastry cream. Cool to 20 °C, then whip in the praline paste and butter until light.']}},
cover:{
smbc:{name:'Swiss meringue buttercream',col:'#FFFFFF',tip:'Silky, stable and not too sweet.',ing:[[100,'egg white'],[180,'sugar'],[270,'soft butter']],steps:['Whisk the egg white and sugar over warm water to 71 °C. Whip until cool and stiff, then beat in the butter bit by bit.'],put:'Crumb-coat, chill for 30 minutes, then apply the final coat.'},
mirror:{name:'Mirror glaze',col:'#C4122F',tip:'For a frozen, perfectly smooth cake.',ing:[[75,'water'],[150,'sugar'],[150,'glucose syrup'],[100,'condensed milk'],[150,'white chocolate'],[10,'gelatine, soaked in cold water']],steps:['Boil the water, sugar and glucose to 103 °C. Off the heat, stir in the condensed milk and gelatine. Pour over the chocolate, colour it and blend without air. Rest in the fridge overnight.'],put:'Freeze the cake for 6 hours. Pour the glaze over at 32–35 °C.'},
ganache:{name:'Ganache coat',col:'#4A1B12',tip:'Sharp edges, deep flavour.',ing:[[250,'dark chocolate'],[250,'whipping cream']],steps:['Pour the hot cream over the chocolate and blend. Leave for 3 hours, until spreadable.'],put:'Coat in two layers, with 20 minutes in the fridge in between.'},
mascarpone:{name:'Mascarpone cream',col:'#FFF6E6',tip:'Light and fresh. Best on the day.',ing:[[250,'mascarpone'],[250,'whipping cream'],[40,'icing sugar']],steps:['Whip the cold mascarpone, cream and icing sugar to firm peaks. Stop early, because spreading works it further.'],put:'Coat straight away and chill for 1 hour.'},
none:{name:'Nothing, leave it naked',col:null,tip:'Show the layers.',ing:[],steps:[],put:'Trim the sides so the layers show.'}}
};

const STARTERS=[
{id:'x-croissant',title:'Croissants',art:'croissant',makes:'12 croissants',ing:['Détrempe:','500 g strong white flour','60 g sugar','10 g salt','8 g instant yeast','140 g cold water','140 g cold milk','40 g soft butter','Lamination:','280 g butter, 82% fat or higher','Egg wash:','1 egg'],steps:['Détrempe: Mix the flour, sugar, salt, yeast, water, milk and butter for 5 minutes, until smooth but not fully developed. Leave for 1 hour, flatten and chill overnight.','Lamination: Beat the butter into an 18 cm square at 12–14 °C. Roll the dough to 18 × 36 cm and lock the butter in.','Roll to 20 × 60 cm and give one double fold. Chill for 45 minutes.','Turn 90 degrees, roll out again and give one single fold. Chill for 1 hour.','Roll to 25 × 55 cm, about 4 mm thick. Cut 12 triangles with a 9 cm base and roll them up without pressing.','Proof at 24–26 °C for 2–2½ hours, until they wobble.','Egg wash: Brush with the beaten egg, keeping off the cut layers. Bake at 200 °C for 10 minutes, then at 180 °C for 10–12 minutes.']},
{id:'x-sourdough',title:'Country sourdough',art:'bread',makes:'1 large loaf',ing:['450 g strong white flour','50 g wholemeal flour','360 g water','100 g active starter, 100% hydration','10 g salt'],steps:['Mix both flours with the water. Autolyse for 45 minutes.','Work in the starter, then the salt.','Bulk ferment at 24–25 °C for 4–5 hours, with a set of folds every 30 minutes for the first 2 hours. Go by the volume: up by half to three quarters.','Preshape and rest for 20 minutes. Shape tightly and place in a banneton.','Cold proof in the fridge for 12–16 hours.','Heat a cast-iron pot to 250 °C for 45 minutes. Score and bake with the lid on for 20 minutes.','Take the lid off and bake at 230 °C for 20–25 minutes, to 96–98 °C inside. Cool for 2 hours before cutting.']},
{id:'x-macaron',title:'Macarons with dark ganache',art:'macaron',makes:'about 24',ing:['Shells:','100 g egg white, at room temperature','100 g sugar','125 g ground almonds','125 g icing sugar','Ganache:','120 g dark chocolate','120 g whipping cream','20 g butter'],steps:['Shells: Blitz and sift the ground almonds with the icing sugar.','Shells: Whip the egg white, adding the sugar in three parts, to a stiff, glossy meringue.','Fold until the batter falls in a ribbon that sinks back in about 20 seconds.','Pipe 3.5 cm rounds and knock the tray hard. Dry for 30–45 minutes, until a skin forms.','Bake at 150 °C for 14–16 minutes. Cool on the tray.','Ganache: Pour the hot cream over the chocolate, blend, then blend in the butter at 40 °C. Set for 1 hour.','Pipe, close and mature in the fridge overnight.']},
{id:'x-brioche',title:'Brioche Nanterre',art:'loaf',makes:'2 loaves',ing:['500 g strong white flour','60 g sugar','10 g salt','8 g instant yeast','250 g whole egg, cold','60 g cold milk','250 g butter, pliable','1 egg yolk, to glaze'],steps:['Knead the flour, sugar, salt, yeast, whole egg and milk for 10 minutes, until the dough clears the bowl.','Add the butter in five parts. Knead for 15 minutes more, to a full windowpane. Keep the dough under 26 °C.','Leave for 1 hour, knock back and chill overnight.','Divide into 16 balls and set 8 in each 25 cm loaf tin, in two rows.','Proof at 26 °C for 2–3 hours, until they reach the rim.','Glaze with the yolk. Bake at 175 °C for 30–35 minutes, to 90 °C inside.']},
{id:'x-citron',title:'Tarte au citron',art:'tart',makes:'10 slices',tin:{s:'round',a:24},ing:['Pâte sucrée:','120 g cold butter','80 g icing sugar','200 g flour','30 g ground almonds','1 pinch salt','50 g whole egg','Filling:','250 g whole egg','180 g sugar','150 ml lemon juice','2 lemons, zest only','150 ml whipping cream'],steps:['Pâte sucrée: Rub the butter into the flour, icing sugar, ground almonds and salt. Bring together with the egg. Chill for 1 hour.','Roll to 3 mm, line the ring and freeze for 30 minutes.','Blind bake at 165 °C for 25 minutes. Take out the weights and bake for 10 minutes more, until evenly golden.','Filling: Stir the egg, sugar, lemon juice and zest without whipping in air. Stir in the cream, sieve and skim.','Pour into the warm case. Bake at 125 °C for 25–30 minutes, to 70 °C in the middle. It should still tremble.','Cool for 2 hours before cutting.']},
{id:'x-parisbrest',title:'Paris-Brest',art:'ring',makes:'8 portions',ing:['Choux:','65 g water','65 g milk','60 g butter','2 g salt','75 g strong white flour','125 g whole egg','30 g flaked almonds','Mousseline:','350 g milk','70 g egg yolk','70 g sugar','30 g cornflour','150 g hazelnut praline paste','150 g soft butter'],steps:['Choux: Boil the water, milk, butter and salt. Add the flour and dry the paste over the heat for 2 minutes.','Choux: Cool to 60 °C, then beat in the egg until it falls from the spatula in a V.','Pipe two 18 cm rings side by side and a third on top. Scatter with the almonds.','Bake at 180 °C for 40–45 minutes, without opening, until the sides are golden as well.','Mousseline: Boil the milk, yolk, sugar and cornflour into a pastry cream. Cool to 20 °C.','Mousseline: Whip the praline paste and butter into the pastry cream until light.','Split the ring, pipe the cream in generous waves and chill for 1 hour.']},
{id:'s-appeltaart',title:'Dutch apple pie',art:'pie',mins:110,makes:'12 slices',tin:{s:'round',a:24},ing:['Crust:','300 g flour','200 g cold butter, cubed','150 g light brown sugar','1 egg','1 tsp baking powder','1 pinch salt','Filling:','1 kg firm, tart apples','75 g raisins','50 g sugar','2 tsp cinnamon','2 tbsp cornflour'],steps:['Rub the flour, butter, brown sugar, baking powder and salt together until crumbly. Add most of the beaten egg and press into a dough. Chill for 30 minutes.','Heat the oven to 175 °C. Peel the apples and cut them into chunks. Toss with the raisins, sugar, cinnamon and cornflour.','Grease the springform tin. Press two thirds of the dough over the base and up the sides.','Fill with the apples. Roll the rest of the dough into strips and lay them in a lattice. Brush with the leftover egg.','Bake for 60 minutes, until deep golden.','Cool completely in the tin before you open it, at least 2 hours, so the slices hold their shape.']},
{id:'s-boterkoek',title:'Boterkoek',art:'butter',mins:45,makes:'12 pieces',tin:{s:'round',a:24},ing:['250 g cold butter, cubed','250 g flour','200 g sugar','1 egg, beaten','1 lemon, zest only','1 pinch salt'],steps:['Heat the oven to 180 °C. Grease the tin.','Knead the butter, flour, sugar, lemon zest, salt and half of the egg into a smooth dough.','Press it flat into the tin. Brush with the rest of the egg and draw a diamond pattern with a fork.','Bake for 25–28 minutes, until the edge is golden. The middle stays soft.','Cool in the tin. It firms up as it cools.']}
];
