# 行业活动草稿

仅在 draft/events-2027 分支准备内容。没有生产路由、导航改动或数据库写入。仓库公开，勿提交私密资料。草稿提交使用 `[CF-Pages-Skip]` 前缀，避免 Cloudflare Pages 自动部署预览。

## 本地预览

从仓库根目录运行以下命令，将静态预览生成到仓库外的专用目录。

```sh
python3 drafts/events/preview.py ../sry-events-preview
python3 -m http.server 3000 --bind 127.0.0.1 --directory ../sry-events-preview
```

## 更新内容

在 events.js 维护活动和专题。每条活动有固定 id、类型、举办时间、时区、主办方说明与外部入口。文字按中文、英文、韩文排列。封面由本站制作，使用自绘图案或 Unsplash 场景配图，不代表主办方官方海报。内容来自人工维护的可信源码，不接收访客提交的 HTML。

截止日前七天显示即将截止。未公布截止日期的活动保留登录确认或凭证入场说明，最迟在活动结束后移出默认列表。专题全部过期后自动隐藏。正式发布前重新核对链接、名额、截止时间、活动日期及海报授权，更新核验日期并接入正式导航。

## 首次核验记录（2026-12-23）

- [Day of the Devs](https://www.dayofthedevs.org/submit) 的表单写 Monday, January 12th。2027 年 1 月 12 日是周二。页面保留数字日期并提示提前提交，发布前需复核。
- Big Indie Pitch 的[移动端](https://www.bigindiepitch.com/event/the-big-indie-pitch-mobile-edition-at-pocket-gamer-connects-london-2027/)与 [PC 和主机](https://www.bigindiepitch.com/event/the-big-indie-pitch-pcconsole-edition-at-pocket-gamer-connects-london-2027/)场次共用同一申请表。
- [PG Connects 会前聚会](https://www.pgconnects.com/london/kick-off-party/)使用参会凭证，链接指向大会购票。
- [台北电玩展](https://tgs.tca.org.tw/?p=tickets_b2b_e)仅列商务区两天及线上预登记时限。
- [Steamworks 日历](https://partner.steamgames.com/doc/marketing/upcoming_events)列出商店经营节和本地合作游戏节。两个官方入口均要求登录后确认游戏资格。未验证特定游戏能否报名。

## 场景图片来源

- [2.jpg](https://images.unsplash.com/photo-1540575467063-178a50c2df87)
- [3.jpg](https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3)
- [4.jpg](https://images.unsplash.com/photo-1542751371-adc38448a05e)
- [8.jpg](https://images.unsplash.com/photo-1511512578047-dfb367046420)
- [9.jpg](https://images.unsplash.com/photo-1511882150382-421056c89033)
- [11.jpg](https://images.unsplash.com/photo-1514525253161-7a46d19cd819)
