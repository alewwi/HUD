# Phone-ST Ness Fork · TavernOS HUD

Патч для [Phone-ST Ness Fork](https://github.com/DatNest/Phone-ST-Ness-Fork) версии **2.60.0-ness.42**. Обновление HUD не меняет файлы телефона автоматически. Для остальных функций HUD телефон не нужен.

1. Сделайте резервную копию папки Phone-ST. Если версия уже **2.60.0-ness.42+hud.english.2**, патч не нужен. Если стоит **+hud.english.1**, верните чистую **2.60.0-ness.42** из резервной копии или переустановите её, затем примените новый патч: в прошлой версии фото из HUD не проходили проверку, если стиль Phone-ST или библиотека SP Imagen написаны по-русски.
2. Скопируйте hud-photo.patch в папку Phone-ST рядом с manifest.json. Откройте терминал в этой папке и выполните `git apply --check hud-photo.patch`. Если проверка не прошла, остановитесь и сверьте версию. Не применяйте патч поверх другой сборки.
3. Выполните `git apply hud-photo.patch` и перезагрузите страницу Таверны с очисткой кэша. Для отмены используйте `git apply -R hud-photo.patch` на той же сборке.
4. Настройте генератор изображений и текстовую модель в Phone-ST. Для NovelAI используйте Booru-теги. Если выбран внешний блок, он должен возвращать одну инструкцию на английском. Для проверки текста перед рисованием откройте «Детали кадра» в HUD.

Подготовка промпта может расходовать токены даже при отмене картинки. Для описания аватарки нужна модель зрения. Фотографии из HUD не запускают генерацию автоматически.

## English

This patch targets Phone-ST Ness Fork **2.60.0-ness.42**. Back up the extension and copy hud-photo.patch next to its manifest.json. From that folder run `git apply --check hud-photo.patch`. Only if the check succeeds, run `git apply hud-photo.patch` and hard-refresh SillyTavern. Skip this step for **2.60.0-ness.42+hud.english.2**. If you have **+hud.english.1**, restore a clean **2.60.0-ness.42** from your backup or reinstall it, then apply the new patch: the old one rejected HUD photos when the Phone-ST style or SP Imagen library contained Russian text. Configure both text and image generation in Phone-ST. For NovelAI use Booru tags. External blocks must return a single English image instruction. Prompt preparation and optional avatar descriptions can cost tokens even if you cancel rendering.

Phone-ST Ness Fork changes · GPL-3.0 · 2026-12-12.
