// ==UserScript==
// @name         💎 BR Custom Forum · Obsidian Command
// @namespace    https://vk.ru/id1035513237
// @version      7.0.0
// @description  BR Custom Forum v6.0: Liquid Glass форум с полным набором инструментов модерации. ● Автозамена слов — сокращения автоматически заменяются на фразы при вводе. ● Умные теги {nick}, {date}, {name_fa}, {time}, {topic}, {me} подставляют данные из темы в один клик. ● Функциональные кнопки рядом с полем ответа для частых действий. ● Готовые ответы — полностью настраиваемые шаблоны (префикс темы, автоотправка, закрытие/закрепление темы, 20 бесплатно / до 74 Premium, установка одним кликом, свои шаблоны). ● Отображение времени — оставшийся срок ответа в разделах модерации. ● Проверка орфографии — подсветка ошибок и подсказки. ● Кастомизация — темы, фоны, анимации, светлая/тёмная тема. ● Для руководителей: локальная статистика активности, анализ модератора, сводка по разделам, отчёты в файл. ● Бан/разбан, выдача админки, поддержка, титлы, брелки — через Telegram-бот + Cloudflare API. ● Google Forms для заявок на модерацию, автоотчёт о нарушениях в Google Таблицу.
// @author       BR Custom Forum (владелец TG 6564808901)
// @match        https://forum.blackrussia.online/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @connect      api.imgbb.com
// @connect      speller.yandex.net
// @connect      br-custom-forum.teyzunsamatov.workers.dev
// @connect      anibg.com
// @connect      *
// @icon         data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%237dd3fc'/%3E%3Cstop offset='1' stop-color='%23c084fc'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='18' fill='%230b1020'/%3E%3Cpath d='M32 8 54 32 32 56 10 32Z' fill='url(%23g)'/%3E%3C/svg%3E
// @run-at       document-start
// @license      MIT
// ==/UserScript==
/* © 2026 BR Custom Forum · собственная сборка, авторство: TG 6564808901.
   Не содержит кода, изображений, бэкендов и ресурсов сторонних пользовательских скриптов.
   Все фоны и оформление сгенерированы локально (CSS), данные хранятся только на собственном Worker. */
