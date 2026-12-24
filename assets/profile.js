"use strict";
const icons = {
  "down": "M6 9l6 6 6-6",
  "back": "M20 12H4m7-7-7 7 7 7",
  "next": "M4 12h16m-7-7 7 7-7 7",
  "world": "M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20",
  "up": "M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
  "plus": "M12 5v14M5 12h14",
  "building": "M3 21h18M5 21V4q0-2 2-2h7q2 0 2 2v17M16 9h4v12M9 6h3M9 10h3M9 14h3M10 21v-3",
  "business": "M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3",
  "shield": "M12 2l9 4v5q-1 8-9 11-8-3-9-11V6zM8 12l3 3 5-6",
  "person": "M8 8a4 4 0 1 1 8 0 4 4 0 1 1-8 0M4 21v-1a8 6 0 0 1 16 0v1",
  "group": "M5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0M2 20q0-6 6.5-6t6.5 6M16 5q6 3 0 6m1 4q5 0 5 5",
  "check": "M5 12l5 5 9-10",
  "link": "M10 13q2 2 5 0l5-5a4 4 0 0 0-6-6l-3 3M14 11q-2-2-5 0l-5 5a4 4 0 0 0 6 6l3-3",
  "mail": "M2 5h20v14H2zM2 6l10 7 10-7",
  "pin": "M12 22q-8-8-8-13a8 8 0 1 1 16 0q0 5-8 13M9 9a3 3 0 1 1 6 0 3 3 0 1 1-6 0",
  "lock": "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3"
};
const regionLabels=Object.fromEntries(['en','zh','ko'].map(l=>[l,Object.fromEntries(
  SryMatch.regions.map(r=>[r,SryMatch.label(r,l)])
)]));
const KINDS = ["publishing","investment"];
const KIND_L = { en:{publishing:"Publishing",investment:"Investment"}, zh:{publishing:"发行",investment:"投资"}, ko:{publishing:"퍼블리싱",investment:"투자"} };
const PARTNER_PROOF = ["work_email","steamworks","other"];
const PARTNER_PROOF_L = {
  en:{work_email:"Work email verification (recommended)",steamworks:"Steamworks backend screenshot",other:"Other (image)"},
  zh:{work_email:"企业邮箱验证(推荐)",steamworks:"Steamworks 后台截图",other:"其他(图片)"},
  ko:{work_email:"회사 이메일 인증(권장)",steamworks:"Steamworks 백엔드 스크린샷",other:"기타(이미지)"}
};

// ISO 3166-1 alpha-2 国家/地区代码;名称用浏览器 Intl 本地化,国旗由代码生成
const CC = "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VC VE VN VU WS YE ZA ZM ZW".split(" ");
const flagOf = (cc)=>String.fromCodePoint(...[...cc].map(c=>0x1F1A5+c.charCodeAt(0)));
let regionNames = {};
function buildRegionNames(){
  let dn=null; try{ dn = new Intl.DisplayNames([lang==="zh"?"zh-Hans":lang], {type:"region"}); }catch{}
  let dnEn=null; try{ dnEn = new Intl.DisplayNames(["en"], {type:"region"}); }catch{}
  regionNames = {};
  CC.forEach(c=>{ regionNames[c] = { local:(dn&&dn.of(c))||c, en:(dnEn&&dnEn.of(c))||c }; });
}

