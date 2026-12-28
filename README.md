<a name="russian"></a>

<p align="center">
  <img src="docs/banner.webp" width="100%" alt="SlopCommander — галактическая стратегия в реальном времени">
</p>

<p align="center">
  <strong>Соберите армию по своим чертежам и ведите её от первой высадки до соседних звёзд.</strong>
</p>

<p align="center">
  <a href="https://github.com/metro2Git/SlopCommander/releases/latest"><img src="docs/download.svg" width="32%" alt="Скачать SlopCommander для Windows x64"></a>
  <a href="https://metro2git.github.io/SlopCommander/hangar/?lang=ru"><img src="docs/hangar.svg" width="32%" alt="Открыть 3D-ангар и собрать свою машину"></a>
  <a href="https://metro2git.github.io/SlopCommander/?lang=ru&amp;mode=trial"><img src="docs/play.svg" width="32%" alt="Испытать свой отряд на полигоне 10 на 10"></a>
</p>

<p align="center">
  <strong><a href="#english">English</a></strong> &nbsp; · &nbsp;
  <a href="RELEASE.md">Что нового</a> &nbsp; · &nbsp;
  <a href="#запуск">Как запустить</a> &nbsp; · &nbsp;
  <a href="https://github.com/metro2Git/SlopCommander/issues">Отзывы и ошибки</a>
</p>

<p align="center">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/dock.jpg"><img src="docs/dock.gif" width="32%" alt="Крейсер на орбитальной верфи"></picture>
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/drop.jpg"><img src="docs/drop.gif" width="32%" alt="Спуск с орбиты и высадка Командира на Лире"></picture>
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/strike.jpg"><img src="docs/strike.gif" width="32%" alt="Авианалёт на наземную колонну"></picture>
</p>

## [3D-ангар](https://metro2git.github.io/SlopCommander/hangar/?lang=ru) · соберите свою машину

