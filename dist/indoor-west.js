// Each wing uses local ground coordinates. Keep the midlines free for door approaches.
const wing=(name,material,accent,goods,features)=>({name,material,accent,goods,features});
const look=(id,x,y,label,text)=>({id,x,y,label,text,action:'inspect'});
const switchAt=(id,x,y,label,text,textOff)=>({id,x,y,label,text,textOff,action:'toggle'});
const seat=(id,x,y,label)=>({id,x,y,label,action:'sit'});

export const westWings={
  home:[
    wing('Family kitchen','tile','#a57757',[
      ['kitchen',.45,.42,1.47,3.45],['pantry',2.24,.52,3.45,1.15],['washstand',8.37,.48,2.7,1.21],
      ['readingTable',2.06,6.02,3,1.71],['chair',.45,6.8,1.32,1.37,'kitchen-chair'],['stool',3.2,8.63,1,.82],
      ['plant',10.42,7.22,.74,.8],['cupBoard',8.14,8.05,2.75,.91]
    ],[seat('kitchen-chair',1.1,8.69,'Sit at the kitchen table'),look('family-recipe',3.61,8.26,'Read the recipe book','A ring of tea stains surrounds the recipe for pear cake. Someone pencilled “a little more ginger” beside the margin.')]),
    wing('Laundry & bath','mosaic','#658e8b',[
      ['enamelBath',.59,.63,3.31,1.47],['washstand',7.7,.45,2.28,1.35],['privacyScreen',10.5,.52,.63,2.9],
      ['laundryDrum',.54,6.5,1.71,1.45,'washer'],['hamper',2.76,7.08,.8,.74],['linenCabinet',7.69,6.86,2.46,1.18],['stool',10.44,8.37,.96,.84]
    ],[switchAt('washer',1.48,8.52,'Run the washing machine','A damp tea towel turns against the round glass. The little pilot light is amber.','The drum coasts to a stop.'),look('linen',8.9,8.49,'Inspect the linen press','Lavender paper separates the towels. The striped pair still carries a stitched laundry mark.')]),
    wing('Sewing studio','planks','#97715f',[
      ['sewingDesk',.65,.66,3.13,1.55,'sewing-light'],['flowerWire',7.32,.47,3.66,1.25],['needleBasket',9.85,2.1,.9,.65],
      ['librarySide',.5,6.46,1.05,2.72],['floralBench',7.26,6.67,3.35,1.5],['stool',2.49,8.02,.95,.86],['hamper',10.62,8.42,.79,.72]
    ],[switchAt('sewing-light',2.13,2.74,'Switch the sewing light','A small shade lights a half-finished sleeve under the presser foot.','The sewing table returns to daylight.'),look('patterns',8.85,8.68,'Read the pattern pieces','Tissue shapes are pinned in pairs. A chalk arrow follows the grain of the cloth.')])
  ],
  workshop:[
    wing('Test laboratory','slate','#69857c',[
      ['testBench',.47,.47,3.8,1.59,'test-current'],['cabinet',7.58,.51,2.45,1.33],['rolledCords',10.47,.77,.9,.82],
      ['rack',.63,6.37,1.04,2.93],['viseCart',2.58,7.1,1.57,1.06],['workbench',6.43,7.21,5.09,1.68],['stool',9.67,2.52,.86,.82]
    ],[switchAt('test-current',2.28,2.67,'Power the meter bench','A green trace climbs the oscilloscope and a brass meter needle lifts.','The meters return to zero.'),look('jaw-liners',3.3,8.67,'Inspect the test jig','Copper pads keep the little motor steady as it turns between the jaws.')]),
    wing('Parts storeroom','planks','#8d8968',[
      ['rack',.54,.53,1.05,3.44],['pigeonholes',2.11,.53,3.18,1.18],['seedDrawers',8.22,.62,1.43,2.77],
      ['parcelStack',10.01,1.56,1.42,1.14],['partsBin',1.38,7.25,2,.93],['crates',3.54,8,1.51,.91],['cabinet',7.37,6.62,2.46,1.35],['rolledCords',10.39,7.72,.9,.82]
    ],[look('resistors',3.75,2.26,'Read the resistor chart','The paper dividers step from tiny cream resistors to large varnished coils.'),look('bushings',2.26,8.72,'Inspect the bronze bushings','An oily pencilled diagram gives the bore of each sleeve.')]),
    wing('Dispatch bay','brick','#a37657',[
      ['sortingTable',.55,.64,3.71,1.57],['parcelStack',4.51,.55,1.04,1.1],['luggageCart',7.81,.85,2.68,1.34],
      ['crates',.55,6.6,1.59,1.04],['mailSacks',2.46,7.08,1.41,1.65],['scaleDesk',7.71,6.46,3.43,1.39,'dispatch-scale'],['bootTray',9.15,8.6,1.21,.62]
    ],[switchAt('dispatch-scale',9.0,8.31,'Test the dispatch scale','The needle swings when the check weight touches the pan.','The empty pan rises again.'),look('dispatch-slip',2.32,2.75,'Read a dispatch slip','All three repaired lamps are going to the library. Each cord is coiled separately.')])
  ],
  reading:[
    wing('Periodicals gallery','carpet','#a06c59',[
      ['library',.52,.44,3.58,1.11],['lowMagazines',4.35,.89,1.05,.77],['mapStand',8.21,.89,1.53,.96],
      ['chair',1.35,6.43,1.4,1.44,'papers-chair'],['lowTeaTable',3.22,7.0,1.58,.88],['readingTable',7.66,6.64,3,1.72],['bookBin',10.9,8.72,.83,.7]
    ],[seat('papers-chair',2.04,8.41,'Sit with the periodicals'),look('archived-news',9.14,8.91,'Read the bound newspaper','An old photograph shows the bandstand on its first summer afternoon.')]),
    wing('Map archives','planks','#718979',[
      ['flatFile',.53,.52,3.48,1.27],['library',7.62,.51,3.38,1.07],['bookBin',10.29,2.14,.96,.72],
      ['chartTable',.72,6.6,3.63,1.69],['parcelStack',4.56,8.25,.9,.86],['mapStand',8.34,6.87,1.46,.94],['cart',9.94,8.23,1.55,.93]
    ],[look('survey-sheets',2.2,2.32,'Inspect the survey drawers','Each linen sheet carries the surveyor’s date and the height of the tide.'),look('watercourse',2.51,8.82,'Trace the old stream','The canal straightened a stream that once ran beneath three present-day streets.')]),
    wing('Bookbindery','tile','#a47156',[
      ['bookPress',.65,.53,2.83,1.39,'book-press'],['shelf',8.09,.51,2.36,.85],['cart',9.67,2.15,1.67,1.04],
      ['floralBench',1.1,6.74,3.49,1.58],['bookBin',.41,8.76,.9,.72],['library',7.71,7.03,3.31,.98],['stool',10.53,8.47,.9,.78]
    ],[switchAt('book-press',2.15,2.49,'Turn the book press','The heavy screw presses a newly glued spine between two clean boards.','The pressure eases and the top board lifts.'),look('binding-cloth',2.88,8.82,'Inspect the binding cloth','Lengths of green buckram lie under a brass ruler. Offcuts become book corners.')])
  ],
  bakery:[
    wing('Lamination kitchen','tile','#ad7758',[
      ['doughBench',.64,.64,3.72,1.66],['bakeryMixer',8.06,.71,2.39,1.6,'mixer'],
      ['proofRack',10.49,2.53,1.19,1.05],['flourSacks',.6,7.08,1.4,1.31],['washstand',2.62,7.15,2.18,1.36],['breadTray',7.22,6.83,1.32,1.08],['pantry',8.58,8.16,2.86,1.06]
    ],[look('folds',2.39,2.83,'Read the lamination chart','Three turns, then a cold rest. A square of butter waits on the marble.'),switchAt('mixer',9.22,2.85,'Start the dough mixer','The hook turns in the stainless bowl and folds the dough beneath it.','The mixer stops with the hook resting against the bowl.')]),
    wing('Flour store','brick','#aa8d62',[
      ['flourSacks',.55,.56,1.67,1.57],['flourSacks',2.64,1.01,1.4,1.4],['pantry',7.17,.46,3.88,1.13],
      ['crateBins',.62,7.26,2.75,1.41],['parcelStack',3.91,7.79,1.15,.99],['scaleDesk',7.71,6.56,3.22,1.31,'flour-scale'],['baskets',10.24,8.32,1.14,.86]
    ],[look('grain-lots',1.45,2.7,'Read the flour sack marks','The dark rye comes from the hill mill. Its stamp is purple instead of red.'),switchAt('flour-scale',9.29,8.42,'Test the flour scale','An iron weight tips the scale’s left pan.','The baker’s scale settles at zero.')]),
    wing('Cooling & packing','planks','#988864',[
      ['proofRack',.52,.59,1.89,1.16],['proofRack',3.06,.66,1.84,1.19],['breadCase',7.33,.48,3.85,1.43],
      ['sortingTable',.68,6.69,3.93,1.7],['breadTray',7.16,6.75,1.31,1.1],['baskets',9.07,7.29,1.64,1.07],['parcelStack',10.1,8.51,1.34,.93]
    ],[look('cooling-loaves',1.51,2.27,'Inspect the cooling racks','Three rows of crusty loaves cool on wire trays. The bottom row has stopped crackling.'),look('bread-orders',2.62,8.91,'Read the delivery order','The café takes twelve rolls and a rye loaf before the first pot of coffee.')])
  ],
  florist:[
    wing('Wedding workroom','planks','#9c7985',[
      ['floralBench',.62,.58,3.59,1.61],['flowerWire',7.31,.49,3.76,1.26],['bouquets',10.25,2.27,1.35,1.14],
      ['flowerBuckets',.58,6.55,2.02,1.21],['needleBasket',3.51,7.51,.94,.69],['sewingDesk',7.58,6.88,3.15,1.57,'ribbon-light'],['stool',10.68,8.74,.85,.78]
    ],[look('wedding-card',2.44,2.73,'Read the wedding order','Cream flowers for the hall and small blue posies for the tables. Each has a ribbon sample.'),switchAt('ribbon-light',9.17,8.96,'Switch the ribbon-table lamp','The lamp picks out the blue stitch on the ribbon ends.','The lamp clicks off.')]),
    wing('Propagation room','greenhouse','#678e75',[
      ['specimens',.55,.58,2.21,1.47],['orchids',7.38,.52,3.47,1.49],['clayPots',10.58,2.26,1.13,1.1],
      ['potting',.55,6.61,4.13,1.51],['waterTank',7.45,6.7,2.32,1.69,'propagation-mist'],['ferns',10.1,7.71,1.34,1.61],['stool',3.72,8.72,.88,.8]
    ],[look('cuttings',1.63,2.56,'Read the cuttings labels','A note asks for a little shade until the first roots reach the glass.'),switchAt('propagation-mist',8.59,8.91,'Mist the propagation trays','A soft spray hangs above the young cuttings.','The spray stops and droplets settle on the tray.')]),
    wing('Vase store','mosaic','#718f88',[
      ['linenCabinet',.68,.61,2.65,1.14],['flowerBuckets',7.5,.66,2.49,1.22],['clayPots',10.51,.82,1.11,1.08],
      ['washstand',.66,6.61,2.27,1.35],['crateBins',3.27,7.36,2.06,1.30],['pantry',7.48,6.89,3.62,1.11],['baskets',10.17,8.51,1.19,.89]
    ],[look('vase-loans',2.0,2.29,'Read the vase-loan ledger','Borrowed vases have little ink drawings beside their names so they can find the right shelf.'),look('wash-basin',1.79,8.49,'Inspect the vase wash','A long narrow brush and lemon soap rest beside the tiled basin.')])
  ],
  clinic:[
    wing('Consulting room','planks','#849b87',[
      ['clinicDesk',.65,.65,3.24,1.58],['medicine',7.69,.52,3.12,1.23],['plant',10.71,2.49,.77,.81],
      ['examCot',.8,6.25,2.12,3.24,'consultation-light'],['privacyScreen',3.36,6.62,.69,2.74],['chair',8.1,6.66,1.4,1.43,'consult-chair'],['lowMagazines',10.17,7.51,1.15,.78]
    ],[switchAt('consultation-light',3.39,6.01,'Switch the consulting lamp','A bright circle falls across the fresh sheet.','The consulting lamp clicks off.'),seat('consult-chair',8.8,8.59,'Sit in the consulting room')]),
    wing('Sterilising room','tile','#7a9b92',[
      ['autoclave',.72,.62,2.82,1.55,'steriliser'],['washstand',7.38,.59,2.33,1.36],['medicalCart',10.11,2.03,1.36,1.16],
      ['medicine',.7,6.8,3.22,1.23],['linenCabinet',7.58,6.75,2.52,1.19],['hamper',10.54,7.76,.77,.77],['stool',3.92,8.32,.9,.84]
    ],[switchAt('steriliser',2.11,2.71,'Switch the steriliser indicator','The test indicator glows and the gauge needle rises.','The indicator goes dark.'),look('sealed-trays',2.29,8.57,'Read the instrument labels','Each sealed pack is dated and initialled. Clean trays rest behind glass.')]),
    wing('Staff break room','carpet','#ab8469',[
      ['kitchen',.53,.48,1.43,3.42],['cupBoard',2.34,.56,3.07,.91],['portableRadio',8.26,.81,1.14,.77],
      ['couch',.66,6.61,2.39,1.49,'staff-sofa'],['lowTeaTable',3.53,7.1,1.57,.87],['linenCabinet',7.55,6.82,2.42,1.15],['plant',10.52,8.09,.78,.82]
    ],[seat('staff-sofa',1.88,8.61,'Sit on the staff sofa'),look('broadcast-times',8.84,2.12,'Read the radio schedule','Someone circled the lunchtime piano recital and pinned the card under the radio.')])
  ]
};