const I18N = {
  en: {
    "titleDev": "Studio Info",
    "titlePar": "Partner Profile",
    "leadDev": "Your studio info. Edit anytime — changes take effect when you save.",
    "locked": "Please <a href=\"/login.html\">sign in</a> first.",
    "multi": "(multi-select)",
    "d2n": "Shown to verified partners who unlock your contact.",
    "lpSolo": "Solo Developer",
    "lpTeam": "Small Team",
    "lpStudio": "Studio",
    "d6n": "A short line about your studio and games.",
    "savedDev": "Saved.",
    "ph_name_zh": "Chinese name (optional)",
    "ph_name_ko": "Korean name (optional)",
    "p3": "Business Type",
    "p4": "Country / Region",
    "p6": "Genres of Interest",
    "p7": "Publishing or investment territories",
    "p8": "Steam Publisher Page",
    "p9": "Official Website",
    "pubLabel": "Show my email on my partner page",
    "pubHintOff": "Your email stays hidden. Developer interest is collected by us and relayed to you in a monthly summary.",
    "p11": "Verification Method",
    "pw1": "Work Email",
    "pw1n": "Use your company-domain email (e.g. you@yourcompany.com). We'll send a 6-digit code.",
    "sendCode": "Send Code",
    "verify": "Verify",
    "verified": "Verified:",
    "p12": "Proof Image",
    "p12n": "JPG/PNG/WebP, up to 5MB. Only visible to the review team.",
    "uploading": "Uploading…",
    "save": "Submit for Review",
    "saving": "Submitting…",
    "saved": "Submitted. We'll review your profile shortly.",
    "codeSent": "Code sent — check the inbox (and spam folder).",
    "errors": {
      "studio_name_required": "Studio name is required.",
      "contact_email_invalid": "Please enter a valid contact email.",
      "proof_type_invalid": "Please choose a verification method.",
      "proof_image_required": "Please upload a proof image.",
      "name_required": "Please enter the company name in English.",
      "logo_required": "Please upload a logo.",
      "kinds_required": "Please select your business type.",
      "region_invalid": "Please pick a country / region from the list.",
      "intro_required": "Please write a short intro.",
      "markets_required": "Please select at least one market.",
      "url_invalid": "Please check the URL format (must start with http/https).",
      "work_email_not_verified": "Please verify your work email first.",
      "invalid_email": "Please enter a valid email.",
      "cooldown": "Please wait a moment before requesting another code.",
      "hourly_limit": "Too many codes requested. Try again in an hour.",
      "wrong_or_expired_code": "Wrong or expired code.",
      "invalid_input": "Please enter the 6-digit code.",
      "too_large": "Image is too large (max 5MB).",
      "type_not_allowed": "Only JPG/PNG/WebP images are allowed.",
      "not_logged_in": "Please sign in first.",
      "network": "Network error. Please try again.",
      "server": "Server error. Please try again later."
    },
    "status": {
      "verified": "Status: VERIFIED",
      "pending": "Status: PENDING REVIEW",
      "rejected": "Status: REJECTED — please update and resubmit",
      "suspended": "Status: SUSPENDED"
    },
    "home": "Home",
    "optional": "Optional",
    "partner": "Partner registration",
    "dev": "Developer registration",
    "about": "Fields marked * are required.",
    "first": "Enter your company details. Fields marked * are required.",
    "welcome": "Save your studio details to continue to game submission.",
    "studio": "Studio or developer name",
    "email": "Business contact email",
    "loginEmail": "Use sign-in email",
    "studioIntro": "Studio overview",
    "avatar": "Studio avatar",
    "editable": "Edit your details at any time",
    "uploadLogo": "Upload your logo",
    "pickHint": "Choose an avatar or upload your logo.",
    "fileHint": "JPG, PNG or WebP, up to 5 MB",
    "continue": "Save and submit a game",
    "continueHint": "Next up · Game details",
    "progress": "Registration progress",
    "company": "Company",
    "direction": "Interests",
    "identity": "Verification",
    "private": "Only reviewers see verification materials",
    "companyName": "Company name in English",
    "addNames": "Other languages",
    "logo": "Company logo",
    "choose": "Choose image",
    "drag": " or drop it here",
    "search": "Search or select",
    "intro": "Company overview",
    "introHint": "Briefly describe your company and the games you are looking for.",
    "steam": "Add Steam publisher page (optional)",
    "next": "Next",
    "prev": "Back",
    "code": "6-digit code",
    "visibility": "Only developers with an approved game can unlock your email, subject to a monthly quota.",
    "edit": "Save changes"
  },
  zh: {
    "titleDev": "工作室资料",
    "titlePar": "合作方资料",
    "leadDev": "这是你的工作室信息,随时可以修改,保存即生效。",
    "locked": "请先<a href=\"/login.html\">登录</a>。",
    "multi": "(可多选)",
    "d2n": "已认证的合作方解锁联系方式后可查看此邮箱。",
    "lpSolo": "独立开发者",
    "lpTeam": "小团队",
    "lpStudio": "工作室",
    "d6n": "用一两句话介绍你的团队和游戏方向。",
    "savedDev": "已保存。",
    "ph_name_zh": "中文名称(选填)",
    "ph_name_ko": "韩文名称(选填)",
    "p3": "业务类型",
    "p4": "国家或地区",
    "p6": "关注品类",
    "p7": "可发行或投资的地区",
    "p8": "Steam 发行页",
    "p9": "公司官网",
    "pubLabel": "在我的合作方页面公开这个邮箱",
    "pubHintOff": "你的邮箱将不对外显示。开发者的对接意向由我们代为收集,<b>每月汇总反馈给你一次</b>。",
    "p11": "验证方式",
    "pw1": "企业邮箱",
    "pw1n": "使用公司域名邮箱(如 you@yourcompany.com),我们会发送 6 位验证码。",
    "sendCode": "发送验证码",
    "verify": "验证",
    "verified": "已验证:",
    "p12": "认证材料图片",
    "p12n": "JPG/PNG/WebP,最大 5MB,仅审核团队可见。",
    "uploading": "上传中…",
    "save": "提交审核",
    "saving": "提交中…",
    "saved": "已提交,我们会尽快审核。",
    "codeSent": "验证码已发送,请查收(注意垃圾邮件)。",
    "errors": {
      "studio_name_required": "请填写工作室名称。",
      "contact_email_invalid": "请填写有效的联系邮箱。",
      "proof_type_invalid": "请选择验证方式。",
      "proof_image_required": "请上传认证材料图片。",
      "name_required": "请填写公司英文名称。",
      "logo_required": "请上传 Logo。",
      "kinds_required": "请选择业务类型。",
      "region_invalid": "请从列表中选择国家/地区。",
      "intro_required": "请填写简介。",
      "markets_required": "请至少选择一个市场。",
      "url_invalid": "链接格式不对(需以 http/https 开头)。",
      "work_email_not_verified": "请先完成企业邮箱验证。",
      "invalid_email": "请填写有效邮箱。",
      "cooldown": "操作太频繁,请稍候再试。",
      "hourly_limit": "发送次数过多,请一小时后再试。",
      "wrong_or_expired_code": "验证码错误或已过期。",
      "invalid_input": "请输入 6 位数字验证码。",
      "too_large": "图片太大(最大 5MB)。",
      "type_not_allowed": "仅支持 JPG/PNG/WebP 图片。",
      "not_logged_in": "请先登录。",
      "network": "网络错误,请重试。",
      "server": "服务器错误,请稍后再试。"
    },
    "status": {
      "verified": "状态:已认证",
      "pending": "状态:待审核",
      "rejected": "状态:未通过 — 请修改后重新提交",
      "suspended": "状态:已停用"
    },
    "home": "返回首页",
    "optional": "选填",
    "partner": "合作方入驻",
    "dev": "开发者入驻",
    "about": "标有 * 的项目为必填项。",
    "first": "请填写公司资料，标有 * 的项目为必填项。",
    "welcome": "保存工作室资料后，即可继续提交游戏。",
    "studio": "工作室或开发者名称",
    "email": "商务联系邮箱",
    "loginEmail": "使用登录邮箱",
    "studioIntro": "工作室简介",
    "avatar": "工作室头像",
    "editable": "资料保存后可随时修改",
    "uploadLogo": "上传自己的 Logo",
    "pickHint": "选择默认头像，或上传自己的 Logo。",
    "fileHint": "JPG、PNG 或 WebP，最大 5 MB",
    "continue": "保存并继续提交游戏",
    "continueHint": "保存后可继续填写游戏资料",
    "progress": "入驻进度",
    "company": "公司资料",
    "direction": "合作方向",
    "identity": "身份认证",
    "private": "认证材料仅审核团队可见",
    "companyName": "公司英文名称",
    "addNames": "添加其他语言名称",
    "logo": "公司 Logo",
    "choose": "点击上传",
    "drag": " 或拖放图片到这里",
    "search": "搜索或选择",
    "intro": "公司简介",
    "introHint": "简要介绍公司和希望合作的项目，代表作可在下方单独添加。",
    "steam": "添加 Steam 发行商主页（选填）",
    "next": "下一步",
    "prev": "上一步",
    "code": "6 位验证码",
    "visibility": "至少有一款游戏通过审核的开发者可解锁此邮箱，每月有次数上限。",
    "edit": "保存修改"
  },
  ko: {
    "titleDev": "스튜디오 정보",
    "titlePar": "파트너 프로필",
    "leadDev": "스튜디오 정보입니다. 언제든지 수정할 수 있으며 저장 즉시 반영됩니다.",
    "locked": "먼저 <a href=\"/login.html\">로그인</a>해 주세요.",
    "multi": "(복수 선택 가능)",
    "d2n": "인증된 파트너가 연락처를 열람할 때 보이는 이메일입니다.",
    "lpSolo": "1인 개발자",
    "lpTeam": "소규모 팀",
    "lpStudio": "스튜디오",
    "d6n": "팀과 작품 방향에 대한 한두 문장.",
    "savedDev": "저장되었습니다.",
    "ph_name_zh": "중문명(선택)",
    "ph_name_ko": "한글명(선택)",
    "p3": "업무 유형",
    "p4": "국가 / 지역",
    "p6": "관심 장르",
    "p7": "퍼블리싱 또는 투자 가능 지역",
    "p8": "Steam 퍼블리셔 페이지",
    "p9": "공식 웹사이트",
    "pubLabel": "파트너 페이지에 이메일 공개",
    "pubHintOff": "이메일이 공개되지 않습니다. 개발자의 관심은 저희가 수집해 <b>매월 정리해 보내드립니다</b>.",
    "p11": "인증 방식",
    "pw1": "회사 이메일",
    "pw1n": "회사 도메인 이메일(예: you@yourcompany.com)을 사용하세요. 6자리 코드를 보내드립니다.",
    "sendCode": "코드 보내기",
    "verify": "확인",
    "verified": "인증됨:",
    "p12": "인증 이미지",
    "p12n": "JPG/PNG/WebP, 최대 5MB. 심사팀에게만 공개됩니다.",
    "uploading": "업로드 중…",
    "save": "심사 제출",
    "saving": "제출 중…",
    "saved": "제출되었습니다. 곧 심사하겠습니다.",
    "codeSent": "코드를 보냈습니다. 받은편지함(스팸함 포함)을 확인하세요.",
    "errors": {
      "studio_name_required": "스튜디오 이름을 입력하세요.",
      "contact_email_invalid": "올바른 이메일을 입력하세요.",
      "proof_type_invalid": "인증 방식을 선택하세요.",
      "proof_image_required": "인증 이미지를 업로드하세요.",
      "name_required": "회사 영문명을 입력하세요.",
      "logo_required": "로고를 업로드하세요.",
      "kinds_required": "업무 유형을 선택하세요.",
      "region_invalid": "목록에서 국가/지역을 선택하세요.",
      "intro_required": "소개를 입력하세요.",
      "markets_required": "시장을 하나 이상 선택하세요.",
      "url_invalid": "URL 형식을 확인하세요(http/https로 시작).",
      "work_email_not_verified": "먼저 회사 이메일 인증을 완료하세요.",
      "invalid_email": "올바른 이메일을 입력하세요.",
      "cooldown": "잠시 후 다시 시도해 주세요.",
      "hourly_limit": "요청이 너무 많습니다. 1시간 후 다시 시도하세요.",
      "wrong_or_expired_code": "코드가 틀렸거나 만료되었습니다.",
      "invalid_input": "6자리 숫자 코드를 입력하세요.",
      "too_large": "이미지가 너무 큽니다(최대 5MB).",
      "type_not_allowed": "JPG/PNG/WebP 이미지만 지원합니다.",
      "not_logged_in": "먼저 로그인해 주세요.",
      "network": "네트워크 오류입니다. 다시 시도하세요.",
      "server": "서버 오류입니다. 나중에 다시 시도하세요."
    },
    "status": {
      "verified": "상태: 인증 완료",
      "pending": "상태: 심사 대기",
      "rejected": "상태: 반려됨 — 수정 후 다시 제출해 주세요",
      "suspended": "상태: 정지됨"
    },
    "home": "홈으로",
    "optional": "선택",
    "partner": "파트너 등록",
    "dev": "개발자 등록",
    "about": "* 표시 항목은 필수입니다.",
    "first": "회사 정보를 입력해 주세요. * 표시 항목은 필수입니다.",
    "welcome": "스튜디오 정보를 저장하면 게임을 제출할 수 있습니다.",
    "studio": "스튜디오 또는 개발자 이름",
    "email": "비즈니스 연락 이메일",
    "loginEmail": "로그인 이메일 사용",
    "studioIntro": "스튜디오 소개",
    "avatar": "스튜디오 아이콘",
    "editable": "저장 후에도 수정할 수 있습니다",
    "uploadLogo": "내 로고 업로드",
    "pickHint": "기본 아이콘을 선택하거나 로고를 업로드하세요.",
    "fileHint": "JPG, PNG 또는 WebP, 최대 5 MB",
    "continue": "저장 후 게임 등록하기",
    "continueHint": "다음 단계 · 게임 정보",
    "progress": "등록 진행 상황",
    "company": "회사 정보",
    "direction": "협업 분야",
    "identity": "인증",
    "private": "인증 자료는 심사팀만 볼 수 있습니다",
    "companyName": "회사 영문명",
    "addNames": "다른 언어 이름 추가",
    "logo": "회사 로고",
    "choose": "이미지 선택",
    "drag": " 또는 여기에 끌어 놓기",
    "search": "검색 또는 선택",
    "intro": "회사 소개",
    "introHint": "회사와 찾고 있는 게임을 간단히 소개해 주세요. 대표작은 아래에 추가할 수 있습니다.",
    "steam": "Steam 배급사 페이지 추가 (선택)",
    "next": "다음",
    "prev": "이전",
    "code": "인증번호 6자리",
    "visibility": "심사를 통과한 게임이 있는 개발자만 월별 한도 내에서 이메일을 볼 수 있습니다.",
    "edit": "변경 사항 저장"
  },
};

