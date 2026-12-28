function makeMinuitScore(stageNumber=1,exchanges,offsets,longForm=typeof makeMidnightStory==="function"&&stageNumber!==1&&stageNumber!==4) {
  const lines=[
    {call:"Need a break?",word:"WIDE AWAKE"},
    {call:"In too deep?",word:"NO SLEEP"},
    {call:"Where’s the beat?",word:"AT MY FEET"},
    {call:"You’re the best!",word:"LET ME REST"},
    {call:"Dance, my dear?",word:"COME HERE"},
    {call:"Mind the glass!",word:"LET ME PASS"},
    {call:"Strike a pose!",word:"LIKE A ROSE"},
    {call:"Take it slow.",word:"LET IT FLOW"},
    {call:"One last spin?",word:"LET ME WIN"},
    {call:"Off the floor!",word:"ONE MORE"},
    {call:"Beat the chime?",word:"EVERY TIME"},
    {call:"Say goodnight.",word:"SLEEP TIGHT"}
  ]
  const stages=[
    {
      phrases:[
        ["J.L.K.;.","J.;.L.K.","JL.;;KJ."],
        ["..J;L.KJ",";.JLK.;.","JLK;;LJK","J.L;K.L."],
        ["..LKJ;LJ",";.KJLK;L","KJ.;;LJK","L.;KJKL."],
        ["..JK;JLK",";JLK;..."]
      ],
      path:[[-78,0],[-78,-80],[48,-80],[108,-80],[108,65],[44,65],[-20,65],[-20,5],[-80,5],[-80,-58]],
      order:[0,1,2,3,4,5,6,7,8,9,10,11]
    },
    {
      phrases:[
        [";.LK.J..","J.KL.;..",";LK.JKL."],
        ["..;JKL.;","L.J;.KJL",";L.KJ;LK","J;LK.J.."],
        ["..JKL;KJ","L;.JK;LK","J;LKJL.;","KJ.L;JK."],
        ["..;LJK;L","JK;LJ..."]
      ],
      path:[[90,-70],[90,70],[-54,70],[-122,70],[-122,2],[-54,2],[14,2],[14,-66],[82,-66],[82,2]],
      interludes:[
        {patterns:[";.LK.J..","J.KL.;K.","L;J.K.L;","J;K.L.J."],route:[[-54,-10],[14,-10],[14,70]]},
        {patterns:["JK.L;J..",";L.KJ.;.","K.L;..JK","L.KJ;.L."],route:[[-34,-50],[26,-50],[0,6]]},
        {patterns:["J;K.L;J.",";JL.KJ;.","KJL;.LK.","L;KJ.LK."],route:[[36,-44],[42,20],[98,4]]}
      ],
      order:[1,0,3,2,6,7,4,5,10,8,9,11]
    },
    {
      phrases:[
        ["K.J.L.;.","KJ.L;K..","L;K.JKL."],
        ["..L;K.J;",";.J;LK.J","L;.J.L;K","J;L.KJ.."],
        ["..KJL;JK","L.KJ;KLJ",";K.JL;JK","LJ;K.L;."],
        ["..L;JKL;","KJL;K..."]
      ],
      path:[[0,70],[-116,70],[-116,-66],[-74,-24],[-2,-24],[40,-66],[82,-24],[82,46],[12,46],[-30,4]],
      interludes:[
        {patterns:["K.JJ.L;.",";L.KK.J.","L;..J;.K","J.K.L;L."],route:[[-68,-36],[-48,18],[-92,-14]]},
        {patterns:["L.LK.J;.","J;.K.L..","KK.;J;L.",";L.J.KJ."],route:[[-32,-66],[-32,8],[40,8]]},
        {patterns:["KJL;.J;.",";KJ.LKJ.","L;KJ.K.L","JL.K;L;."],route:[[-28,6],[12,-34],[52,6]]}
      ],
      order:[2,3,0,1,5,4,7,6,9,10,8,11]
    },
    {
      phrases:[
        ["L;..KJ.L","KJ.L;..J",";L.JKL;."],
        ["..LJK;K.","J;L.K;JK","LJ;KL.KJ","KL.J;.L."],
        ["..;JKL;J","K.L;JK.L",";K.J;K.L","K;L.JK.."],
        ["..J;LKJ;","L;JKL..."]
      ],
      path:[[-98,-72],[-56,-30],[-14,12],[56,82],[56,12],[100,-32],[58,-74],[16,-32],[-26,10],[-68,52]],
      order:[3,2,1,0,7,6,5,4,8,10,9,11]
    },
    {
      phrases:[
        ["J;K.L.J;","L.J;K.L.",";JKL.J;."],
        ["..J;LK.J",";L..K;LK","J;LK.J.K","L.KJ.L;."],
        ["..;LKJ;L","JK;L.J.K","LJK.;LKJ",";KJ.L;.."],
        ["..;JK;LJ","KL;KJ..."]
      ],
      path:[[100,58],[56,14],[-8,-50],[-52,-6],[-96,38],[-52,82],[-8,38],[36,-6],[80,-50],[120,-10]],
      interludes:[
        {patterns:["J;..K.LJ",";J..L.K;","LK.J;K..","KL.;J.L."],route:[[-50,-8],[-8,34],[34,-8]]},
        {patterns:["KLJ.;L..","LK;.JK..",";JK.L;..","J;L.K.J."],route:[[-94,40],[-52,-2],[-10,40]]},
        {patterns:["J;.LK.J;",";J.KL.;J","KJL.;KL.","L;K.JLK."],route:[[18,-24],[16,54],[78,28]]}
      ],
      order:[1,3,0,2,4,6,5,7,10,9,8,11]
    },
    {
      phrases:[
        [";K.JL;..","LJ;K.J;L","K.JLK;J."],
        ["..K;JLK;","L.J;L.KJ",";J.LJ;K.","L.JK.L;."],
        ["..L;J.KL","JKL.J.K.","LK;J.L.K","J;LKJ.;."],
        ["..K;JL;K","J;LK;..."]
      ],
      path:[[-110,62],[-35,-13],[10,-58],[54,-14],[99,31],[30,76],[-10,31],[-55,-14],[-100,-59],[-55,-59]],
      interludes:[
        {patterns:[";K.LJ.;.","JL.K;.J.","K;J.L.K.","LJ;.K.L."],route:[[-46,-26],[-72,38],[18,14]]},
        {patterns:["J.KL;K.J",";L.KJL.;","K.L;J.K.","L.KJ;.L."],route:[[74,32],[30,-12],[-14,32]]},
        {patterns:["K;JL.K;.","LJK;.LJ.",";L.KJ.;.","JK.;L.J."],route:[[-54,-13],[-8,-59],[-54,-86]]}
      ],
      order:[2,0,3,1,6,4,7,5,9,8,10,11]
    },
    {
      phrases:[
        ["JKL;J..L",";L.KJ;L.","J;LK;JK."],
        ["..;KJL;J","L;KJ.L..","J;LK..J.",";..JL;K."],
        ["..J;KL;K","L;KJ.LK.","JKL;K.J.","KJ.L;K.."],
        ["..LK;JKL",";KL;J..."]
      ],
      path:[[110,-78],[63,-31],[0,32],[-46,78],[-92,32],[-16,-44],[30,2],[76,48],[0,-28],[-46,-74]],
      interludes:[
        {patterns:["JKL;.J..",";LKJ.;..","K;JL.K..","LJK;..L."],route:[[-46,-14],[0,-60],[46,-14]]},
        {patterns:["J;LK..;.","KJL;.L..",";J.KL;.J","LK;J..K."],route:[[40,-32],[80,4],[12,20]]},
        {patterns:[";KLJ.;.K","JLK..KJL","L;JK.L;.","KJ;L..J."],route:[[48,20],[0,68],[-48,20]]}
      ],
      order:[3,1,2,0,5,7,4,6,10,8,9,11]
    }
  ]
  if(!Number.isInteger(stageNumber)||stageNumber<1||stageNumber>stages.length) throw new RangeError("Select a stage from 1 to 7")
  const {phrases,path,order,interludes}=stages[stageNumber-1]
  if(exchanges===undefined&&typeof makeMidnightStory==="function") {
    const stage=makeMidnightStory().stages[stageNumber-1]
    exchanges=stage.exchanges
    if(offsets===undefined) offsets=stage.offsets
  }
  const replies=exchanges===undefined?order.map(i=>lines[i]):exchanges
  const advanced=stageNumber>=4&&replies?.length===(stageNumber===5||stageNumber===6?24:18)
  if(!Array.isArray(replies)||!advanced&&replies.length!==12)throw new RangeError("Unexpected number of exchanges")
  if(offsets===undefined) offsets=[-1,0,1]
  if(!Array.isArray(offsets)||offsets.length!==3||![...offsets].every(n=>[-1,0,1].includes(n))) {
    throw new RangeError("Use three passage offsets of -1, 0 or 1 beat")
  }
  const chart=[]
  function addReply(index,beat,offset) {
    const reply=replies[index]??{}
    const {call,word}=reply
    if(typeof call!=="string"||!call.trim()||typeof word!=="string"||word.length<2||word.length>11||!/^[A-Z]+( [A-Z]+)*$/.test(word)) {
      throw new TypeError("Each exchange requires a call and a 2–11 character uppercase reply")
    }
    const callBeat=beat+offset
    const lastWord=word.slice(word.lastIndexOf(" ")+1)
    const verse={beat,callBeat,call,lastWord,word}
    for(const key of ["callJa","replyJa","context"]) if(reply[key]!==undefined) verse[key]=reply[key]
    chart.push(verse)
  }
  if(advanced) {
    const entrances=stageNumber===4?[48,112,176]:stageNumber===5?[52,144,236]:[64,160,256]
    const size=replies.length/entrances.length
    const dance=makeScoredDance(stageNumber)
    let step=0
    for(const [section,start] of entrances.entries()){
      while(step<dance.length&&dance[step].beat<start)chart.push(dance[step++])
      for(let line=0;line<size;line++)addReply(section*size+line,start+4*line,line===0?offsets[section]:0)
    }
    return chart.concat(dance.slice(step))
  }
  const firstMarks=[0,2,5,8]
  let beat=8
  function dance(pattern,[x,z]) {
    for(const key of pattern) {
      if(key!==".") chart.push({beat,dir:"JKL;".indexOf(key),x,z})
      beat++
    }
  }
  for(const [section,groups] of phrases.entries()) {
    const firstMark=firstMarks[section]
    for(const [group,pattern] of groups.entries()) dance(pattern,path[firstMark+group])
    if(section===phrases.length-1) break
    if(longForm&&interludes) {
      const {patterns,route}=interludes[section]
      const exitMark=path[firstMark+groups.length-1]
      for(const [group,pattern] of patterns.entries()) dance(pattern,route[group]??exitMark)
    }
    for(let line=0;line<4;line++) {
      addReply(section*4+line,beat,line===0?offsets[section]:0)
      beat+=4
    }
  }
  return chart
}

