/**
 * Where each picture of the toy sets goes on its stage, in stage px: the layers (public/lp/toys),
 * the points a badge stands at or a drawing moves to (anchors), the lines a drawing follows
 * (paths), and the ground as a CSS matrix (what lies flat on it). One constant a set, so that a
 * take only carries its own set.
 * WRITTEN BY scripts/toy-art.mjs FROM THE 3D SETS (toys/studio/scene-*.js). Never edit it by
 * hand: change the set and run the script, which redraws the pictures with it.
 */
export const ART_AGENTS = {
 "size": [752,489],
 "px": 57.85,
 "ground": [57.85,0,0,37.19,376,277.73],
 "up": [0,-44.31],
 "layers": {
  "plate": {"src":"/lp/toys/agents/plate.webp","x":19,"y":82,"w":548,"h":385},
  "ribbons": {"src":"/lp/toys/agents/ribbons.webp","x":155,"y":109,"w":343,"h":330},
  "rings": {"src":"/lp/toys/agents/rings.webp","x":428,"y":82,"w":127,"h":372},
  "agents": {"src":"/lp/toys/agents/agents.webp","x":453,"y":23,"w":136,"h":404}
 },
 "anchors": {
  "agent0": [562.26,100.02],
  "agent1": [562.26,243.17],
  "agent2": [562.26,386.32],
  "under": [156.18,365.11]
 },
 "paths": {

 }
} as const;

export const ART_BUILDS = {
 "size": [752,489],
 "px": 57.85,
 "ground": [57.85,0,0,37.18,376,346.42],
 "up": [0,-44.31],
 "layers": {
  "step0": {"src":"/lp/toys/builds/step0.webp","x":45,"y":243,"w":682,"h":156},
  "thing0": {"src":"/lp/toys/builds/thing0.webp","x":105,"y":184,"w":133,"h":109},
  "step1": {"src":"/lp/toys/builds/step1.webp","x":247,"y":191,"w":437,"h":154},
  "thing1": {"src":"/lp/toys/builds/thing1.webp","x":288,"y":172,"w":143,"h":77},
  "step2": {"src":"/lp/toys/builds/step2.webp","x":429,"y":138,"w":255,"h":155},
  "thing2": {"src":"/lp/toys/builds/thing2.webp","x":451,"y":110,"w":133,"h":82},
  "account": {"src":"/lp/toys/builds/account.webp","x":558,"y":83,"w":174,"h":128}
 },
 "anchors": {
  "left0": [46.28,372.33],
  "right0": [682.58,372.33],
  "left1": [248.74,320.04],
  "right1": [682.58,320.04],
  "left2": [430.95,267.75],
  "right2": [682.58,267.75],
  "account": [613.17,189.55],
  "lower": [613.17,241.84]
 },
 "paths": {

 }
} as const;

export const ART_DOTS = {
 "size": [752,489],
 "px": 57.85,
 "ground": [57.85,0,0,37.18,376,397.38],
 "up": [0,-44.31],
 "layers": {
  "sheet0": {"src":"/lp/toys/dots/sheet0.webp","x":247,"y":221,"w":397,"h":95},
  "found0": {"src":"/lp/toys/dots/found0.webp","x":275,"y":222,"w":156,"h":78},
  "match0": {"src":"/lp/toys/dots/match0.webp","x":460,"y":262,"w":63,"h":38},
  "dot0": {"src":"/lp/toys/dots/dot0.webp","x":479,"y":257,"w":26,"h":26},
  "line0": {"src":"/lp/toys/dots/line0.webp","x":485,"y":266,"w":13,"h":98},
  "sheet1": {"src":"/lp/toys/dots/sheet1.webp","x":247,"y":130,"w":397,"h":95},
  "found1": {"src":"/lp/toys/dots/found1.webp","x":275,"y":131,"w":341,"h":77},
  "match1": {"src":"/lp/toys/dots/match1.webp","x":460,"y":171,"w":63,"h":37},
  "dot1": {"src":"/lp/toys/dots/dot1.webp","x":479,"y":166,"w":26,"h":26},
  "line1": {"src":"/lp/toys/dots/line1.webp","x":485,"y":174,"w":13,"h":101},
  "sheet2": {"src":"/lp/toys/dots/sheet2.webp","x":247,"y":38,"w":397,"h":95},
  "found2": {"src":"/lp/toys/dots/found2.webp","x":368,"y":40,"w":248,"h":77},
  "match2": {"src":"/lp/toys/dots/match2.webp","x":460,"y":80,"w":63,"h":37},
  "dot2": {"src":"/lp/toys/dots/dot2.webp","x":479,"y":75,"w":26,"h":26},
  "line2": {"src":"/lp/toys/dots/line2.webp","x":485,"y":83,"w":13,"h":101},
  "pad": {"src":"/lp/toys/dots/pad.webp","x":412,"y":361,"w":161,"h":107},
  "dark": {"src":"/lp/toys/dots/dark.webp","x":445,"y":325,"w":147,"h":107},
  "account": {"src":"/lp/toys/dots/account.webp","x":445,"y":325,"w":147,"h":107}
 },
 "anchors": {
  "edge0": [248.74,269.76],
  "edge1": [248.74,178.47],
  "edge2": [248.74,87.19],
  "account": [413.6,410.81]
 },
 "paths": {

 }
} as const;