Object.assign(I18N.zh,{
  works:'代表作品（选填，最多 3 款）',workTitle:'游戏名称',workLink:'商店或官网链接',clearWork:'清除',
  worksHint:'作品将在公司主页公开。填写游戏名称和 HTTPS 链接。Steam 游戏页可自动显示封面。清除后保存即可移除。',
  shareTopics:'在公司主页公开所选的平台、项目阶段、非资金服务、游戏品类和市场',
  shareNote:'默认不公开这些选项。资金信息、理想项目描述和审核材料始终保密。',
  workError:'请填写游戏名称和不重复的 HTTPS 链接。Steam 请使用游戏详情页链接。'
});
Object.assign(I18N.en,{
  works:'Selected titles (optional, up to 3)',workTitle:'Game title',workLink:'Store or website URL',clearWork:'Clear',
  worksHint:'These games will appear on your public profile. Enter a title and HTTPS link. Steam game links can display cover art. Clear and save to remove.',
  shareTopics:'Publish my selected platforms, stages, non-financial services, genres and markets on my company profile',
  shareNote:'Private by default. Funding details, ideal project descriptions and verification documents stay private.',
  workError:'Enter a game title and a unique HTTPS link. For Steam, use the game page URL.'
});
Object.assign(I18N.ko,{
  works:'대표작 (선택, 최대 3개)',workTitle:'게임 이름',workLink:'스토어 또는 공식 사이트 URL',clearWork:'지우기',
  worksHint:'회사 페이지에 공개됩니다. 게임 이름과 HTTPS 링크를 입력해 주세요. Steam 게임 링크는 표지를 자동으로 표시할 수 있습니다. 지운 후 저장하면 삭제됩니다.',
  shareTopics:'선택한 플랫폼, 프로젝트 단계, 자금 외 지원 분야, 장르 및 지역을 회사 페이지에 공개합니다',
  shareNote:'기본 설정은 비공개입니다. 자금 정보, 희망 프로젝트 설명 및 인증 자료는 항상 비공개입니다.',
  workError:'게임 이름과 중복되지 않는 HTTPS 링크를 입력해 주세요. Steam은 게임 상세 페이지 링크를 사용해 주세요.'
});

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
let lang = SryNav.language;
const T = () => I18N[lang];
for (const locale of Object.keys(I18N)) {
  I18N[locale].errors.invalid_works=I18N[locale].workError;
  Object.assign(I18N[locale].errors, SryTerms.errors('partner', locale));
}
const steps = all('.step'), panels = all('.panel');
let matchingForm;
const selected = {kinds:new Set(), genres:new Set(), markets:new Set()};
let account, loadError, step = 0, submitting = false, uploads = 0;
let devLogo = 'preset:solo', parLogo = '', proof = '', regionCode = '', verifiedEmail = '';
let continueToGame = false, hasCompany = false;

