// Official sources checked 2026-12-23. Dates use venue time, except Steam (Pacific).
// Copy uses zh | en | ko. A null deadline is never treated as confirmed open.
const regions=['全部地区|All regions|전체 지역','美国|United States|미국','英国|United Kingdom|영국','台北|Taipei|타이베이','线上|Online|온라인'];
const cities=['','旧金山|San Francisco|샌프란시스코','伦敦|London|런던','南港展览馆 1 馆|TaiNEX 1|난강전람관 1관','Steam'];
const states=['报名中|Open|신청 가능','即将截止|Closing soon|마감 임박','报名已截止|Closed|마감','登录确认|Check eligibility|로그인 필요','凭证入场|Pass required|패스 필요'];
const data=[
 {
  id:'dotd', name:'Day of the Devs · San Francisco',tags:[2],r:1,
  start:'2027-02-28',due:'2027-01-12',zone:'America/Los_Angeles',
  art:'DAY OF THE<br><span>DEVS</span>',
  source:'https://www.dayofthedevs.org/events/day-of-the-devs-san-francisco-edition-2027',
  url:'https://www.dayofthedevs.org/submit',
  action:'提交游戏|Submit game|게임 제출',
  desc:'旧金山 The Midway 举办的 15 周年独立游戏展。免费投稿，准备游戏视频和个人联系邮箱，可附非公开试玩版。表单所写的 1 月 12 日与星期不符，建议提前提交。|Free showcase at The Midway. Include a trailer and a personal contact address. A private demo is welcome. The weekday and Jan 12 disagree on the form, so apply early.|샌프란시스코 The Midway에서 열리는 무료 행사입니다. 영상과 담당자 이메일을 준비하세요. 비공개 데모도 가능합니다. 신청서의 1월 12일과 요일이 일치하지 않으니 일찍 제출하세요.'
 },
 {
  id:'pitch',name:'The Big Indie Pitch · London',tags:[3],r:2,
  start:'2027-01-18',end:'2027-01-19',due:'2027-01-05',zone:'Europe/London',
  art:'<small>THE</small>BIG INDIE<br><span>PITCH</span>',
  source:'https://www.bigindiepitch.com/event/the-big-indie-pitch-pcconsole-edition-at-pocket-gamer-connects-london-2027/',
  url:'https://forms.gle/bxLoq2pyH46RCS876',
  action:'申请路演|Apply to pitch|피칭 신청',
  desc:'1 月 18 日为移动端场，19 日为 PC 和主机场，两场共用同一张申请表。团队含合作人员最多 12 人。每轮展示及问答共 5 分钟，须到伦敦现场并持 PGC 参会票。|Mobile on Jan 18, PC and console on Jan 19. One application for both. Up to 12 team members including partners. Five minutes per round including Q&A. Attend in person with a PGC ticket.|18일 모바일, 19일 PC 및 콘솔 피칭은 같은 양식으로 신청합니다. 협력사 포함 12인 이하 팀, 질의응답 포함 5분입니다. PGC 티켓과 현장 참석이 필요합니다.'
 },
 {
  id:'kick',name:'PG Connects · Kick-Off Party',tags:[5],r:2,
  start:'2027-01-17',due:null,zone:'Europe/London',state:4,
  art:'<small>LONDON ✦ PGC</small>Kick-Off Party',
  source:'https://www.pgconnects.com/london/kick-off-party/',
  url:'https://www.pgconnects.com/london/registration/',
  action:'查看会票|View passes|패스 보기',
  desc:'伦敦当地时间 19:00–22:00，在 The Anthologist（58 Gresham Street）举行。凭大会胸牌或 Eventbrite 参会确认入场，无单独派对票。链接前往 PGC 大会购票页。|19:00–22:00 at The Anthologist, 58 Gresham Street, London. Bring a conference badge or Eventbrite confirmation. The link is for conference tickets, not a separate party ticket.|런던 The Anthologist에서 19:00–22:00에 열립니다. 행사 배지 또는 Eventbrite 확인서가 필요합니다. 링크는 컨퍼런스 입장권 페이지입니다.'
 },
 {
  id:'taipei',name:'台北国际电玩展 · B2B 商务区|Taipei Game Show · B2B Zone|타이베이 게임쇼 · B2B',
  tags:[1],r:3,start:'2027-01-21',end:'2027-01-22',due:'2027-01-19',cutoff:'2027-01-19T18:00:00+08:00',zone:'Asia/Taipei',
  art:'TAIPEI<br>GAME SHOW<small>2027 • B2B ZONE</small>',
  source:'https://tgs.tca.org.tw/?p=tickets_b2b_e',url:'https://tgs.tca.org.tw/?p=tickets_b2b_e',
  action:'商务预登记|Pre-register|사전 등록',
  desc:'仅列商务区开放日。游戏行业人士可凭名片申请免费通行证，须审核。高级商务证为新台币 500 元。预登记于台北时间 1 月 19 日 18:00 截止，现场登记不含线上配对。|B2B dates only. Industry professionals can apply free with a matching business card, subject to review. Premium passes cost NT$500. Pre-register by 18:00 Taipei time on Jan 19 for online matching.|B2B 일정입니다. 업계 종사자는 명함 심사 후 무료로 참가할 수 있습니다. 프리미엄 패스는 NT$500입니다. 온라인 매칭은 타이베이 시간 1월 19일 18시까지 사전 등록이 필요합니다.'
 },
 {
  id:'shop',name:'Steam 商店经营节|Steam Shop Keeper Fest|Steam 상점 경영 축제',tags:[4],r:4,
  start:'2027-01-25',end:'2027-02-01',due:null,zone:'America/Los_Angeles',state:3,
  art:'SHOP KEEPER<br>FEST<small>STEAM • 2027</small>',
  source:'https://partner.steamgames.com/doc/marketing/upcoming_events',url:'https://partner.steamgames.com/optin/sale/shop_keep_2027',
  action:'查看资格|Check eligibility|자격 확인',
  desc:'面向以经营店铺为主题的游戏。通过 Steamworks 登录，查看名下游戏能否参加及实际截止时间。日期按太平洋时间显示。|For games about managing a store. Sign in to Steamworks for title eligibility and deadlines. Dates in Pacific time.|상점 운영 게임을 위한 행사입니다. Steamworks에서 참가 자격과 마감일을 확인하세요. 태평양 시간 기준입니다.'
 },
 {
  id:'coop',name:'Steam 本地合作游戏节|Steam Couch Co-Op Fest|Steam 로컬 협동 축제',tags:[4],r:4,
  start:'2027-02-08',end:'2027-02-15',due:null,zone:'America/Los_Angeles',state:3,
  art:'COUCH CO-OP<br>FEST<small>STEAM • 2027</small>',
  source:'https://partner.steamgames.com/doc/marketing/upcoming_events',url:'https://partner.steamgames.com/optin/sale/couch_coop_2027',
  action:'查看资格|Check eligibility|자격 확인',
  desc:'要求支持同一设备上的本地合作，仅支持在线联机的游戏不适用。请用 Steamworks 账号查看资格和截止日。日期按太平洋时间显示。|Requires local co-op on one device. Online-only co-op does not qualify. Check eligibility and deadlines in Steamworks. Dates in Pacific time.|한 기기에서 로컬 협동 플레이를 지원해야 합니다. Steamworks에서 참가 자격과 마감일을 확인하세요. 태평양 시간 기준입니다.'
 }
];
const banners=[
 ['PG Connects London 2027','伦敦周边活动合集　/　独立游戏路演与会前聚会|London side events · Pitch and kick-off party|런던 연계 행사 · 피칭 및 네트워킹','images/11.jpg',['pitch','kick']],
 ['独立游戏征集|Indie submissions|인디 게임 모집','旧金山独立展与伦敦路演|Showcase in San Francisco or pitch in London|샌프란시스코 전시와 런던 피칭','images/9.jpg',['dotd','pitch']],
 ['Steam 主题游戏节|Steam festivals|Steam 테마 축제','商店经营与本地合作游戏专场|Shop management and local co-op|상점 경영과 로컬 협동','images/2.jpg',['shop','coop']]
];