export const ART_ENGINE = {
 "size": [752,489],
 "px": 51.51,
 "ground": [51.51,0,0,37.05,376,251.4],
 "up": [0,-35.78],
 "layers": {
  "plate": {"src":"/lp/toys/engine/plate.webp","x":349,"y":159,"w":388,"h":238},
  "tables": {"src":"/lp/toys/engine/tables.webp","x":439,"y":220,"w":108,"h":85},
  "radar": {"src":"/lp/toys/engine/radar.webp","x":603,"y":229,"w":102,"h":77},
  "brain": {"src":"/lp/toys/engine/brain.webp","x":510,"y":123,"w":141,"h":93},
  "stand": {"src":"/lp/toys/engine/stand.webp","x":414,"y":159,"w":307,"h":184}
 },
 "anchors": {
  "front": [567.61,334.01],
  "tables": [485.19,272.57],
  "radar": [650.02,272.57],
  "radar-face": [650.02,260.04],
  "radar-edge": [686.07,260.04],
  "brain": [567.61,196.98],
  "brain-heart": [567.61,160.49]
 },
 "paths": {
  "cable": [[350.25,378.5],[357.71,378.82],[365.12,379.56],[372.51,380.43],[379.91,381.19],[387.38,381.57],[394.83,381.17],[401.92,379.52],[407.98,376.39],[413.03,372.43],[417.38,368.05],[421.2,363.42],[424.61,358.63],[427.66,353.72],[430.38,348.7],[432.77,343.6],[434.77,338.41],[436.1,333.12],[436.4,327.75],[435.97,322.38],[435.04,317.04],[433.78,311.73],[432.36,306.44],[430.96,301.16],[430.05,295.82],[429.96,290.44],[431.11,285.13]]
 }
} as const;