function setIcon(node, name, size=19) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const path = document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d', icons[name]);
  for (const [key,value] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',
    'aria-hidden':true,fill:'none',stroke:'currentColor','stroke-width':1.8,
    'stroke-linecap':'round','stroke-linejoin':'round'})) svg.setAttribute(key,value);
  svg.append(path);
  node.replaceChildren(svg);
}
all('[data-icon]').forEach(node => setIcon(node,node.dataset.icon,node.classList.contains('badge') ? 22 : 18));
function preview(node, url) {
  const img = new Image();
  img.alt = '';
  img.src = url;
  node.replaceChildren(img);
}

async function api(path, data) {
  const options = data instanceof FormData ? {method:'POST',body:data} :
    data ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)} : {};
  const res = await fetch('/api/profile/'+path, options).catch(()=>null);
  const json = res && await res.json().catch(()=>null);
  if (!json) throw 'network';
  if (!json.ok) throw json.error || 'server';
  return json;
}

function message(node, text='', kind='') {
  node.className = kind;
  node.textContent = text;
}
function error(node,key) {
  message(node,T().errors[key] || T().errors.server,'err');
}

function chips(key, options, labels) {
  const buttons = options.map(value=>{
    const button = document.createElement('button');
    button.className = 'chip';
    button.value = value;
    button.textContent = labels[lang][value];
    const values = selected[key];
    button.setAttribute('aria-pressed',values.has(value));
    button.onclick = ()=>{
      clearFieldError(button);
      if(key==='markets'){
        const next=SryMatch.selectRegion([...values],value);
        values.clear();
        for(const entry of next)values.add(entry);
        for(const option of button.parentNode.children) option.setAttribute('aria-pressed',values.has(option.value));
      } else if (values.has(value)) values.delete(value);
      else values.add(value);
      button.setAttribute('aria-pressed',values.has(value));
    };
    return button;
  });
  $('#par-'+key).replaceChildren(...buttons);
}

