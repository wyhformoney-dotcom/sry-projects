// Public editorial selections only. The company name and id must both match.
// The service and market tags below summarize published introductions.
const steam = (id, en, zh, ko=en) => ({
  title:en, zh, ko, url:'https://store.steampowered.com/app/'+id+'/',
  cover:'/images/partner-works/'+id+'.jpg'
});

const picks = {
  121: {
    name:'MetaApp', collaboration:true,
    works:[
      {title:'SAKURA School Simulator',zh:'樱花校园模拟器',ko:'사쿠라 스쿨 시뮬레이터',
        url:'https://play.google.com/store/apps/details?id=jp.garud.ssimulator',cover:'/images/partner-works/sakura.png'},
      steam(2322560,'Love Is All Around','完蛋！我被美女包围了！','젠장! 미녀들한테 포위당했어!'),
      steam(1983260,'Dungeons of Hinterberg','辛特堡传说','힌터베르그의 던전')
    ],
    topics:{platforms:['Mobile','PC','mini'],genres:['casual','Simulation','sandbox','indie'],services:['publishing','localization','porting','marketing','community','licensing']},
  },
  119: {
    name:'Gamirror Games',
    works:[steam(1366540,'Dyson Sphere Program','戴森球计划'),steam(1161170,'The Rewinder','山海旅人'),steam(955900,'Amazing Cultivation Simulator','了不起的修仙模拟器')],
    topics:{regions:['Global','chineseMarkets'],genres:['indie'],services:['publishing','localization','marketing','pr','exhibitions']}
  },
  118: {
    name:'Erabit',
    works:[steam(2289650,'Mini Airways','迷你空管'),steam(2453360,'Cluckmech Oasis','鸡械绿洲'),steam(2060750,'Star Survivor','星际幸存者')],
    topics:{regions:['Global'],teams:['solo','small'],services:['developmentHelp','porting','publishing']}
  },
  117: {
    name:'OKJOY',
    works:[steam(1352930,'HAAK','勇敢的哈克'),steam(2055050,'Cavalry Girls','铁骑少女'),steam(3535270,'Bolt of Whalington','螺钉与浮城')],
    topics:{platforms:['PC','Console','Mobile'],teams:['indieTeam'],services:['publishing','localization','marketing']}
  },
  114: {
    name:'2P Games',
    works:[steam(3117820,"Sultan’s Game",'苏丹的游戏'),steam(2593370,'The Hungry Lamb','饿殍：明末千里行'),steam(3985950,'R.I.P. – Reincarnation Insurance Program','轮回保险公司 R.I.P.','윤회 보험사 R.I.P.')],
    topics:{regions:['greaterChina','Japan','Korea','restAsia'],platforms:['PC','Console'],services:['localization','marketing','community','platformRelations','distribution']}
  },
  100: {
    name:'Boltray Games',
    works:[steam(2239710,'Into the Dead: Our Darkest Days','勇闯死人谷：暗黑之日'),steam(2524850,'Denshattack!','电车炫客','덴샤어택!'),steam(3161310,'Hela: of Mice & Magic','Hela：鼠鼠奇旅')],
    topics:{regions:['China','restAsia'],services:['regionalPublishing','strategicInvestment']}
  }
};

export function selection(id, name) {
  return picks[id]?.name===name ? picks[id] : null;
}

// A few historical translations were cut mid-word at the old 600-character
// boundary. Show summaries from the approved Chinese text until re-edited.
export function displayCopy(row) {
  if (!selection(row.id,row.name_en)) return;
  if (row.id===121 && row.intro_en.length===600 && row.intro_en.endsWith('marketing, communit')) {
    row.intro_en='Founded in 2017, MetaApp operates 233 Leyuan, a Chinese gaming platform with over 300 million registered users. Its 500-person team supports developers with game evaluation, publishing, localization, mobile ports, regulatory submissions, distribution, marketing, community management and monetization.\n\nMetaApp looks for distinctive games with long-term potential, from casual and indie titles to sandbox games with player-created content. It works across mobile, mini games and PC.';
  }
  if (row.id===121 && row.intro_ko.length===600 && row.intro_ko.endsWith('경험을 축')) {
    row.intro_ko='2017년에 설립된 MetaApp은 중국에서 누적 가입자 3억 명 이상의 게임 플랫폼 233乐园을 운영하는 퍼블리셔입니다. 500명 규모의 팀이 게임 평가와 퍼블리싱, 현지화, 모바일 이식, 판호 신청, 유통, 마케팅, 커뮤니티 운영, 광고 및 인앱 결제 수익화를 지원합니다.\n\n모바일, 미니게임, PC에서 오랫동안 서비스할 수 있는 독창적인 게임을 찾습니다. 캐주얼 게임과 인디 게임, 이용자가 직접 콘텐츠를 만드는 샌드박스 게임에 특히 관심이 있습니다.';
  }
  if (row.id===119 && row.intro_en.length===600 && row.intro_en.endsWith('in worldwi')) {
    row.intro_en='Gamirror Games is an indie publisher with a team across China, the US, Sweden, Mexico and Japan. Our backgrounds span game design, development and AAA publishing. Above all, we are players.\n\nWe help developers reach Chinese-speaking audiences through language and cultural localization, working with local creators, media, events and platforms. We also publish worldwide, working with regional PR teams and showcasing games at international exhibitions.';
  }
  if (row.id===117 && row.intro_en.includes('We makes and publishes')) {
    row.intro_en=row.intro_en.replace('We makes and publishes','We make and publish').replace('We helps','We help').replace('Cavalry girls','Cavalry Girls').replace('Bolt of whalington','Bolt of Whalington');
  }
}