export const ART_JOURNEY = {
 "size": [752,489],
 "px": 51.51,
 "ground": [51.51,0,0,37.05,376,277.34],
 "up": [0,-35.78],
 "layers": {
  "plate": {"src":"/lp/toys/journey/plate.webp","x":0,"y":153,"w":752,"h":241},
  "on0": {"src":"/lp/toys/journey/on0.webp","x":89,"y":322,"w":85,"h":66},
  "on1": {"src":"/lp/toys/journey/on1.webp","x":253,"y":251,"w":86,"h":67},
  "on2": {"src":"/lp/toys/journey/on2.webp","x":418,"y":229,"w":86,"h":67},
  "on3": {"src":"/lp/toys/journey/on3.webp","x":583,"y":153,"w":85,"h":67},
  "pawn": {"src":"/lp/toys/journey/pawn.webp","x":353,"y":212,"w":76,"h":68}
 },
 "anchors": {
  "stop0": [131.34,351.15],
  "over0": [131.34,293.19],
  "stop1": [296.16,280.76],
  "over1": [296.16,222.79],
  "stop2": [460.99,258.53],
  "over2": [460.99,200.56],
  "stop3": [625.81,182.57],
  "over3": [625.81,124.61],
  "pawn": [376,264.08]
 },
 "paths": {
  "leg0": [[-9.2,357.69],[1.68,357.86],[12.49,357.99],[23.24,358.06],[33.89,358.06],[44.43,357.98],[54.84,357.8],[65.11,357.51],[75.21,357.09],[85.13,356.53],[94.85,355.81],[104.34,354.93],[113.61,353.87],[122.61,352.62],[131.34,351.15]],
  "leg1": [[131.34,351.15],[145.73,348.01],[159.35,344.08],[172.28,339.49],[184.63,334.36],[196.48,328.82],[207.93,322.99],[219.07,317],[229.99,310.96],[240.78,305],[251.55,299.25],[262.38,293.83],[273.36,288.85],[284.59,284.46],[296.16,280.76]],
  "leg2": [[296.16,280.76],[307.94,277.81],[319.71,275.52],[331.48,273.78],[343.26,272.46],[355.03,271.47],[366.8,270.68],[378.58,269.99],[390.35,269.29],[402.12,268.46],[413.89,267.39],[425.67,265.98],[437.44,264.1],[449.21,261.66],[460.99,258.53]],
  "leg3": [[460.99,258.53],[472.57,254.61],[483.83,249.96],[494.87,244.7],[505.75,238.96],[516.58,232.86],[527.43,226.53],[538.41,220.09],[549.58,213.67],[561.05,207.39],[572.9,201.38],[585.21,195.77],[598.07,190.68],[611.58,186.24],[625.81,182.57]]
 }
} as const;

export const ART_MERGE = {
 "size": [752,489],
 "px": 51.51,
 "ground": [51.51,0,0,37.05,404.33,271.78],
 "up": [0,-35.78],
 "layers": {
  "plate": {"src":"/lp/toys/merge/plate.webp","x":206,"y":133,"w":510,"h":272},
  "ghost0": {"src":"/lp/toys/merge/ghost0.webp","x":383,"y":223,"w":72,"h":64},
  "ghost1": {"src":"/lp/toys/merge/ghost1.webp","x":383,"y":223,"w":72,"h":64},
  "ghost2": {"src":"/lp/toys/merge/ghost2.webp","x":383,"y":223,"w":72,"h":64},
  "buyer": {"src":"/lp/toys/merge/buyer.webp","x":571,"y":195,"w":104,"h":92}
 },
 "anchors": {
  "pad0": [249.81,162.73],
  "head0": [249.81,101.19],
  "pad1": [249.81,264.62],
  "head1": [249.81,203.08],
  "pad2": [249.81,366.51],
  "head2": [249.81,304.97],
  "ghost": [404.33,271.78],
  "stand": [610.36,257.83],
  "stand-edge": [690.19,257.83],
  "buyer": [610.36,258.54],
  "over": [610.36,180.9]
 },
 "paths": {
  "lane0": [[249.81,161.66],[266,161.1],[282.05,159.62],[298.17,158.45],[314.39,158.75],[330.3,161.22],[345.29,165.81],[359.33,171.76],[372.75,178.38],[385.79,185.38],[398.59,192.59],[411.24,199.91],[423.85,207.27],[436.52,214.55],[449.45,221.57],[462.5,228.47],[475.21,235.73],[487.89,242.94],[501.39,249.1],[516.66,251.92],[532.4,248.53],[546.83,241.54],[561.42,234.85]],
  "lane1": [[249.81,263.55],[264.24,263.81],[278.67,264.1],[293.09,264.38],[307.53,264.64],[321.96,264.85],[336.39,264.99],[350.82,265.07],[365.26,265.12],[379.69,265.15],[394.13,265.15],[408.56,265.14],[423,265.11],[437.43,265.06],[451.87,264.99],[466.3,264.93],[480.74,264.88],[495.17,264.67],[509.57,264.09],[523.92,263.01],[538.17,261.42],[552.36,259.58],[566.58,257.83]],
  "lane2": [[249.81,365.44],[266.44,366.64],[282.92,368.83],[299.48,370.6],[316.15,370.64],[332.4,368.18],[347.63,363.41],[361.91,357.25],[375.61,350.41],[388.93,343.19],[402.03,335.73],[415,328.15],[427.95,320.54],[441.03,313.02],[454.45,305.81],[467.63,298.39],[480.47,290.67],[493.67,283.15],[508.47,277.17],[524.86,274.75],[540.85,275.99],[556.15,278.64],[571.73,280.8]]
 }
} as const;