// Search by local name, English name or ISO code.
const region = $('#par-region'), list = $('#region-list');
let cursor = -1;
function closeList() {
  list.hidden = true;
  region.setAttribute('aria-expanded',false);
  region.removeAttribute('aria-activedescendant');
  cursor = -1;
}
function setRegion(code) {
  if (code) clearFieldError(region);
  regionCode = code;
  region.value = code ? regionNames[code].local : '';
  closeList();
}
function showRegions(q) {
  const search = q.toLowerCase().trim();
  const hits = CC.filter(code=>{
    const {local,en} = regionNames[code];
    return code.toLowerCase()===search || [local,en].some(n=>n.toLowerCase().includes(search));
  }).sort((a,b)=>regionNames[a].local.localeCompare(regionNames[b].local,lang));
  closeList();
  list.replaceChildren(...hits.map(code=>{
    const item = document.createElement('div');
    item.className = 'item';
    item.id = 'country-'+code;
    item.setAttribute('role','option');
    item.textContent = flagOf(code)+' '+regionNames[code].local;
    item.onmousedown = e=>e.preventDefault();
    item.onclick = ()=>setRegion(code);
    return item;
  }));
  list.hidden = !hits.length;
  region.setAttribute('aria-expanded',!list.hidden);
}
region.onfocus = ()=>{ region.select(); showRegions(''); };
region.onclick = ()=>{ if (list.hidden) showRegions(regionCode ? '' : region.value); };
region.oninput = ()=>{regionCode='';showRegions(region.value);};
region.onblur = ()=>{
  const typed = region.value.trim().toLowerCase();
  const match = CC.find(c=>[c,regionNames[c].local,regionNames[c].en].some(s=>s.toLowerCase()===typed));
  if (match) setRegion(match);
  else closeList();
};
region.onkeydown = e=>{
  if (e.key==='Escape') return closeList();
  if (e.key==='Enter' && !list.hidden) {
    e.preventDefault();
    list.children[Math.max(0,cursor)]?.click();
  }
  if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  if (list.hidden) showRegions(regionCode ? '' : region.value);
  if (list.hidden) return;
  list.children[cursor]?.setAttribute('aria-selected',false);
  cursor = Math.max(0,Math.min(cursor+(e.key==='ArrowDown'?1:-1),list.children.length-1));
  const item = list.children[cursor];
  item.setAttribute('aria-selected',true);
  region.setAttribute('aria-activedescendant',item.id);
  item.scrollIntoView({block:'nearest'});
};

function expand(button, open) {
  $('#'+button.getAttribute('aria-controls')).hidden = !open;
  button.setAttribute('aria-expanded',open);
}
all('[aria-controls].plus').forEach(button=>{
  button.onclick = ()=>expand(button,button.getAttribute('aria-expanded')!=='true');
});
const mobile = matchMedia('(max-width:820px)');
function placeAvatar() {
  const editor = $('#avatar-editor');
  if (mobile.matches) $('#mobile-avatar').append(editor);
  else $('#f-dev aside').prepend(editor);
}
mobile.addEventListener('change',placeAvatar);
placeAvatar();