function makeBridgeBars() {
  const patterns=[
    "K.JL;JK","JL;KLJK","LJK;KJL",";KLJK;L","J;LKL;J","JL;K.LJ","L;K.JLK",";KJL;KJ","JKL;LKJ","J;LJ;",
    "L;JKL","JKL;KJL",";LJ;L","LK;JKL;",";JL;KJL",";LKJLK;","J;KJL;K","KL.JK;L",";LJKJL;","J;KL;",
    ";KJ;K","L;JK;LJ","KL;JK","JLK;JLK",";JKLK;J","K;L.KJL","LJ;KL;J","JK;JL;K",";LKJLK;","KJL;K",
    "J;K;J",";K.LJK;","L;KJL"
  ]
  const places=[
    [-96,-16],[-96,52],[-30,52],[38,52],[38,-8],[102,-8],[102,-72],[32,-72],[-34,-72],[-104,-72],
    [-112,0],[-48,0],[-48,68],[18,68],[86,68],[86,6],[16,6],[16,-58],[-52,-58],[-120,-58],
    [-114,16],[-114,82],[-46,82],[-46,20],[22,20],[22,84],[92,84],[92,14],[92,-52],[26,-52],
    [-54,-32],[-54,34],[14,34]
  ]
  const starts=[
    8,12,16,20,24,28,32,36,40,44,
    74,77,81,84,88,92,96,100,104,108,
    138,141,145,148,152,156,160,164,168,172,
    202,205.5,210
  ]
  return starts.map((beat,i)=>[beat,...places[i],patterns[i]])
}