export const ART_PING = {
 "size": [752,489],
 "px": 51.51,
 "ground": [51.51,0,0,37.05,376,266.22],
 "up": [0,-35.78],
 "layers": {
  "plate": {"src":"/lp/toys/ping/plate.webp","x":45,"y":128,"w":234,"h":277},
  "lit": {"src":"/lp/toys/ping/lit.webp","x":56,"y":133,"w":202,"h":251}
 },
 "anchors": {
  "phone": [157.1,258.9],
  "card": [172.55,175.79],
  "edge-x": [247.23,271.78],
  "edge-z": [157.1,399.61],
  "foot": [157.1,271.78]
 },
 "paths": {

 }
} as const;

export const ART_RADAR = {
 "size": [464,426],
 "px": 40.35,
 "ground": [40.35,0,0,29.02,232,236.4],
 "up": [0,-28.03],
 "layers": {
  "plate": {"src":"/lp/toys/radar/plate.webp","x":49,"y":92,"w":377,"h":275},
  "account": {"src":"/lp/toys/radar/account.webp","x":200,"y":175,"w":83,"h":66},
  "blip0": {"src":"/lp/toys/radar/blip0.webp","x":317,"y":130,"w":33,"h":26},
  "blip1": {"src":"/lp/toys/radar/blip1.webp","x":337,"y":239,"w":33,"h":26},
  "blip2": {"src":"/lp/toys/radar/blip2.webp","x":134,"y":261,"w":33,"h":26},
  "blip3": {"src":"/lp/toys/radar/blip3.webp","x":102,"y":181,"w":32,"h":27},
  "block0": {"src":"/lp/toys/radar/block0.webp","x":123,"y":130,"w":33,"h":27},
  "block1": {"src":"/lp/toys/radar/block1.webp","x":109,"y":246,"w":33,"h":27},
  "block2": {"src":"/lp/toys/radar/block2.webp","x":313,"y":255,"w":33,"h":28},
  "block3": {"src":"/lp/toys/radar/block3.webp","x":335,"y":182,"w":33,"h":27}
 },
 "anchors": {
  "centre": [232,218.74],
  "edge-x": [399.85,218.74],
  "edge-z": [232,339.48],
  "account": [232,184.55],
  "account-foot": [232,240.51],
  "blip0": [329,148.97],
  "over0": [329,128.22],
  "blip1": [349.02,257.99],
  "over1": [349.02,237.25],
  "blip2": [146.41,280.31],
  "over2": [146.41,259.57],
  "blip3": [113.6,200.64],
  "over3": [113.6,179.9],
  "block0": [135,148.97],
  "above0": [135,128.22],
  "block1": [120.18,265.18],
  "above1": [120.18,244.44],
  "block2": [324.72,274.71],
  "above2": [324.72,253.97],
  "block3": [346.45,201.24],
  "above3": [346.45,180.5]
 },
 "paths": {

 }
} as const;