function renderAvatar() {
  const uploaded = !devLogo.startsWith('preset:');
  const avatar = $('#avatar');
  const labels = {solo:T().lpSolo,team:T().lpTeam,studio:T().lpStudio};
  all('[data-preset]').forEach(button=>{
    const name = button.dataset.preset;
    const icon = {solo:'person',team:'group',studio:'building'}[name];
    const on = devLogo==='preset:'+name;
    button.setAttribute('aria-pressed',on);
    button.setAttribute('aria-label',labels[name]);
    button.title = labels[name];
    setIcon(button,icon,25);
    if (on) setIcon(avatar,icon,62);
  });
  const up = $('#dev-up');
  up.setAttribute('aria-label',T().uploadLogo);
  up.setAttribute('aria-pressed',uploaded);
  if (uploaded) {preview(up,devLogo);preview(avatar,devLogo);}
  else setIcon(up,'up',24);
}
all('[data-preset]').forEach(button=>{
  button.onclick = ()=>{devLogo='preset:'+button.dataset.preset;renderAvatar();};
});
$('#dev-upload').onclick = ()=>$('#dev-up').click();
function syncBusy() {
  for (const button of [...steps,$('#prev'),$('#next'),$('#par-save'),$('#dev-save')]) {
    button.disabled = submitting || uploads>0;
  }
}
function bindUpload(fileId,buttonId,msgId,kind,done) {
  const input=$(fileId), button=$(buttonId), msg=$(msgId);
  const upload = async file=>{
    if (!file || button.disabled || submitting) return;
    if (file.size>5*1024*1024) return error(msg,'too_large');
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) return error(msg,'type_not_allowed');
    button.disabled=true;
    uploads++;
    syncBusy();
    message(msg,T().uploading,'uploading');
    try {
      const data = new FormData();
      data.append('file',file);
      data.append('kind',kind);
      const result = await api('upload',data);
      done(result.url);
      clearFieldError(button);
      message(msg);
    } catch(e) {error(msg,e);}
    finally {button.disabled=false;uploads--;syncBusy();}
  };
  input.onchange = ()=>{upload(input.files[0]);input.value='';};
  button.onclick = ()=>input.click();
  button.ondragover = e=>{e.preventDefault();button.classList.add('dragging');};
  button.ondragleave = ()=>button.classList.remove('dragging');
  button.ondrop = e=>{e.preventDefault();button.classList.remove('dragging');upload(e.dataTransfer.files[0]);};
}
bindUpload('#dev-logofile','#dev-up','#dev-upload-msg','logo',url=>{devLogo=url;renderAvatar();});
bindUpload('#par-logofile','#par-logobtn','#logo-msg','logo',url=>{parLogo=url;preview($('#par-logoprev'),url);});
bindUpload('#par-file','#par-upbtn','#proof-msg','proof',url=>{proof=url;preview($('#par-preview'),url);});

function syncProof() {
  const byEmail = $('#par-prooftype').value==='work_email';
  $('#p-workmail').hidden=!byEmail;
  $('#p-proofimg').hidden=byEmail;
  $('#work-badge').hidden=!verifiedEmail;
  $('#work-badge').textContent=verifiedEmail ? T().verified+' '+verifiedEmail : '';
}
$('#par-prooftype').onchange=syncProof;
const validEmail = value=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
const workMsg = $('#work-msg');
$('#work-send').onclick=async()=>{
  const email=$('#work-email').value.trim().toLowerCase();
  if (!validEmail(email)) return error(workMsg,'invalid_email');
  message(workMsg);
  $('#work-send').disabled=true;
  try {
    await api('send-work-code',{email});
    $('#work-coderow').style.display='flex';
    message(workMsg,T().codeSent,'ok');
    $('#work-code').focus();
  } catch(e) {error(workMsg,e);}
  finally {setTimeout(()=>{$('#work-send').disabled=false;},3000);}
};
$('#work-verify').onclick=async()=>{
  const email=$('#work-email').value.trim().toLowerCase();
  const code=$('#work-code').value.trim();
  if (!/^\d{6}$/.test(code)) return error(workMsg,'invalid_input');
  $('#work-verify').disabled=true;
  try {
    const result=await api('verify-work-code',{email,code});
    verifiedEmail=result.verified_email;
    syncProof();
    $('#work-coderow').style.display='none';
    message(workMsg);
  } catch(e) {error(workMsg,e);}
  finally {$('#work-verify').disabled=false;}
};
function syncVisibility(){
  $('#pubHintOn').hidden=!$('#par-public').checked;
  $('#pubHintOff').hidden=$('#par-public').checked;
}
$('#par-public').onchange=syncVisibility;