function makeFinaleBars() {
  return [
    [8,0,-80,"J;.KJ;"],
    [12,54,-68,"LJ.L;L"],
    [16,94,-40,"J;.LJK"],
    [20,108,0,";J.K;L.J.L"],
    [26,94,40,"JL.;LK"],
    [30,54,68,"L;.JKL"],
    [34,0,80,"KL.;LJ.K.;"],
    [40,-54,68,"L;.JKL"],
    [44,-94,40,"JK.L;J"],
    [48,-108,0,"KJ.;LK.J.;"],
    [54,-94,-40,"L;.KJL"],
    [58,-54,-68,";JK.L;K.L"],
    [90,0,-52,";J.K;J"],
    [94,-36,-45,"L;KLJL"],
    [98,-64,-26,";L.K;JL.KJ"],
    [104,-74,0,"K.J;KL"],
    [108,-64,26,"K;LJ;K"],
    [112,-36,45,"L;K.J;K.L;"],
    [118,0,52,"KJ.L;K"],
    [122,36,45,";KLJKL"],
    [126,64,26,"J;LK.J;L.K"],
    [132,74,0,"L;.KJ;"],
    [136,64,-26,"JK;LKJ"],
    [140,36,-45,";KLJ.;KL.J"],
    [146,0,-12,"K.;JLK"],
    [150,-66,-12,"LJK;KJ"],
    [154,0,-70,";JK.L;J.K"],
    [186,0,-90,"J;KLJ;"],
    [190,40,-44,"KL;KJL"],
    [194,108,-48,";JKL;J.K;L"],
    [200,58,-4,"KJ;LKJ"],
    [204,110,40,"L;KJ;L"],
    [208,30,36,";KLJK;L.JK"],
    [214,0,90,"LJ;KJL"],
    [218,-30,36,"JKL;KJ"],
    [222,-110,40,"K;L.JK;LJ;"],
    [228,-58,-4,"LJK;LK"],
    [232,-108,-48,";JLK;J"],
    [236,-40,-44,"LKL;J.K;LJ"],
    [242,0,8,";J.K;J"],
    [246,74,8,"LJ;JKL"],
    [250,0,-32,"J;.K.L.KL"],
    [282,0,-72,"KJL;"],
    [285,80,-56,"L;JKL"],
    [288,118,-20,"J;K"],
    [290,62,-8,"L;J"],
    [292,104,22,"K;L"],
    [294,68,60,"KJL;KJ"],
    [298,-24,72,"L;JKL"],
    [301,-90,66,";LKJ;"],
    [304,-58,28,"JKL"],
    [306,-116,14,";KJ"],
    [308,-68,-12,"L;J"],
    [310,-108,-46,"KJL;LKJ"],
    [314,-42,-52,";LJK;"],
    [317,12,-36,"J;JKL"],
    [320,44,4,"J;K"],
    [322,0,36,"JKL;LKJ;K...L"]
  ]
}