export const ART_SOURCES = {
 "size": [464,426],
 "px": 38.03,
 "ground": [38.03,0,0,27.36,232,237.25],
 "up": [0,-26.42],
 "layers": {
  "plate": {"src":"/lp/toys/sources/plate.webp","x":48,"y":116,"w":378,"h":155},
  "cable0": {"src":"/lp/toys/sources/cable0.webp","x":71,"y":158,"w":125,"h":54},
  "cable1": {"src":"/lp/toys/sources/cable1.webp","x":175,"y":158,"w":50,"h":54},
  "cable2": {"src":"/lp/toys/sources/cable2.webp","x":241,"y":158,"w":51,"h":54},
  "cable3": {"src":"/lp/toys/sources/cable3.webp","x":271,"y":158,"w":124,"h":54},
  "bead-yellow": {"src":"/lp/toys/sources/bead-yellow.webp","x":223,"y":223,"w":18,"h":18},
  "bead-pink": {"src":"/lp/toys/sources/bead-pink.webp","x":223,"y":223,"w":18,"h":18},
  "bead-purple": {"src":"/lp/toys/sources/bead-purple.webp","x":223,"y":223,"w":18,"h":18},
  "bead-blue": {"src":"/lp/toys/sources/bead-blue.webp","x":223,"y":223,"w":18,"h":18},
  "pile-l-0": {"src":"/lp/toys/sources/pile-l-0.webp","x":95,"y":290,"w":96,"h":71},
  "pile-l-1": {"src":"/lp/toys/sources/pile-l-1.webp","x":95,"y":290,"w":97,"h":71},
  "pile-l-2": {"src":"/lp/toys/sources/pile-l-2.webp","x":95,"y":282,"w":103,"h":79},
  "pile-l-3": {"src":"/lp/toys/sources/pile-l-3.webp","x":95,"y":274,"w":110,"h":87},
  "pile-l-4": {"src":"/lp/toys/sources/pile-l-4.webp","x":95,"y":266,"w":117,"h":95},
  "pile-l-5": {"src":"/lp/toys/sources/pile-l-5.webp","x":95,"y":258,"w":124,"h":103},
  "pile-l-6": {"src":"/lp/toys/sources/pile-l-6.webp","x":95,"y":258,"w":124,"h":103},
  "pile-l-7": {"src":"/lp/toys/sources/pile-l-7.webp","x":95,"y":258,"w":124,"h":103},
  "pile-l-8": {"src":"/lp/toys/sources/pile-l-8.webp","x":95,"y":258,"w":124,"h":103},
  "pile-l-9": {"src":"/lp/toys/sources/pile-l-9.webp","x":95,"y":258,"w":124,"h":103},
  "pile-r-0": {"src":"/lp/toys/sources/pile-r-0.webp","x":274,"y":290,"w":96,"h":71},
  "pile-r-1": {"src":"/lp/toys/sources/pile-r-1.webp","x":274,"y":290,"w":96,"h":71},
  "pile-r-2": {"src":"/lp/toys/sources/pile-r-2.webp","x":274,"y":282,"w":102,"h":79},
  "pile-r-3": {"src":"/lp/toys/sources/pile-r-3.webp","x":274,"y":274,"w":110,"h":87},
  "pile-r-4": {"src":"/lp/toys/sources/pile-r-4.webp","x":274,"y":266,"w":117,"h":95},
  "pile-r-5": {"src":"/lp/toys/sources/pile-r-5.webp","x":274,"y":258,"w":124,"h":103},
  "pile-r-6": {"src":"/lp/toys/sources/pile-r-6.webp","x":274,"y":258,"w":124,"h":103},
  "pile-r-7": {"src":"/lp/toys/sources/pile-r-7.webp","x":274,"y":258,"w":124,"h":103},
  "pile-r-8": {"src":"/lp/toys/sources/pile-r-8.webp","x":274,"y":258,"w":124,"h":103},
  "pile-r-9": {"src":"/lp/toys/sources/pile-r-9.webp","x":274,"y":258,"w":124,"h":103},
  "row-yellow": {"src":"/lp/toys/sources/row-yellow.webp","x":193,"y":203,"w":78,"h":60},
  "row-pink": {"src":"/lp/toys/sources/row-pink.webp","x":193,"y":203,"w":78,"h":60},
  "row-purple": {"src":"/lp/toys/sources/row-purple.webp","x":193,"y":203,"w":78,"h":60},
  "row-blue": {"src":"/lp/toys/sources/row-blue.webp","x":193,"y":203,"w":78,"h":60},
  "machine": {"src":"/lp/toys/sources/machine.webp","x":143,"y":170,"w":178,"h":100},
  "docks": {"src":"/lp/toys/sources/docks.webp","x":48,"y":116,"w":368,"h":53}
 },
 "anchors": {
  "dock0": [83.67,131.95],
  "name0": [83.67,115.66],
  "dock1": [182.56,131.95],
  "name1": [182.56,115.66],
  "dock2": [281.44,131.95],
  "name2": [281.44,115.66],
  "dock3": [380.33,131.95],
  "name3": [380.33,115.66],
  "hub": [232,197.09],
  "bead": [232,231.96],
  "ring-x": [260.52,193.92],
  "ring-z": [232,214.44],
  "ring-o": [232,193.92],
  "pile-l-row0": [142.62,319.87],
  "pile-l-row1": [142.62,311.94],
  "pile-l-row2": [142.62,304.02],
  "pile-l-row3": [142.62,296.09],
  "pile-l-row4": [142.62,288.16],
  "pile-l-mouth": [178.37,256.87],
  "pile-l-label": [142.62,360.91],
  "pile-r-row0": [321.38,319.87],
  "pile-r-row1": [321.38,311.94],
  "pile-r-row2": [321.38,304.02],
  "pile-r-row3": [321.38,296.09],
  "pile-r-row4": [321.38,288.16],
  "pile-r-mouth": [285.63,256.87],
  "pile-r-label": [321.38,360.91],
  "row": [232,233.28]
 },
 "paths": {
  "cable0": [[83.67,155.78],[76.57,166.56],[89.22,172.38],[105.95,172.99],[122.7,173.02],[139.46,172.98],[156.21,173.2],[172.89,174.25],[186.94,179.86],[185.06,191.55],[180.66,203.11]],
  "cable1": [[182.56,155.78],[181.05,162.53],[180.52,169.31],[187.83,172.88],[197.35,173],[206.86,173.21],[215.18,176.06],[217.27,182.65],[216.69,189.48],[215.55,196.28],[214.89,203.11]],
  "cable2": [[281.44,155.78],[282.95,162.53],[283.48,169.31],[276.17,172.88],[266.65,173],[257.14,173.21],[248.82,176.06],[246.73,182.65],[247.31,189.48],[248.45,196.28],[249.11,203.11]],
  "cable3": [[380.33,155.78],[387.43,166.56],[374.78,172.38],[358.05,172.99],[341.3,173.02],[324.54,172.98],[307.79,173.2],[291.11,174.25],[277.06,179.86],[278.94,191.55],[283.34,203.11]]
 }
} as const;