(function () {
'use strict';
const APP = 'BR Custom Forum', VER = '7.0.0', PFX = 'bcf_';
const API_BASE = 'https://br-custom-forum.teyzunsamatov.workers.dev';
const REPORT_URL = API_BASE + '/api/bcf/alert';
const IMGBB_KEY = 'd687c97b04cbb22bd1f57ad2ce5d60b0', IMGBB_URL = 'https://api.imgbb.com/1/upload';
/* Обои из публичного каталога anibg.com (разрешено hotlinking и коммерческое использование, без атрибуции). */
const ANIBG_RU={
 'Classroom':'Аниме · Класс','Bedroom':'Аниме · Спальня','City street':'Аниме · Улица','Rooftop':'Аниме · Крыши',
 'Cafe':'Аниме · Кафе','Train station':'Аниме · Вокзал','Shrine':'Аниме · Святилище','Beach':'Аниме · Пляж',
 'Forest':'Аниме · Лес','Living room':'Аниме · Гостиная','Convenience store':'Аниме · Магазин','Countryside':'Аниме · Деревня',
 'School':'Аниме · Школа','Sky':'Аниме · Небо','Park':'Аниме · Парк','House':'Аниме · Дом',
 'Cherry blossom':'Аниме · Сакура','Library':'Аниме · Библиотека','Clubroom':'Аниме · Клубная','School hallway':'Аниме · Коридор',
 'Gym & pool':'Аниме · Спортзал','Train interior':'Аниме · В вагоне','Subway station':'Аниме · Метро','Hot spring':'Аниме · Онсен',
 'Summer festival':'Аниме · Фестиваль','Family restaurant':'Аниме · Ресторан','Office':'Аниме · Офис','Hospital':'Аниме · Больница',
 'Fantasy tavern':'Аниме · Таверна','Magic library':'Аниме · Маг. библиотека','Castle':'Аниме · Замок','Ancient ruins':'Аниме · Руины',
 'Cyberpunk alley':'Аниме · Киберпанк','Sci-fi bridge':'Аниме · Космос','Snowy village':'Аниме · Снежная деревня'
};
const ANIBG_WALLS={
  'Classroom':[
'https://anibg.com/i/s/bg-451/day-1920.jpg'
,
'https://anibg.com/i/s/bg-001/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-013/night-1920.jpg'
,
'https://anibg.com/i/s/bg-014/day-1920.jpg'
,
'https://anibg.com/i/s/bg-016/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-017/night-1920.jpg'
,
'https://anibg.com/i/s/bg-018/day-1920.jpg'
,
'https://anibg.com/i/s/bg-128/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-139/night-1920.jpg'
,
'https://anibg.com/i/s/bg-183/day-1920.jpg'
,
'https://anibg.com/i/s/bg-217/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-230/night-1920.jpg'
,
'https://anibg.com/i/s/bg-268/day-1920.jpg'
,
'https://anibg.com/i/s/bg-296/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-297/night-1920.jpg'
,
'https://anibg.com/i/s/bg-298/day-1920.jpg'
,
'https://anibg.com/i/s/bg-391/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-440/night-1920.jpg'
],
  'Bedroom':[
'https://anibg.com/i/s/bg-452/day-1920.jpg'
,
'https://anibg.com/i/s/bg-002/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-019/night-1920.jpg'
,
'https://anibg.com/i/s/bg-020/day-1920.jpg'
,
'https://anibg.com/i/s/bg-021/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-022/night-1920.jpg'
,
'https://anibg.com/i/s/bg-023/day-1920.jpg'
,
'https://anibg.com/i/s/bg-024/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-025/night-1920.jpg'
,
'https://anibg.com/i/s/bg-124/day-1920.jpg'
,
'https://anibg.com/i/s/bg-134/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-146/night-1920.jpg'
,
'https://anibg.com/i/s/bg-164/day-1920.jpg'
,
'https://anibg.com/i/s/bg-169/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-184/night-1920.jpg'
,
'https://anibg.com/i/s/bg-243/day-1920.jpg'
,
'https://anibg.com/i/s/bg-259/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-392/night-1920.jpg'
,
'https://anibg.com/i/s/bg-439/day-1920.jpg'
],
  'City street':[
'https://anibg.com/i/s/bg-453/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-003/night-1920.jpg'
,
'https://anibg.com/i/s/bg-026/day-1920.jpg'
,
'https://anibg.com/i/s/bg-027/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-028/night-1920.jpg'
,
'https://anibg.com/i/s/bg-029/day-1920.jpg'
,
'https://anibg.com/i/s/bg-030/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-031/night-1920.jpg'
,
'https://anibg.com/i/s/bg-032/day-1920.jpg'
,
'https://anibg.com/i/s/bg-033/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-121/night-1920.jpg'
,
'https://anibg.com/i/s/bg-133/day-1920.jpg'
,
'https://anibg.com/i/s/bg-145/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-170/night-1920.jpg'
,
'https://anibg.com/i/s/bg-193/day-1920.jpg'
,
'https://anibg.com/i/s/bg-200/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-201/night-1920.jpg'
,
'https://anibg.com/i/s/bg-205/day-1920.jpg'
,
'https://anibg.com/i/s/bg-207/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-208/night-1920.jpg'
,
'https://anibg.com/i/s/bg-223/day-1920.jpg'
,
'https://anibg.com/i/s/bg-225/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-234/night-1920.jpg'
,
'https://anibg.com/i/s/bg-235/day-1920.jpg'
,
'https://anibg.com/i/s/bg-237/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-241/night-1920.jpg'
,
'https://anibg.com/i/s/bg-250/day-1920.jpg'
,
'https://anibg.com/i/s/bg-258/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-261/night-1920.jpg'
,
'https://anibg.com/i/s/bg-263/day-1920.jpg'
,
'https://anibg.com/i/s/bg-393/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-474/night-1920.jpg'
],
  'Rooftop':[
'https://anibg.com/i/s/bg-460/day-1920.jpg'
,
'https://anibg.com/i/s/bg-004/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-034/night-1920.jpg'
,
'https://anibg.com/i/s/bg-035/day-1920.jpg'
,
'https://anibg.com/i/s/bg-036/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-037/night-1920.jpg'
,
'https://anibg.com/i/s/bg-129/day-1920.jpg'
,
'https://anibg.com/i/s/bg-154/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-174/night-1920.jpg'
,
'https://anibg.com/i/s/bg-185/day-1920.jpg'
,
'https://anibg.com/i/s/bg-275/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-293/night-1920.jpg'
,
'https://anibg.com/i/s/bg-294/day-1920.jpg'
,
'https://anibg.com/i/s/bg-295/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-394/night-1920.jpg'
,
'https://anibg.com/i/s/bg-444/day-1920.jpg'
],
  'Cafe':[
'https://anibg.com/i/s/bg-457/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-005/night-1920.jpg'
,
'https://anibg.com/i/s/bg-038/day-1920.jpg'
,
'https://anibg.com/i/s/bg-040/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-041/night-1920.jpg'
,
'https://anibg.com/i/s/bg-042/day-1920.jpg'
,
'https://anibg.com/i/s/bg-130/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-135/night-1920.jpg'
,
'https://anibg.com/i/s/bg-156/day-1920.jpg'
,
'https://anibg.com/i/s/bg-158/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-173/night-1920.jpg'
,
'https://anibg.com/i/s/bg-195/day-1920.jpg'
,
'https://anibg.com/i/s/bg-209/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-218/night-1920.jpg'
,
'https://anibg.com/i/s/bg-246/day-1920.jpg'
,
'https://anibg.com/i/s/bg-303/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-304/night-1920.jpg'
,
'https://anibg.com/i/s/bg-395/day-1920.jpg'
,
'https://anibg.com/i/s/bg-443/sunset-1920.jpg'
],
  'Train station':[
'https://anibg.com/i/s/bg-455/night-1920.jpg'
,
'https://anibg.com/i/s/bg-006/day-1920.jpg'
,
'https://anibg.com/i/s/bg-043/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-044/night-1920.jpg'
,
'https://anibg.com/i/s/bg-045/day-1920.jpg'
,
'https://anibg.com/i/s/bg-046/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-047/night-1920.jpg'
,
'https://anibg.com/i/s/bg-048/day-1920.jpg'
,
'https://anibg.com/i/s/bg-123/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-149/night-1920.jpg'
,
'https://anibg.com/i/s/bg-165/day-1920.jpg'
,
'https://anibg.com/i/s/bg-172/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-182/night-1920.jpg'
,
'https://anibg.com/i/s/bg-215/day-1920.jpg'
,
'https://anibg.com/i/s/bg-232/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-238/night-1920.jpg'
,
'https://anibg.com/i/s/bg-245/day-1920.jpg'
,
'https://anibg.com/i/s/bg-254/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-270/night-1920.jpg'
,
'https://anibg.com/i/s/bg-401/day-1920.jpg'
],
  'Shrine':[
'https://anibg.com/i/s/bg-454/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-007/night-1920.jpg'
,
'https://anibg.com/i/s/bg-049/day-1920.jpg'
,
'https://anibg.com/i/s/bg-050/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-051/night-1920.jpg'
,
'https://anibg.com/i/s/bg-052/day-1920.jpg'
,
'https://anibg.com/i/s/bg-053/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-125/night-1920.jpg'
,
'https://anibg.com/i/s/bg-140/day-1920.jpg'
,
'https://anibg.com/i/s/bg-151/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-177/night-1920.jpg'
,
'https://anibg.com/i/s/bg-188/day-1920.jpg'
,
'https://anibg.com/i/s/bg-197/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-206/night-1920.jpg'
,
'https://anibg.com/i/s/bg-210/day-1920.jpg'
,
'https://anibg.com/i/s/bg-224/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-242/night-1920.jpg'
,
'https://anibg.com/i/s/bg-253/day-1920.jpg'
,
'https://anibg.com/i/s/bg-266/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-400/night-1920.jpg'
],
  'Beach':[
'https://anibg.com/i/s/bg-466/day-1920.jpg'
,
'https://anibg.com/i/s/bg-008/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-054/night-1920.jpg'
,
'https://anibg.com/i/s/bg-055/day-1920.jpg'
,
'https://anibg.com/i/s/bg-056/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-057/night-1920.jpg'
,
'https://anibg.com/i/s/bg-058/day-1920.jpg'
,
'https://anibg.com/i/s/bg-059/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-126/night-1920.jpg'
,
'https://anibg.com/i/s/bg-136/day-1920.jpg'
,
'https://anibg.com/i/s/bg-150/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-159/night-1920.jpg'
,
'https://anibg.com/i/s/bg-176/day-1920.jpg'
,
'https://anibg.com/i/s/bg-186/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-203/night-1920.jpg'
,
'https://anibg.com/i/s/bg-231/day-1920.jpg'
,
'https://anibg.com/i/s/bg-244/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-255/night-1920.jpg'
,
'https://anibg.com/i/s/bg-269/day-1920.jpg'
,
'https://anibg.com/i/s/bg-399/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-456/night-1920.jpg'
],
  'Forest':[
'https://anibg.com/i/s/bg-465/day-1920.jpg'
,
'https://anibg.com/i/s/bg-009/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-060/night-1920.jpg'
,
'https://anibg.com/i/s/bg-062/day-1920.jpg'
,
'https://anibg.com/i/s/bg-063/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-064/night-1920.jpg'
,
'https://anibg.com/i/s/bg-065/day-1920.jpg'
,
'https://anibg.com/i/s/bg-127/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-137/night-1920.jpg'
,
'https://anibg.com/i/s/bg-160/day-1920.jpg'
,
'https://anibg.com/i/s/bg-187/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-260/night-1920.jpg'
,
'https://anibg.com/i/s/bg-299/day-1920.jpg'
,
'https://anibg.com/i/s/bg-300/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-396/night-1920.jpg'
,
'https://anibg.com/i/s/bg-441/day-1920.jpg'
],
  'Living room':[
'https://anibg.com/i/s/bg-462/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-010/night-1920.jpg'
,
'https://anibg.com/i/s/bg-066/day-1920.jpg'
,
'https://anibg.com/i/s/bg-069/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-070/night-1920.jpg'
,
'https://anibg.com/i/s/bg-166/day-1920.jpg'
,
'https://anibg.com/i/s/bg-233/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-271/night-1920.jpg'
,
'https://anibg.com/i/s/bg-277/day-1920.jpg'
,
'https://anibg.com/i/s/bg-278/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-279/night-1920.jpg'
,
'https://anibg.com/i/s/bg-280/day-1920.jpg'
,
'https://anibg.com/i/s/bg-397/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-442/night-1920.jpg'
],
  'Convenience store':[
'https://anibg.com/i/s/bg-459/day-1920.jpg'
,
'https://anibg.com/i/s/bg-011/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-071/night-1920.jpg'
,
'https://anibg.com/i/s/bg-072/day-1920.jpg'
,
'https://anibg.com/i/s/bg-073/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-122/night-1920.jpg'
,
'https://anibg.com/i/s/bg-180/day-1920.jpg'
,
'https://anibg.com/i/s/bg-226/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-272/night-1920.jpg'
,
'https://anibg.com/i/s/bg-281/day-1920.jpg'
,
'https://anibg.com/i/s/bg-282/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-283/night-1920.jpg'
,
'https://anibg.com/i/s/bg-398/day-1920.jpg'
,
'https://anibg.com/i/s/bg-446/sunset-1920.jpg'
],
  'Countryside':[
'https://anibg.com/i/s/bg-458/night-1920.jpg'
,
'https://anibg.com/i/s/bg-012/day-1920.jpg'
,
'https://anibg.com/i/s/bg-074/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-075/night-1920.jpg'
,
'https://anibg.com/i/s/bg-076/day-1920.jpg'
,
'https://anibg.com/i/s/bg-077/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-078/night-1920.jpg'
,
'https://anibg.com/i/s/bg-079/day-1920.jpg'
,
'https://anibg.com/i/s/bg-131/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-138/night-1920.jpg'
,
'https://anibg.com/i/s/bg-152/day-1920.jpg'
,
'https://anibg.com/i/s/bg-162/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-175/night-1920.jpg'
,
'https://anibg.com/i/s/bg-192/day-1920.jpg'
,
'https://anibg.com/i/s/bg-196/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-212/night-1920.jpg'
,
'https://anibg.com/i/s/bg-219/day-1920.jpg'
,
'https://anibg.com/i/s/bg-228/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-249/night-1920.jpg'
,
'https://anibg.com/i/s/bg-273/day-1920.jpg'
,
'https://anibg.com/i/s/bg-445/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-475/night-1920.jpg'
],
  'School':[
'https://anibg.com/i/s/bg-087/day-1920.jpg'
,
'https://anibg.com/i/s/bg-080/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-081/night-1920.jpg'
,
'https://anibg.com/i/s/bg-082/day-1920.jpg'
,
'https://anibg.com/i/s/bg-083/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-084/night-1920.jpg'
,
'https://anibg.com/i/s/bg-085/day-1920.jpg'
,
'https://anibg.com/i/s/bg-086/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-088/night-1920.jpg'
,
'https://anibg.com/i/s/bg-089/day-1920.jpg'
,
'https://anibg.com/i/s/bg-147/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-198/night-1920.jpg'
,
'https://anibg.com/i/s/bg-202/day-1920.jpg'
,
'https://anibg.com/i/s/bg-211/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-221/night-1920.jpg'
,
'https://anibg.com/i/s/bg-227/day-1920.jpg'
,
'https://anibg.com/i/s/bg-229/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-236/night-1920.jpg'
,
'https://anibg.com/i/s/bg-248/day-1920.jpg'
,
'https://anibg.com/i/s/bg-256/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-267/night-1920.jpg'
,
'https://anibg.com/i/s/bg-450/day-1920.jpg'
],
  'Sky':[
'https://anibg.com/i/s/bg-464/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-090/night-1920.jpg'
,
'https://anibg.com/i/s/bg-091/day-1920.jpg'
,
'https://anibg.com/i/s/bg-092/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-093/night-1920.jpg'
,
'https://anibg.com/i/s/bg-094/day-1920.jpg'
,
'https://anibg.com/i/s/bg-095/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-097/night-1920.jpg'
,
'https://anibg.com/i/s/bg-143/day-1920.jpg'
,
'https://anibg.com/i/s/bg-168/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-190/night-1920.jpg'
,
'https://anibg.com/i/s/bg-220/day-1920.jpg'
,
'https://anibg.com/i/s/bg-239/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-301/night-1920.jpg'
,
'https://anibg.com/i/s/bg-302/day-1920.jpg'
,
'https://anibg.com/i/s/bg-447/sunset-1920.jpg'
],
  'Park':[
'https://anibg.com/i/s/bg-467/night-1920.jpg'
,
'https://anibg.com/i/s/bg-098/day-1920.jpg'
,
'https://anibg.com/i/s/bg-099/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-100/night-1920.jpg'
,
'https://anibg.com/i/s/bg-101/day-1920.jpg'
,
'https://anibg.com/i/s/bg-104/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-132/night-1920.jpg'
,
'https://anibg.com/i/s/bg-155/day-1920.jpg'
,
'https://anibg.com/i/s/bg-214/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-216/night-1920.jpg'
,
'https://anibg.com/i/s/bg-252/day-1920.jpg'
,
'https://anibg.com/i/s/bg-262/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-284/night-1920.jpg'
,
'https://anibg.com/i/s/bg-285/day-1920.jpg'
,
'https://anibg.com/i/s/bg-286/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-402/night-1920.jpg'
],
  'House':[
'https://anibg.com/i/s/bg-473/day-1920.jpg'
,
'https://anibg.com/i/s/bg-105/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-106/night-1920.jpg'
,
'https://anibg.com/i/s/bg-107/day-1920.jpg'
,
'https://anibg.com/i/s/bg-108/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-109/night-1920.jpg'
,
'https://anibg.com/i/s/bg-110/day-1920.jpg'
,
'https://anibg.com/i/s/bg-112/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-144/night-1920.jpg'
,
'https://anibg.com/i/s/bg-194/day-1920.jpg'
,
'https://anibg.com/i/s/bg-199/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-204/night-1920.jpg'
,
'https://anibg.com/i/s/bg-213/day-1920.jpg'
,
'https://anibg.com/i/s/bg-222/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-240/night-1920.jpg'
,
'https://anibg.com/i/s/bg-257/day-1920.jpg'
,
'https://anibg.com/i/s/bg-264/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-274/night-1920.jpg'
,
'https://anibg.com/i/s/bg-290/day-1920.jpg'
,
'https://anibg.com/i/s/bg-291/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-292/night-1920.jpg'
,
'https://anibg.com/i/s/bg-448/day-1920.jpg'
,
'https://anibg.com/i/s/bg-476/sunset-1920.jpg'
],
  'Cherry blossom':[
'https://anibg.com/i/s/bg-468/night-1920.jpg'
,
'https://anibg.com/i/s/bg-113/day-1920.jpg'
,
'https://anibg.com/i/s/bg-114/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-115/night-1920.jpg'
,
'https://anibg.com/i/s/bg-116/day-1920.jpg'
,
'https://anibg.com/i/s/bg-117/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-119/night-1920.jpg'
,
'https://anibg.com/i/s/bg-167/day-1920.jpg'
,
'https://anibg.com/i/s/bg-191/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-247/night-1920.jpg'
,
'https://anibg.com/i/s/bg-276/day-1920.jpg'
,
'https://anibg.com/i/s/bg-288/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-289/night-1920.jpg'
,
'https://anibg.com/i/s/bg-449/day-1920.jpg'
],
  'Library':[
'https://anibg.com/i/s/bg-461/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-305/night-1920.jpg'
,
'https://anibg.com/i/s/bg-306/day-1920.jpg'
,
'https://anibg.com/i/s/bg-307/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-355/night-1920.jpg'
,
'https://anibg.com/i/s/bg-356/day-1920.jpg'
,
'https://anibg.com/i/s/bg-411/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-412/night-1920.jpg'
],
  'Clubroom':[
'https://anibg.com/i/s/bg-308/day-1920.jpg'
,
'https://anibg.com/i/s/bg-309/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-310/night-1920.jpg'
,
'https://anibg.com/i/s/bg-357/day-1920.jpg'
,
'https://anibg.com/i/s/bg-358/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-413/night-1920.jpg'
,
'https://anibg.com/i/s/bg-414/day-1920.jpg'
],
  'School hallway':[
'https://anibg.com/i/s/bg-469/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-311/night-1920.jpg'
,
'https://anibg.com/i/s/bg-312/day-1920.jpg'
,
'https://anibg.com/i/s/bg-313/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-359/night-1920.jpg'
,
'https://anibg.com/i/s/bg-360/day-1920.jpg'
,
'https://anibg.com/i/s/bg-415/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-416/night-1920.jpg'
],
  'Gym & pool':[
'https://anibg.com/i/s/bg-315/day-1920.jpg'
,
'https://anibg.com/i/s/bg-314/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-316/night-1920.jpg'
,
'https://anibg.com/i/s/bg-361/day-1920.jpg'
,
'https://anibg.com/i/s/bg-362/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-417/night-1920.jpg'
,
'https://anibg.com/i/s/bg-418/day-1920.jpg'
],
  'Train interior':[
'https://anibg.com/i/s/bg-472/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-317/night-1920.jpg'
,
'https://anibg.com/i/s/bg-318/day-1920.jpg'
,
'https://anibg.com/i/s/bg-319/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-363/night-1920.jpg'
,
'https://anibg.com/i/s/bg-364/day-1920.jpg'
,
'https://anibg.com/i/s/bg-419/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-420/night-1920.jpg'
],
  'Subway station':[
'https://anibg.com/i/s/bg-463/day-1920.jpg'
,
'https://anibg.com/i/s/bg-320/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-321/night-1920.jpg'
,
'https://anibg.com/i/s/bg-365/day-1920.jpg'
,
'https://anibg.com/i/s/bg-366/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-403/night-1920.jpg'
,
'https://anibg.com/i/s/bg-404/day-1920.jpg'
],
  'Hot spring':[
'https://anibg.com/i/s/bg-470/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-322/night-1920.jpg'
,
'https://anibg.com/i/s/bg-323/day-1920.jpg'
,
'https://anibg.com/i/s/bg-324/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-367/night-1920.jpg'
,
'https://anibg.com/i/s/bg-368/day-1920.jpg'
,
'https://anibg.com/i/s/bg-421/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-422/night-1920.jpg'
],
  'Summer festival':[
'https://anibg.com/i/s/bg-471/day-1920.jpg'
,
'https://anibg.com/i/s/bg-325/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-326/night-1920.jpg'
,
'https://anibg.com/i/s/bg-327/day-1920.jpg'
,
'https://anibg.com/i/s/bg-369/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-370/night-1920.jpg'
,
'https://anibg.com/i/s/bg-423/day-1920.jpg'
,
'https://anibg.com/i/s/bg-424/sunset-1920.jpg'
],
  'Family restaurant':[
'https://anibg.com/i/s/bg-328/night-1920.jpg'
,
'https://anibg.com/i/s/bg-329/day-1920.jpg'
,
'https://anibg.com/i/s/bg-371/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-372/night-1920.jpg'
,
'https://anibg.com/i/s/bg-405/day-1920.jpg'
,
'https://anibg.com/i/s/bg-406/sunset-1920.jpg'
],
  'Office':[
'https://anibg.com/i/s/bg-331/night-1920.jpg'
,
'https://anibg.com/i/s/bg-330/day-1920.jpg'
,
'https://anibg.com/i/s/bg-373/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-374/night-1920.jpg'
,
'https://anibg.com/i/s/bg-407/day-1920.jpg'
,
'https://anibg.com/i/s/bg-408/sunset-1920.jpg'
],
  'Hospital':[
'https://anibg.com/i/s/bg-332/night-1920.jpg'
,
'https://anibg.com/i/s/bg-333/day-1920.jpg'
,
'https://anibg.com/i/s/bg-375/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-376/night-1920.jpg'
,
'https://anibg.com/i/s/bg-409/day-1920.jpg'
,
'https://anibg.com/i/s/bg-410/sunset-1920.jpg'
],
  'Fantasy tavern':[
'https://anibg.com/i/s/bg-335/night-1920.jpg'
,
'https://anibg.com/i/s/bg-334/day-1920.jpg'
,
'https://anibg.com/i/s/bg-336/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-377/night-1920.jpg'
,
'https://anibg.com/i/s/bg-378/day-1920.jpg'
,
'https://anibg.com/i/s/bg-425/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-426/night-1920.jpg'
],
  'Magic library':[
'https://anibg.com/i/s/bg-338/day-1920.jpg'
,
'https://anibg.com/i/s/bg-337/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-339/night-1920.jpg'
,
'https://anibg.com/i/s/bg-379/day-1920.jpg'
,
'https://anibg.com/i/s/bg-380/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-427/night-1920.jpg'
,
'https://anibg.com/i/s/bg-428/day-1920.jpg'
],
  'Castle':[
'https://anibg.com/i/s/bg-342/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-340/night-1920.jpg'
,
'https://anibg.com/i/s/bg-341/day-1920.jpg'
,
'https://anibg.com/i/s/bg-381/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-382/night-1920.jpg'
,
'https://anibg.com/i/s/bg-429/day-1920.jpg'
,
'https://anibg.com/i/s/bg-430/sunset-1920.jpg'
],
  'Ancient ruins':[
'https://anibg.com/i/s/bg-344/night-1920.jpg'
,
'https://anibg.com/i/s/bg-343/day-1920.jpg'
,
'https://anibg.com/i/s/bg-345/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-383/night-1920.jpg'
,
'https://anibg.com/i/s/bg-384/day-1920.jpg'
,
'https://anibg.com/i/s/bg-431/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-432/night-1920.jpg'
],
  'Cyberpunk alley':[
'https://anibg.com/i/s/bg-346/day-1920.jpg'
,
'https://anibg.com/i/s/bg-347/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-348/night-1920.jpg'
,
'https://anibg.com/i/s/bg-385/day-1920.jpg'
,
'https://anibg.com/i/s/bg-386/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-433/night-1920.jpg'
,
'https://anibg.com/i/s/bg-434/day-1920.jpg'
],
  'Sci-fi bridge':[
'https://anibg.com/i/s/bg-349/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-350/night-1920.jpg'
,
'https://anibg.com/i/s/bg-351/day-1920.jpg'
,
'https://anibg.com/i/s/bg-387/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-388/night-1920.jpg'
,
'https://anibg.com/i/s/bg-435/day-1920.jpg'
,
'https://anibg.com/i/s/bg-436/sunset-1920.jpg'
],
  'Snowy village':[
'https://anibg.com/i/s/bg-353/night-1920.jpg'
,
'https://anibg.com/i/s/bg-352/day-1920.jpg'
,
'https://anibg.com/i/s/bg-354/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-389/night-1920.jpg'
,
'https://anibg.com/i/s/bg-390/day-1920.jpg'
,
'https://anibg.com/i/s/bg-437/sunset-1920.jpg'
,
'https://anibg.com/i/s/bg-438/night-1920.jpg'
]
};
const BCF_WALLPAPERS=Object.fromEntries(Object.entries(ANIBG_WALLS).map(([k,v])=>[ANIBG_RU[k]||k,v]));
function fnv(s){let h=2166136261;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
/* Собственная защита владельца: подпись, метка в DOM и контроль целостности. */
(function ownerGuard(){
  const sig=fnv(APP+'|'+VER+'|6564808901|'+API_BASE+'|'+GUARD_TOKEN);
  document.documentElement.setAttribute('data-brcf-sig',sig);
  window.__BRCF_OWNER__={id:6564808901,sig,app:APP,ver:VER};
  if(!/^[0-9a-f]{8}$/.test(sig))reportSecurity('integrity_failed',{sig});
})();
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
  obsidian:{name:'Obsidian Command',icon:'◆',desc:'Собственный стиль: обсидиан, алый и золото',accent:'#ff3b5c',accent2:'#f5c451',radius:20,blur:24,anim:'spring'},
  night:{name:'Ночной дозор',icon:'🌙',desc:'Глубокий синий и бирюза, мягкое стекло',accent:'#5ce1e6',accent2:'#7c8cff',radius:18,blur:18,anim:'slide'},
  flat:{name:'Строгий',icon:'▣',desc:'Без размытия, чёткие границы',accent:'#f5c451',accent2:'#ff3b5c',radius:8,blur:0,anim:'none'},
  custom:{name:'Свой стиль',icon:'🎛️',desc:'Полная настройка под себя',accent:'#ff3b5c',accent2:'#5ce1e6',radius:20,blur:20,anim:'spring'}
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

/* ═══ BR OBSIDIAN COMMAND · собственное оформление ═══ */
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
html[data-bcf-format="flat"] .bcf-glass,html[data-bcf-format="flat"] .bcf-card,html[data-bcf-format="flat"] .bcf-navitem,html[data-bcf-format="flat"] .bcf-dockbtn,html[data-bcf-format="flat"] .bcf-widget,html[data-bcf-format="flat"] .bcf-wall,html[data-bcf-format="flat"] .bcf-toast,html[data-bcf-format="flat"] .bcf-btn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-radius:0!important;background:#eef2f6!important;color:#1e293b!important;box-shadow:none!important}
html[data-bcf-format="flat"] .bcf-glass::before,html[data-bcf-format="flat"] .bcf-glass::after,html[data-bcf-format="flat"] .bcf-card::before,html[data-bcf-format="flat"] .bcf-card::after,html[data-bcf-format="flat"] .bcf-navitem::before,html[data-bcf-format="flat"] .bcf-navitem::after,html[data-bcf-format="flat"] .bcf-dockbtn::before,html[data-bcf-format="flat"] .bcf-dockbtn::after,html[data-bcf-format="flat"] .bcf-widget::before,html[data-bcf-format="flat"] .bcf-widget::after,html[data-bcf-format="flat"] .bcf-wall::before,html[data-bcf-format="flat"] .bcf-wall::after,html[data-bcf-format="flat"] .bcf-toast::before,html[data-bcf-format="flat"] .bcf-toast::after,html[data-bcf-format="flat"] .bcf-btn::before,html[data-bcf-format="flat"] .bcf-btn::after{display:none}
html[data-bcf-mode="light"] #bcf-panel,html[data-bcf-mode="light"] .bcf-glass{background:linear-gradient(145deg,rgba(255,255,255,.82),rgba(241,245,249,.72))!important;color:#0f172a!important;border-color:#cbd5e1!important}
html[data-bcf-mode="light"] .bcf-card,html[data-bcf-mode="light"] .bcf-input,html[data-bcf-mode="light"] .bcf-chip{background:#ffffffcc!important;color:#0f172a!important;border-color:#cbd5e1!important}
html[data-bcf-mode="light"] .bcf-muted{color:#64748b!important}
html[data-bcf-format] body::before{content:'';position:fixed;inset:-20%;z-index:-2;pointer-events:none;background:radial-gradient(circle at 18% 20%,color-mix(in srgb,var(--bcf-accent) 26%,transparent),transparent 42%),radial-gradient(circle at 82% 26%,color-mix(in srgb,var(--bcf-accent2) 24%,transparent),transparent 44%),linear-gradient(160deg,#070b18,#0d1428 55%,#060913);background-size:var(--bcf-bg-size,100% 100%);background-position:var(--bcf-bg-pos,50% 50%);animation:bcf-aurora 18s ease-in-out infinite alternate}
@keyframes bcf-aurora{0%{transform:translate3d(-2%,-1%,0) scale(1)}50%{transform:translate3d(2%,1%,0) scale(1.05)}100%{transform:translate3d(-1%,2%,0) scale(1.02)}}
html[data-bcf-bg="mesh"] body::before{background:radial-gradient(circle at 10% 10%,rgba(125,211,252,.28),transparent 38%),radial-gradient(circle at 90% 20%,rgba(192,132,252,.28),transparent 38%),radial-gradient(circle at 30% 85%,rgba(74,222,128,.18),transparent 40%),linear-gradient(145deg,#070c1b,#11122b 55%,#05070f)}
html[data-bcf-bg="solid"] body::before{animation:none;background:#0d1220}
html[data-bcf-bg="image"] body::before{animation:none;background-repeat:no-repeat;background-image:linear-gradient(rgba(5,8,18,.34),rgba(5,8,18,.5)),var(--bcf-bg-url);background-size:var(--bcf-bg-size,100% auto);background-position:var(--bcf-bg-pos,50% 50%)}
html[data-bcf-format="flat"] body::before{display:none}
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

/* ════════════════════════════════════════════════════════════════
   СОБСТВЕННЫЙ СТИЛЬ: BR OBSIDIAN COMMAND (оригинальная сборка)
   ════════════════════════════════════════════════════════════════ */
#bcf-root{--oc-bg:#090c14;--oc-panel:rgba(13,18,29,.86);--oc-card:rgba(22,29,44,.78);--oc-line:rgba(255,255,255,.10);--oc-ink:#eef3ff;--oc-dim:#8c9ab6;--oc-hot:#ff3b5c;--oc-gold:#f5c451;--oc-cyan:#5ce1e6}
html[data-bcf-format] body::before{
  background:
    radial-gradient(ellipse 60% 45% at 12% 10%,rgba(255,59,92,.22),transparent 60%),
    radial-gradient(ellipse 55% 45% at 88% 18%,rgba(92,225,230,.16),transparent 62%),
    radial-gradient(ellipse 70% 50% at 50% 92%,rgba(245,196,81,.12),transparent 65%),
    linear-gradient(155deg,#070a12,#0d1526 52%,#060911)!important;
  animation:ocDrift 22s ease-in-out infinite alternate!important;
}
html[data-bcf-format] body::after{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(circle at 50% 45%,#000,transparent 80%)}
@keyframes ocDrift{0%{transform:translate3d(-1.5%,-1%,0) scale(1)}100%{transform:translate3d(1.5%,1%,0) scale(1.05)}}
#bcf-panel.bcf-glass{background:var(--oc-panel)!important;border:1px solid rgba(255,59,92,.28)!important;border-radius:22px!important;box-shadow:0 28px 90px rgba(0,0,0,.7),0 0 36px rgba(255,59,92,.10),inset 0 1px 0 rgba(255,255,255,.10)!important;backdrop-filter:blur(28px) saturate(170%)!important;-webkit-backdrop-filter:blur(28px) saturate(170%)!important}
#bcf-panel.bcf-glass::before,#bcf-panel.bcf-glass::after,.bcf-card::before,.bcf-card::after,.bcf-btn::before,.bcf-btn::after,.bcf-navitem::before,.bcf-navitem::after{display:none!important}
#bcf-header{background:linear-gradient(90deg,rgba(255,59,92,.14),rgba(13,18,29,.4) 55%,rgba(92,225,230,.10))!important;border-bottom:1px solid var(--oc-line)!important;border-radius:22px 22px 0 0!important}
.bcf-brand-mark{display:inline-grid;place-items:center;width:26px;height:26px;margin-right:8px;border-radius:8px;background:linear-gradient(135deg,var(--oc-hot),var(--oc-gold));color:#0a0d16;font-size:14px;box-shadow:0 0 14px rgba(255,59,92,.45)}
.bcf-linkchip{border:1px solid rgba(245,196,81,.35)!important;background:rgba(245,196,81,.08)!important;color:var(--oc-gold)!important;border-radius:999px!important}
.bcf-card,.bcf-widget{background:var(--oc-card)!important;border:1px solid var(--oc-line)!important;border-left:2px solid rgba(255,59,92,.55)!important;border-radius:14px!important;box-shadow:0 10px 30px rgba(0,0,0,.28)!important}
.bcf-card h3{color:var(--oc-ink)!important;font-weight:800;letter-spacing:.2px}
.bcf-btn,.bcf-dockbtn,.bcf-navitem{background:rgba(255,255,255,.05)!important;border:1px solid var(--oc-line)!important;border-radius:11px!important;color:var(--oc-dim)!important;transition:background .2s,color .2s,transform .2s,border-color .2s!important}
.bcf-btn:hover,.bcf-dockbtn:hover,.bcf-navitem:hover{background:rgba(255,59,92,.14)!important;border-color:rgba(255,59,92,.45)!important;color:#fff!important;transform:translateY(-1px)}
.bcf-navitem.active,.bcf-dockbtn.active{background:linear-gradient(135deg,rgba(255,59,92,.26),rgba(245,196,81,.14))!important;border-color:rgba(255,59,92,.6)!important;color:#fff!important;box-shadow:0 0 16px rgba(255,59,92,.22)!important}
.bcf-input,.bcf-select{background:rgba(6,10,18,.62)!important;border:1px solid var(--oc-line)!important;border-radius:10px!important;color:var(--oc-ink)!important}
.bcf-input:focus,.bcf-select:focus{border-color:var(--oc-cyan)!important;box-shadow:0 0 0 3px rgba(92,225,230,.12)!important}
.bcf-title{font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:var(--oc-ink)!important;border-bottom:1px solid var(--oc-line);padding-bottom:10px}
.bcf-charm-wrap .bcf-charm{box-shadow:0 0 12px currentColor!important}
#bcf-launch.bcf-glass{background:linear-gradient(135deg,#ff3b5c,#f5c451)!important;border:1px solid rgba(255,255,255,.3)!important;box-shadow:0 10px 34px rgba(255,59,92,.42)!important}
#bcf-root ::-webkit-scrollbar-thumb{background:linear-gradient(var(--oc-hot),var(--oc-gold))!important}
@media(max-width:540px){
  #bcf-panel.bcf-glass{border-radius:18px!important}
  #bcf-header{border-radius:18px 18px 0 0!important}
  .bcf-card{padding:11px!important}
}
`;
function injectCSS(){if($('#bcf-css'))return;const s=document.createElement('style');s.id='bcf-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='bcf-svg';svg.style.cssText='position:fixed;width:0;height:0;pointer-events:none';
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  svg.innerHTML='<defs><filter id="bcf-liquid-glass-filter" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="7" result="noise">'+(reduce?'':'<animate attributeName="baseFrequency" dur="9s" values="0.008;0.012;0.008" repeatCount="indefinite"/>')+'</feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
  (document.head||document.documentElement).appendChild(svg);}
function applyStyle(){
  const rt=document.documentElement,f=FORMATS[S.format]||FORMATS.obsidian;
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
    <div id="bcf-header"><div class="bcf-brand" data-act="team-tap" title="${APP}"><span class="bcf-brand-mark">◆</span><span>${APP}</span></div>
      <a class="bcf-linkchip" href="https://vk.ru/id1035513237" target="_blank" rel="noopener">VK Владелец</a>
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
  const cats=Object.keys(BCF_WALLPAPERS||{}),imgs=galleryImages().slice(0,80);
  return `<div class="bcf-title">🖼 СВОИ ОБОИ <span><button class="bcf-btn ghost" data-act="rand-wall">🎲 Случайные</button> <button class="bcf-btn ghost" data-act="pick-bg">📤 Загрузить</button></span></div>
  <div class="bcf-card"><p class="bcf-muted">Оригинальные обои BR Custom Forum. Можно также загрузить собственное фото.</p></div>
  <div class="bcf-cats">${['Все',...cats].map(c=>`<button class="${(S.galCat||'Все')===c?'active':''}" data-act="gal-cat" data-v="${esc(c)}">${esc(c)} (${c==='Все'?imgs.length:(BCF_WALLPAPERS[c]||[]).length})</button>`).join('')}</div>
  <div class="bcf-wallgrid">${imgs.map(u=>`<div class="bcf-wall" data-act="wall-pick" data-v="${esc(u)}"><img src="${esc(u)}" loading="lazy" decoding="async"><button class="bcf-fav ${(S.wpFavs||[]).includes(u)?'on':''}" data-act="wall-fav" data-v="${esc(u)}">${(S.wpFavs||[]).includes(u)?'♥':'♡'}</button></div>`).join('')}</div>`;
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
