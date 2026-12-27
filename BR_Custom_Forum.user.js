// ==UserScript==
// @name         💎 BR Custom Forum · Liquid Glass v6
// @namespace    https://forum.blackrussia.online
// @version      6.0.0
// @description  BR Custom Forum v6.0: Liquid Glass форум с полным набором инструментов модерации. ● Автозамена слов — сокращения автоматически заменяются на фразы при вводе. ● Умные теги {nick}, {date}, {name_fa}, {time}, {topic}, {me} подставляют данные из темы в один клик. ● Функциональные кнопки рядом с полем ответа для частых действий. ● Готовые ответы — полностью настраиваемые шаблоны (префикс темы, автоотправка, закрытие/закрепление темы, 20 бесплатно / до 74 Premium, установка одним кликом, свои шаблоны). ● Отображение времени — 남은 срок ответа в разделах модерации. ● Проверка орфографии — подсветка ошибок и подсказки. ● Кастомизация — темы, фоны, анимации, светлая/тёмная тема. ● Для руководителей: локальная статистика активности, анализ модератора, сводка по разделам, отчёты в файл. ● Бан/разбан, выдача админки, поддержка, титлы, брелки — через Telegram-бот + Cloudflare API. ● Google Forms для заявок на модерацию, автоотчёт о нарушениях в Google Таблицу.
// @author       BR Custom Forum
// @match        https://forum.blackrussia.online/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @connect      api.imgbb.com
// @connect      speller.yandex.net
// @connect      br-custom-forum.teyzunsamatov.workers.dev
// @connect      *
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%237dd3fc'/%3E%3Cstop offset='1' stop-color='%23c084fc'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='18' fill='%230b1020'/%3E%3Cpath d='M32 8 54 32 32 56 10 32Z' fill='url(%23g)'/%3E%3C/svg%3E
// @run-at       document-start
// @license      MIT
// ==/UserScript==
/* Собственная сборка BR Custom Forum. Никаких данных, валют, магазинов и статистики сторонних скриптов не используется.
   Liquid Glass техники адаптированы из MIT: instancho/liquid-glass-ui, dpawlikowski/liquid-glass, Pi-zzy/liquid-glass. */