Гусеничный танк с пушкой или ховер с ракетной установкой? Попробуйте [«Вегу»](https://metro2git.github.io/SlopCommander/hangar/?lang=ru#v1=00012&name=Vega) и [«Скат»](https://metro2git.github.io/SlopCommander/hangar/?lang=ru#v1=11213&name=Скат), поменяйте детали и сравните характеристики. Вращайте модель мышью или пальцем. Для приближения используйте колесо или два пальца.

<p align="center">
  <a href="https://metro2git.github.io/SlopCommander/hangar/?lang=ru"><img src="docs/workshop.jpg" width="100%" alt="Открыть 3D-конструктор SlopCommander в браузере"></a>
</p>

В демо доступны два корпуса, две ходовые, три орудия, оптика и пять положений башни. Дайте машине имя, поделитесь ссылкой или **скачайте чертёж для игры**. Полная коллекция деталей доступна в Конструкторе Windows-версии.

## От чертежа до захвата системы

**SlopCommander** — одиночная стратегия в реальном времени, где вы проектируете технику для своих заводов. Враг укрепил побережье? Соберите корабль с дальнобойными орудиями или отправьте в обход отряд амфибий.

<p align="center">
  <a href="docs/design.jpg"><img src="docs/design.jpg" width="49%" alt="Конструктор тяжёлого крейсера Vega"></a>
  <a href="docs/galaxy.jpg"><img src="docs/galaxy.jpg" width="49%" alt="Звёздные маршруты кампании «Рубеж Ориона»"></a>
</p>

- **Конструктор.** Выберите корпус, расставьте модули и проверьте, куда достают орудия. Чертежи сохраняются между кампаниями.
- **Высадка.** Разведайте позиции противника на поверхности, наладьте добычу металла и прикройте строителей с воздуха.
- **Рубеж Ориона.** Исследуйте технологии и перебрасывайте флот между системами. В космосе корабли противника видны сразу, так что перехват можно спланировать ещё до высадки.

### [Полигон 10 на 10](https://metro2git.github.io/SlopCommander/?lang=ru&mode=trial) · испытайте свой чертёж

В ангаре нажмите **В бой 10 на 10**. Выберите эталонный отряд и начните автобой. Сможете победить «Бастион» без оптики? Сравните урон и потери, вернитесь в ангар, замените одну деталь и повторите испытание. Полигон использует характеристики игры и упрощённые правила боя. Браузер запоминает самую дешёвую победу над каждым из трёх отрядов.

**Без интернета.** [Скачайте ангар, полигон и галерею](https://github.com/metro2Git/SlopCommander/archive/refs/heads/main.zip) (около 6 МБ), распакуйте архив и откройте `docs/index.html`. Предыдущая мини-игра [«Звёздный блиц»](https://metro2git.github.io/SlopCommander/blitz.html?lang=ru) доступна в `docs/blitz.html`.

## Запуск

1. На [странице последнего выпуска](https://github.com/metro2Git/SlopCommander/releases/latest) скачайте архив **SlopCommander-…-Windows-x64.zip** из раздела **Assets**.
2. Распакуйте архив целиком в отдельную папку и запустите **`Launch.cmd`**. Устанавливать Godot не нужно.
3. В **Settings → Language** выберите русский язык. Начните с **Новая игра → Пробуждение**. Чтобы сразу собрать технику со всеми доступными деталями, откройте **Конструктор** из главного меню.

<details>
<summary>Обновление, сохранения и проверка загрузки</summary>

Запустите `Update.cmd` из папки с игрой или скачайте свежий ZIP. Настройки и сохранения находятся в `%APPDATA%\ConstructedRTS`. Общая библиотека чертежей находится в `%USERPROFILE%\Saved Games\ConstructedRTS\blueprints`. При закрытой игре скопируйте туда скачанный JSON без переименования. Для сверки архива игры используйте `SHA256SUMS.txt` из того же выпуска.

</details>

[MIT](LICENSE) · [Условия и исключения](NOTICES.md) · [Авторы и музыка](CREDITS.md)

## English

<p align="center">
  <img src="docs/banner.webp" width="100%" alt="SlopCommander — Galactic Real-Time Strategy">
</p>

<p align="center">
  <strong>Design your own army and lead it from planetfall to the next star system.</strong>
</p>

<p align="center">
  <a href="https://github.com/metro2Git/SlopCommander/releases/latest"><img src="docs/download-en.svg" width="32%" alt="Download SlopCommander for Windows x64"></a>
  <a href="https://metro2git.github.io/SlopCommander/hangar/?lang=en"><img src="docs/hangar-en.svg" width="32%" alt="Build a unit in the 3D Hangar"></a>
  <a href="https://metro2git.github.io/SlopCommander/?lang=en&amp;mode=trial"><img src="docs/play-en.svg" width="32%" alt="Test your squad in a 10 vs 10 battle"></a>
</p>

<p align="center">
  <strong><a href="#russian">Русский</a></strong> &nbsp; · &nbsp;
  <a href="RELEASE.md">Release notes</a> &nbsp; · &nbsp;
  <a href="#getting-started">Getting started</a> &nbsp; · &nbsp;
  <a href="https://github.com/metro2Git/SlopCommander/issues">Feedback and bug reports</a>
</p>

<p align="center">
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/dock.jpg"><img src="docs/dock.gif" width="32%" alt="A cruiser at an orbital shipyard"></picture>
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/drop-en.jpg"><img src="docs/drop-en.gif" width="32%" alt="The Commander drops from orbit and lands on Lyra"></picture>
  <picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/strike.jpg"><img src="docs/strike.gif" width="32%" alt="An air strike hits a column of ground units"></picture>
</p>

## [3D Hangar](https://metro2git.github.io/SlopCommander/hangar/?lang=en) · Build your first unit

Start with [Vega](https://metro2git.github.io/SlopCommander/hangar/?lang=en#v1=00012&name=Vega), a tracked tank with a cannon, or [Stingray](https://metro2git.github.io/SlopCommander/hangar/?lang=en#v1=11213&name=Stingray), a hovercraft armed with rockets. Swap weapons and watch how range and damage change. Drag to rotate the model. Scroll or pinch to zoom.

<p align="center">
  <a href="https://metro2git.github.io/SlopCommander/hangar/?lang=en"><img src="docs/workshop-en.jpg" width="100%" alt="Open the 3D Hangar to customize Vega and compare its stats"></a>
</p>

The demo includes two hulls, two drive systems, three weapons, optional optics and five turret positions. Name your design, share a link or **download the blueprint to use in the Windows game**. Open the Constructor in the game to try the full range of parts.

## From blueprint to battlefield

**SlopCommander** is a single-player real-time strategy game where your factories build the units you design. Facing a fortified coastline? Fit a warship with long-range guns to shell the defenses, or send amphibious units around the flank.

<p align="center">
  <a href="docs/design-en.jpg"><img src="docs/design-en.jpg" width="49%" alt="Fitting turrets to the heavy cruiser Vega in the Constructor"></a>
  <a href="docs/galaxy-en.jpg"><img src="docs/galaxy-en.jpg" width="49%" alt="Star systems and routes across the Orion Frontier"></a>
</p>

- **Constructor.** Pick a hull, place your modules and check your guns’ firing arcs. Your blueprints carry over between campaigns.
- **Planetfall.** Scout enemy positions on a spherical world, set up metal extraction and give your builders air cover.
- **Orion Frontier.** Research new technology and move your fleet between star systems. Enemy ships are visible as soon as you enter a system, so you can plan an intercept before landing.

### [Proving grounds](https://metro2git.github.io/SlopCommander/?lang=en&mode=trial) · Test your design in a 10 vs 10 battle

Choose **Battle 10 vs 10** in the hangar. Pick a benchmark squad and start the auto-battle. Can you beat Bastion without optics? Compare damage and losses, swap a part and try again. The simulation uses in-game stats with simplified combat rules. Your browser keeps track of the lowest metal cost for a win against each of the three squads.

**Play offline.** [Download the hangar, proving grounds and gallery](https://github.com/metro2Git/SlopCommander/archive/refs/heads/main.zip) (about 6 MB). Extract the ZIP and open `docs/index.html`. Our earlier mini-game [Star Blitz](https://metro2git.github.io/SlopCommander/blitz.html?lang=en) is still available in `docs/blitz.html`.

## Getting started

1. Open the [latest release](https://github.com/metro2Git/SlopCommander/releases/latest) and download **SlopCommander-…-Windows-x64.zip** under **Assets**.
2. Extract the entire ZIP into its own folder and run **`Launch.cmd`**. The game includes everything you need to run it.
3. Choose **New Game → Awakening** for the tutorial, or open the **Constructor** from the main menu to start designing units. You can switch languages in **Settings → Language**.

<details>
<summary>Importing blueprints, updating the game and finding your saves</summary>

**Import a blueprint.** Close the game and copy the JSON file from the 3D Hangar into `%USERPROFILE%\Saved Games\ConstructedRTS\blueprints`. Create the folder if needed. Keep the original filename. Reopen the Constructor and look for your unit by name. To build it in a campaign, research the required technologies first.

**Updates and saves.** Run `Update.cmd` in the game folder or download the latest ZIP. Your settings and saves are in `%APPDATA%\ConstructedRTS`. To verify the ZIP, compare its SHA-256 checksum with the one in `SHA256SUMS.txt` from the same release.

</details>

[MIT license](LICENSE) · [Notices and exceptions](NOTICES.md) · [Credits and music](CREDITS.md)