function renderStep() {
  const t = T();
  panels.forEach((panel,i)=>{panel.hidden=i!==step;});
  steps.forEach((button,i)=>{
    button.classList.toggle('active',i===step);
    button.classList.toggle('completed',i<step);
    if(i===step) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  $('#lead').textContent=step===0 ? t.first : t.about;
  $('#step-title').textContent=steps[step].textContent;
  $('#step-number').textContent=String(step+1).padStart(2,'0');
  $('#next-hint').textContent=t.next+' · '+t.direction;
  $('#next-hint').hidden=step!==0;
  $('#prev').hidden=step===0;
  $('#next').hidden=step===2;
  $('#par-save').hidden=step!==2;
  $('#par-save').textContent=submitting ? t.saving : account.status==='verified' ? t.edit : t.save;
}
function renderStatus() {
  const status=$('#statusbar');
  status.hidden=account.role!=='partner' || (!hasCompany && account.status==='pending');
  status.textContent=T().status[account.status] || '';
}
function render() {
  const t=T();
  SryNav.viewer(account);
  const roles={en:['PARTNER','DEVELOPER'],zh:['合作方','开发者'],ko:['파트너','개발자']};
  $('#kicker').textContent=account ? 'SRY GAME HUB / '+roles[lang][account.role==='partner'?0:1] : 'SRY GAME HUB';
  all('[data-t]').forEach(node=>{node.textContent=t[node.dataset.t];});
  all('[data-ph]').forEach(node=>{node.placeholder=t[node.dataset.ph];});
  all('.work-row').forEach((row,i)=>{
    for(const input of row.querySelectorAll('input')) input.setAttribute('aria-label',input.placeholder+' '+(i+1));
    row.querySelector('button').setAttribute('aria-label',t.clearWork+' '+(i+1));
  });
  if (!account) {
    if (loadError) {
      $('#locked').hidden=false;
      if (loadError==='not_logged_in' || loadError==='no_account') $('#locked').innerHTML=t.locked;
      else error($('#locked'),loadError);
    }
    return;
  }
  renderStatus();
  matchingForm.language(lang);
  if (account.role==='developer') {
    $('#f-dev h2').hidden=!continueToGame;
    $('#title').textContent=continueToGame ? t.dev : t.titleDev;
    $('#lead').textContent=continueToGame ? t.welcome : t.leadDev;
    $('#save-hint').textContent=continueToGame ? t.continueHint : '';
    $('#dev-save span').textContent=continueToGame ? t.continue : t.edit;
    $('#dev-save i').hidden=!continueToGame;
    renderAvatar();
  } else {
    $('#title').textContent=hasCompany ? t.titlePar : t.partner;
    buildRegionNames();
    if (regionCode) setRegion(regionCode);
    chips('kinds',KINDS,KIND_L);
    chips('genres',GENRES,GENRE_L);
    chips('markets',SryMatch.regions,regionLabels);
    const proofType=$('#par-prooftype');
    const current=proofType.value || account.profile?.proof_type;
    proofType.replaceChildren(...PARTNER_PROOF.map(v=>new Option(PARTNER_PROOF_L[lang][v],v)));
    if (PARTNER_PROOF.includes(current)) proofType.value=current;
    $('#pubHintOff').innerHTML=t.pubHintOff;
    syncVisibility();
    syncProof();
    SryTerms.renderConsent($('#par-terms-label'),'partner',lang);
    renderStep();
  }
  document.title=$('#title').textContent+' · SRY Game Hub';
}
SryNav.onLanguage(next=>{lang=next;render();});
function clearErrors(){
  all('[aria-invalid]').forEach(node=>node.removeAttribute('aria-invalid'));
  all('.inline-error').forEach(node=>node.remove());
  message($('#par-msg'));
  message($('#dev-msg'));
}
function invalid(id,key) {
  const node=$(id);
  const feedback=document.createElement('p');
  feedback.setAttribute('role','alert');
  feedback.className='err inline-error';
  feedback.textContent=T().errors[key] || T().errors.server;
  (node.closest('.field') || node.parentElement).append(feedback);
  node.setAttribute('aria-invalid',true);
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'center'});
  return false;
}
function clearFieldError(node){
  const field=node.closest('.field');
  field?.querySelector('.inline-error')?.remove();
  field?.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');
}
document.addEventListener('input',e=>clearFieldError(e.target));
const value = id=>$(id).value.trim();
const readWorks=()=>[0,1,2].map(i=>({title:value('#work-title-'+i),url:value('#work-url-'+i)}));
all('[data-clear]').forEach(button=>{
  button.onclick=()=>{
    for(const input of button.parentNode.querySelectorAll('input')) input.value='';
    clearFieldError(button);
    button.parentNode.querySelector('input').focus();
  };
});
function validateWorks(){
  const seen=new Set();
  for(const [i,{title,url}] of readWorks().entries()){
    if(!title&&!url) continue;
    let link;
    try{link=new URL(url)}catch{}
    const steam=link?.hostname==='store.steampowered.com';
    const app=steam&&link.pathname.match(/^\/app\/(\d{1,10})(?:\/|$)/);
    const key=app?'steam:'+app[1]:link?.href;
    if(!title||link?.protocol!=='https:'||link.username||link.password||!link.hostname.includes('.')||
        link.href.length>400||(steam&&!app)||seen.has(key)){
      expand($('#extra-works'),true);
      return invalid((title?'#work-url-':'#work-title-')+i,'invalid_works');
    }
    seen.add(key);
  }
  return true;
}
function validate(i) {
  if (i===0) {
    if (!value('#par-name-en')) return invalid('#par-name-en','name_required');
    if (!parLogo) return invalid('#par-logobtn','logo_required');
    if (!regionCode) return invalid('#par-region','region_invalid');
    if (!value('#par-intro')) return invalid('#par-intro','intro_required');
    if(!validateWorks()) return false;
    for(const id of ['#par-web','#par-steam']) {
      if(value(id) && !/^https?:\/\/\S+$/i.test(value(id))) {
        if(id==='#par-steam') expand($('#extra-steam'),true);
        return invalid(id,'url_invalid');
      }
    }
  } else if (i===1) {
    if (!selected.kinds.size) return invalid('#par-kinds button','kinds_required');
    if (!matchingForm.read()) return false;
    if (!selected.markets.size) return invalid('#par-markets button','markets_required');
  } else {
    if (!validEmail(value('#par-email'))) return invalid('#par-email','contact_email_invalid');
    if ($('#par-prooftype').value==='work_email') {
      if (!verifiedEmail || (value('#work-email') && verifiedEmail!==value('#work-email').toLowerCase()))
        return invalid('#work-email','work_email_not_verified');
    } else if (!proof) return invalid('#par-upbtn','proof_image_required');
    if (!$('#par-terms').checked) {
      error($('#par-msg'),'terms_required');
      $('#par-terms').focus();
      return false;
    }
  }
  return true;
}
function navigate(target) {
  clearErrors();
  while (step<target) {
    if (!validate(step)) return;
    step++;
    renderStep();
  }
  step=target;
  renderStep();
  $('#step-title').focus({preventScroll:true});
  window.scrollTo(0,0);
}
steps.forEach((button,i)=>{button.onclick=()=>navigate(i);});
$('#prev').onclick=()=>navigate(step-1);
$('#next').onclick=()=>navigate(step+1);
$('#par-save').onclick=async()=>{
  clearErrors();
  // Earlier steps must pass validation before the last panel can open.
  if (step!==2 || !validate(step)) return;
  const matching=matchingForm.read();
  matching.regions=[...selected.markets];
  // Preserve the coarse market taxonomy consumed by existing admin filters.
  const markets=[...new Set(matching.regions.map(r=>['Global','China'].includes(r)?r:'Overseas'))];
  submitting=true;
  syncBusy();
  renderStep();
  try {
    await api('save',{
      name_en:value('#par-name-en'), name_zh:value('#par-name-zh'), name_ko:value('#par-name-ko'),
      logo:parLogo, kinds:[...selected.kinds], region:regionCode, intro:value('#par-intro'),
      genres:[...selected.genres], markets, matching,
      works:readWorks().filter(w=>w.title),share_topics:$('#share-topics').checked,
      steam_url:value('#par-steam'), website:value('#par-web'),
      contact_email:value('#par-email'), contact_public:$('#par-public').checked,
      proof_type:$('#par-prooftype').value, proof_image:proof, terms_version:SryTerms.version.partner
    });
    hasCompany=true;
    $('#title').textContent=T().titlePar;
    if(account.status==='rejected') account.status='pending';
    renderStatus();
    message($('#par-msg'),account.status==='verified' ? T().savedDev : T().saved,'ok');
  } catch(e) {error($('#par-msg'),e);}
  finally {submitting=false;syncBusy();renderStep();}
};