export const ART_STORY = {
 "size": [752,489],
 "px": 57.85,
 "ground": [57.85,0,0,37.18,376,268.87],
 "up": [0,-44.31],
 "layers": {
  "plate": {"src":"/lp/toys/story/plate.webp","x":38,"y":151,"w":672,"h":245},
  "road": {"src":"/lp/toys/story/road.webp","x":0,"y":175,"w":669,"h":213},
  "leg0": {"src":"/lp/toys/story/leg0.webp","x":0,"y":346,"w":100,"h":32},
  "leg1": {"src":"/lp/toys/story/leg1.webp","x":84,"y":265,"w":155,"h":102},
  "leg2": {"src":"/lp/toys/story/leg2.webp","x":233,"y":265,"w":150,"h":83},
  "leg3": {"src":"/lp/toys/story/leg3.webp","x":378,"y":247,"w":151,"h":101},
  "leg4": {"src":"/lp/toys/story/leg4.webp","x":506,"y":179,"w":156,"h":87},
  "on0": {"src":"/lp/toys/story/on0.webp","x":45,"y":265,"w":137,"h":119},
  "on1": {"src":"/lp/toys/story/on1.webp","x":187,"y":183,"w":127,"h":121},
  "on2": {"src":"/lp/toys/story/on2.webp","x":335,"y":249,"w":130,"h":114},
  "on3": {"src":"/lp/toys/story/on3.webp","x":471,"y":184,"w":123,"h":99},
  "on4": {"src":"/lp/toys/story/on4.webp","x":604,"y":92,"w":148,"h":124},
  "who": {"src":"/lp/toys/story/who.webp","x":613,"y":159,"w":90,"h":67}
 },
 "anchors": {
  "stop0": [92.55,375.58],
  "over0": [92.55,269.03],
  "under0": [92.55,396.04],
  "stop1": [234.28,295.63],
  "over1": [234.28,189.08],
  "under1": [234.28,316.09],
  "stop2": [381.78,355.13],
  "over2": [381.78,248.58],
  "under2": [381.78,375.59],
  "stop3": [517.72,275.18],
  "over3": [517.72,168.63],
  "under3": [517.72,295.64],
  "stop4": [650.77,208.25],
  "over4": [650.77,90.63],
  "under4": [650.77,228.71]
 },
 "paths": {
  "leg0": [[-52.06,361.82],[-41.73,361.44],[-31.38,361.58],[-21.02,362.16],[-10.66,363.1],[-0.29,364.34],[10.07,365.78],[20.43,367.35],[30.78,368.98],[41.12,370.58],[51.45,372.09],[61.76,373.42],[72.05,374.5],[82.31,375.24],[92.55,375.58]],
  "leg1": [[92.55,375.58],[102.75,365.6],[112.9,355.35],[123.01,345.08],[133.09,335],[143.15,325.35],[153.19,316.36],[163.23,308.25],[173.29,301.26],[183.35,295.62],[193.45,291.55],[203.58,289.29],[213.75,289.06],[223.98,291.1],[234.28,295.63]],
  "leg2": [[234.28,295.63],[244.66,289.8],[255.15,286.74],[265.71,286.15],[276.34,287.71],[287.01,291.14],[297.7,296.11],[308.39,302.33],[319.07,309.49],[329.72,317.28],[340.31,325.41],[350.84,333.56],[361.27,341.43],[371.59,348.72],[381.78,355.13]],
  "leg3": [[381.78,355.13],[391.86,347.56],[401.84,339.62],[411.73,331.46],[421.55,323.25],[431.31,315.16],[441.01,307.36],[450.66,300],[460.27,293.27],[469.86,287.32],[479.43,282.32],[488.99,278.44],[498.56,275.85],[508.13,274.71],[517.72,275.18]],
  "leg4": [[517.72,275.18],[527.32,263.89],[536.88,253.65],[546.42,244.45],[555.95,236.29],[565.45,229.15],[574.95,223.01],[584.43,217.85],[593.9,213.67],[603.37,210.45],[612.84,208.18],[622.31,206.84],[631.79,206.41],[641.27,206.89],[650.77,208.25]]
 }
} as const;