function makeScoredDance(stage) {
  const bars=stage===4?makeBridgeBars():stage===7?makeFinaleBars():stage===6?[
    [8,-92,0,"J.K;L.K"],
    [12,-92,-66,";LJ.K;L"],
    [16,-28,-66,"KJL.KJL"],
    [20,36,-66,";K.LJK;"],
    [24,36,-4,"JL;KJL;"],
    [28,-30,-4,"K;L.JK;"],
    [32,-30,62,"LJ;KJ.L"],
    [36,34,62,"KJ;LKJ;"],
    [40,94,62,"LKJ;L.K"],
    [44,94,-2,"J;LK;LJ"],
    [48,94,-68,";LJ.KL;"],
    [52,26,-68,"LJKL;JK"],
    [56,-42,-68,";KLJ;K."],
    [60,-42,-2,"L;KJL"],
    [98,84,56,";K.JL;K"],
    [102,18,56,"J;LKJ;L"],
    [106,18,-10,"K;LJ.KL"],
    [110,18,-76,";JKL.K;"],
    [116,-50,-76,"JLK;JLK"],
    [120,-112,-76,";L.KJ;K"],
    [124,-112,-12,"LJ;LKJ;"],
    [128,-50,-12,"K;JL;.J"],
    [132,-50,52,"L.K;LJK"],
    [136,-112,52,";JL;KJL"],
    [142,-112,-16,"KJ.LK;J"],
    [146,-46,-16,";KJ.LK;"],
    [150,20,-16,"J;KJL;K"],
    [156,86,-16,"JK;LJ"],
    [194,96,72,"LJ;K.JL"],
    [198,32,72,"K;LJK;J"],
    [202,-32,72,";KL;JKL"],
    [206,-96,72,"J;L.KJL"],
    [212,-96,10,"KJL;KJL"],
    [216,-28,10,";JL.KLJ"],
    [220,-28,-56,"K;LJK.L"],
    [224,38,-56,"J;KJL;K"],
    [228,104,-56,"L;JKL;J"],
    [232,104,10,"KJL.K;J"],
    [238,38,10,";LK;JL;"],
    [242,38,74,"KJ.LK;J"],
    [246,-24,74,"L;KJL;K"],
    [252,-24,8,";LJK;"],
    [290,-70,20,"J;LKJ"],
    [294,-6,20,"L.KJ;KL"],
    [298,-6,-44,"K;L;J"]
  ]:[
    [8,96,-54,"K.JL;JK"],
    [12,32,-54,"LJK;J.K"],
    [16,32,12,";LJK;KL"],
    [20,98,12,"J;LKJL;"],
    [24,98,76,"KL;K.LJ"],
    [28,30,76,"L;KJL;K"],
    [32,-38,76,";K.JL;J"],
    [36,-38,10,";JKL.;J"],
    [40,-104,10,";JL.KL;"],
    [44,-104,-56,"L;KJL;K"],
    [48,-36,-56,"J;KLJ"],
    [86,-112,-74,";.LJK;L"],
    [90,-46,-74,"KJL;KJL"],
    [94,20,-74,"JK;L.JK"],
    [98,88,-74,";JLK;.L"],
    [102,88,-6,"K;LJK;L"],
    [106,22,-6,"J;K.LKJ"],
    [112,22,58,"KJL;LKJ"],
    [116,-44,58,";KL.JL;"],
    [120,-108,58,"JL;K.J;"],
    [124,-108,-8,"L;J.KL;"],
    [128,-42,-8,"JKL;KJL"],
    [132,-42,-68,";J.LK;J"],
    [136,24,-68,"KL;J.KL"],
    [140,24,0,";LJK;"],
    [178,110,70,"L.KJ;KJ"],
    [182,110,4,"L;KLJKL"],
    [186,110,-62,";KJL;.J"],
    [190,44,-62,"KL.JL;K"],
    [194,-24,-62,"J;L.KLJ"],
    [198,-90,-62,"KJL;K;L"],
    [204,-90,4,"JKL;LKJ"],
    [208,-90,70,"K;J.LK;"],
    [212,-22,70,"KJ;LK;J"],
    [216,44,70,";K.LJ;K"],
    [220,44,6,"LKJ;KJL"],
    [224,-22,6,";JL.KLJ"],
    [228,-22,-58,";KJL;K;"],
    [232,46,-58,"JL;KJ"],
    [270,-90,-40,"K.JL;KJ"],
    [274,-90,24,";LKJ;LK"],
    [278,-24,24,"JKL;KJL"],
    [282,42,24,";LK;J"]
  ]
  const steps=[]
  for(const [start,x,z,pattern] of bars) {
    for(const [i,key] of Array.from(pattern).entries()){
      if(key!==".")steps.push({beat:start+i/2,dir:"JKL;".indexOf(key),x,z})
    }
  }
  return steps
}
