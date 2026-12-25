'use strict';
// key, label, pattern (English + Dutch), grams per US cup ('ml' = keep as a liquid), shown in the "what I have" list
const ING=[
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
raisins:{per:100,o:[['chopped dried apricots or dates',100,'g','Straight swap.']]}
};

const FIXES=[
['It sank in the middle',['Not baked long enough. A skewer in the centre should come out clean or with a few dry crumbs.','The oven door opened too early. Wait until three quarters of the time has passed.','Too much baking powder or soda. Level the spoon with a knife.'],'Still warm and wet inside? Cover with foil and bake 10 minutes more. Already cold? Cut out the centre and fill it with cream and fruit.'],
['It is dry',['Baked too long, or the oven runs hot. An oven thermometer costs little and tells you for sure.','Too much flour. Weigh it instead of using cups.'],'Brush with warm sugar syrup (equal parts sugar and water) and leave it an hour.'],
['The top cracked or domed',['The oven was too hot, so the crust set before the middle rose. Go 10–20 °C lower.','The tin is a bit small for the batter.'],'Slice off the dome and turn the cake upside down. The base is now your flat top. In a loaf cake, a crack is normal.'],
['The bottom is soggy',['The filling was too wet. Toss fruit with a spoon of cornflour.','The base needed a head start. Bake it empty for 10–15 minutes first.'],'Put it back on the lowest shelf for 10 minutes.'],
['Cookies spread flat',['The butter was too warm. Chill the scooped dough for 30 minutes.','The tray was still hot from the last batch.'],'While they are hot, swirl a round cutter or glass around each cookie to pull it back into shape.'],
['Bread is dense',['It needed more rising time. Dough should look puffy, and a gentle poke should spring back slowly.','The yeast was old, or the liquid was too hot. Aim for lukewarm.'],'Slice it thin and toast it. Next time go by how the dough looks, not by the clock.'],
['It stuck to the tin',['The tin needed butter and baking paper.','It came out too early or too late. Ten minutes of cooling is about right.'],'Lay a hot, damp towel around the tin for a few minutes, loosen the edge with a thin knife, then try again.'],
['Browning too fast',['It sits too high in the oven, or the fan setting is on. For fan ovens, use 20 °C less.'],'Lay foil loosely over the top and keep baking.'],
['The batter curdled',['The eggs were cold. Let them come to room temperature.','They went in too quickly. Add one at a time.'],'Whisk in a spoon of the recipe\'s flour. It will still bake well.'],
['Buttercream is runny',['The butter was too soft or the kitchen is warm.'],'Chill the bowl for 15 minutes and whip again. Too stiff? Add milk a teaspoon at a time.']
];

