<p align="center">
  <img src="docs/banner.webp" width="100%" alt="SlopCommander — галактическая стратегия в реальном времени">
</p>

<p align="center">
  <strong>Соберите армию по своим чертежам и ведите её от первой высадки до соседних звёзд.</strong>
</p>

<p align="center">
  <a href="https://github.com/metro2Git/SlopCommander/releases/latest"><img src="docs/download.svg" width="32%" alt="Скачать SlopCommander для Windows x64"></a>
  <a href="https://metro2git.github.io/SlopCommander/hangar/?lang=ru"><img src="docs/hangar.svg" width="32%" alt="Открыть 3D-ангар и собрать свою машину"></a>
  <a href="https://metro2git.github.io/SlopCommander/?lang=ru"><img src="docs/play.svg" width="32%" alt="Играть в мини-игру «Звёздный блиц» в браузере"></a>
</p>

<p align="center">
  <a href="#english">English</a> &nbsp; · &nbsp;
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

### [Звёздный блиц](https://metro2git.github.io/SlopCommander/?lang=ru) · мини-игра в браузере

Три сектора против Синдиката. Нажмите на голубую планету, затем на соседнюю по линии. Отправьте больше кораблей, чем у защитников. Бой начинается с первого приказа. Можно играть мышью или касаниями и улучшать своё время на этом устройстве.

**Без интернета.** [Скачайте ангар, мини-игру и галерею](https://github.com/metro2Git/SlopCommander/archive/refs/heads/main.zip) (около 4 МБ), распакуйте архив и откройте `docs/hangar/index.html` для сборки техники или `docs/index.html` для «Звёздного блица».

## Запуск

1. На [странице последнего выпуска](https://github.com/metro2Git/SlopCommander/releases/latest) скачайте архив **SlopCommander-…-Windows-x64.zip** из раздела **Assets**.
2. Распакуйте архив целиком в отдельную папку и запустите **`Launch.cmd`**. Устанавливать Godot не нужно.
3. В **Settings → Language** выберите русский язык. Начните с **Новая игра → Пробуждение**. Чтобы сразу собрать технику со всеми доступными деталями, откройте **Конструктор** из главного меню.

<details>
<summary>Обновление, сохранения и проверка загрузки</summary>

Запустите `Update.cmd` из папки с игрой или скачайте свежий ZIP. Настройки и сохранения находятся в `%APPDATA%\ConstructedRTS`. Общая библиотека чертежей находится в `%USERPROFILE%\Saved Games\ConstructedRTS\blueprints`. При закрытой игре скопируйте туда скачанный JSON без переименования. Для сверки архива игры используйте `SHA256SUMS.txt` из того же выпуска.

</details>

## English

**SlopCommander** is a single-player real-time strategy game. Design your own units, fight on spherical worlds and lead your fleet across the Orion Frontier.

[Download for Windows x64](https://github.com/metro2Git/SlopCommander/releases/latest) · [Open the 3D Hangar](https://metro2git.github.io/SlopCommander/hangar/?lang=en) · [Play Star Blitz](https://metro2git.github.io/SlopCommander/?lang=en) · [Release notes](RELEASE.md)

Extract the entire Windows ZIP and run `Launch.cmd`. Start with **New Game → Awakening** or open the **Constructor** to try every part. Run `Update.cmd` to update. Change the language in **Settings**.

The **3D Hangar** lets you build a vehicle using a selection of parts from the game. Share a link or download the blueprint and follow the instructions to use it in the Windows game.

In **Star Blitz**, select a blue planet and then a connected world. Outnumber its defenders to take it. Defeat the Syndicate across three sectors. The timer starts with your first order.

For offline use, [download and extract the browser editions](https://github.com/metro2Git/SlopCommander/archive/refs/heads/main.zip). Open `docs/hangar/index.html` for the hangar or `docs/index.html` for Star Blitz.

---

[MIT](LICENSE) · [Условия и исключения](NOTICES.md) · [Авторы и музыка](CREDITS.md)