export const ART_TRUTH = {
 "size": [752,489],
 "px": 57.85,
 "ground": [57.85,0,0,37.18,376,260.01],
 "up": [0,-44.31],
 "layers": {
  "plate": {"src":"/lp/toys/truth/plate.webp","x":218,"y":31,"w":522,"h":429},
  "road0": {"src":"/lp/toys/truth/road0.webp","x":262,"y":70,"w":336,"h":148},
  "road1": {"src":"/lp/toys/truth/road1.webp","x":262,"y":156,"w":336,"h":88},
  "road2": {"src":"/lp/toys/truth/road2.webp","x":262,"y":241,"w":336,"h":33},
  "road3": {"src":"/lp/toys/truth/road3.webp","x":262,"y":271,"w":336,"h":88},
  "road4": {"src":"/lp/toys/truth/road4.webp","x":262,"y":297,"w":336,"h":148},
  "part0": {"src":"/lp/toys/truth/part0.webp","x":621,"y":170,"w":86,"h":73},
  "part1": {"src":"/lp/toys/truth/part1.webp","x":507,"y":165,"w":119,"h":47},
  "part2": {"src":"/lp/toys/truth/part2.webp","x":482,"y":197,"w":46,"h":86},
  "part3": {"src":"/lp/toys/truth/part3.webp","x":507,"y":268,"w":118,"h":48},
  "part4": {"src":"/lp/toys/truth/part4.webp","x":621,"y":238,"w":86,"h":73},
  "dark": {"src":"/lp/toys/truth/dark.webp","x":536,"y":139,"w":178,"h":130},
  "account": {"src":"/lp/toys/truth/account.webp","x":536,"y":139,"w":178,"h":130}
 },
 "anchors": {
  "field0": [219.24,72.57],
  "field1": [219.24,158.09],
  "field2": [219.24,243.61],
  "field3": [219.24,329.13],
  "field4": [219.24,414.65],
  "under": [592.92,347.39]
 },
 "paths": {

 }
} as const;

/** every set, by the name of its folder in public/lp/toys (the stages' own lookups: LpToyKit.tsx) */
export const TOY_ART = { agents: ART_AGENTS, builds: ART_BUILDS, dots: ART_DOTS, engine: ART_ENGINE, journey: ART_JOURNEY, merge: ART_MERGE, ping: ART_PING, radar: ART_RADAR, sources: ART_SOURCES, story: ART_STORY, truth: ART_TRUTH } as const;