const STARTERS=[
{id:'s-banana',title:'Banana bread',art:'loaf',mins:70,makes:'10 slices',tin:{s:'rect',a:25,b:11},ing:['3 ripe bananas (300 g)','2 eggs','100 g butter, melted','120 g light brown sugar','200 g flour','2 tsp baking powder','1/2 tsp cinnamon','1 pinch salt'],steps:['Heat the oven to 175 °C. Line the loaf tin with baking paper.','Mash the bananas with a fork. Whisk in the eggs, melted butter and brown sugar.','Add the flour, baking powder, cinnamon and salt. Fold until you see no more dry flour, then stop.','Pour into the tin and bake for 50–55 minutes, until a skewer comes out clean.','Cool in the tin for 10 minutes, then lift it out by the paper.']},
{id:'s-appeltaart',title:'Dutch apple pie',art:'pie',mins:110,makes:'12 slices',tin:{s:'round',a:24},ing:['Crust:','300 g flour','200 g cold butter, cubed','150 g light brown sugar','1 egg','1 tsp baking powder','1 pinch salt','Filling:','1 kg firm, tart apples','75 g raisins','50 g sugar','2 tsp cinnamon','2 tbsp cornflour'],steps:['Rub the flour, butter, brown sugar, baking powder and salt together until crumbly. Add most of the beaten egg and press into a dough. Chill for 30 minutes.','Heat the oven to 175 °C. Peel the apples and cut them into chunks. Toss with the raisins, sugar, cinnamon and cornflour.','Grease the springform tin. Press two thirds of the dough over the base and up the sides.','Fill with the apples. Roll the rest of the dough into strips and lay them in a lattice. Brush with the leftover egg.','Bake for 60 minutes, until deep golden.','Cool completely in the tin before you open it, at least 2 hours, so the slices hold their shape.']},
{id:'s-cookies',title:'Chocolate chunk cookies',art:'cookies',mins:60,makes:'16 cookies',ing:['125 g soft butter','100 g brown sugar','75 g sugar','1 egg','1 tsp vanilla extract','190 g flour','1/2 tsp baking soda','1/2 tsp salt','150 g dark chocolate, chopped'],steps:['Beat the butter with both sugars until creamy. Beat in the egg and vanilla.','Stir in the flour, baking soda and salt, then the chocolate.','Scoop 16 balls and chill them for 30 minutes.','Heat the oven to 180 °C. Set the balls well apart on two lined trays.','Bake for 11 minutes. The edges should be set and the middles still soft.','Leave on the tray for 5 minutes to firm up.']},
{id:'s-brownies',title:'Fudgy brownies',art:'square',mins:45,makes:'16 pieces',tin:{s:'rect',a:20,b:20},ing:['175 g butter','200 g dark chocolate','250 g sugar','3 eggs','90 g flour','30 g cocoa','1 pinch salt'],steps:['Heat the oven to 175 °C. Line the tin with baking paper.','Melt the butter and chocolate together over low heat. Let it cool until just warm.','Whisk in the sugar, then the eggs one at a time, until glossy.','Fold in the flour, cocoa and salt.','Bake for 25 minutes. The middle should wobble slightly.','Cool fully in the tin before cutting.']},
{id:'s-boterkoek',title:'Boterkoek',art:'butter',mins:45,makes:'12 pieces',tin:{s:'round',a:24},ing:['250 g cold butter, cubed','250 g flour','200 g sugar','1 egg, beaten','1 lemon, zest only','1 pinch salt'],steps:['Heat the oven to 180 °C. Grease the tin.','Knead the butter, flour, sugar, lemon zest, salt and half of the egg into a smooth dough.','Press it flat into the tin. Brush with the rest of the egg and draw a diamond pattern with a fork.','Bake for 25–28 minutes, until the edge is golden. The middle stays soft.','Cool in the tin. It firms up as it cools.']},
{id:'s-lemon',title:'Lemon drizzle loaf',art:'loaf',mins:65,makes:'10 slices',tin:{s:'rect',a:25,b:11},ing:['175 g soft butter','175 g sugar','3 eggs','175 g flour','2 tsp baking powder','2 lemons, zest only','2 tbsp milk','Drizzle:','1 lemon, juice only','75 g sugar'],steps:['Heat the oven to 180 °C. Line the loaf tin with baking paper.','Beat the butter and sugar until pale. Beat in the eggs one at a time.','Fold in the flour, baking powder, lemon zest and milk.','Bake for 45–50 minutes, until a skewer comes out clean.','Stir the lemon juice and drizzle sugar together. Prick the hot cake all over and spoon it on. Cool in the tin.']},
{id:'s-rolls',title:'Cinnamon rolls',art:'rolls',mins:190,makes:'12 rolls',tin:{s:'rect',a:33,b:23},ing:['Dough:','500 g flour','7 g dried yeast','60 g sugar','1 tsp salt','250 ml lukewarm milk','1 egg','75 g soft butter','Filling:','75 g very soft butter','100 g brown sugar','1 tbsp cinnamon'],steps:['Mix the flour, yeast, sugar and salt. Add the milk, egg and dough butter. Knead for 10 minutes until smooth and stretchy.','Cover and leave somewhere warm for 90 minutes, until doubled.','Roll out to about 45 × 30 cm. Spread with the filling butter, then scatter over the brown sugar and cinnamon.','Roll up from the long side and cut into 12. Set them cut side up in the greased tin.','Cover and let rise for 45 minutes. Heat the oven to 180 °C.','Bake for 22 minutes, until golden.']},
{id:'s-cupcakes',title:'Vanilla cupcakes',art:'cupcakes',mins:40,makes:'12 cupcakes',ing:['125 g soft butter','125 g sugar','2 eggs','1 tsp vanilla extract','125 g flour','1 1/2 tsp baking powder','3 tbsp milk'],steps:['Heat the oven to 175 °C. Put 12 paper cases in a muffin tray.','Beat the butter and sugar until pale and fluffy. Beat in the eggs one at a time, then the vanilla.','Fold in the flour and baking powder, then the milk.','Spoon into the cases, about two thirds full. Bake for 18–20 minutes.','Cool on a rack before decorating.']},
{id:'s-bread',title:'Overnight crusty bread',art:'bread',mins:975,makes:'1 loaf',ing:['400 g bread flour','1 1/2 tsp salt','1/4 tsp dried yeast','320 ml water'],steps:['In the evening, stir the flour, salt, yeast and water into a shaggy, sticky dough. This takes 2 minutes.','Cover and leave at room temperature for 14 hours.','Fold the dough into a ball on a floured surface. Rest it on baking paper for 1 hour.','Put a lidded cast-iron pot in the oven and heat to 230 °C for 30 minutes.','Lower the bread into the hot pot on its paper. Bake with the lid on for 30 minutes.','Take off the lid and bake for 15 minutes more, until dark golden. Let it cool before slicing.']},
{id:'s-scones',title:'Quick scones',art:'scones',mins:30,makes:'8 scones',ing:['250 g flour','1 tbsp baking powder','40 g sugar','1 pinch salt','60 g cold butter, cubed','150 ml milk'],steps:['Heat the oven to 220 °C. Line a tray with baking paper.','Rub the butter into the flour, baking powder, sugar and salt until it looks like breadcrumbs.','Stir in the milk with a knife. Bring together quickly, without kneading.','Pat out 3 cm thick and cut 8 rounds. Brush the tops with a little milk.','Bake for 12–14 minutes, until tall and golden.']}
];