(function () {
'use strict';
const APP = 'BR Custom Forum', VER = '5.0.0', PFX = 'bcf_';
const API_BASE = 'https://br-custom-forum.teyzunsamatov.workers.dev';
const REPORT_URL = API_BASE + '/api/bcf/alert';
const IMGBB_KEY = 'd687c97b04cbb22bd1f57ad2ce5d60b0', IMGBB_URL = 'https://api.imgbb.com/1/upload';
const GUARD_ATTR = 'data-br-custom-forum-active', GUARD_TOKEN = 'BR-CUSTOM-FORUM-GUARD-v1';
const BCF_WALLPAPERS = {"Машины & Природа":["https://i.postimg.cc/fThHC5J9/0185acd4ab82d25d60eef415adf19a2f.jpg","https://i.postimg.cc/tCW0k2yD/0bd364d1bafd05f8a319574118c8127d-(1).jpg","https://i.postimg.cc/BQGhpNX4/30028eb3ab96fa9fa4c361a1481f4952.jpg","https://i.postimg.cc/15wxBJsm/0f3efb60fe8a7ee23408471c10494803.jpg","https://i.postimg.cc/YqwXR8hv/7bd2995d3f3cb531afd718b714426ac9.jpg","https://i.postimg.cc/65nscYwP/1044297b290600b762afb82c15bae15c.jpg","https://i.postimg.cc/SNpZdVJz/99dedb1c832c9c01bbffe979ac0298b5.jpg","https://i.postimg.cc/NfmhDpYP/1a4baac8a11bb3a0e9affef725518ba4.jpg","https://i.postimg.cc/wTdW2F7y/b3a35bba489d6306b454d8b089e1e4bd.jpg","https://i.postimg.cc/3rP52PMf/1aed27558f343f06c5e4ac09d9f809ae.jpg","https://i.postimg.cc/Prk6yKPQ/c679a199d8f22d305b12ecf0ba7f0085-(1).jpg","https://i.postimg.cc/dQzPGzM3/25bd6fd4c7a3788993548eba635101ca.jpg","https://i.postimg.cc/Prk6yKPb/c80f1dfbd2605f7251c6337de63afba2.jpg","https://i.postimg.cc/28hpG2rj/2a6ac84ccb57f9fefe2798dfbde25319.jpg","https://i.postimg.cc/hPqCsMf9/d0d55c3c2dcd506fd0e1fab4cff6303e.jpg","https://i.postimg.cc/fTm4CBZ6/2b62da001ec93a3c56748aac28b5d62b.jpg","https://i.postimg.cc/WbP98Sh6/db80a3e81622370d4add365252121345.jpg","https://i.postimg.cc/Vs3QX3yH/302b4fc779b7ba571e985b8594d88af1.jpg","https://i.postimg.cc/8kfmfYmC/2d332406197d20278a6add33a10c7507.jpg","https://i.postimg.cc/h4HWVHF0/37ef3ecdd7290c544d3f985da3523a66.jpg","https://i.postimg.cc/PfvQv7Qx/469276dcef747a64f7852f8f7a0b94fb.jpg","https://i.postimg.cc/SQwFcw0r/3be529306ec559e6ccfa801b34b0d09f.jpg","https://i.postimg.cc/XNBkBPkq/9462c11f99d851e2133b1b2474e5f14b.jpg","https://i.postimg.cc/RCj5wjrq/546d58a69d51b5525cd97a62395ff7fc.jpg","https://i.postimg.cc/zDHFHQF5/f5a524b0d731a3a15e5700316b1c4cbd.jpg","https://i.postimg.cc/7Pp8Spvg/64de71a19c72c32c4cbcbbb0a08dad13.jpg","https://i.postimg.cc/Y2LzLPzC/fc63221ccd2f821d0d10312ab9a917c0.jpg","https://i.postimg.cc/hPTFspct/656d41426bc16d1bba435e1c6bf8cdd6.jpg","https://i.postimg.cc/jdPVcZts/07a244796226ce7b18d994cdb5c676dc.jpg","https://i.postimg.cc/02Dgncx0/6e81f9309ca7c329754b069a77c45acd.jpg","https://i.postimg.cc/J4ZwxPmx/0880a8943b1a4a68e00d74255d08b242.jpg","https://i.postimg.cc/zXKm708Y/77a7713d630a2765a189fd1ff60f98c0.jpg","https://i.postimg.cc/WbgR8Xj6/77ffa189c556187d1aca079e0248c473.jpg","https://i.postimg.cc/xjkVJ9Zz/7ec94f09c0400795ff8c600f3c21a7d1.jpg","https://i.postimg.cc/gcfF3f9x/871f07adb56b7dc714fd729c6166e6f3.jpg","https://i.postimg.cc/jqG0yGV6/880435d08da4f6553ed9b561a1ffbf4a.jpg","https://i.postimg.cc/XNTS9TMP/884179968ac3a009a2df453ea3fd4c8d.jpg","https://i.postimg.cc/sD7FmwyJ/92b6237e0a7f2888768c4cf1fa43277d.jpg","https://i.postimg.cc/jqG0yGV8/9bebf25f4b390925d133d7831d4f2164.jpg","https://i.postimg.cc/Dftk1tVj/a10b2a4ed36974434fca78f68fb3d585.jpg","https://i.postimg.cc/fW6nY643/b607d0645b48424aa8f1ca7a9507c4fc.jpg","https://i.postimg.cc/J4ZwxPmp/b8ed4156118706620fee2e60065b8b91.jpg","https://i.postimg.cc/L6LdDNRN/b95cd8439fc6b6ebf1b91ee3bef02c54.jpg","https://i.postimg.cc/KcdStdXL/c158aa687941766bb9289c9011f5d5f4.jpg","https://i.postimg.cc/ZKpkHV4J/cbb52a882105cf814a0a3ed2168eef37.jpg","https://i.postimg.cc/gk89sNmF/d42730f8e96a8e329eee76ecd1e0af1c.jpg","https://i.postimg.cc/9Xv5yv3b/d68de7971400377b0881565883e249bf.jpg","https://i.postimg.cc/zD9ZT9mK/d891e51065322a04a50d661ab6fb470c.jpg","https://i.postimg.cc/sD7FmwyN/db4dd589be056ab2b2191423f6f9e43c.jpg","https://i.postimg.cc/pXzNCqxw/e8052342a0eda329224eabded4fd7653.jpg","https://i.postimg.cc/GhG0Kqdd/ec73692ab65c02cd2df2ede2921136a1.jpg","https://i.postimg.cc/Njc3zmjh/efc090eda495242466ff40e0d3fc5071.jpg","https://i.postimg.cc/tCW0k2yv/f7f2ef062768ce8c6ab76eeb7dec58ad.jpg","https://i.postimg.cc/3JmM1nYJ/ff0f47f7c359584ff3d6fad6d6f09957.jpg"],"Аниме Арт":["https://i.postimg.cc/LsZ83jCg/091472f1ecb725e6ac371faea4ffbebe.jpg","https://i.postimg.cc/3wDxF2Sp/20f116c27cfb3bfc105a7f918b1f2bc8.jpg","https://i.postimg.cc/Zqy5x67R/33d13e57b4d58f1c7b4f67e91b194774.jpg","https://i.postimg.cc/CKfxsbPK/4a99d606ecdcb8972504cf41fe47cc2b.jpg","https://i.postimg.cc/Pq85Q13X/5de4f7a34b32ad89ae56b0ba7a1b82c4.jpg","https://i.postimg.cc/xdb13Lx8/6fb485c2ffb3c57a2fd416fc9830f060.jpg","https://i.postimg.cc/hG7t1Vyt/8b0d7db4f7899489c7c8f2be3a6aea80.jpg","https://i.postimg.cc/VNbkWXGr/8dc2f6fda9f6c1f68fa36671bce31ef6.jpg","https://i.postimg.cc/XvyYk9Hd/c83aa4cdbff2241148e27d99d8180485.jpg","https://i.postimg.cc/vm6Zt5qn/e48cb63a72d65419b05229ba8cdab4e2.jpg","https://i.postimg.cc/k5tgvW1W/fb6aefae8686b08cc6fcf67613d8f7da.jpg","https://i.postimg.cc/rmM2R4vq/037871995e93b6a628110a6e2514379e.jpg","https://i.postimg.cc/cH0Gt3VG/14ea9b63668d521a1024e986c4bec707.jpg","https://i.postimg.cc/Y2LzLPzC/2d65eec34a18847d59591490f41cdb77.jpg","https://i.postimg.cc/NMBv2XWw/3327ac2c881524bebcb7c77c24c85fd5.jpg","https://i.postimg.cc/cH0Gt3Vq/3b64cac23b23a01c24eca1d5652adb97.jpg","https://i.postimg.cc/9MCHw9vh/52ba18f5d2a4a7fae730177e862d4eb3.jpg","https://i.postimg.cc/FRNXkSwW/7966fd70c891a9d00319ddf4800e80c6.jpg","https://i.postimg.cc/QthZK7RD/8a29c6d382f48b3dd5383eff67413f65.jpg","https://i.postimg.cc/zB8YHh49/b8593e6d4ccb79212e52a3357157350d.jpg","https://i.postimg.cc/0QP1KSLk/be394c425ab59b37259f8e582af4ba92.jpg","https://i.postimg.cc/DZn34Gtn/c5c1ce89f8eb88b5d3ad494a8f4c3b30.jpg","https://i.postimg.cc/Twfv5bZR/d400dcdb653b74ae19834a089508bf81.jpg","https://i.postimg.cc/63tx4ZFk/da698024f3af035bf8f84c01810bfe80.jpg","https://i.postimg.cc/W3TcqZx8/e72f6d9de0503ea952fbdd07e655f016-(1).jpg","https://i.postimg.cc/d1wcZCgg/f70de7b94e14a65578facc8f9d18f4bf.jpg","https://i.postimg.cc/d1wcZCgN/f8337684ee6984b2198dacee61479183.jpg","https://i.postimg.cc/fLDQSd1H/fa98fb37dd17e516663d8b4aad6894f4.jpg"],"Живые обои (PC)":["https://i.postimg.cc/xTVHr2Q3/hug.gif","https://i.postimg.cc/5NXwq0nB/babako.gif","https://i.postimg.cc/vTY4BQZ2/nezuko.gif","https://i.postimg.cc/90kchVRc/waifu.gif","https://i.postimg.cc/SRnpV5Tp/osaka-lofi-banner.gif","https://i.postimg.cc/Vk8kLfZk/cherry.gif","https://i.postimg.cc/ncvn58Vs/kirokaze.gif","https://i.postimg.cc/fbgsXDCP/kirokaze-(1).gif","https://i.postimg.cc/90dsxhdJ/pokemon.gif","https://i.postimg.cc/sgX0WSNH/background-kereta.gif","https://i.postimg.cc/j57jSDTn/adventure-time.gif","https://i.postimg.cc/L6Rsm4bP/cat-kedi.gif","https://i.postimg.cc/pd8T29RX/rust-oil-rig.gif","https://i.postimg.cc/Hnt8Tr0Q/u-afcd953.gif","https://i.postimg.cc/PJbYN3H1/bliss-winxp.gif","https://i.postimg.cc/q79kSpKc/shinobu.gif"],"Вайб":["https://i.ibb.co/gYp514n/IMG-20261101-193312-304.jpg","https://i.ibb.co/wZjFjJC3/IMG-20261101-193312-791.jpg","https://i.ibb.co/XMgwq4V/IMG-20261101-193311-945.jpg","https://i.ibb.co/PGJ4j5Fs/IMG-20261101-193312-149.jpg","https://i.ibb.co/VcFmNbbv/IMG-20261101-193306-224.jpg","https://i.ibb.co/6R2vDXR6/IMG-20261101-193306-069.jpg","https://i.ibb.co/0j9bkhYb/IMG-20261101-193305-649.jpg","https://i.ibb.co/WNhM43gp/IMG-20261101-193305-805.jpg","https://i.ibb.co/0RH7JXMc/IMG-20261101-193258-972.jpg","https://i.ibb.co/C5TqrHmF/IMG-20261101-193258-166.jpg","https://i.ibb.co/Gv9JDgH6/IMG-20261101-193258-872.jpg","https://i.ibb.co/Qgnf9DJ/IMG-20261101-193258-925.jpg","https://i.ibb.co/2fj6yQT/IMG-20261101-193241-712.jpg","https://i.ibb.co/5XDYz78v/IMG-20261101-193241-783.jpg","https://i.ibb.co/cKTZXbyN/IMG-20261101-193241-584.jpg","https://i.ibb.co/bgbx91rR/IMG-20261101-193242-092.jpg","https://i.ibb.co/9kfdmD3h/IMG-20261101-193234-871.jpg","https://i.ibb.co/cKg3SkGP/IMG-20261101-193234-875.jpg","https://i.ibb.co/7xyjmxxH/IMG-20261101-193234-774.jpg","https://i.ibb.co/cnggwbj/IMG-20261101-193235-007.jpg","https://i.ibb.co/zWmcRDwf/IMG-20261101-193232-660.jpg","https://i.ibb.co/h1cQSrWr/IMG-20261101-193233-029.jpg","https://i.ibb.co/T3hxqQq/IMG-20261101-193232-868.jpg","https://i.ibb.co/Ng2jZrDh/IMG-20261101-193232-874.jpg","https://i.ibb.co/Zp7fZ6zC/IMG-20261101-193230-196.jpg","https://i.ibb.co/zW6817yF/IMG-20261101-193229-449.jpg","https://i.ibb.co/HLHBNdVm/IMG-20261101-193229-761.jpg","https://i.ibb.co/nq03YNY2/IMG-20261101-193229-754.jpg","https://i.ibb.co/N25Jmzdk/IMG-20261101-193225-474.jpg","https://i.ibb.co/r2Jh7wyJ/IMG-20261101-193225-188.jpg","https://i.ibb.co/DgpcHYcC/IMG-20261101-193224-812.jpg","https://i.ibb.co/XrL09tCQ/IMG-20261101-193225-394.jpg","https://i.ibb.co/6ccRCP9D/IMG-20261101-193220-950.jpg","https://i.ibb.co/vxTk8wPt/IMG-20261101-193220-997.jpg","https://i.ibb.co/fVb7rgN9/IMG-20261101-193220-688.jpg","https://i.ibb.co/ds1NnS59/IMG-20261101-193220-503.jpg","https://i.ibb.co/TMhF5Sv2/IMG-20261101-193218-272.jpg","https://i.ibb.co/DgWGyBbS/IMG-20261101-193217-624.jpg","https://i.ibb.co/0RkBPWnP/IMG-20261101-193217-947.jpg","https://i.ibb.co/9kD5pWRh/IMG-20261101-193217-764.jpg","https://i.ibb.co/4BQQSg9/IMG-20261101-193214-970.jpg","https://i.ibb.co/RkkbNTZp/IMG-20261101-193214-903.jpg","https://i.ibb.co/hRdVrqhQ/IMG-20261101-193215-370.jpg","https://i.ibb.co/wNxSVHKC/IMG-20261101-193215-437.jpg","https://i.ibb.co/1fSSV0QJ/IMG-20261101-193211-211.jpg","https://i.ibb.co/8DpqHZLK/IMG-20261101-193211-350.jpg","https://i.ibb.co/xKVxb7Gq/IMG-20261101-193211-509.jpg","https://i.ibb.co/35cHQY3t/IMG-20261101-193211-717.jpg","https://i.ibb.co/tPHbRLFf/IMG-20261101-193208-863.jpg","https://i.ibb.co/Z6tYMYnF/IMG-20261101-193208-374.jpg","https://i.ibb.co/tP8MHJ9r/IMG-20261101-193209-012.jpg","https://i.ibb.co/svVd6Tk5/IMG-20261101-193208-592.jpg"],"Огни города":["https://i.postimg.cc/50Ljb8LG/15020ac296aa3ab8b8da46db65777710-(1).jpg","https://i.postimg.cc/j5PCtyPv/182f03ba7db4be84edda6fdc52f5b6a7.jpg","https://i.postimg.cc/JnZtMjZ2/5b10b689b889be48a61e419c7534ad40.jpg","https://i.postimg.cc/JnZtMjZp/5d3e6f3b56d7530d57e6cc76bbb8e37f.jpg","https://i.postimg.cc/tTW7pFWw/5e22910a69edb226b865bbafa18a285c.jpg","https://i.postimg.cc/vBfDb5f3/802a726c4e09ef60773b6e9b5d334da7.jpg","https://i.postimg.cc/Qt1Vhc1J/86e07779c2ea825ca3ad7c185a08d2a6.jpg","https://i.postimg.cc/k4KDqWKs/c57fd23ca8031721d6c176afbb9f7182.jpg","https://i.postimg.cc/Qt1Vhc1z/d6880e813d0cee6298e7e16cfbe5d192.jpg"],"Живые обои (Phone)":["https://i.postimg.cc/Wz78xbdj/aesthetic.gif","https://i.postimg.cc/cLzmpzLq/chill-japan.gif","https://i.postimg.cc/WzSmXWys/idk.gif","https://i.postimg.cc/Dw4sXw7n/gif-chill.gif","https://i.postimg.cc/nrL9cH3R/moon-planet.gif","https://i.postimg.cc/c42t0GfH/honkai-impact.gif","https://i.postimg.cc/pTmyg0y9/te-amo-feliz-cumpleanos.gif","https://i.postimg.cc/L8y92zcF/live-wallpaper.gif","https://i.postimg.cc/V6WHPFhD/happy-birthday.gif","https://i.postimg.cc/MT5tFpMX/vibe.gif","https://i.postimg.cc/cJMcvLcQ/wallpaper.gif","https://i.postimg.cc/tg5hXmX4/honkai-impact-(1).gif","https://i.postimg.cc/Z5PNcDvL/cyberpunk.gif","https://i.postimg.cc/50D5GQ45/lofi-anime.gif","https://i.postimg.cc/TPwr3Jh4/haikyuu-hinata.gif","https://i.postimg.cc/zGfLCX5q/zerotwo.gif"],"Подборки":["https://i.ibb.co/b59hwBr5/a994b41e0b90ac001b48bb1017498d3f.jpg","https://i.postimg.cc/9f7QbDkF/0bd00269d46d7a3dd09eb273c7da02ee.jpg","https://i.ibb.co/d9Vgk43/744d7f1d0d57de6693e18048d1efbe6d.jpg","https://i.postimg.cc/0Nwynz4S/145b85f6ea6b21515ff3b308a0ee4a2a.jpg","https://i.ibb.co/q3nVSnWQ/d54959781aae587369177b561fe83cd7.jpg","https://i.postimg.cc/zfgG7yQm/17c4cd1652619576e4b6f565832c3ded.jpg","https://i.postimg.cc/zfgG7yQq/1dfc462ef8fef48a49bf8f28d6f6d989.jpg","https://i.ibb.co/wNLFK2QG/39d008985056e185c0ecf4deee5c3edc.jpg","https://i.postimg.cc/Pqw5yC7w/2640fed1ea3738e2017f0518929dd26f.jpg","https://i.postimg.cc/rm6F9MYY/1a86bc93537292184159ee3bb00c815c.jpg","https://i.postimg.cc/Kz7vXdxc/2b1790a454afdb18da1ac7c459330b05.gif","https://i.postimg.cc/c4DxbQzN/1ae2ecb5b6e631efd667ce6d7ad9fff1.jpg","https://i.postimg.cc/1zq3B8d9/2ddaa7929f4342b8883424218329581b.jpg","https://i.postimg.cc/15RRBWJF/203254b9ec32a80b6f987c1a8b21559b.jpg","https://i.postimg.cc/mDW25bxS/4500e1bee06312fa306161f79dcd1de7.jpg","https://i.ibb.co/pvFz5Vt0/89bd7e822f2836fbd0a25e27b14a48ce.jpg","https://i.postimg.cc/mrHgjPn1/54963f909932467ce747f9dc25cd2c6e.gif","https://i.ibb.co/chQ7Xr4Q/c7b0f43f47975fa80ebf9cf2a6a6ec97.jpg","https://i.postimg.cc/mDW25bxY/63d9e7dbf38b7f6b3da015dca1825850.jpg","https://i.ibb.co/jPy39wMZ/1c4e0a9b88175418eb55c09c4524e0f8.jpg","https://i.postimg.cc/fb9RCVPs/6c76563cad195ca18a57ee770a9d85c1.jpg","https://i.ibb.co/9k08QpYj/154cc53ef68ee6042b5c6c37ce3dd40f.jpg","https://i.postimg.cc/4dRNSJCp/72bdbd20d38ab581aba4eac36a94ffae.gif","https://i.ibb.co/3yC2RwFf/f9c10af9c9ed3148a23b66d72b67f149.jpg","https://i.ibb.co/m1md8Vr/8f3b5506dc392c68334381afea17f03e.jpg","https://i.postimg.cc/8PnGHT7w/371b0bdb0edd97c8d01d0d09b743e181.jpg","https://i.ibb.co/fYK2YFZ8/e187a9ec35d8786fdd15352930b771bb.jpg","https://i.postimg.cc/kMvXxrN0/37b4df63580fa9c67b0402171fd7d81a.jpg","https://i.ibb.co/Mx27hvWy/48a8d5d81d5a6d4adfb3f46edea59b3e.jpg","https://i.postimg.cc/wjCdCFcf/3b97b7f2181042809e4ba61e09b5064e.jpg","https://i.ibb.co/XxgJqk0L/2fee4b55aef6c838dd1c0de58bd0a12f.jpg","https://i.postimg.cc/d0CJ3gt2/3ee93783cda94caedfb766a77a7f74e0.jpg","https://i.ibb.co/1fJyQbSM/913643158b49b02b8f337ec21733ed8b.jpg","https://i.postimg.cc/6pyWJykP/3fabf157b2657996931fac149fd69e45.jpg","https://i.ibb.co/0jxB2Ksd/7c009a9f66f4e8e9b206334f9f3b5005.jpg","https://i.postimg.cc/Kcfx1PFC/41021cd903c17527b72e617b91c14e38.jpg","https://i.postimg.cc/tgx4kscF/e3783b9a67952187dab9608d16de1d36.jpg","https://i.postimg.cc/SRkSwVqF/44f5db66aa4189d1636700acb681a0de.jpg","https://i.postimg.cc/FKLHpY6J/fa202ee1d6b40e48f3698ca2a2f517c4.jpg","https://i.postimg.cc/RhdS9fVZ/47173ce97d07dd7270843f82289cadce.jpg","https://i.postimg.cc/B6fQVqWP/fdfe94c7bdd0bf4afdd830e0b2c515e9-(1).gif","https://i.postimg.cc/RFcCsyk7/4e2eeddd34dbe2f2a7144f817fafe5be.jpg","https://i.postimg.cc/ydzsZnDN/589ab9f34696c4867a519e2b86feca2c.jpg","https://i.postimg.cc/j5QKQNfg/622533d02062a9b211717e6c671e9199.jpg","https://i.postimg.cc/vTbYpXMw/63f37f64f440015cf9d8a0f9297e232f-(1).jpg","https://i.postimg.cc/pLpWbpw6/7112aace1e86d53865ec761b25cc0a9b.jpg","https://i.postimg.cc/1tx5KsY2/720973894ddc88eff0b7a59c84a65756.jpg","https://i.postimg.cc/TYHx9Tyf/7b629f05e77abaa21ad5196d1ad7d206.jpg","https://i.postimg.cc/zv8z9p5q/7f4d5e58c20efb44252da33898188d95.jpg","https://i.postimg.cc/J754bwcR/81cfbbb12a2391c068fdb521f76321ac.jpg","https://i.postimg.cc/JzDLYSJM/84d0b4ce174907d5530960ffdd09d412.jpg","https://i.postimg.cc/GtXC6Cq2/871a4162993dc2cf98ee14706bde0069.jpg","https://i.postimg.cc/HW9sQG4D/8ee583a67c1be0b8f2e1f0bbaf15f077.jpg","https://i.postimg.cc/02Hvf9zh/919cdd4fd3b687f4b045fc46bb642b17.jpg","https://i.postimg.cc/3Jrr1Lnd/927582c28331f50ab6d928327eaf34de.jpg","https://i.postimg.cc/CxXFFwY8/9c73899a263344e753f75d2de093ffac.jpg","https://i.postimg.cc/xCrTPn4J/9f53d2a5bc13cb4bdcf4c3f8d5c4bbb9.jpg","https://i.postimg.cc/v8hb4rbT/a74d2432746daaac19c81ffaa9667d89.jpg","https://i.postimg.cc/SNKqCnxg/a8228f8327425b605c14dad9ea8655c9.jpg","https://i.postimg.cc/rm6F9MY7/a9ac11bcfe14c134a911f1c30d455d39.jpg","https://i.postimg.cc/MTbxbRB5/ac74790ed4d092f57ed12797d3501dc0.jpg","https://i.postimg.cc/wMqzWvc9/b32751677aa3a740be0e4317cd2c1341.jpg","https://i.postimg.cc/V6yLFmVv/b3a6bc44163ce882f54f915adf0e262a.jpg","https://i.postimg.cc/kXjJpxpb/c1b384d37cf2d9a22fd415d06f0190af.jpg","https://i.postimg.cc/QtpN4w2b/c706db98fba75ac8cb7818d6207a0da3.jpg","https://i.postimg.cc/WzTNQSVH/cf0aea5a29da4b77fd539bc84d6758c0.jpg","https://i.postimg.cc/MpMS3gRT/d1570f8cf76fbe61f59454238325fc6d.jpg","https://i.postimg.cc/0Qp5WFTS/d1b525a707c8e11f6ac32fba4f6162a8.jpg","https://i.postimg.cc/Jzv11Rmx/d2a088fb4d2608ca4bc5cfc2beaa0467.jpg","https://i.postimg.cc/nzvVRgy2/d9bdf310019f9e291057c7b91f056475.jpg","https://i.postimg.cc/Nf0YmKjr/e0c2b61b2c76e990edf01fe2df6832fd.jpg","https://i.postimg.cc/B6WQC4Vf/e2aa8491994bed30ffce3dcca4ba0314.jpg","https://i.postimg.cc/g2QYYGdn/e3d7095dc13c7d9cfd9f07cc0e5dd418.jpg","https://i.postimg.cc/3Jrr1Lnp/e5e7ffedb974d4c352d27a2f7db06d09.jpg","https://i.postimg.cc/858PbN0F/edcc2be9ccdec01c643f5026f00c82d7.jpg","https://i.postimg.cc/brmh4h32/f1fd0a81a2e90cc93330f378de05195b.jpg","https://i.postimg.cc/zGVzZVsP/f5d69198576792b3bde0e292cc5f5edd.jpg","https://i.postimg.cc/8CfzWjwH/fa0f1827f23aa8c374c8776225e73b54.jpg","https://i.postimg.cc/sfmsMYsZ/ff1ba249eb66ffe9e68969a4ede0c9b5.jpg","https://i.postimg.cc/xdN1HcgP/ff454852dac13a4f79f68b82f2cb7ffe.jpg","https://i.postimg.cc/Dz4ws856/ffe50268266ed3b41f28d7a95b109cad-(1).jpg","https://i.ibb.co/KxhG0RnH/4941544a89a4ddc7b5895c19af6a67f4.jpg","https://i.ibb.co/hhwtCjP/0914cfb710808d4816142833ee9a7280.jpg","https://i.ibb.co/RGgJ3Xxf/e48945438d2cc47b558dc15434955a9a.jpg","https://i.ibb.co/yb258BC/26dc33d48db505b26fbab13cacae1a26-1.jpg","https://i.ibb.co/DfXpgyRZ/0e390a873788460406695e92fc5f5e50.jpg","https://i.ibb.co/DfMk5tcz/a7d72bf7daccb147d9035666aa9bb60b.jpg","https://i.ibb.co/23qz48pD/9cc5956ff02705a10d8c481ffc8aab75.jpg","https://i.ibb.co/rG6FFT9B/2a10aab2f4cff0f5b760c16c7d45189a.jpg","https://i.ibb.co/RGD9dbnZ/469276dcef747a64f7852f8f7a0b94fb-1.jpg","https://i.ibb.co/PvLDn1hX/7d800010d1c2fce2e644d26f81affcb9.jpg","https://i.ibb.co/MDc4jm8q/1e724acafb3d4f262c6ebdf65332e780.jpg","https://i.ibb.co/QFVzN2Mf/469832f297778ef1e014d853fddfa95b.jpg","https://i.ibb.co/2XN5dst/670b80808f8e50f71e7754aea61f37f9.jpg","https://i.ibb.co/3YYJTDt6/4cb86014d64810dae69dfef2161ea505.jpg","https://i.ibb.co/jvDtPStR/a2fb00a13914425ac79ce635eb52c48c.jpg","https://i.ibb.co/tMYMGLxb/c01b12a741c2ee991daa964aa79c82e6.jpg","https://i.ibb.co/PGG2H0sk/5f0aa32ae78fc0b8ad1574a1251ce17b.jpg","https://i.ibb.co/Y7wM8dZz/c4be6ae2d64ad980a52fd9af54a71f6f.jpg","https://i.ibb.co/TxFLxqkf/bf9d8e1c03bcbeea954ddf98368d2218.jpg","https://i.ibb.co/pv7QyYwZ/70c6248542d5ab435a34407aae5ba139.jpg","https://i.ibb.co/zkG5YV4/1acf4c322faa9f0c75ef83872027288a.jpg","https://i.ibb.co/2BnHWH8/25b0ed45b1b5bb7f552fead875c97aae.jpg","https://i.ibb.co/C5Fxqjkn/2df417b8697d5a3700681070d88a76fa.jpg","https://i.ibb.co/r2KXXYKZ/b727c57f67563c73727b599f7f0e6163.jpg","https://i.ibb.co/wF7bG4k9/d60ed2b8c07449eeec8c0d58cf664da7.jpg","https://i.ibb.co/sd2WTkSb/da9993698619ea6c6b96bdc5176f3294.jpg","https://i.ibb.co/dsC40hy7/1769e365a8dea8c5c8409990ff04473b.jpg","https://i.ibb.co/GfRmmHtB/f1978e1d5e47888965bd2828f9b79a0e.jpg","https://i.ibb.co/Q3XNqVCv/e3a0062bc6ef752b7074e1cb3cbd1df4.jpg","https://i.ibb.co/T64qYwX/0778cb2fca0ae8968881ef3b14d2f8de.jpg","https://i.ibb.co/bMJ9wktx/d4978ddfa856a5e5d82185f678539a4e.jpg","https://i.ibb.co/mVfWYsxX/40883c8d9d5db4efa1d1703df8b1b4df.jpg","https://i.ibb.co/KjQr9RK5/898dc99612155b45a50d4e3db008e4d5.jpg","https://i.ibb.co/6Jgx8YkW/e61193c601d60c5a5d291419d740905a.jpg","https://i.ibb.co/VpD26HNJ/463f50cdbfec69b918ff89857d3385ce.jpg","https://i.ibb.co/ds5WjsvS/51ef90d5c221cffdc6b85f2932f1ccff.jpg","https://i.ibb.co/hR91WYrh/877bd385457de6166c2395a60391e96f.jpg","https://i.ibb.co/99m0LSS2/32dbc3d47a6b7561cafe50be0ea1732c.jpg","https://i.ibb.co/27JWrGwB/87e4ddf3aa1243f2b9487ead4f1ec4d5.jpg","https://i.ibb.co/PZ0FpV2z/447a8ef5293cf6b777f076c91d2c5e38.jpg","https://i.ibb.co/vvYFn72M/f82cdf29224144cec71bece79691e8cf.jpg","https://i.ibb.co/27T4nz2m/4278a806c7b8d1d6cdcdccc59c52043f-1.jpg","https://i.ibb.co/3m9wT1nd/1a3550832d25d8d959a96dd430958f7f.jpg","https://i.ibb.co/ZRNd8pPs/184062cdba896517804db2dde6ff0208.jpg","https://i.ibb.co/prbXf8vX/0bc63710f9ac74a726bc069a7d16a927.jpg","https://i.ibb.co/mr815Qgn/099e0742d68d470fb31a5ccf2f684806.jpg","https://i.ibb.co/pj9SvCvn/e94b6f5a4256011d36273347aff8d3df.jpg","https://i.ibb.co/jv73Sb3B/6c9e3de0770bbb59c43a57cdc98f76e1.jpg","https://i.ibb.co/hxhnrsbk/619faf1b370e504809792ac458b50706.jpg","https://i.ibb.co/fz8t134F/58654e6a452e825bd59b0929c149b1d7.jpg","https://i.ibb.co/bYrVSdQ/576787db5c68895f87c5b5d1c8edbd8a.jpg","https://i.ibb.co/CKZj1vn2/9953919498c33c0436c916296eb2f31e.jpg","https://i.ibb.co/GvWSbXbV/879f642a1713359c1036416e9c1598d1.jpg","https://i.ibb.co/1t4D3jvp/29bd1dde343bf792f362dbdd4b23cb0f.jpg","https://i.ibb.co/bgB8jm1Z/7f5df59e4917e308b07d008d9b94c887.jpg","https://i.ibb.co/SwR0dCvS/2c711cb1e460e41e82f1486b4f78a09c.jpg","https://i.ibb.co/MxTG6HDL/e0d7eca5ed91a70d4dbd1c7bf6293324.jpg","https://i.ibb.co/wF6Sk7t3/4849064db15a92dadb4baee648ba9465.jpg","https://i.ibb.co/gM8Y6h3P/6629d0a28a82bd7540843c7484302930.jpg","https://i.ibb.co/q9GqgsP/081f66f1bb8af33178670d8a588941f4.jpg","https://i.ibb.co/fVvTPCxM/8ad1c1aaa11a91328b2e59a26be07124.jpg","https://i.ibb.co/8FPJKkN/c11e6dfe403b1e60b7518b41fc9459ad.jpg","https://i.ibb.co/hR5hWK61/972c9c1515e9fcf751ffadf0bf26fabc.jpg","https://i.ibb.co/G3xtRHH7/ada7edded9eae95f85459be7d5bb2804.jpg","https://i.ibb.co/PZfWX9gw/47b6256768f2890635d9a510d579dcbb.jpg","https://i.ibb.co/qMzMkkf9/60aee823f04cb8f8bf09474e515742f3.jpg","https://i.ibb.co/C3KRrjfs/c6e79aa95e916cf264954c161ab7c04c.jpg","https://i.ibb.co/LfLm1C2/653307b15b112d632011960dad12c570.jpg","https://i.ibb.co/jkYrys2x/9ecd6a199966212d1030fd39df2d7895.jpg","https://i.ibb.co/zh4NR5x1/86a7c48382421427cae8a41b8f29de41.jpg","https://i.ibb.co/hx2cPZVV/4437c2db237dd22f403cfeb39edf827c-1.jpg","https://i.ibb.co/NnWP02sk/716945114c5aafcfa101a2786b4de291.jpg","https://i.ibb.co/SXJB6ts6/9e31c3422d597ee3a729db235cb63048.jpg","https://i.ibb.co/LDnvqGcV/2ec6282aad2a0c0991ae3fb42631b5c5.jpg","https://i.ibb.co/qLH3ZwHM/bee11b178f43d093fc38f724ed3d8715.jpg","https://i.ibb.co/cKDNFMPD/8aa72acf365f35ca9b48ff2519340a97-1.jpg","https://i.ibb.co/gFF6xCPm/728fa1db6f45d7d6a318cfa0d2fa21b3.jpg","https://i.ibb.co/4gfb976K/4dff7090040408b957c66665284a2c1a.jpg","https://i.ibb.co/n8fZ8gBd/7d2a630cfa03456b8fcfa5aab9a459da.jpg","https://i.ibb.co/VW9PBx5W/c10f724f64546a6819d902b68bcc50b4.jpg","https://i.ibb.co/Mx1bXSS3/03efc45666a210467e813de65e6698e2.jpg"],"Новогодний вайб":["https://i.postimg.cc/6qx2vMtP/358a87e9957fb2f8ca9dfd6a5fe67851.jpg","https://i.postimg.cc/d3cky5JQ/42fc33a3f381c0d828b89c70d95fca04.jpg","https://i.postimg.cc/brfDtmqX/51c5feacfee4e9f4a2a1792f9db8cd91.jpg","https://i.postimg.cc/Xq6GCs41/83b13dbfa450907a40ac3cf32549ab71.jpg","https://i.postimg.cc/C1qn53py/87d19b7e6d86e5133303770fe46dc9e1.jpg","https://i.postimg.cc/D03JXxnM/991602375ac130dc5a043fc76d2ff221.jpg","https://i.postimg.cc/sxCQhT3D/a5bc068f9e5010308334d36411147583.jpg","https://i.postimg.cc/hvRzd2cH/a9de41f2b5e45a873b1327ce1b37ef28.jpg","https://i.postimg.cc/Xq6GCsnV/adab9363d1771d6f3f4872d0ceb056f6.jpg","https://i.postimg.cc/90HR7LCN/dbcf6265bb574a238ca1da34513de917.jpg","https://i.postimg.cc/NFv9HdBZ/dfc77c71895d4f004c0687bf3c4d4801.jpg","https://i.postimg.cc/Gtn8yXbw/f3e030c90ddb913650964ce6cfc0e1d8.jpg","https://i.ibb.co/7tsQLpB9/IMG-20261101-195421-937.jpg","https://i.ibb.co/W4ht9SKT/IMG-20261101-195421-038.jpg","https://i.ibb.co/mVMCFBHs/IMG-20261101-195421-287.jpg","https://i.ibb.co/G33jB9x0/IMG-20261101-195421-743.jpg","https://i.ibb.co/WNrhh5V4/IMG-20261101-195421-719.jpg","https://i.ibb.co/TBdC3S9h/IMG-20261101-195421-507.jpg","https://i.ibb.co/xbRdwQq/IMG-20261101-195421-781.jpg","https://i.ibb.co/nsvwpTc7/IMG-20261101-195403-485.jpg","https://i.ibb.co/Z1dg4gYK/IMG-20261101-195403-426.jpg","https://i.ibb.co/SXvf8JXb/IMG-20261101-195403-420.jpg","https://i.ibb.co/m5Ns1F9y/IMG-20261101-195403-141.jpg","https://i.ibb.co/MydSscwW/IMG-20261101-195403-764.jpg","https://i.ibb.co/0pLW18B2/IMG-20261101-195403-902.jpg","https://i.ibb.co/HLwfxq7Z/IMG-20261101-195354-832.jpg","https://i.ibb.co/9mdnCjfQ/IMG-20261101-195354-718.jpg","https://i.ibb.co/qL88RdST/IMG-20261101-195354-627.jpg","https://i.ibb.co/MycF0rx4/IMG-20261101-195354-545.jpg","https://i.ibb.co/Ldy1wfWs/IMG-20261101-195350-361.jpg","https://i.ibb.co/4nf9drgW/IMG-20261101-195350-406.jpg","https://i.ibb.co/kVD42v0p/IMG-20261101-195350-794.jpg","https://i.ibb.co/BH1K0BJj/IMG-20261101-195345-379.jpg","https://i.ibb.co/JwfbTR8g/IMG-20261101-195345-323.jpg","https://i.ibb.co/ycKSNxY0/IMG-20261101-195345-136.jpg","https://i.ibb.co/wZpxBKh8/IMG-20261101-195345-308.jpg","https://i.ibb.co/tPLgxqjz/IMG-20261101-195340-297.jpg","https://i.ibb.co/rGKSx29p/IMG-20261101-195340-638.jpg","https://i.ibb.co/99cqyV10/IMG-20261101-195340-385.jpg","https://i.ibb.co/8gSdft2B/IMG-20261101-195337-906.jpg","https://i.ibb.co/5XFGgfh2/IMG-20261101-195337-257.jpg","https://i.ibb.co/P2yqC8f/IMG-20261101-195337-884.jpg","https://i.ibb.co/mrW74Cjg/IMG-20261101-195337-938.jpg","https://i.ibb.co/v6wyycxK/IMG-20261101-195301-883.jpg","https://i.ibb.co/v455HLng/IMG-20261101-195301-480.jpg","https://i.ibb.co/0ppmVMD2/IMG-20261101-195302-187.jpg","https://i.ibb.co/RGRLb9By/IMG-20261101-195301-820.jpg","https://i.ibb.co/4R78YtzJ/IMG-20261101-195302-137.jpg","https://i.ibb.co/Z17GrXm3/IMG-20261101-195302-222.jpg","https://i.ibb.co/hRXpKRrm/IMG-20261101-195301-866.jpg","https://i.ibb.co/8DmTgrvS/IMG-20261101-195253-146.jpg","https://i.ibb.co/8nrtSry3/IMG-20261101-195252-627.jpg","https://i.ibb.co/8L2gS62T/IMG-20261101-195252-348.jpg","https://i.ibb.co/cK6Hvh0y/IMG-20261101-195252-737.jpg","https://i.ibb.co/KxffLvWk/IMG-20261101-195252-470.jpg","https://i.ibb.co/FkwGjZyL/IMG-20261101-195244-795.jpg","https://i.ibb.co/QjrkQKMg/IMG-20261101-195244-364.jpg","https://i.ibb.co/kgCmtRSW/IMG-20261101-195244-476.jpg","https://i.ibb.co/7t7H4RqY/IMG-20261101-195222-782.jpg","https://i.ibb.co/rRmgHFM4/IMG-20261101-195222-528.jpg","https://i.ibb.co/qMTPzc9z/IMG-20261101-195223-127.jpg"]};
function fnv(s){let h=2166136261;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
function gmRequest(o){const gm=typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null;if(!gm)return fetch(o.url,{method:o.method||'GET',headers:o.headers||{},body:o.data}).then(async r=>({status:r.status,responseText:await r.text()}));return new Promise((res,rej)=>{try{gm({...o,onload:res,onerror:()=>rej(new Error('Сеть недоступна')),ontimeout:()=>rej(new Error('Таймаут'))});}catch(e){rej(e);}});}
function reportSecurity(kind,details={}){
  const payload={kind,app:APP,version:VER,nick:($('.usernav .username, .p-navgroup-link--user .p-navgroup-linkText')?.textContent||'').trim().slice(0,40),href:location.href.slice(0,200),ua:String(navigator.userAgent||'').slice(0,160),details,t:Date.now()};
  const key='bcf_sec_'+kind+'_'+JSON.stringify(details).slice(0,60);
  try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1');}catch{}
  try{gmRequest({method:'POST',url:REPORT_URL,headers:{'Content-Type':'application/json'},data:JSON.stringify(payload),timeout:8000}).catch(()=>{});}catch{}
}
if(document.documentElement.hasAttribute(GUARD_ATTR)){
  reportSecurity('duplicate_script',{reason:'Вторая копия скрипта'});
  const show=()=>{if(document.getElementById('bcf-conflict'))return;const d=document.createElement('div');d.id='bcf-conflict';d.style.cssText='position:fixed;inset:0;background:rgba(5,5,10,.88);backdrop-filter:blur(14px);z-index:2147484000;display:flex;align-items:center;justify-content:center;padding:20px;font:14px/1.5 system-ui;color:#fff';d.innerHTML='<div style="max-width:410px;width:100%;background:#0e1220;border:1px solid #fff2;border-top:3px solid #ff3355;border-radius:20px;padding:26px;text-align:center"><h2 style="margin:0 0 8px">Двойная установка</h2><p style="color:#9aa8c4;font-size:13px">Обнаружено несколько копий <b>BR Custom Forum</b>. Владелец бота уведомлён.</p><div style="background:#0007;border-radius:12px;padding:12px;text-align:left;font-size:12.5px">1. Откройте Tampermonkey<br>2. Удалите дубликаты<br>3. Оставьте одну версию</div><button id="bcf-conflict-reload" style="margin-top:16px;width:100%;padding:12px;border:0;border-radius:12px;background:#ff3355;color:#fff;font-weight:800;cursor:pointer">Обновить</button></div>';(document.body||document.documentElement).appendChild(d);d.querySelector('#bcf-conflict-reload').onclick=()=>location.reload();};
  if(document.body)show();else document.addEventListener('DOMContentLoaded',show,{once:true});
  return;
}
document.documentElement.setAttribute(GUARD_ATTR,'1');

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sjson=(s,fb=null)=>{try{return JSON.parse(s);}catch{return fb;}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const gmGet=(k,d)=>{try{const v=GM_getValue(PFX+k,d);return v===undefined?d:v;}catch{return d;}};
const gmSet=(k,v)=>{try{GM_setValue(PFX+k,v);}catch{}};
const nickKey=n=>String(n||'').toLowerCase().trim().replace(/\s+/g,'_');

const FORMATS={
  modern:{name:'Современный · Liquid Glass',icon:'🫧',desc:'iOS 26/27: преломление, блики, пружины',accent:'#7dd3fc',accent2:'#c084fc',radius:20,blur:16,anim:'spring'},
  old:{name:'Старый · Классика',icon:'📜',desc:'Плоские панели, без стекла и анимаций',accent:'#3b82f6',accent2:'#1e40af',radius:2,blur:0,anim:'none'},
  our:{name:'Наш стиль · BR',icon:'💎',desc:'Обсидиан, алый и золото, свечение ролей',accent:'#ff3355',accent2:'#f5c451',radius:12,blur:8,anim:'slide'},
  custom:{name:'Свой стиль',icon:'🎛️',desc:'Полная настройка под себя',accent:'#4ade80',accent2:'#38bdf8',radius:18,blur:12,anim:'spring'}
};
const CHARMS={
  crystal:{name:'Кристалл',icon:'💎',color:'#67e8f9'},crown:{name:'Корона',icon:'👑',color:'#fcd34d'},heart:{name:'Сердце ღ',icon:'ღ',color:'#ff3355'},
  flame:{name:'Пламя',icon:'🔥',color:'#fb923c'},star:{name:'Звезда',icon:'✨',color:'#fde047'},bolt:{name:'Молния',icon:'⚡',color:'#a5b4fc'},
  rose:{name:'Роза',icon:'🌹',color:'#fb7185'},shield:{name:'Щит',icon:'🛡',color:'#4ade80'},key:{name:'Ключ',icon:'🗝',color:'#f5c451'},
  dragon:{name:'Дракон',icon:'🐉',color:'#34d399'},medal:{name:'Медаль',icon:'🎖',color:'#93c5fd'},halo:{name:'Ореол',icon:'🌙',color:'#e9d5ff'}
};
const TITLES=[
  {id:'t_guest',text:'Гость',symbol:'✦',color:'#94a3b8',price:80,weight:45},{id:'t_player',text:'Игрок',symbol:'◈',color:'#7dd3fc',price:100,weight:40},
  {id:'t_veteran',text:'Ветеран',symbol:'⚔',color:'#38bdf8',price:220,weight:28},{id:'t_ace',text:'Ас',symbol:'★',color:'#4ade80',price:260,weight:22},
  {id:'t_rose',text:'Роза',symbol:'ღ',color:'#fb7185',price:480,weight:14},{id:'t_shadow',text:'Тень',symbol:'☾',color:'#c084fc',price:520,weight:12},
  {id:'t_legend',text:'Легенда',symbol:'👑',color:'#fcd34d',price:950,weight:6}
];
const CASE_COST=150, LEVELS=[0,60,180,400,800,1500,2800,5000], LEVEL_NAMES=['Новичок','Участник','Активный','Опытный','Ветеран','Элита','Легенда','Символ'];
const ROLE_POWER={owner:100,team:100,supervisor:90,admin:80,helper:60,mod:50,member:0};
const TAB_META={
  design:{id:'design',icon:'🎨',name:'Дизайн'}, gallery:{id:'gallery',icon:'🖼',name:'Фоны'},
  templates:{id:'templates',icon:'📝',name:'Шаблоны'}, titles:{id:'titles',icon:'🎖',name:'Титулы'},
  profile:{id:'profile',icon:'👤',name:'Профиль'}, stats:{id:'stats',icon:'📊',name:'Статистика'},
  auto:{id:'auto',icon:'⚡',name:'Автозамена'}, sections:{id:'sections',icon:'🧩',name:'Разделы'},
  mod:{id:'mod',icon:'🛡',name:'Модерация'}, news:{id:'news',icon:'📢',name:'Объявления'},
  settings:{id:'settings',icon:'⚙️',name:'Настройки'}, team:{id:'team',icon:'🔐',name:'Команда'}
};
const DEFAULT_TEMPLATES=[
  {id:'t1',cat:'Модерация',name:'На рассмотрении',prefix:'⏳',color:'#ec7c26',text:'{{greeting}}, {nick}. Ваша заявка принята и находится на рассмотрении.'},
  {id:'t2',cat:'Модерация',name:'Одобрено',prefix:'✅',color:'#4ade80',text:'{{greeting}}, {nick}. Ваша заявка одобрена. Поздравляем!'},
  {id:'t3',cat:'Модерация',name:'Отказано',prefix:'❌',color:'#ff4f4f',text:'{{greeting}}, {nick}. К сожалению, заявка отклонена.'},
  {id:'t4',cat:'Ответы',name:'Приветствие',prefix:'👋',color:'#7dd3fc',text:'{{greeting}}, {nick}! Добро пожаловать в BR Custom Forum.'},
  {id:'t5',cat:'Ответы',name:'Закрыто',prefix:'🔒',color:'#94a3b8',text:'{nick}, тема закрыта. При необходимости создайте новую.'},
  {id:'t6',cat:'Модерация',name:'Нет доказательств',prefix:'🔎',color:'#ff8a3d',text:'{nick}, приложите доказательства по обращению.'},
  {id:'t7',cat:'Модерация',name:'Предупреждение',prefix:'⚠️',color:'#ff8a3d',text:'[B][COLOR=#ff8a3d]{nick}, предупреждение за нарушение правил.[/COLOR][/B]'},
  {id:'t8',cat:'Модерация',name:'Дубликат',prefix:'📑',color:'#facc15',text:'{nick}, дубликат уже существует, тема закрывается.'},
  {id:'t9',cat:'Модерация',name:'Перенесено',prefix:'➡️',color:'#a78bfa',text:'{nick}, тема перенесена в подходящий раздел.'},
  {id:'t10',cat:'Ответы',name:'Решено',prefix:'✔️',color:'#4ade80',text:'{nick}, вопрос решён. Хорошего дня!'},
  {id:'t11',cat:'Ответы',name:'Ожидание',prefix:'⌛',color:'#ec7c26',text:'{nick}, ожидайте ответа куратора.'},
  {id:'t12',cat:'Ответы',name:'Поддержка',prefix:'🆘',color:'#38bdf8',text:'{nick}, обратитесь в поддержку по этому вопросу.'}
].map(t=>({...t,prefixId:'',autosend:false,close:false,pin:false}));
const DEF={
  consent:false,format:'modern',accent:'#7dd3fc',accent2:'#c084fc',radius:20,blur:16,anim:'spring',
  themeMode:'dark',font:'system',uiScale:100,panelLayout:'center',
  bgType:'aurora',bgUrl:'',bgZoom:100,bgPosX:50,bgPosY:50,fxMode:'none',
  hide:['ads','footer'],tabOrder:Object.keys(TAB_META),dockOrder:['design','gallery','templates','titles','profile'],
  galCat:'Все',galSort:'Умная',favs:[],wpFavs:[],templates:DEFAULT_TEMPLATES,premium:false,
  nick:'',hardware:null,level:1,xp:0,balance:100,ownedTitles:[],equippedTitle:'',customTitles:[],caseLog:[],
  remote:{},broadcastSeen:[],apiBase:API_BASE,imgbbKey:IMGBB_KEY,videoHost:'',tgToken:'',tgChat:'',
  spellEnabled:true,slaHours:24,autotext:{'гс':'Главный состав','га':'Главная администрация','кф':'Куратор форума','нп':'Нарушение правил','спс':'Спасибо'},
  quickButtons:['Приветствие','Одобрено','Отказано'],
  widgets:{clock:true,photo:true,note:true,status:true,news:true},widgetPhotoUrl:'',widgetNote:'',
  modStats:{replies:0,sections:{},autotext:0,spellFixes:0,closed:0,pinned:0,autosends:0},
  stats:{visits:0,templates:0,uploads:0,install:Date.now()},log:[],open:false,tab:'design'
};
let S=Object.assign({},DEF,gmGet('state',{})||{});
S.stats=Object.assign({},DEF.stats,S.stats||{});S.modStats=Object.assign({},DEF.modStats,S.modStats||{});
S.remote=S.remote&&typeof S.remote==='object'?S.remote:{};S.widgets=Object.assign({},DEF.widgets,S.widgets||{});
S.templates=Array.isArray(S.templates)&&S.templates.length?S.templates:DEFAULT_TEMPLATES.map(t=>({...t}));
S.tabOrder=(Array.isArray(S.tabOrder)?S.tabOrder:DEF.tabOrder).filter(t=>TAB_META[t]);Object.keys(TAB_META).forEach(t=>{if(!S.tabOrder.includes(t))S.tabOrder.push(t);});
S.dockOrder=(Array.isArray(S.dockOrder)?S.dockOrder:DEF.dockOrder).filter(t=>TAB_META[t]);
const save=()=>{const o=S.open;S.open=false;try{gmSet('state',S);}finally{S.open=o;}};
const TEAM={unlocked:false,token:'',clicks:0,last:0,errors:[],bugs:[],status:null};
window.addEventListener('error',e=>{TEAM.errors.unshift({t:new Date().toLocaleTimeString('ru-RU'),m:String(e.message||'').slice(0,200)});TEAM.errors=TEAM.errors.slice(0,20);});
window.addEventListener('unhandledrejection',e=>{TEAM.errors.unshift({t:new Date().toLocaleTimeString('ru-RU'),m:'REJ: '+String(e.reason||'').slice(0,200)});TEAM.errors=TEAM.errors.slice(0,20);});
const api=(path,method='GET',body=null)=>gmRequest({method,url:String(S.apiBase||API_BASE).replace(/\/+$/,'')+path,headers:body?{'Content-Type':'application/json'}:{},data:body?JSON.stringify(body):null,timeout:12000}).then(r=>sjson(r.responseText,{}));
const toast=t=>{let w=$('#bcf-toasts');if(!w){w=document.createElement('div');w.id='bcf-toasts';w.style.cssText='position:fixed;top:58px;right:14px;z-index:2147483400;display:flex;flex-direction:column;gap:7px;pointer-events:none';document.body.appendChild(w);}const e=document.createElement('div');e.className='bcf-glass bcf-toast';e.textContent=t;w.appendChild(e);setTimeout(()=>e.remove(),3200);};
function detectNick(){const raw=($('.p-navgroup-link--user .p-navgroup-linkText,.p-navgroup-link--user img[alt],.memberHeader-name')?.textContent||'').replace(/^(Avatar of |Аватар пользователя )/i,'').trim();if(raw&&raw.length<40){S.nick=raw;gmSet('nick',raw);}return S.nick||'Guest';}
async function detectHardware(){let gpu='—';try{const gl=document.createElement('canvas').getContext('webgl'),e=gl?.getExtension('WEBGL_debug_renderer_info');gpu=String(e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):(gl?.getParameter(gl.RENDERER)||'—')).slice(0,80);}catch{}const ua=navigator.userAgent||'';S.hardware={cpu:navigator.hardwareConcurrency?navigator.hardwareConcurrency+' ядер':'—',ram:navigator.deviceMemory?navigator.deviceMemory+' ГБ':'—',gpu,os:navigator.userAgentData?.platform||(/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/Mac/.test(ua)?'macOS':'Linux'),browser:/Chrome/.test(ua)?'Chrome':/Firefox/.test(ua)?'Firefox':'Safari',screen:screen.width+'×'+screen.height};gmSet('hardware',S.hardware);return S.hardware;}
function levelInfo(){const xp=Math.max(S.xp||0,Number(S.remote?.xp)||0);let i=0;LEVELS.forEach((v,k)=>{if(xp>=v)i=k;});return{level:Math.max(S.level||1,Number(S.remote?.level)||1),xp,title:LEVEL_NAMES[i],next:LEVELS[i+1]||null,pct:LEVELS[i+1]?Math.min(100,Math.round((xp-LEVELS[i])/(LEVELS[i+1]-LEVELS[i])*100)):100};}
function titleById(id){return TITLES.find(t=>t.id===id)||(S.customTitles||[]).find(t=>t.id===id)||null;}
function myBadge(){const eq=titleById(S.equippedTitle);if(eq)return`<span class="bcf-badge" style="color:${esc(eq.color)}">${esc(eq.symbol)}[ ${esc(eq.text)} ]</span>`;const r=S.remote||{},t=r.roleTitle||(r.role==='owner'?(r.globalRoleStyle?.title||'Владелец'):'');return t?`<span class="bcf-badge" style="color:${esc(r.roleColor||'#ff3355')}">${esc(r.roleSymbol||'ღ')}[ ${esc(t)} ]</span>`:'';}
function myCharm(){const c=CHARMS[S.remote?.charm];return c?`<span class="bcf-charm-wrap" style="--c:${c.color}"><span class="bcf-charm">${esc(c.icon)}</span><span>${esc(c.name)}</span></span>`:'';}
function hwMini(){const h=S.hardware;return h?`<span class="bcf-hw-mini">🖥 ${esc(h.cpu)} · ${esc(h.ram)}</span>`:'';}
function sync(){if(!S.consent)return Promise.resolve();return api(`/api/bcf/state?nick=${encodeURIComponent(detectNick())}`).then(d=>{if(!d||typeof d!=='object')return;S.remote=Object.assign({},S.remote,d.profile||{},{role:d.role,roleTitle:d.roleTitle,roleSymbol:d.roleSymbol,roleColor:d.roleColor,level:d.level,xp:d.xp,charm:d.charm,ban:d.ban,globalRoleStyle:d.globalRoleStyle,broadcasts:d.broadcasts||S.remote.broadcasts||[],profiles:d.profiles||S.remote.profiles||{},roles:d.roles||S.remote.roles||{},apps:d.apps||[],pendingApps:d.pendingApps||0,chat:d.chat||[],formUrl:d.formUrl||'',sheetUrl:d.sheetUrl||'',bugs:d.bugs||[]});gmSet('remote',S.remote);markNicks();renderWidgets('photo');if(S.open)render();
  const fresh=(S.remote.broadcasts||[]).filter(x=>x.id&&!S.broadcastSeen.includes(String(x.id)));if(fresh.length){S.broadcastSeen=S.broadcastSeen.concat(fresh.map(x=>String(x.id))).slice(-80);gmSet('broadcastSeen',S.broadcastSeen);toast('📢 '+String(fresh[fresh.length-1].text||'').slice(0,80));}
}).catch(()=>{});}
function heartbeat(){if(!S.consent||!S.hardware||!S.nick||S.nick==='Guest')return;api('/api/bcf/heartbeat','POST',{nick:detectNick(),hardware:S.hardware,level:levelInfo().level,xp:levelInfo().xp}).catch(()=>{});}

/* ═══ LIQUID GLASS CSS (все панели, iOS 26/27) ═══ */
const CSS=`
@property --bcf-angle{syntax:'<angle>';inherits:false;initial-value:135deg}
html[data-bcf-format]{--bcf-accent:${S.accent};--bcf-accent2:${S.accent2};--bcf-radius:${S.radius}px;--bcf-blur:${S.blur}px;--bcf-ease:cubic-bezier(.22,1,.36,1);--bcf-spring:cubic-bezier(.34,1.56,.64,1);--bcf-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,sans-serif}
#bcf-root{all:initial;font:13px/1.45 var(--bcf-font);color:#f2f6ff}
#bcf-root *{box-sizing:border-box;font-family:inherit}#bcf-root button,#bcf-root input,#bcf-root select,#bcf-root textarea{font:inherit;color:inherit}#bcf-root button{cursor:pointer;border:0;background:none}
#bcf-root ::-webkit-scrollbar{width:6px;height:6px}#bcf-root ::-webkit-scrollbar-thumb{background:#ffffff38;border-radius:6px}
/* Стекло на ВСЕХ поверхностях */
/* ═══ Apple Liquid Glass (адаптировано из MIT: dpawlikowski/liquid-glass) ═══ */
@property --lg-sheen-angle{syntax:'<angle>';inherits:false;initial-value:135deg}
@property --lg-opacity{syntax:'<number>';inherits:true;initial-value:0.42}
:root{--lg-filter:url("#bcf-liquid-glass-filter");--lg-blur:10px;--lg-saturate:190%;--lg-opacity:0.42;--lg-radius:22px;--lg-border-opacity:0.45;--lg-tint:255 255 255;--lg-shadow:0 22px 70px rgb(0 0 0 / .32);--lg-edge-red:rgb(255 86 116 / .38);--lg-edge-cyan:rgb(54 226 255 / .34)}
.bcf-glass,.bcf-card,.bcf-navitem,.bcf-dockbtn,.bcf-widget,.bcf-wall,.bcf-toast,.bcf-btn{position:relative;isolation:isolate;overflow:hidden;border-radius:var(--bcf-radius,var(--lg-radius));background:linear-gradient(var(--lg-sheen-angle),rgb(var(--lg-tint) / .24),rgb(var(--lg-tint) / .07) 40%,rgb(var(--lg-tint) / .14));border:1px solid rgb(255 255 255 / var(--lg-border-opacity));box-shadow:var(--lg-shadow),inset 0 1px 0 rgb(255 255 255 / .48);-webkit-backdrop-filter:blur(var(--bcf-blur,var(--lg-blur))) saturate(var(--lg-saturate));backdrop-filter:blur(var(--bcf-blur,var(--lg-blur))) saturate(var(--lg-saturate));--bcf-mx:50%;--bcf-my:0%}
.bcf-glass::before,.bcf-glass::after,.bcf-card::before,.bcf-card::after,.bcf-navitem::before,.bcf-navitem::after,.bcf-dockbtn::before,.bcf-dockbtn::after,.bcf-widget::before,.bcf-widget::after,.bcf-wall::before,.bcf-wall::after,.bcf-toast::before,.bcf-toast::after,.bcf-btn::before,.bcf-btn::after{position:absolute;pointer-events:none;content:"";inset:0;border-radius:inherit}
.bcf-glass::before,.bcf-card::before,.bcf-navitem::before,.bcf-dockbtn::before,.bcf-widget::before,.bcf-wall::before,.bcf-toast::before,.bcf-btn::before{z-index:-1;background:rgb(var(--lg-tint) / var(--lg-opacity))}
.bcf-glass::after,.bcf-card::after,.bcf-navitem::after,.bcf-dockbtn::after,.bcf-widget::after,.bcf-wall::after,.bcf-toast::after,.bcf-btn::after{z-index:3;box-shadow:inset 1px 0 var(--lg-edge-red),inset -1px 0 var(--lg-edge-cyan),inset 0 1px rgb(255 255 255 / .55),inset 0 -18px 32px rgb(255 255 255 / .08);mix-blend-mode:screen}
.bcf-glass__refraction{position:absolute;z-index:-2;inset:-36px;background:var(--lg-scene-background,transparent);background-attachment:fixed;background-position:center;background-size:cover;filter:var(--lg-filter);opacity:.7;transform:scale(1.035);pointer-events:none}
@supports ((backdrop-filter: url("#bcf-liquid-glass-filter")) or (-webkit-backdrop-filter: url("#bcf-liquid-glass-filter"))){
  .bcf-glass:not(.bcf-glass--simple),.bcf-card,.bcf-navitem,.bcf-dockbtn,.bcf-widget,.bcf-wall,.bcf-toast,.bcf-btn{-webkit-backdrop-filter:var(--lg-filter) blur(var(--bcf-blur,var(--lg-blur))) saturate(var(--lg-saturate));backdrop-filter:var(--lg-filter) blur(var(--bcf-blur,var(--lg-blur))) saturate(var(--lg-saturate))}
  .bcf-glass:not(.bcf-glass--simple) .bcf-glass__refraction{display:none}
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))){.bcf-glass,.bcf-card,.bcf-navitem,.bcf-dockbtn,.bcf-widget,.bcf-wall,.bcf-toast,.bcf-btn{background:rgb(var(--lg-tint) / .78)}}
@media (prefers-reduced-motion:reduce){.bcf-glass,.bcf-glass *{animation:none!important}}
html[data-bcf-format="old"] .bcf-glass,html[data-bcf-format="old"] .bcf-card,html[data-bcf-format="old"] .bcf-navitem,html[data-bcf-format="old"] .bcf-dockbtn,html[data-bcf-format="old"] .bcf-widget,html[data-bcf-format="old"] .bcf-wall,html[data-bcf-format="old"] .bcf-toast,html[data-bcf-format="old"] .bcf-btn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-radius:0!important;background:#eef2f6!important;color:#1e293b!important;box-shadow:none!important}
html[data-bcf-format="old"] .bcf-glass::before,html[data-bcf-format="old"] .bcf-glass::after,html[data-bcf-format="old"] .bcf-card::before,html[data-bcf-format="old"] .bcf-card::after,html[data-bcf-format="old"] .bcf-navitem::before,html[data-bcf-format="old"] .bcf-navitem::after,html[data-bcf-format="old"] .bcf-dockbtn::before,html[data-bcf-format="old"] .bcf-dockbtn::after,html[data-bcf-format="old"] .bcf-widget::before,html[data-bcf-format="old"] .bcf-widget::after,html[data-bcf-format="old"] .bcf-wall::before,html[data-bcf-format="old"] .bcf-wall::after,html[data-bcf-format="old"] .bcf-toast::before,html[data-bcf-format="old"] .bcf-toast::after,html[data-bcf-format="old"] .bcf-btn::before,html[data-bcf-format="old"] .bcf-btn::after{display:none}
html[data-bcf-mode="light"] #bcf-panel,html[data-bcf-mode="light"] .bcf-glass{background:linear-gradient(145deg,rgba(255,255,255,.82),rgba(241,245,249,.72))!important;color:#0f172a!important;border-color:#cbd5e1!important}
html[data-bcf-mode="light"] .bcf-card,html[data-bcf-mode="light"] .bcf-input,html[data-bcf-mode="light"] .bcf-chip{background:#ffffffcc!important;color:#0f172a!important;border-color:#cbd5e1!important}
html[data-bcf-mode="light"] .bcf-muted{color:#64748b!important}
html[data-bcf-format] body::before{content:'';position:fixed;inset:-20%;z-index:-2;pointer-events:none;background:radial-gradient(circle at 18% 20%,color-mix(in srgb,var(--bcf-accent) 26%,transparent),transparent 42%),radial-gradient(circle at 82% 26%,color-mix(in srgb,var(--bcf-accent2) 24%,transparent),transparent 44%),linear-gradient(160deg,#070b18,#0d1428 55%,#060913);background-size:var(--bcf-bg-size,100% 100%);background-position:var(--bcf-bg-pos,50% 50%);animation:bcf-aurora 18s ease-in-out infinite alternate}
@keyframes bcf-aurora{0%{transform:translate3d(-2%,-1%,0) scale(1)}50%{transform:translate3d(2%,1%,0) scale(1.05)}100%{transform:translate3d(-1%,2%,0) scale(1.02)}}
html[data-bcf-bg="mesh"] body::before{background:radial-gradient(circle at 10% 10%,rgba(125,211,252,.28),transparent 38%),radial-gradient(circle at 90% 20%,rgba(192,132,252,.28),transparent 38%),radial-gradient(circle at 30% 85%,rgba(74,222,128,.18),transparent 40%),linear-gradient(145deg,#070c1b,#11122b 55%,#05070f)}
html[data-bcf-bg="solid"] body::before{animation:none;background:#0d1220}
html[data-bcf-bg="image"] body::before{animation:none;background-repeat:no-repeat;background-image:linear-gradient(rgba(5,8,18,.34),rgba(5,8,18,.5)),var(--bcf-bg-url);background-size:var(--bcf-bg-size,100% auto);background-position:var(--bcf-bg-pos,50% 50%)}
html[data-bcf-format="old"] body::before{display:none}
.bcf-fx{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}.bcf-fx i{position:absolute;border-radius:50%;background:#fff;opacity:.45;animation:bcf-fall linear infinite}
@keyframes bcf-fall{from{transform:translate3d(0,-10vh,0);opacity:0}15%{opacity:.6}85%{opacity:.5}to{transform:translate3d(30px,110vh,0);opacity:0}}
/* Панель (как фото 2) */
#bcf-panel{position:fixed;z-index:2147482950;width:min(980px,calc(100vw - 20px));height:min(88dvh,780px);left:50%;top:50%;transform:translate(-50%,-50%);display:none;flex-direction:column;overflow:hidden;zoom:calc(var(--bcf-ui,100)/100)}
#bcf-panel.open{display:flex;animation:bcf-in .4s var(--bcf-spring) both}
html[data-bcf-layout="sheet"] #bcf-panel{top:auto;bottom:0;transform:none;width:min(980px,100vw);height:88dvh;border-radius:22px 22px 0 0;border-bottom:0;animation:bcf-sheet .38s var(--bcf-ease) both}
@keyframes bcf-in{from{opacity:0;transform:translate(-50%,-50%) scale(.94)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
@keyframes bcf-sheet{from{transform:translateY(100%)}to{transform:none}}
#bcf-header{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid rgba(255,255,255,.1);flex-shrink:0;position:relative;z-index:2}
.bcf-brand{display:flex;align-items:center;gap:7px;padding:6px 11px;border-radius:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);font-weight:900;font-size:13px;white-space:nowrap;cursor:pointer}
.bcf-brand img{width:20px;height:20px;border-radius:50%;object-fit:contain}
.bcf-linkchip{padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#dbe5f8;text-decoration:none;font-size:11px;font-weight:800;white-space:nowrap}
.bcf-search{flex:1;max-width:330px;margin-left:auto;position:relative}.bcf-search input{width:100%;height:32px;padding:0 12px 0 30px;border-radius:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;outline:none;font-size:12px}
.bcf-search input:focus{border-color:var(--bcf-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--bcf-accent) 18%,transparent)}
.bcf-search::before{content:'🔍';position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:12px;opacity:.7}
#bcf-nav{display:flex;gap:5px;padding:10px 14px 8px;overflow-x:auto;flex-shrink:0;position:relative;z-index:2}
.bcf-navitem{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 12px;border-radius:12px;min-width:70px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);color:#cbd5e1;font-size:10.5px;font-weight:800;transition:.25s var(--bcf-spring);white-space:nowrap}
.bcf-navitem i{font-size:19px;line-height:1}.bcf-navitem:hover{background:rgba(255,255,255,.1);color:#fff;transform:translateY(-2px)}
.bcf-navitem.active{background:linear-gradient(145deg,color-mix(in srgb,var(--bcf-accent) 26%,transparent),color-mix(in srgb,var(--bcf-accent2) 12%,transparent));border-color:color-mix(in srgb,var(--bcf-accent) 55%,transparent);color:#fff;box-shadow:0 6px 18px color-mix(in srgb,var(--bcf-accent) 20%,transparent)}
#bcf-body{flex:1;overflow-y:auto;padding:12px 16px 20px;position:relative;z-index:2}
#bcf-body::before{content:'🫧';position:absolute;left:0;top:0;width:6px;height:34px;border-radius:0 4px 4px 0;background:linear-gradient(180deg,#ff6b9d,var(--bcf-accent))}
.bcf-title{margin:0 0 10px;font-size:12px;font-weight:900;letter-spacing:.8px;text-transform:uppercase;color:#e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.bcf-card{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);margin-bottom:10px}
.bcf-card h3{margin:0 0 9px;font-size:11.5px;font-weight:900;text-transform:uppercase;letter-spacing:.5px;color:var(--bcf-accent)}
.bcf-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.bcf-row>*{min-width:0}
.bcf-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.bcf-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:10.5px;font-weight:700}
.bcf-btn{padding:7px 12px;border-radius:10px;font-size:11.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--bcf-accent) 32%,rgba(255,255,255,.08)),color-mix(in srgb,var(--bcf-accent2) 18%,rgba(255,255,255,.04)));border:1px solid color-mix(in srgb,var(--bcf-accent) 52%,rgba(255,255,255,.18));transition:transform .2s var(--bcf-spring),filter .2s}
.bcf-btn:hover{transform:translateY(-2px);filter:brightness(1.15)}.bcf-btn:active{transform:scale(.96)}
.bcf-btn.ghost{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.13);box-shadow:none}
.bcf-input,.bcf-select,.bcf-textarea{width:100%;padding:8px 10px;border-radius:10px;background:rgba(4,8,18,.55);border:1px solid rgba(255,255,255,.15);color:#f4f7ff;outline:none;font-size:12px}
.bcf-input:focus,.bcf-textarea:focus{border-color:var(--bcf-accent)}
.bcf-textarea{resize:vertical;min-height:70px}.bcf-muted{color:#9aa8c4;font-size:11px}
/* Галерея обоев (как фото 2) */
.bcf-sort{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.bcf-sort button{padding:7px 12px;border-radius:10px;font-size:11px;font-weight:800;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#cbd5e1}
.bcf-sort button.active{background:linear-gradient(135deg,color-mix(in srgb,var(--bcf-accent) 30%,transparent),rgba(255,255,255,.04));border-color:var(--bcf-accent);color:#fff}
.bcf-cats{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px}
.bcf-cats button{padding:6px 10px;border-radius:9px;font-size:11px;font-weight:700;white-space:nowrap;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#cbd5e1}
.bcf-cats button.active{border-color:var(--bcf-accent);color:#fff;background:rgba(125,211,252,.14)}
.bcf-wallgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
.bcf-wall{position:relative;aspect-ratio:9/13;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.12);cursor:pointer;background:#0d1220}
.bcf-wall img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s var(--bcf-ease)}
.bcf-wall:hover img{transform:scale(1.06)}
.bcf-wall .bcf-fav{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:12px;display:grid;place-items:center}
.bcf-wall .bcf-fav.on{color:#ff4d6d}
.bcf-wall .bcf-uses{position:absolute;bottom:6px;right:6px;padding:2px 7px;border-radius:7px;background:rgba(0,0,0,.6);font-size:10px;font-weight:800;color:#fff}
#bcf-dock{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147482900;display:flex;gap:5px;padding:6px 9px;border-radius:18px}
.bcf-dockbtn{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);transition:transform .25s var(--bcf-spring)}
.bcf-dockbtn:hover{transform:translateY(-6px) scale(1.2)}
.bcf-dockbtn.active{background:color-mix(in srgb,var(--bcf-accent) 28%,transparent);border-color:var(--bcf-accent)}
#bcf-modal{position:fixed;inset:0;z-index:2147483300;background:rgba(3,5,12,.7);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:16px}
#bcf-modal.show{display:flex}#bcf-modal .bcf-box{width:min(440px,100%);max-height:86dvh;overflow-y:auto;padding:18px}
.bcf-toast{padding:9px 13px;font-size:12px;font-weight:700;opacity:0;transform:translateX(20px);transition:.3s var(--bcf-spring)}
.bcf-toast.in{opacity:1;transform:none}
/* Виджеты на форуме */
.bcf-widget{background:linear-gradient(160deg,rgba(20,24,36,.88),rgba(12,15,24,.92));border:1px solid rgba(255,255,255,.11);border-radius:12px;padding:12px;margin-bottom:10px;box-shadow:0 8px 24px #0005,inset 0 1px 0 rgba(255,255,255,.08);color:#e2e8f0;font:13px/1.45 system-ui,sans-serif}
.bcf-widget h4{margin:0 0 10px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.09);font-size:12.5px;font-weight:800;color:#f1f5f9;display:flex;align-items:center;justify-content:space-between;gap:6px}
.bcf-clock{font-size:26px;font-weight:900;background:linear-gradient(90deg,#fff,var(--bcf-accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.bcf-widget .bcf-photo{width:100%;height:150px;object-fit:cover;border-radius:10px;border:1px solid rgba(255,255,255,.12);display:block}
.bcf-widget textarea{width:100%;min-height:68px;resize:vertical;background:rgba(4,8,18,.5);border:1px solid rgba(255,255,255,.14);border-radius:9px;color:#f1f5f9;padding:8px;font:12px system-ui;outline:none}
.bcf-wbtn{padding:4px 8px;border-radius:7px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#e2e8f0;font:700 10px system-ui;cursor:pointer}
.bcf-badge{font-weight:900;font-size:.86em;margin-left:5px;text-shadow:0 0 9px currentColor;animation:bcf-pulse 3s ease-in-out infinite}
@keyframes bcf-pulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
.bcf-charm-wrap{display:inline-flex;align-items:center;gap:4px;margin-left:6px;color:var(--c);font-size:10px;font-weight:800;vertical-align:middle}
.bcf-charm{width:20px;height:20px;border-radius:6px 6px 10px 10px;display:inline-grid;place-items:center;border:1px solid currentColor;background:rgba(255,255,255,.08);box-shadow:0 0 10px var(--c);transform-origin:top center;animation:bcf-swing 3.2s ease-in-out infinite}
@keyframes bcf-swing{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
.bcf-hw-mini{font-size:10px;padding:1px 6px;border-radius:7px;background:rgba(125,211,252,.1);border:1px solid rgba(125,211,252,.25);margin-left:6px}
html[data-bcf-banned="1"] #bcf-root{display:none!important}
`;
function injectCSS(){if($('#bcf-css'))return;const s=document.createElement('style');s.id='bcf-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='bcf-svg';svg.style.cssText='position:fixed;width:0;height:0;pointer-events:none';
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  svg.innerHTML='<defs><filter id="bcf-liquid-glass-filter" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="7" result="noise">'+(reduce?'':'<animate attributeName="baseFrequency" dur="9s" values="0.008;0.012;0.008" repeatCount="indefinite"/>')+'</feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
  (document.head||document.documentElement).appendChild(svg);}
function applyStyle(){
  const rt=document.documentElement,f=FORMATS[S.format]||FORMATS.modern;
  rt.setAttribute('data-bcf-format',S.format);rt.setAttribute('data-bcf-bg',S.bgType||'aurora');rt.setAttribute('data-bcf-mode',S.themeMode||'dark');
  rt.style.setProperty('--bcf-accent',S.accent||f.accent);rt.style.setProperty('--bcf-accent2',S.accent2||f.accent2);
  rt.style.setProperty('--bcf-radius',clamp(S.radius,0,36)+'px');rt.style.setProperty('--bcf-blur',clamp(S.blur,0,30)+'px');rt.style.setProperty('--bcf-ui',clamp(S.uiScale||100,80,120));
  rt.style.setProperty('--bcf-bg-url',S.bgUrl?`url('${String(S.bgUrl).replace(/['\\]/g,'')}')`:'none');
  rt.style.setProperty('--lg-scene-background',S.bgUrl?`url('${String(S.bgUrl).replace(/['\\]/g,'')}')`:'linear-gradient(160deg,#070b18,#0d1428 55%,#060913)');
  rt.style.setProperty('--lg-blur',clamp(S.blur,0,30)+'px');
  const z=clamp(S.bgZoom||100,50,300),px=clamp(S.bgPosX??50,0,100),py=clamp(S.bgPosY??50,0,100);
  rt.style.setProperty('--bcf-bg-size',z+'% '+(S.bgType==='image'?'auto':z+'%'));
  rt.style.setProperty('--bcf-bg-pos',px+'% '+py+'%');
  let st=$('#bcf-hide');if(!st){st=document.createElement('style');st.id='bcf-hide';document.head.appendChild(st);}
  const map={ads:'.block--advertisement,.advertisement',footer:'.p-footer,.uix_extendedFooter',widgets:'.widget-container',welcome:'.uix_welcomeSection',signatures:'.message-signature'};
  st.textContent=(S.hide||[]).map(k=>map[k]?map[k]+'{display:none!important}':'').join('\n');
  applyFx();
}
function applyFx(){
  let layer=$('#bcf-fx');const mode=S.fxMode||'none';
  if(mode==='none'){layer?.remove();return;}
  if(!layer){layer=document.createElement('div');layer.id='bcf-fx';layer.className='bcf-fx';document.body?.appendChild(layer);}
  if(layer.dataset.mode!==mode)layer.innerHTML='';layer.dataset.mode=mode;
  if(!layer.children.length){const frag=document.createDocumentFragment();for(let i=0;i<(mode==='rain'?55:30);i++){const e=document.createElement('i');const z=mode==='rain'?1.5:2+Math.random()*3;e.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${mode==='rain'?24:z}px;animation-duration:${mode==='rain'?.8+Math.random()*.6:6+Math.random()*10}s;animation-delay:${-Math.random()*12}s`;frag.appendChild(e);}layer.appendChild(frag);}
}
function markNicks(){const me=detectNick().toLowerCase();$$('.username,.memberHeader-name').forEach(el=>{if(el.dataset.bcfMark==='1')return;const n=(el.textContent||'').trim();if(!n||n.length>40)return;el.dataset.bcfMark='1';if(n.toLowerCase()!==me)return;el.insertAdjacentHTML('afterend',myBadge()+myCharm()+hwMini());});}

/* ═══════════ ПАНЕЛЬ (в стиле фото 2) ═══════════ */
function build(){
  if($('#bcf-root'))return;
  const root=document.createElement('div');root.id='bcf-root';
  root.innerHTML=`<button id="bcf-launch" class="bcf-glass" title="${APP}">💎</button>
  <div id="bcf-panel" class="bcf-glass">
    <div class="bcf-glass__refraction" aria-hidden="true"></div>
    <div id="bcf-header"><div class="bcf-brand" data-act="team-tap" title="${APP}"><img src="https://i.postimg.cc/28kMdmFG/e65d50f699ab952ca89c8525058c4a0d.gif" alt=""><span>${APP}</span></div>
      <a class="bcf-linkchip" href="https://vk.com/id573104804" target="_blank" rel="noopener">VK Автор</a>
      <a class="bcf-linkchip" href="https://vk.me/join/5N6NcF1XdHLuW2jYXVkEa8CTvTjHgQUXd98=" target="_blank" rel="noopener">VK Беседа</a>
      <div class="bcf-search"><input id="bcf-find" placeholder="Поиск настроек..."></div>
      <button class="bcf-btn ghost" data-act="close" title="Закрыть">✕</button></div>
    <div id="bcf-nav"></div><div id="bcf-body"></div></div>
  <div id="bcf-dock" class="bcf-glass"></div>
  <div id="bcf-modal"><div class="bcf-box bcf-glass" id="bcf-modal-box"></div></div>
  <div id="bcf-toasts"></div>
  <div id="bcf-ban"><div class="bcf-box bcf-glass" style="max-width:420px;text-align:center;padding:24px"></div></div>`;
  (document.body||document.documentElement).appendChild(root);
  $('#bcf-launch').style.cssText='position:fixed;right:14px;bottom:78px;z-index:2147482960;width:44px;height:44px;border-radius:14px;font-size:19px;display:grid;place-items:center;box-shadow:0 10px 28px #0008';
  $('#bcf-launch').onclick=()=>toggle(true);
  root.addEventListener('pointermove',e=>{const g=e.target.closest('.bcf-glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--bcf-mx',(e.clientX-r.left)+'px');g.style.setProperty('--bcf-my',(e.clientY-r.top)+'px');});
  root.addEventListener('click',e=>{if(e.target.id==='bcf-modal')closeModal();const el=e.target.closest('[data-act]');if(el)handle(el,e);});
  root.addEventListener('input',e=>{const k=e.target.dataset.bind;if(!k)return;S[k]=e.target.type==='range'||e.target.type==='number'?Number(e.target.value):e.target.value;applyStyle();save();});
  root.addEventListener('change',e=>{const k=e.target.dataset.bind;if(k){applyStyle();save();}});
  $('#bcf-find').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();$$('#bcf-body .bcf-card').forEach(c=>c.style.display=!q||c.textContent.toLowerCase().includes(q)?'':'none');});
  render();
}
function toggle(force){S.open=typeof force==='boolean'?force:!S.open;$('#bcf-panel')?.classList.toggle('open',S.open);render();if(!S.open)save();}
function render(){
  if(!$('#bcf-body'))return;
  if(S.tab==='team'&&!TEAM.unlocked)S.tab='design';
  $('#bcf-nav').innerHTML=S.tabOrder.filter(id=>TAB_META[id]&&(id!=='team'||TEAM.unlocked)&&(id!=='mod'||canMod())).map(id=>{
    const t=TAB_META[id];return `<button class="bcf-navitem ${S.tab===id?'active':''}" data-act="tab" data-v="${id}"><i>${t.icon}</i><span>${esc(t.name)}</span></button>`;
  }).join('');
  $('#bcf-dock').innerHTML=S.dockOrder.map(id=>{const t=TAB_META[id];return t?`<button class="bcf-dockbtn ${S.tab===id?'active':''}" data-act="tab" data-v="${id}" title="${esc(t.name)}">${t.icon}</button>`:'';}).join('')+'<button class="bcf-dockbtn" data-act="toggle" title="Открыть/закрыть">💎</button>';
  $('#bcf-body').innerHTML=(TABS[S.tab]||TABS.design)();
}
function modal(html){$('#bcf-modal-box').innerHTML=html;$('#bcf-modal').classList.add('show');}
function closeModal(){$('#bcf-modal').classList.remove('show');}
function canMod(){return (ROLE_POWER[S.remote?.role]||0)>=50;}
function canAdmin(){return (ROLE_POWER[S.remote?.role]||0)>=80;}
const smartTags=()=>({
  '{nick}':()=>($('.message-name .username,.p-description .username,.username')?.textContent||'').trim()||detectNick(),
  '{name_fa}':()=>($('.message-name .username,.username')?.textContent||'').trim()||detectNick(),
  '{date}':()=>new Date().toLocaleDateString('ru-RU'),'{time}':()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}),
  '{topic}':()=>($('.p-title h1,.p-title')?.textContent||'').trim().slice(0,100),'{me}':()=>detectNick()
});
function fillVars(t){let o=String(t||'').replace(/\{\{nick\}\}/gi,detectNick()).replace(/\{\{me\}\}/gi,detectNick()).replace(/\{\{greeting\}\}/gi,new Date().getHours()<12?'Доброе утро':new Date().getHours()<18?'Добрый день':'Добрый вечер');Object.entries(smartTags()).forEach(([k,f])=>{o=o.split(k).join(f());});return o;}
function insertEditor(t){for(const s of ['.fr-element.fr-content-editable[contenteditable="true"]','.fr-element[contenteditable="true"]','textarea[name="message"]','#reply','.messageText textarea']){const el=$(s);if(!el)continue;if('value' in el){el.value=(el.value?el.value+'\n':'')+t;el.dispatchEvent(new Event('input',{bubbles:true}));}else{el.focus();try{document.execCommand('insertHTML',false,esc(t).replace(/\n/g,'<br>'));}catch{}}return true;}return false;}

function galleryImages(){
  const all=Object.values(BCF_WALLPAPERS||{}).flat();
  const favs=S.wpFavs||[],sort=S.galSort||'Умная',cat=S.galCat||'Все';
  let pool=cat==='Все'?all:(BCF_WALLPAPERS[cat]||[]);
  if(sort==='Избранное')pool=favs.length?all.filter(u=>favs.includes(u)):[];
  else if(sort==='Горячие'||sort==='Топ')pool=pool.slice().reverse();
  else if(sort==='Новые')pool=pool.slice().sort(()=>Math.random()-.5).slice(0,60);
  else pool=pool.slice().sort(()=>Math.random()-.5);
  return pool;
}
const TABS={};
TABS.design=()=>`<div class="bcf-title">🎭 ДИЗАЙН <span><button class="bcf-btn sm" data-act="rand-style">🎲 Случайный стиль</button></span></div>
  <div class="bcf-card"><h3>Формат</h3><div class="bcf-grid2">${Object.entries(FORMATS).map(([k,f])=>`<button class="bcf-btn ${S.format===k?'':'ghost'}" data-act="format" data-v="${k}" style="text-align:left;display:block">${f.icon} <b>${esc(f.name)}</b><div class="bcf-muted">${esc(f.desc)}</div></button>`).join('')}</div></div>
  <div class="bcf-card"><h3>Свой стиль и Liquid Glass</h3><div class="bcf-grid2">
    <label>Основной цвет <input type="color" data-bind="accent" value="${esc(S.accent)}" style="width:100%;height:34px"></label>
    <label>Второй цвет <input type="color" data-bind="accent2" value="${esc(S.accent2)}" style="width:100%;height:34px"></label>
    <label>Скругление <b data-live="radius">${S.radius}px</b><input type="range" min="0" max="36" value="${S.radius}" data-bind="radius"></label>
    <label>Размытие стекла <b data-live="blur">${S.blur}px</b><input type="range" min="0" max="30" value="${S.blur}" data-bind="blur"></label>
    <label>Тема <select class="bcf-select" data-bind="themeMode"><option value="dark" ${S.themeMode==='dark'?'selected':''}>Тёмная</option><option value="light" ${S.themeMode==='light'?'selected':''}>Светлая</option></select></label>
    <label>Анимация <select class="bcf-select" data-bind="anim"><option value="spring" ${S.anim==='spring'?'selected':''}>iOS 26 · Пружина</option><option value="slide" ${S.anim==='slide'?'selected':''}>Слайд</option><option value="none" ${S.anim==='none'?'selected':''}>Нет</option></select></label>
    <label>Положение <select class="bcf-select" data-bind="panelLayout"><option value="center" ${S.panelLayout==='center'?'selected':''}>По центру</option><option value="sheet" ${S.panelLayout==='sheet'?'selected':''}>Шторка снизу</option></select></label>
    <label>Атмосфера <select class="bcf-select" data-bind="fxMode">${[['none','Нет'],['rain','🌧 Дождь'],['snow','❄️ Снег'],['stars','✨ Звёзды'],['sakura','🌸 Сакура']].map(([v,n])=>`<option value="${v}" ${S.fxMode===v?'selected':''}>${n}</option>`).join('')}</select></label>
  </div></div>
  <div class="bcf-card"><h3>Блум / фон</h3><div class="bcf-grid2"><label>Тип <select class="bcf-select" data-bind="bgType">${[['aurora','Аврора'],['mesh','Mesh'],['solid','Однотонный'],['image','Своё фото']].map(([v,n])=>`<option value="${v}" ${S.bgType===v?'selected':''}>${n}</option>`).join('')}</select></label>
    <label>URL фона <input class="bcf-input" data-bind="bgUrl" value="${esc(S.bgUrl)}" placeholder="https://..."></label></div></div>`;
TABS.gallery=()=>{
  const cats=Object.keys(BCF_WALLPAPERS||{}),imgs=galleryImages().slice(0,120);
  return `<div class="bcf-title">🖼 ГАЛЕРЕЯ ОБОЕВ <span><button class="bcf-btn ghost" data-act="rand-wall">🎲 Случайные</button> <button class="bcf-btn ghost" data-act="pick-bg">📤 Загрузить</button></span></div>
  <div class="bcf-sort">${['Умная','Горячие','Топ','Новые','Избранное'].map(n=>`<button class="${S.galSort===n?'active':''}" data-act="gal-sort" data-v="${n}">${n==='Умная'?'✨':n==='Горячие'?'🔥':n==='Топ'?'📈':n==='Новые'?'⚡':'❤️'} ${n}</button>`).join('')}</div>
  <div class="bcf-cats">${['Все',...cats].map(c=>`<button class="${(S.galCat||'Все')===c?'active':''}" data-act="gal-cat" data-v="${esc(c)}">${esc(c)} (${c==='Все'?cats.flatMap(x=>BCF_WALLPAPERS[x]).length:BCF_WALLPAPERS[c].length})</button>`).join('')}</div>
  <div class="bcf-wallgrid">${imgs.map((u,i)=>`<div class="bcf-wall" data-act="wall-pick" data-v="${esc(u)}"><img src="${esc(u)}" loading="lazy" decoding="async"><button class="bcf-fav ${(S.wpFavs||[]).includes(u)?'on':''}" data-act="wall-fav" data-v="${esc(u)}">${(S.wpFavs||[]).includes(u)?'♥':'♡'}</button><span class="bcf-uses">⬆ ${(S.wpStats||{})[fnv(u)]||12+i%60}</span></div>`).join('')}</div>`;
};
TABS.templates=()=>{
  const cats=[...new Set(S.templates.map(t=>t.cat||'Общие'))];
  return `<div class="bcf-title">📝 ГОТОВЫЕ ОТВЕТЫ <span class="bcf-chip">${S.templates.length}/${S.premium?74:20}</span></div>
  <div class="bcf-row" style="margin-bottom:10px"><button class="bcf-btn" data-act="tpl-new">＋ Новый</button><button class="bcf-btn ghost" data-act="tpl-export">Экспорт</button><button class="bcf-btn ghost" data-act="tpl-import">Импорт</button></div>
  ${cats.map(c=>`<div class="bcf-card"><h3>${esc(c)}</h3>${S.templates.filter(t=>(t.cat||'Общие')===c).map(t=>`<div class="bcf-row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #ffffff0d">
    <div style="flex:1"><b>${esc(t.prefix||'📄')} ${esc(t.name)}</b> ${t.autosend?'🚀':''}${t.close?'🔒':''}${t.pin?'📌':''}${t.prefixId?' #'+esc(t.prefixId):''}<div class="bcf-muted">${esc(String(t.text).slice(0,90))}</div></div>
    <button class="bcf-btn" data-act="tpl-install" data-v="${esc(t.id)}">Установить</button><button class="bcf-btn ghost" data-act="tpl-edit" data-v="${esc(t.id)}">✎</button><button class="bcf-btn ghost" data-act="tpl-del" data-v="${esc(t.id)}">✕</button></div>`).join('')}</div>`).join('')}`;
};
TABS.titles=()=>{const owned=new Set(S.ownedTitles||[]),eq=titleById(S.equippedTitle);
  return `<div class="bcf-title">🎖 ТИТУЛЫ И КЕЙС <span class="bcf-chip">💰 ${S.balance||0} SCR</span></div>
  <div class="bcf-card"><h3>Кейс титулов</h3><div class="bcf-muted" style="margin-bottom:8px">Титулы не выдаются автоматически — покупайте, открывайте кейс или получайте от руководства.</div>
    <button class="bcf-btn" data-act="case" style="width:100%">🎁 Открыть кейс · ${CASE_COST} SCR</button>
    ${S.caseLog?.length?`<div class="bcf-muted" style="margin-top:8px">Последний: ${esc(S.caseLog[0].text)}</div>`:''}</div>
  <div class="bcf-card"><h3>Магазин и инвентарь</h3>${TITLES.map(t=>`<div class="bcf-row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #ffffff0d"><b style="color:${t.color}">${t.symbol}[ ${esc(t.text)} ]</b><span class="bcf-muted">${t.price} SCR</span><button class="bcf-btn" data-act="title:${t.id}">${owned.has(t.id)?(S.equippedTitle===t.id?'✓ Надет':'Надеть'):'Купить'}</button></div>`).join('')}</div>
  ${canAdmin()?`<div class="bcf-card"><h3>Выдать титул (админ)</h3><div class="bcf-row"><input class="bcf-input" id="bcf-rt-nick" placeholder="Ник" style="flex:1"><input class="bcf-input" id="bcf-rt-text" placeholder="Титул" style="flex:1"><input class="bcf-input" id="bcf-rt-sym" value="ღ" style="width:46px"><input type="color" id="bcf-rt-color" value="#ff3355" style="width:42px;height:34px"><button class="bcf-btn" data-act="grant-title">Выдать</button></div></div>`:''}`;
};
TABS.profile=()=>{const li=levelInfo(),h=S.hardware||{};
  return `<div class="bcf-title">👤 ПРОФИЛЬ</div>
  <div class="bcf-card"><div class="bcf-row"><div style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:22px;font-weight:900;background:linear-gradient(135deg,var(--bcf-accent),var(--bcf-accent2));color:#07101f">${esc((detectNick()[0]||'?').toUpperCase())}</div>
    <div style="flex:1"><div style="font-size:18px;font-weight:900">${esc(detectNick())}${myBadge()}${myCharm()}</div><div class="bcf-row" style="margin-top:4px"><span class="bcf-chip">⚡ Ур. ${li.level} · ${esc(li.title)} (${li.xp} XP)</span><span class="bcf-chip">💰 ${S.balance||0} SCR</span></div></div></div>
    <div style="height:6px;border-radius:6px;background:#ffffff1a;margin-top:10px;overflow:hidden"><div style="height:100%;width:${li.pct}%;background:linear-gradient(90deg,var(--bcf-accent),var(--bcf-accent2))"></div></div></div>
  <div class="bcf-card"><h3>🖥 Железо пользователя</h3><div class="bcf-row">${Object.entries(h).map(([k,v])=>`<span class="bcf-chip">${esc(k)}: ${esc(v)}</span>`).join('')}</div><button class="bcf-btn ghost" style="margin-top:8px" data-act="hw-reload">Обновить</button></div>
  <div class="bcf-card"><h3>🎖 Брелок под ником</h3>${myCharm()||'<div class="bcf-muted">Выдаётся через бота (@CustomFbot: /charm).</div>'}<div class="bcf-row" style="margin-top:8px">${Object.entries(CHARMS).map(([id,c])=>`<span class="bcf-chip" style="${S.remote?.charm===id?'border-color:'+c.color+';color:'+c.color:''}">${c.icon} ${esc(c.name)}</span>`).join('')}</div></div>`;
};
TABS.stats=()=>{const m=S.modStats||{},secs=Object.entries(m.sections||{}).sort((a,b)=>b[1]-a[1]);
  return `<div class="bcf-title">📊 СТАТИСТИКА</div><div class="bcf-card"><div class="bcf-row">${Object.entries(m).filter(([,v])=>typeof v!=='object').map(([k,v])=>`<span class="bcf-chip">${esc(k)}: ${v}</span>`).join('')}</div>
  ${secs.length?'<div class="bcf-divider"></div><h3>По разделам</h3>'+secs.map(([k,v])=>`<div class="bcf-row" style="justify-content:space-between;padding:5px 0"><span>${esc(k)}</span><span class="bcf-chip">${v}</span></div>`).join(''):''}
  <div class="bcf-row" style="margin-top:10px"><button class="bcf-btn" data-act="stats-csv">⬇ Отчёт CSV</button><button class="bcf-btn ghost" data-act="stats-sheet">📊 В Google Таблицу</button></div></div>`;
};
TABS.auto=()=>`<div class="bcf-title">⚡ АВТОЗАМЕНА И УМНЫЕ ТЕГИ</div>
  <div class="bcf-card"><h3>Автозамена слов</h3>${Object.entries(S.autotext||{}).map(([k,v])=>`<div class="bcf-row" style="justify-content:space-between;padding:5px 0"><b>${esc(k)}</b><span style="flex:1">→ ${esc(v)}</span><button class="bcf-btn ghost" data-act="auto-del" data-v="${esc(k)}">✕</button></div>`).join('')}
    <div class="bcf-row" style="margin-top:8px"><input class="bcf-input" id="bcf-auto-k" placeholder="сокр." style="flex:0 0 100px"><input class="bcf-input" id="bcf-auto-v" placeholder="полная фраза" style="flex:1"><button class="bcf-btn" data-act="auto-add">＋</button></div></div>
  <div class="bcf-card"><h3>Функциональные кнопки и теги</h3>
    <div class="bcf-row">${Object.keys(smartTags()).map(k=>`<button class="bcf-btn ghost" data-act="tag" data-v="${k}">${k}</button>`).join('')}</div>
    <div class="bcf-row" style="margin-top:8px"><input class="bcf-input" id="bcf-qb" placeholder="Кнопка (имя шаблона)" style="flex:1"><button class="bcf-btn" data-act="qbtn-add">Добавить</button></div>
    <div class="bcf-row" style="margin-top:7px">${(S.quickButtons||[]).map(n=>`<span class="bcf-chip">${esc(n)} <button data-act="qbtn-del" data-v="${esc(n)}" style="color:#ff6688">✕</button></span>`).join('')}</div>
    <label class="bcf-row" style="margin-top:10px;font-size:11.5px"><input type="checkbox" data-act="spell-toggle" ${S.spellEnabled?'checked':''}> Проверка орфографии</label>
    <div class="bcf-row" style="margin-top:8px">Срок ответа (ч): <input class="bcf-input" id="bcf-sla" type="number" min="1" max="168" value="${S.slaHours||24}" style="width:70px"><button class="bcf-btn" data-act="sla-save">OK</button></div></div>`;
TABS.sections=()=>`<div class="bcf-title">🧩 РАЗДЕЛЫ И ВИДЖЕТЫ</div>
  <div class="bcf-card"><h3>Скрыть лишнее на форуме</h3>${Object.keys({ads:1,footer:1,widgets:1,welcome:1,signatures:1}).map(k=>`<label class="bcf-row" style="padding:6px 0"><input type="checkbox" data-act="hide" data-v="${k}" ${(S.hide||[]).includes(k)?'checked':''}> ${k}</label>`).join('')}</div>
  <div class="bcf-card"><h3>Виджеты форума (все)</h3>${[['clock','🕒 Часы'],['photo','🖼 Фотографии'],['note','📝 Заметка'],['status','🟢 Статус'],['news','📢 Объявления']].map(([k,n])=>`<label class="bcf-row" style="padding:6px 0"><input type="checkbox" data-act="widget" data-v="${k}" ${S.widgets[k]?'checked':''}> ${n}</label>`).join('')}
  <div class="bcf-row" style="margin-top:8px"><input class="bcf-input" id="bcf-wurl" placeholder="URL фото для виджета" value="${esc(S.widgetPhotoUrl||'')}" style="flex:1"><button class="bcf-btn" data-act="wphoto-set">OK</button></div></div>`;
TABS.mod=()=>{if(!canMod())return '<div class="bcf-card">Нет прав.</div>';const apps=S.remote?.apps||[],profiles=S.remote?.profiles||{};
  return `<div class="bcf-title">🛡 МОДЕРАЦИЯ СКРИПТА</div><div class="bcf-card"><h3>Бан внутри скрипта</h3>
    <div class="bcf-grid2"><input class="bcf-input" id="bcf-bn" placeholder="Ник"><input class="bcf-input" id="bcf-br" placeholder="Причина"><input class="bcf-input" id="bcf-bm" type="number" value="1440" placeholder="Минут"></div>
    <div class="bcf-row" style="margin-top:8px"><button class="bcf-btn" data-act="mod-ban">🚫 Забанить</button><button class="bcf-btn ghost" data-act="mod-unban">✅ Разбанить</button></div>
    <div class="bcf-row" style="margin-top:10px"><input class="bcf-input" id="bcf-gn" placeholder="Ник" style="flex:1"><select class="bcf-select" id="bcf-gc" style="width:140px"><option value="">— брелок —</option>${Object.entries(CHARMS).map(([id,c])=>`<option value="${id}">${c.icon} ${esc(c.name)}</option>`).join('')}</select><button class="bcf-btn" data-act="mod-grant">Выдать</button></div>
    ${canAdmin()?`<div class="bcf-divider"></div><textarea class="bcf-textarea" id="bcf-bcast" placeholder="Объявление для всех"></textarea><button class="bcf-btn" style="margin-top:8px" data-act="mod-bcast">📢 Разослать</button>`:''}</div>
  <div class="bcf-card"><h3>Заявки (${apps.length})</h3>${apps.slice(-10).reverse().map(a=>`<div class="bcf-row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid #fff1"><b>${esc(a.nick)}</b><span class="bcf-muted">${esc(String(a.text||'').slice(0,80))}</span><span class="bcf-chip">${esc(a.status)}</span></div>`).join('')||'<div class="bcf-muted">Нет заявок</div>'}</div>
  <div class="bcf-card"><h3>Железо по никам</h3>${Object.values(profiles).slice(0,10).map(p=>`<div class="bcf-row" style="justify-content:space-between;padding:5px 0"><b>${esc(p.nick)}</b><span class="bcf-muted">${esc(p.hardware?.cpu||'—')} · ${esc(p.hardware?.ram||'—')}</span></div>`).join('')||'<div class="bcf-muted">Нет данных</div>'}</div>`;
};
TABS.news=()=>`<div class="bcf-title">📢 ОБЪЯВЛЕНИЯ И ЗАЯВКА</div>
  <div class="bcf-card"><h3>От бота</h3>${(S.remote?.broadcasts||[]).slice().reverse().map(b=>`<div class="bcf-card" style="margin-bottom:6px"><b>${esc(b.text)}</b><div class="bcf-muted">${esc(b.author||'')} · ${esc(b.createdAt||'')}</div></div>`).join('')||'<div class="bcf-muted">Объявлений пока нет</div>'}</div>
  <div class="bcf-card"><h3>Заявка на модерацию</h3>${S.remote?.formUrl?`<a class="bcf-btn" href="${esc(S.remote.formUrl)}" target="_blank" rel="noopener">📋 Открыть Google Форму</a>`:''}
    <textarea class="bcf-textarea" id="bcf-app" placeholder="Почему хотите быть модератором?" style="margin-top:8px"></textarea><button class="bcf-btn" style="margin-top:8px" data-act="send-app">Отправить боту</button></div>`;
TABS.settings=()=>`<div class="bcf-title">⚙️ НАСТРОЙКИ</div>
  <div class="bcf-card"><label class="bcf-row" style="justify-content:space-between;padding:8px 0"><span>Синхронизация с ботом (ник, железо, роли)</span><input type="checkbox" data-act="consent-toggle" ${S.consent?'checked':''}></label>
    <label class="bcf-row" style="justify-content:space-between;padding:8px 0"><span>До 74 шаблонов (Premium)</span><input type="checkbox" data-act="premium-toggle" ${S.premium?'checked':''}></label>
    <label>API сервера<input class="bcf-input" data-bind="apiBase" value="${esc(S.apiBase)}"></label>
    <label style="margin-top:8px">ImgBB Key<input class="bcf-input" data-bind="imgbbKey" value="${esc(S.imgbbKey)}"></label></div>
  <div class="bcf-card"><div class="bcf-row"><button class="bcf-btn" data-act="export">Экспорт</button><button class="bcf-btn ghost" data-act="import">Импорт</button><button class="bcf-btn ghost" data-act="reset">Сброс</button></div></div>`;
TABS.team=()=>{const st=TEAM.status||{};
  return `<div class="bcf-title">🔐 КОМАНДА · СЕРВИС</div><div class="bcf-card"><div class="bcf-row"><span class="bcf-chip">☁️ ${esc(st.cloudflare||'Worker')}</span><span class="bcf-chip">🤖 ${esc(st.bot||'активен')}</span><span class="bcf-chip">👥 ${st.profiles||0} · Онлайн ${st.online||0}</span><span class="bcf-chip">🐛 Багов: ${TEAM.bugs.length||st.bugs||0}</span><span class="bcf-chip">Ошибок: ${TEAM.errors.length}</span></div>
    <div class="bcf-row" style="margin-top:10px"><input class="bcf-input" id="bcf-bug-code" placeholder="Код ошибки" style="width:120px"><input class="bcf-input" id="bcf-bug-text" placeholder="Описание бага" style="flex:1"><button class="bcf-btn" data-act="team-bug">📤 Отправить</button></div>
    <div class="bcf-muted" style="margin-top:8px">${TEAM.bugs.slice(-4).map(b=>`<div>${esc(b.code)}: ${esc(String(b.text||'').slice(0,100))}</div>`).join('')||'Багов пока нет'}</div>
    <div class="bcf-row" style="margin-top:10px"><button class="bcf-btn ghost" data-act="team-refresh">🔄 Статус</button><button class="bcf-btn ghost" data-act="team-lock">🔒 Скрыть</button></div></div>`;
};

/* ═══════════ ДЕЙСТВИЯ ═══════════ */
function handle(el,e){
  const a=el.dataset.act,[act,rawArg]=String(a).split(':'),arg=el.dataset.v!==undefined?el.dataset.v:rawArg;
  if(act==='team-tap'){const t=Date.now();TEAM.clicks=t-TEAM.last<2500?TEAM.clicks+1:1;TEAM.last=t;if(TEAM.clicks>=4){TEAM.clicks=0;teamModal();}return;}
  if(act==='close-modal')return closeModal();
  if(act==='close')return toggle(false);
  if(act==='toggle')return toggle();
  if(act==='tab'){S.tab=arg;save();render();return;}
  if(act==='format'){const f=FORMATS[arg];if(f){Object.assign(S,{format:arg,accent:f.accent,accent2:f.accent2,radius:f.radius,blur:f.blur,anim:f.anim});applyStyle();save();render();toast('Формат: '+f.name);}return;}
  if(act==='rand-style'){const k=Object.keys(FORMATS)[Math.floor(Math.random()*4)];return handle({dataset:{act:'format',v:k}});}
  if(act==='gal-sort'){S.galSort=arg;save();render();return;}
  if(act==='gal-cat'){S.galCat=arg;save();render();return;}
  if(act==='rand-wall'){const all=Object.values(BCF_WALLPAPERS||{}).flat(),u=all[Math.floor(Math.random()*all.length)];if(u){S.bgUrl=u;S.bgType='image';applyStyle();save();toast('🎲 Обои применены');}return;}
  if(act==='wall-pick'){S.bgUrl=arg;S.bgType='image';applyStyle();save();toast('Обои применены');return;}
  if(act==='wall-fav'){e.stopPropagation();S.wpFavs=S.wpFavs||[];S.wpFavs=S.wpFavs.includes(arg)?S.wpFavs.filter(x=>x!==arg):[arg,...S.wpFavs].slice(0,300);save();render();return;}
  if(act==='pick-bg'){S.tab='design';render();toast('Загрузите фото через ImgBB во вкладке «Дизайн»');return;}
  if(act==='case'){
    if((S.balance||0)<CASE_COST)return toast('Недостаточно SCR');
    const pool=TITLES.filter(t=>t.weight>0),tot=pool.reduce((s,t)=>s+t.weight,0);let r=Math.random()*tot,drop=pool[0];
    for(const t of pool){r-=t.weight;if(r<=0){drop=t;break;}}
    S.balance-=CASE_COST;S.ownedTitles=S.ownedTitles||[];
    if(S.ownedTitles.includes(drop.id)){S.balance+=50;toast('Повтор → +50 SCR');}
    else{S.ownedTitles.push(drop.id);S.equippedTitle=drop.id;toast('🎁 Выбит: '+drop.text);}
    S.caseLog=[{text:drop.text,t:Date.now()},...(S.caseLog||[])].slice(0,8);save();render();markNicks();return;
  }
  if(act==='title'){const t=TITLES.find(x=>x.id===arg);if(!t)return;S.ownedTitles=S.ownedTitles||[];
    if(!S.ownedTitles.includes(t.id)){if((S.balance||0)<t.price)return toast('Недостаточно SCR');S.balance-=t.price;S.ownedTitles.push(t.id);}
    S.equippedTitle=t.id;save();render();markNicks();return;}
  if(act==='grant-title'){
    if(!canAdmin())return;const nick=$('#bcf-rt-nick')?.value.trim(),text=$('#bcf-rt-text')?.value.trim(),sym=$('#bcf-rt-sym')?.value||'ღ',col=$('#bcf-rt-color')?.value||'#ff3355';
    if(!nick||!text)return toast('Укажите ник и титул');
    S.customTitles=[...(S.customTitles||[]),{id:'cr_'+Date.now(),text,symbol:sym,color:col}];save();
    api('/api/bcf/grant','POST',{nick,by:detectNick(),roleTitle:text,roleSymbol:sym,roleColor:col}).catch(()=>{});toast('Титул выдан');render();return;
  }
  if(act==='hw-reload'){detectHardware().then(()=>{render();heartbeat();toast('Железо обновлено');});return;}
  if(act==='tpl-new')return tplModal(null);
  if(act==='tpl-edit')return tplModal(S.templates.find(t=>t.id===arg));
  if(act==='tpl-del'){S.templates=S.templates.filter(t=>t.id!==arg);save();render();return;}
  if(act==='tpl-install'||act==='tpl-apply'){const t=S.templates.find(x=>x.id===arg);if(!t)return;
    insertEditor(fillVars(t.text));
    if(act==='tpl-install'){
      if(t.prefixId){const sel=$('.prefixSelect, select[name="prefix_id"], #prefix_id');if(sel){sel.value=t.prefixId;sel.dispatchEvent(new Event('change',{bubbles:true}));}}
      if(t.close){const c=$('input[name="close"]');if(c)c.checked=true;S.modStats.closed=(S.modStats.closed||0)+1;}
      if(t.pin){const c=$('input[name="pin"]');if(c)c.checked=true;S.modStats.pinned=(S.modStats.pinned||0)+1;}
      if(t.autosend){const b=$('.formSubmiter button[type="submit"], button[name="submit"]');if(b){b.click();S.modStats.autosends=(S.modStats.autosends||0)+1;}}
    }
    S.stats.templates=(S.stats.templates||0)+1;S.modStats.replies=(S.modStats.replies||0)+1;
    const sec=($('.p-title h1,.block-textHeader')?.textContent||'общее').trim().slice(0,40);S.modStats.sections[sec]=(S.modStats.sections[sec]||0)+1;save();toast('Готовый ответ применён');return;
  }
  if(act==='tpl-export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S.templates,null,2)],{type:'application/json'}));a.download='bcf-templates.json';a.click();return;}
  if(act==='tpl-import'){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=()=>i.files[0]?.text().then(x=>{const arr=sjson(x,[]);if(Array.isArray(arr)&&arr.length){S.templates=arr;save();render();}});i.click();return;}
  if(act==='auto-add'){const k=$('#bcf-auto-k')?.value.trim().toLowerCase(),v=$('#bcf-auto-v')?.value.trim();if(!k||!v)return;S.autotext[k]=v;save();render();return;}
  if(act==='auto-del'){delete S.autotext[arg];save();render();return;}
  if(act==='qbtn-add'){const n=$('#bcf-qb')?.value.trim();if(!n)return;S.quickButtons=[...new Set([...(S.quickButtons||[]),n])];save();render();renderReplyTools();return;}
  if(act==='qbtn-del'){S.quickButtons=(S.quickButtons||[]).filter(x=>x!==arg);save();render();renderReplyTools();return;}
  if(act==='tag'){insertEditor(smartTags()[arg]?.()||'');return;}
  if(act==='spell-toggle'){S.spellEnabled=el.checked;save();return;}
  if(act==='sla-save'){S.slaHours=clamp($('#bcf-sla')?.value||24,1,168);save();renderReplyTools();toast('Срок сохранён');return;}
  if(act==='hide'){S.hide=el.checked?[...new Set([...(S.hide||[]),arg])]:(S.hide||[]).filter(x=>x!==arg);applyStyle();save();return;}
  if(act==='widget'){S.widgets[arg]=el.checked;save();renderWidgets('all');return;}
  if(act==='wphoto-set'){S.widgetPhotoUrl=$('#bcf-wurl')?.value.trim()||'';save();renderWidgets('photo');toast('Фото виджета обновлено');return;}
  if(act==='stats-csv'){const rows=[['Метрика','Значение'],...Object.entries(S.modStats||{}).filter(([,v])=>typeof v!=='object')];const csv='\uFEFF'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='bcf-report.csv';a.click();return;}
  if(act==='stats-sheet'){if(!S.consent)return toast('Синхронизация отключена');api('/api/bcf/modstats','POST',{nick:detectNick(),text:JSON.stringify({stats:S.modStats,sections:S.modStats.sections||{}})}).then(()=>toast('Отчёт отправлен в Google Таблицу')).catch(()=>toast('Ошибка'));return;}
  if(act==='consent-toggle'){S.consent=el.checked;save();if(S.consent){sync();heartbeat();}return;}
  if(act==='premium-toggle'){S.premium=el.checked;save();return;}
  if(act==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='bcf-settings.json';a.click();return;}
  if(act==='import'){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=()=>i.files[0]?.text().then(x=>{const d=sjson(x,null);if(d&&typeof d==='object'){S=Object.assign({},DEF,d);save();location.reload();}});i.click();return;}
  if(act==='reset'){if(confirm('Сбросить настройки?')){gmSet('state',null);location.reload();}return;}
  if(act==='send-app'){const t=$('#bcf-app')?.value.trim();if(!t)return;api('/api/bcf/app','POST',{nick:detectNick(),kind:'mod',text:t}).then(()=>{$('#bcf-app').value='';toast('Заявка отправлена');}).catch(()=>toast('API недоступен'));return;}
  if(act==='team-close'){$('#bcf-team-modal')?.classList.remove('show');return;}
  if(act==='team-lock'){TEAM.unlocked=false;TEAM.token='';S.tab='design';save();render();return;}
  if(act==='team-refresh'){api('/api/bcf/status','POST',{nick:detectNick(),token:TEAM.token}).then(d=>{if(d?.ok){TEAM.status=d;TEAM.bugs=d.bugs||[];render();toast('Статус обновлён');}});return;}
  if(act==='team-bug'){const c=$('#bcf-bug-code')?.value.trim(),t=$('#bcf-bug-text')?.value.trim();if(!c&&!t)return;api('/api/bcf/bugreport','POST',{nick:detectNick(),code:c||'БАГ',text:t,token:TEAM.token,errors:TEAM.errors.slice(0,8)}).then(d=>{if(d?.ok){TEAM.bugs.push({code:c||'БАГ',text:t});render();toast('🐛 Баг отправлен');}});return;}
  if(!S.consent)return toast('Синхронизация отключена');
  const nick=detectNick(),by=nick;
  if(act==='mod-ban'){if(!canMod())return;const t=$('#bcf-bn')?.value.trim();if(!t)return;api('/api/bcf/ban','POST',{nick:t,reason:$('#bcf-br')?.value.trim()||'Нарушение',minutes:Number($('#bcf-bm')?.value||0),by}).then(()=>{toast('Бан в скрипте выдан');sync();});return;}
  if(act==='mod-unban'){if(!canMod())return;const t=$('#bcf-bn')?.value.trim();if(!t)return;api('/api/bcf/ban','POST',{nick:t,unban:true,by}).then(()=>{toast('Разблокировано');sync();});return;}
  if(act==='mod-grant'){if(!canMod())return;const t=$('#bcf-gn')?.value.trim(),c=$('#bcf-gc')?.value;if(!t||!c)return;api('/api/bcf/grant','POST',{nick:t,charm:c,by}).then(()=>{toast('Брелок выдан');sync();});return;}
  if(act==='mod-bcast'){if(!canAdmin())return;const t=$('#bcf-bcast')?.value.trim();if(!t)return;api('/api/bcf/broadcast','POST',{text:t,author:nick,by}).then(()=>{$('#bcf-bcast').value='';toast('Разослано');sync();});return;}
}
function tplModal(t){
  modal(`<h3 style="margin:0 0 12px;font-size:16px">${t?'✎ Шаблон':'＋ Новый шаблон'}</h3>
    <div class="bcf-grid2"><label>Название<input class="bcf-input" id="bcf-m-name" value="${esc(t?.name||'')}"></label><label>Категория<input class="bcf-input" id="bcf-m-cat" value="${esc(t?.cat||'Ответы')}"></label>
    <label>Иконка<input class="bcf-input" id="bcf-m-pre" value="${esc(t?.prefix||'📄')}"></label><label>Цвет<input type="color" id="bcf-m-col" value="${esc(t?.color||'#7dd3fc')}" style="height:34px"></label>
    <label>Префикс темы (ID)<input class="bcf-input" id="bcf-m-pid" value="${esc(t?.prefixId||'')}"></label></div>
    <div class="bcf-row" style="margin-top:9px">${[['auto','Автоотправка'],['close','Закрыть тему'],['pin','Закрепить']].map(([k,n])=>`<label class="bcf-chip"><input type="checkbox" id="bcf-m-${k}" ${(k==='autosend'?t?.autosend:t?.[k])?'checked':''}> ${n}</label>`).join('')}</div>
    <textarea class="bcf-textarea" id="bcf-m-text" style="margin-top:10px;min-height:110px">${esc(t?.text||'')}</textarea>
    <div class="bcf-row" style="justify-content:flex-end;margin-top:12px"><button class="bcf-btn ghost" data-act="close-modal">Отмена</button><button class="bcf-btn" data-act="tpl-save" data-v="${esc(t?.id||'')}">Сохранить</button></div>`);
}
function teamModal(){
  modal(`<h3 style="margin:0 0 8px;font-size:16px">🔐 Команда проекта</h3><p class="bcf-muted">4 нажатия на название. Введите пароль команды (/teampass в боте).</p>
    <input type="password" class="bcf-input" id="bcf-team-pass" placeholder="Пароль">
    <div class="bcf-row" style="justify-content:flex-end;margin-top:12px"><button class="bcf-btn ghost" data-act="team-close">Отмена</button><button class="bcf-btn" data-act="team-login">Войти</button></div>`);
}
// Перехват сохранения/входа команды
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;
  if(a==='tpl-save'){
    const id=el.dataset.v||'t'+Date.now(),limit=S.premium?74:20;
    if(!el.dataset.v&&S.templates.length>=limit)return toast('Лимит '+limit+' шаблонов');
    const item={id,name:$('#bcf-m-name')?.value.trim()||'Без названия',cat:$('#bcf-m-cat')?.value.trim()||'Ответы',prefix:$('#bcf-m-pre')?.value||'📄',color:$('#bcf-m-col')?.value,
      prefixId:$('#bcf-m-pid')?.value.trim()||'',autosend:!!$('#bcf-m-auto')?.checked,close:!!$('#bcf-m-close')?.checked,pin:!!$('#bcf-m-pin')?.checked,text:$('#bcf-m-text')?.value||''};
    const i=S.templates.findIndex(t=>t.id===id);if(i>=0)S.templates[i]=item;else S.templates.push(item);save();closeModal();render();toast('Сохранено');return;
  }
  if(a==='team-login'){
    const pass=$('#bcf-team-pass')?.value||'';
    try{const d=await api('/api/bcf/team-auth','POST',{password:pass,nick:detectNick()});if(d?.ok){TEAM.unlocked=true;TEAM.token=d.token||'';TEAM.status=d.status||null;TEAM.bugs=d.bugs||[];}else return toast('Неверный пароль');}
    catch{return toast('API недоступен');}
    closeModal();S.tab='team';save();render();toast('🔐 Раздел открыт');return;
  }
});

/* ═══════════ ВИДЖЕТЫ: ЧАСЫ, ФОТО, ЗАМЕТКА, СТАТУС, ОБЪЯВЛЕНИЯ ═══════════ */
function widgetHost(){return $('.widget-container,.uix_sidebarInner,.p-body-sideNavContent');}
function photoPool(){const c=S.widgetPhotoUrl?[S.widgetPhotoUrl]:[];let g=[];try{const t=sjson(localStorage.getItem('br_gallery_cache'),null);if(t?.data)Object.values(t.data).flat().forEach(u=>g.push(u));}catch{}return[...c,...g];}
let photoIdx=0;
function renderWidgets(what){
  const host=widgetHost();if(!host)return;
  if(S.widgets.clock&&!$('#bcf-w-clock')){const e=document.createElement('div');e.id='bcf-w-clock';e.className='bcf-widget';e.innerHTML='<h4>🕒 Часы <button class="bcf-wbtn" data-w="clock">✕</button></h4><div class="bcf-clock"></div><div class="bcf-date" style="font-size:11px;color:#94a3b8"></div>';host.prepend(e);}
  if(S.widgets.photo&&!$('#bcf-w-photo')){const e=document.createElement('div');e.id='bcf-w-photo';e.className='bcf-widget';e.innerHTML='<h4>🖼 Фотографии <span><button class="bcf-wbtn" data-w="prev">‹</button> <button class="bcf-wbtn" data-w="next">›</button> <button class="bcf-wbtn" data-w="photo">✕</button></span></h4><img class="bcf-photo" alt=""><div style="margin-top:7px;display:flex;gap:5px"><input class="bcf-wurl" placeholder="URL фото" value="'+esc(S.widgetPhotoUrl||'')+'" style="flex:1;background:#0006;border:1px solid #fff2;border-radius:7px;color:#fff;padding:4px 7px;font:11px system-ui"><button class="bcf-wbtn" data-w="wurl">OK</button><input type="file" accept="image/*" style="display:none"></div>';host.appendChild(e);}
  if(S.widgets.note&&!$('#bcf-w-note')){const e=document.createElement('div');e.id='bcf-w-note';e.className='bcf-widget';e.innerHTML='<h4>📝 Заметка <button class="bcf-wbtn" data-w="note">✕</button></h4><textarea placeholder="Ваша заметка..."></textarea>';const ta=e.querySelector('textarea');ta.value=S.widgetNote||'';ta.oninput=()=>{S.widgetNote=ta.value;save();};host.appendChild(e);}
  if(S.widgets.status&&!$('#bcf-w-status')){const e=document.createElement('div');e.id='bcf-w-status';e.className='bcf-widget';host.appendChild(e);}
  if(S.widgets.news&&!$('#bcf-w-news')){const e=document.createElement('div');e.id='bcf-w-news';e.className='bcf-widget';host.appendChild(e);}
  if(what==='photo'||what==='all'){const img=$('#bcf-w-photo .bcf-photo'),p=photoPool();if(img&&p.length){photoIdx=photoIdx%p.length;img.src=p[photoIdx];img.onerror=()=>{photoIdx++;if(photoIdx<p.length)img.src=p[photoIdx];};}}
  const st=$('#bcf-w-status');if(st){const pr=Object.values(S.remote?.profiles||{}),on=pr.filter(p=>p.lastSeen&&Date.now()-p.lastSeen<900000).length;st.innerHTML='<h4>🟢 Статус сервера <button class="bcf-wbtn" data-w="status">✕</button></h4><div style="font-size:11.5px">Онлайн: <b>'+on+'</b> · Профилей: <b>'+pr.length+'</b><br>API: <b>'+(S.remote?.syncedAt?'online':'offline')+'</b> · Заявок: <b>'+(S.remote?.pendingApps||0)+'</b></div>';}
  const nw=$('#bcf-w-news');if(nw){const b=(S.remote?.broadcasts||[]).slice(-2);nw.innerHTML='<h4>📢 Объявления <button class="bcf-wbtn" data-w="news">✕</button></h4>'+(b.length?b.map(x=>'<div style="font-size:11.5px;margin-bottom:5px">'+esc(String(x.text||'').slice(0,140))+'</div>').join(''):'<div style="font-size:11px;color:#94a3b8">Пока нет</div>');}
}
function tickClock(){const w=$('#bcf-w-clock');if(!w)return;const d=new Date();w.querySelector('.bcf-clock').textContent=d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});w.querySelector('.bcf-date').textContent=d.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-w]');if(!b)return;const a=b.dataset.w;
  if(['clock','photo','note','status','news'].includes(a)){S.widgets[a]=false;$('#bcf-w-'+a)?.remove();save();}
  else if(a==='prev'||a==='next'){const p=photoPool();photoIdx=(photoIdx+(a==='next'?1:-1)+p.length)%Math.max(1,p.length);renderWidgets('photo');}
  else if(a==='wurl'){const u=$('#bcf-w-photo .bcf-wurl')?.value.trim();S.widgetPhotoUrl=u||'';save();renderWidgets('photo');toast('Фото обновлено');}
});
document.addEventListener('change',async e=>{
  if(e.target.closest('#bcf-w-photo input[type=file]')&&e.target.files[0]){
    const f=e.target.files[0],b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).replace(/^data:[^;]+;base64,/,''));fr.readAsDataURL(f);});
    try{const fd=new FormData();fd.append('image',b64);const r=await gmRequest({method:'POST',url:IMGBB_URL+'?key='+IMGBB_KEY,data:fd,timeout:25000});const u=sjson(r.responseText,{})?.data?.url;if(u){S.widgetPhotoUrl=u;save();renderWidgets('photo');toast('Фото загружено');}}catch{toast('Ошибка ImgBB');}
  }
});

/* ═══════════ ПАНЕЛЬ ОТВЕТА: ТЕГИ, АВТОЗАМЕНА, КНОПКИ, ОРФОГРАФИЯ, SLA ═══════════ */
const EDITOR_SELS=['.fr-element.fr-content-editable[contenteditable="true"]','.fr-element[contenteditable="true"]','textarea[name="message"]','#reply','.messageText textarea'];
function renderReplyTools(){const ed=$(EDITOR_SELS.join(','));if(!ed)return;let bar=$('#bcf-rt');
  if(!bar){bar=document.createElement('div');bar.id='bcf-rt';bar.style.cssText='position:fixed;z-index:2147482800;display:none;flex-wrap:wrap;gap:5px;padding:6px 8px;border-radius:11px;background:rgba(10,14,26,.92);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.2);box-shadow:0 10px 28px #0008;color:#e2e8f0;max-width:min(680px,calc(100vw - 20px));font:700 10.5px system-ui';document.body.appendChild(bar);
    bar.addEventListener('click',e=>{const t=e.target.closest('[data-t]'),q=e.target.closest('[data-q]');if(t)insertEditor(smartTags()[t.dataset.t]?.()||'');else if(q){const tp=S.templates.find(x=>x.name===q.dataset.q);if(tp)insertEditor(fillVars(tp.text));}});
  }
  const tm=$('.p-dateTime time[datetime], time[datetime]');let sla='';
  if(tm?.getAttribute('datetime')){const ms=Number(S.slaHours||24)*3600000-(Date.now()-new Date(tm.getAttribute('datetime')).getTime());sla='<span style="padding:3px 8px;border-radius:7px;background:'+(ms<7200000?'#ff33553b':'#facc1530')+';color:'+(ms<7200000?'#ff8aa0':'#fcd34d')+'">'+(ms>0?'⏳ '+Math.floor(ms/3600000)+'ч '+Math.floor((ms%3600000)/60000)+'м':'⚠️ Просрочено')+'</span>';}
  const html=Object.keys(smartTags()).map(k=>`<button data-t="${k}" style="padding:3px 7px;border-radius:7px;border:1px solid #fff2;background:#ffffff0f;color:#dbe5f8;cursor:pointer">${k}</button>`).join('')
    +(S.quickButtons||[]).map(n=>`<button data-q="${esc(n)}" style="padding:3px 7px;border-radius:7px;border:1px solid #7dd3fc55;background:#7dd3fc1a;color:#bae6fd;cursor:pointer">${esc(n)}</button>`).join('')+sla;
  if(bar.dataset.sig===html)return;bar.dataset.sig=html;bar.innerHTML=html;
  const r=ed.getBoundingClientRect();if(!r.width)return;bar.style.left=clamp(r.left,8,Math.max(8,innerWidth-Math.min(r.width,680)-8))+'px';bar.style.top=Math.max(8,r.top-36)+'px';bar.style.width=Math.min(r.width,680)+'px';bar.classList.add('show');
}
let spellTimer;
document.addEventListener('input',e=>{
  const el=e.target;if(!el.matches?.(EDITOR_SELS.join(',')))return;
  if('value' in el){const v=el.value,pos=el.selectionStart;if(/[\s.,!?;:]$/.test(v.slice(0,pos))){const m=v.slice(0,pos).match(/([A-Za-zА-Яа-яЁё]{2,12})[\s.,!?;:]$/);if(m&&S.autotext?.[m[1].toLowerCase()]){const rep=S.autotext[m[1].toLowerCase()];el.value=v.slice(0,pos-m[0].length)+rep+v.slice(pos);el.selectionStart=el.selectionEnd=pos-m[0].length+rep.length;S.modStats.autotext=(S.modStats.autotext||0)+1;save();}}}
  if(!S.spellEnabled)return;clearTimeout(spellTimer);spellTimer=setTimeout(()=>spellCheck(el),900);
});
async function spellCheck(el){const txt=('value' in el?el.value:el.innerText||'').replace(/\[\/?[^\]]+\]/g,' ').replace(/https?:\/\/\S+/g,' ').trim();if(txt.length<4)return $('#bcf-spell')?.remove();
  try{const r=await gmRequest({method:'POST',url:'https://speller.yandex.net/services/spellservice.json/checkText',headers:{'Content-Type':'application/x-www-form-urlencoded'},data:new URLSearchParams({text:txt.slice(0,4000),options:'ignoreUrls+ignoreLatin+ignoreCapitalization'}).toString(),timeout:6000});
    const errs=sjson(r.responseText,[]);if(!Array.isArray(errs)||!errs.length)return $('#bcf-spell')?.remove();
    let p=$('#bcf-spell');if(!p){p=document.createElement('div');p.id='bcf-spell';p.style.cssText='position:fixed;z-index:2147482850;width:min(300px,calc(100vw - 24px));padding:10px;border-radius:12px;background:rgba(10,14,26,.96);border:1px solid #fff3;color:#f1f5f9;font:11.5px system-ui;box-shadow:0 14px 34px #0009';document.body.appendChild(p);}
    p.innerHTML='<b style="color:#fcd34d">✏️ Орфография: '+errs.length+'</b>'+errs.slice(0,4).map((x,i)=>`<div style="margin-top:6px;display:flex;gap:6px"><span style="flex:1"><b>${esc(x.word)}</b> → ${esc((x.s||[]).slice(0,3).join(', ')||'—')}</span>${x.s?.[0]?`<button data-fix="${i}" style="padding:3px 7px;border-radius:7px;border:1px solid #7dd3fc66;background:#7dd3fc22;color:#fff;cursor:pointer">Заменить</button>`:''}</div>`).join('');
    const rc=el.getBoundingClientRect();p.style.left=clamp(rc.left,8,Math.max(8,innerWidth-308))+'px';p.style.top=Math.max(8,rc.bottom+6)+'px';
    p.onclick=ev=>{const i=ev.target.closest('[data-fix]')?.dataset.fix;if(i==null)return;const x=errs[Number(i)],fix=x.s?.[0];if(!fix)return;if('value' in el)el.value=el.value.replace(new RegExp('\\b'+x.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','gi'),fix);S.modStats.spellFixes=(S.modStats.spellFixes||0)+1;save();p.remove();toast('Исправлено: '+fix);};
  }catch{$('#bcf-spell')?.remove();}}

/* ═══════════ ЗАПУСК ═══════════ */
function start(){
  injectCSS();applyStyle();detectNick();detectHardware().then(heartbeat);
  if(String(S.apiBase||'').replace(/\/+$/,'')!==API_BASE)reportSecurity('api_changed',{apiBase:String(S.apiBase||'').slice(0,100)});
  build();renderWidgets('all');tickClock();setInterval(tickClock,1000);setInterval(()=>renderWidgets('photo'),60000);
  if(!S.consent)toast('💎 '+APP+': включите синхронизацию в Настройках для ролей и брелков');
  else sync();
  setInterval(()=>{if(S.consent)sync();},30000);setInterval(heartbeat,600000);
  // Троттлинг 500 мс и заметка только о новых никаx — без перерисовки виджетов/панели ответа (иначе бесконечный цикл и лаги)
  let moTimer=0;
  let obs;obs=new MutationObserver(muts=>{
    if(!obs||moTimer)return;
    const relevant=muts.some(m=>m.addedNodes.length&&[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.username,.memberHeader-name,.fr-element,textarea')||n.querySelector?.('.username,.memberHeader-name,.fr-element,textarea'))));
    if(!relevant)return;
    moTimer=setTimeout(()=>{moTimer=0;try{markNicks();renderReplyTools();}catch(e){console.warn('[BR Custom Forum]',e);}},500);
  });
  obs.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('scroll',renderReplyTools,true);window.addEventListener('resize',renderReplyTools);setInterval(renderReplyTools,15000);
}
const safeStart=()=>{try{start();}catch(e){console.warn('[BR Custom Forum] ошибка:',e);}};
if(document.body)safeStart();else document.addEventListener('DOMContentLoaded',safeStart,{once:true});
})();