let previousEmail='';
$('#same-email').onchange=e=>{
  if (e.target.checked) {
    previousEmail=$('#dev-email').value;
    $('#dev-email').value=account.email;
  } else $('#dev-email').value=previousEmail;
};
$('#dev-email').oninput=()=>{
  $('#same-email').checked=value('#dev-email')===account.email;
};
$('#dev-save').onclick=async()=>{
  clearErrors();
  if (!value('#dev-studio')) return invalid('#dev-studio','studio_name_required');
  if (!validEmail(value('#dev-email'))) return invalid('#dev-email','contact_email_invalid');
  const matching=matchingForm.read();
  if(!matching)return;
  submitting=true;
  syncBusy();
  try {
    await api('save',{studio_name:value('#dev-studio'),contact_email:value('#dev-email'),
      intro:value('#dev-intro'),logo:devLogo,matching});
    message($('#dev-msg'),T().savedDev,'ok');
    if (continueToGame) location.assign('/submit-game.html');
  } catch(e) {error($('#dev-msg'),e);}
  finally {submitting=false;syncBusy();}
};

async function init() {
  render();
  try {account=await api('me');}
  catch(e) {loadError=e;render();return;}
  const p=account.profile || {};
  const dev=account.role==='developer';
  matchingForm=SryMatch.mount($(dev?'#studio-matching':'#partner-matching'),account.role,lang,p.matching,CC);
  if(!dev && p.pref_budget) matchingForm.set(p.matching,p.pref_budget);
  if (dev) {
    continueToGame=!p.studio_name || new URLSearchParams(location.search).get('next')==='submit';
    $('#dev-studio').value=p.studio_name || '';
    $('#dev-email').value=p.contact_email || '';
    $('#use-login').hidden=!account.email;
    $('#same-email').checked=!!account.email && account.email===p.contact_email;
    devLogo=p.logo || 'preset:solo';
  } else {
    hasCompany=!!p.name_en;
    for(const key of ['kinds','genres']) selected[key]=new Set(p[key] || []);
    selected.markets=new Set(p.matching?.regions?.length ? p.matching.regions : p.markets || []);
    if(selected.markets.has('Global')) selected.markets=new Set(['Global']);
    for(const l of ['en','zh','ko']) $('#par-name-'+l).value=p['name_'+l] || '';
    $('#par-web').value=p.website || '';
    $('#par-steam').value=p.steam_url || '';
    (p.works||[]).slice(0,3).forEach((w,i)=>{
      $('#work-title-'+i).value=w.title;
      $('#work-url-'+i).value=w.url;
    });
    expand($('#extra-works'),!!p.works?.length);
    $('#share-topics').checked=p.share_topics===true;
    $('#par-email').value=p.contact_email || '';
    $('#par-public').checked=p.contact_public!==0;
    expand($('#extra-names'),!!(p.name_zh||p.name_ko));
    expand($('#extra-steam'),!!p.steam_url);
    verifiedEmail=p.verified_email || '';
    regionCode=CC.includes(p.region) ? p.region : '';
    parLogo=p.logo || '';
    proof=p.proof_image || '';
    if (parLogo) preview($('#par-logoprev'),parLogo);
    if (proof) preview($('#par-preview'),proof);
  }
  const prefix=dev?'#dev':'#par';
  const intro=$(prefix+'-intro');
  intro.value=p.intro || '';
  intro.oninput=()=>{$(prefix+'-introcnt').textContent=intro.value.length;};
  intro.oninput();
  render();
  $(dev?'#f-dev':'#f-par').hidden=false;
}
init();
