// Переводы интерфейса. Названия песен и групп намеренно остаются на русском (см. songs.json).
const I18N = {
  ru: {
    title: 'Дом, где горит свет',
    sub: 'Зима, ночь, панельная многоэтажка. Выбери тёмное окно, заселись и оставь в нём письмо и песню.',
    count: 'Заселено {n} из {total}',
    footer: 'Тёплое окно — там кто-то живёт. Нажми на него, чтобы прочитать письмо.',
    door: 'Войти в случайную свободную квартиру',
    close: 'Закрыть',
    apt: 'Квартира {n}', floor: '{n} этаж', lives: ' · живёт {name}', yours: ' · это твоя квартира', free: ' · свободна',
    aria_taken: 'Квартира {n}: занята', aria_free: 'Квартира {n}: свободна',
    default_name: 'Жилец',
    form_name: 'Как тебя зовут? (можно выдуманное)',
    form_msg: 'Что у тебя на душе?',
    msg_ph: 'Здесь можно говорить всё, что не сказал вслух.',
    form_color: 'Цвет света в окне',
    form_song: 'Песня в твоём окне',
    silence: '— тишина —',
    clip_from: 'Отрывок: с', clip_to: 'по', clip_sec: 'сек',
    clip_hint: 'Укажи время как мм:сс, например с 01:35 до 02:45. Играет полный трек с YouTube.',
    clip_bad: 'Время нужно вводить так: 01:35',
    preview_only: 'Для этой песни нашлось только 30-секундное превью, поэтому отрывок после 0:30 не прозвучит.',
    save: 'Сохранить', move_in: 'Заселиться', leave: 'Выехать',
    confirm_leave: 'Выехать? Письмо и комментарии исчезнут, окно погаснет.',
    play: '▶ слушать', stop: '■ стоп', loading: '… загрузка',
    song_playing: 'В этом окне играет',
    pick_song_first: 'Сначала выбери песню.',
    comments_n: 'Комментарии соседей ({n})', comments_none: 'Комментариев пока нет',
    neighbor: 'сосед', delete: 'удалить',
    comment_label: 'Написать соседу (анонимно, до {max} слов)',
    words_unit: 'слов', send: 'Отправить',
    need_move_in: 'Чтобы оставить комментарий, сначала заселись в свою квартиру.',
    house_full: 'Дом полон', house_full_text: 'Все окна светятся. Загляни к соседям.',
    no_server: 'Нет связи с сервером',
    c_orange: 'Оранжевый', c_navy: 'Синий', c_white: 'Белый', c_black: 'Чёрный', w_dbrown: 'Тёмно-коричневый', w_lbrown: 'Светло-коричневый', w_mint: 'Мятный', room_menu: 'Заметка и музыка', room_deco: 'Обстановка комнаты', room_bed: 'Кровать', room_chair: 'Кресло', room_wall: 'Стены',
    room_items: 'Предметы', err_too_many_items: 'Не больше {max} предметов в комнате.', room_add_hint: 'Нажми на предмет, чтобы поставить его в комнату. Перетаскивай мышью или пальцем.',
    room_char: 'Персонаж', ch_skin: 'Тон кожи', ch_hair: 'Причёска', ch_eyes: 'Глаза', ch_nose: 'Нос', ch_lips: 'Губы', ch_none: 'Нет', ch_random: 'Случайно', ch_remove: 'Убрать персонажа',
    c_red: 'Красный', c_pink: 'Розовый', c_green: 'Зелёный', c_blue: 'Голубой', c_yellow: 'Жёлтый', c_violet: 'Фиолетовый',
    err_generic: 'Что-то пошло не так', err_network: 'Нет связи с сервером.',
    err_rate: 'Слишком часто. Подожди минутку.',
    err_taken: 'Эта квартира уже занята.',
    err_empty_msg: 'Напиши хоть пару слов.',
    err_no_apt: 'Квартира пуста.',
    err_need_resident: 'Комментировать могут только жильцы чужих квартир. Сначала заселись.',
    err_empty_comment: 'Комментарий пустой.',
    err_too_many_words: 'Не больше {max} слов.',
    err_too_many_comments: 'Под этим письмом уже много комментариев.',
    err_no_comment: 'Комментарий не найден.',
    err_forbidden_comment: 'Удалить может автор или хозяин квартиры.',
    err_not_yours: 'Это не твоя квартира.',
    err_already_empty: 'Квартира и так пуста.',
    err_already_resident: 'Ты уже живёшь в другой квартире. Один жилец — одна квартира.',
    have_apt: 'Ты уже живёшь в квартире {n}. Один жилец — одна квартира.',
    open_mine: 'Открыть мою квартиру',
    pencil: 'Наклеить стикеры', stk_title: 'Стикеры на окне', stk_hint: 'Нажми на стикер внизу, чтобы приклеить. Перетаскивай его по стеклу.', stk_size: 'Размер', stk_rotate: 'Поворот',
    stk_remove: 'Убрать', stk_done: 'Готово', stk_cancel: 'Отмена', stk_limit: 'Не больше {max} стикеров на окне.', err_too_many_stickers: 'Не больше {max} стикеров на окне.'
  },
  uk: {
    title: 'Будинок, де світить світло',
    sub: 'Зима, ніч, панельна багатоповерхівка. Обери темне вікно, заселися й залиш у ньому лист і пісню.',
    count: 'Заселено {n} з {total}',
    footer: 'Тепле вікно — там хтось живе. Натисни на нього, щоб прочитати лист.',
    door: 'Зайти до випадкової вільної квартири',
    close: 'Закрити',
    apt: 'Квартира {n}', floor: '{n} поверх', lives: ' · живе {name}', yours: ' · це твоя квартира', free: ' · вільна',
    aria_taken: 'Квартира {n}: зайнята', aria_free: 'Квартира {n}: вільна',
    default_name: 'Мешканець',
    form_name: 'Як тебе звати? (можна вигадане)',
    form_msg: 'Що в тебе на душі?',
    msg_ph: 'Тут можна говорити все, що не сказав уголос.',
    form_color: 'Колір світла у вікні',
    form_song: 'Пісня у твоєму вікні',
    silence: '— тиша —',
    clip_from: 'Уривок: з', clip_to: 'по', clip_sec: 'сек',
    clip_hint: 'Вкажи час як хх:сс, наприклад з 01:35 до 02:45. Грає повний трек з YouTube.',
    clip_bad: 'Час треба вводити так: 01:35',
    preview_only: 'Для цієї пісні знайшлося лише 30-секундне превʼю, тому уривок після 0:30 не прозвучить.',
    save: 'Зберегти', move_in: 'Заселитися', leave: 'Виселитися',
    confirm_leave: 'Виселитися? Лист і коментарі зникнуть, вікно погасне.',
    play: '▶ слухати', stop: '■ стоп', loading: '… завантаження',
    song_playing: 'У цьому вікні грає',
    pick_song_first: 'Спочатку обери пісню.',
    comments_n: 'Коментарі сусідів ({n})', comments_none: 'Коментарів поки немає',
    neighbor: 'сусід', delete: 'видалити',
    comment_label: 'Написати сусідові (анонімно, до {max} слів)',
    words_unit: 'слів', send: 'Надіслати',
    need_move_in: 'Щоб залишити коментар, спершу заселися у свою квартиру.',
    house_full: 'Будинок повний', house_full_text: 'Усі вікна світяться. Зазирни до сусідів.',
    no_server: 'Немає зв’язку із сервером',
    c_orange: 'Помаранчевий', c_navy: 'Синій', c_white: 'Білий', c_black: 'Чорний', w_dbrown: 'Темно-коричневий', w_lbrown: 'Світло-коричневий', w_mint: 'М’ятний', room_menu: 'Нотатка й музика', room_deco: 'Обстановка кімнати', room_bed: 'Ліжко', room_chair: 'Крісло', room_wall: 'Стіни',
    room_items: 'Предмети', err_too_many_items: 'Не більше {max} предметів у кімнаті.', room_add_hint: 'Натисни на предмет, щоб поставити його в кімнату. Перетягуй мишею або пальцем.',
    room_char: 'Персонаж', ch_skin: 'Тон шкіри', ch_hair: 'Зачіска', ch_eyes: 'Очі', ch_nose: 'Ніс', ch_lips: 'Губи', ch_none: 'Немає', ch_random: 'Випадково', ch_remove: 'Прибрати персонажа',
    c_red: 'Червоний', c_pink: 'Рожевий', c_green: 'Зелений', c_blue: 'Блакитний', c_yellow: 'Жовтий', c_violet: 'Фіолетовий',
    err_generic: 'Щось пішло не так', err_network: 'Немає зв’язку із сервером.',
    err_rate: 'Занадто часто. Зачекай хвилинку.',
    err_taken: 'Ця квартира вже зайнята.',
    err_empty_msg: 'Напиши хоч кілька слів.',
    err_no_apt: 'Квартира порожня.',
    err_need_resident: 'Коментувати можуть лише мешканці чужих квартир. Спершу заселися.',
    err_empty_comment: 'Коментар порожній.',
    err_too_many_words: 'Не більше {max} слів.',
    err_too_many_comments: 'Під цим листом уже багато коментарів.',
    err_no_comment: 'Коментар не знайдено.',
    err_forbidden_comment: 'Видалити може автор або господар квартири.',
    err_not_yours: 'Це не твоя квартира.',
    err_already_empty: 'Квартира й так порожня.',
    err_already_resident: 'Ти вже живеш в іншій квартирі. Один мешканець — одна квартира.',
    have_apt: 'Ти вже живеш у квартирі {n}. Один мешканець — одна квартира.',
    open_mine: 'Відкрити мою квартиру',
    pencil: 'Наклеїти стікери', stk_title: 'Стікери на вікні', stk_hint: 'Натисни на стікер унизу, щоб приклеїти. Перетягуй його по склу.', stk_size: 'Розмір', stk_rotate: 'Поворот',
    stk_remove: 'Прибрати', stk_done: 'Готово', stk_cancel: 'Скасувати', stk_limit: 'Не більше {max} стікерів на вікні.', err_too_many_stickers: 'Не більше {max} стікерів на вікні.'
  },
  es: {
    title: 'La casa donde sigue la luz',
    sub: 'Invierno, noche, un bloque de pisos. Elige una ventana a oscuras, múdate y deja en ella una carta y una canción.',
    count: 'Ocupados {n} de {total}',
    footer: 'Una ventana cálida: alguien vive ahí. Haz clic para leer su carta.',
    door: 'Entrar en un piso libre al azar',
    close: 'Cerrar',
    apt: 'Piso {n}', floor: 'Planta {n}', lives: ' · vive {name}', yours: ' · es tu piso', free: ' · libre',
    aria_taken: 'Piso {n}: ocupado', aria_free: 'Piso {n}: libre',
    default_name: 'Vecino',
    form_name: '¿Cómo te llamas? (puede ser inventado)',
    form_msg: '¿Qué llevas en el alma?',
    msg_ph: 'Aquí puedes decir todo lo que no dijiste en voz alta.',
    form_color: 'Color de la luz de la ventana',
    form_song: 'La canción de tu ventana',
    silence: '— silencio —',
    clip_from: 'Fragmento: de', clip_to: 'a', clip_sec: 's',
    clip_hint: 'Escribe el tiempo como mm:ss, por ejemplo de 01:35 a 02:45. Suena la canción completa de YouTube.',
    clip_bad: 'Escribe el tiempo así: 01:35',
    preview_only: 'Para esta canción solo hay una vista previa de 30 s, así que lo que pase del 0:30 no sonará.',
    save: 'Guardar', move_in: 'Mudarme', leave: 'Irme del piso',
    confirm_leave: '¿Irte del piso? La carta y los comentarios desaparecerán y la ventana se apagará.',
    play: '▶ escuchar', stop: '■ parar', loading: '… cargando',
    song_playing: 'En esta ventana suena',
    pick_song_first: 'Primero elige una canción.',
    comments_n: 'Comentarios de los vecinos ({n})', comments_none: 'Aún no hay comentarios',
    neighbor: 'vecino', delete: 'borrar',
    comment_label: 'Escribe al vecino (anónimo, hasta {max} palabras)',
    words_unit: 'palabras', send: 'Enviar',
    need_move_in: 'Para dejar un comentario, primero múdate a tu propio piso.',
    house_full: 'La casa está llena', house_full_text: 'Todas las ventanas están iluminadas. Visita a los vecinos.',
    no_server: 'Sin conexión con el servidor',
    c_orange: 'Naranja', c_navy: 'Azul oscuro', c_white: 'Blanco', c_black: 'Negro', w_dbrown: 'Marrón oscuro', w_lbrown: 'Marrón claro', w_mint: 'Menta', room_menu: 'Nota y música', room_deco: 'Decorar la habitación', room_bed: 'Cama', room_chair: 'Silla', room_wall: 'Paredes',
    room_items: 'Objetos', err_too_many_items: 'Máximo {max} objetos en la habitación.', room_add_hint: 'Toca un objeto para ponerlo en la habitación. Arrástralo con el ratón o el dedo.',
    room_char: 'Personaje', ch_skin: 'Tono de piel', ch_hair: 'Peinado', ch_eyes: 'Ojos', ch_nose: 'Nariz', ch_lips: 'Labios', ch_none: 'Ninguno', ch_random: 'Al azar', ch_remove: 'Quitar personaje',
    c_red: 'Rojo', c_pink: 'Rosa', c_green: 'Verde', c_blue: 'Azul claro', c_yellow: 'Amarillo', c_violet: 'Violeta',
    err_generic: 'Algo salió mal', err_network: 'Sin conexión con el servidor.',
    err_rate: 'Demasiado rápido. Espera un minuto.',
    err_taken: 'Este piso ya está ocupado.',
    err_empty_msg: 'Escribe al menos unas palabras.',
    err_no_apt: 'El piso está vacío.',
    err_need_resident: 'Solo pueden comentar los vecinos de otros pisos. Primero múdate a uno.',
    err_empty_comment: 'El comentario está vacío.',
    err_too_many_words: 'Máximo {max} palabras.',
    err_too_many_comments: 'Esta carta ya tiene muchos comentarios.',
    err_no_comment: 'Comentario no encontrado.',
    err_forbidden_comment: 'Solo puede borrarlo su autor o el dueño del piso.',
    err_not_yours: 'Este piso no es tuyo.',
    err_already_empty: 'El piso ya está vacío.',
    err_already_resident: 'Ya vives en otro piso. Un vecino, un piso.',
    have_apt: 'Ya vives en el piso {n}. Un vecino, un piso.',
    open_mine: 'Abrir mi piso',
    pencil: 'Pegar pegatinas', stk_title: 'Pegatinas en la ventana', stk_hint: 'Toca una pegatina de abajo para pegarla. Arrástrala por el cristal.', stk_size: 'Tamaño', stk_rotate: 'Giro',
    stk_remove: 'Quitar', stk_done: 'Listo', stk_cancel: 'Cancelar', stk_limit: 'Máximo {max} pegatinas por ventana.', err_too_many_stickers: 'Máximo {max} pegatinas por ventana.'
  },
  en: {
    title: 'The House With the Lights On',
    sub: 'Winter, night, a panel apartment block. Pick a dark window, move in, and leave a letter and a song.',
    count: '{n} of {total} apartments taken',
    footer: 'A warm window means someone lives there. Click it to read their letter.',
    door: 'Enter a random free apartment',
    close: 'Close',
    apt: 'Apartment {n}', floor: 'Floor {n}', lives: ' · {name} lives here', yours: ' · this is your apartment', free: ' · free',
    aria_taken: 'Apartment {n}: taken', aria_free: 'Apartment {n}: free',
    default_name: 'Resident',
    form_name: 'What’s your name? (a made-up one is fine)',
    form_msg: 'What’s on your mind?',
    msg_ph: 'Say here what you couldn’t say out loud.',
    form_color: 'Window light color',
    form_song: 'The song in your window',
    silence: '— silence —',
    clip_from: 'Clip: from', clip_to: 'to', clip_sec: 'sec',
    clip_hint: 'Enter time as mm:ss, e.g. from 01:35 to 02:45. The full track plays from YouTube.',
    clip_bad: 'Enter the time like this: 01:35',
    preview_only: 'Only a 30-second preview was found for this song, so anything after 0:30 will not play.',
    save: 'Save', move_in: 'Move in', leave: 'Move out',
    confirm_leave: 'Move out? Your letter and comments will disappear and the window will go dark.',
    play: '▶ listen', stop: '■ stop', loading: '… loading',
    song_playing: 'Now playing in this window',
    pick_song_first: 'Pick a song first.',
    comments_n: 'Neighbors’ comments ({n})', comments_none: 'No comments yet',
    neighbor: 'neighbor', delete: 'delete',
    comment_label: 'Write to your neighbor (anonymous, up to {max} words)',
    words_unit: 'words', send: 'Send',
    need_move_in: 'To leave a comment, move into your own apartment first.',
    house_full: 'The house is full', house_full_text: 'Every window is lit. Go visit your neighbors.',
    no_server: 'Can’t reach the server',
    c_orange: 'Orange', c_navy: 'Navy', c_white: 'White', c_black: 'Black', w_dbrown: 'Dark brown', w_lbrown: 'Light brown', w_mint: 'Mint', room_menu: 'Note & music', room_deco: 'Decorate the room', room_bed: 'Bed', room_chair: 'Chair', room_wall: 'Walls',
    room_items: 'Items', err_too_many_items: 'No more than {max} items in the room.', room_add_hint: 'Tap an item to put it in the room. Drag it with the mouse or your finger.',
    room_char: 'Character', ch_skin: 'Skin tone', ch_hair: 'Hairstyle', ch_eyes: 'Eyes', ch_nose: 'Nose', ch_lips: 'Lips', ch_none: 'None', ch_random: 'Random', ch_remove: 'Remove character',
    c_red: 'Red', c_pink: 'Pink', c_green: 'Green', c_blue: 'Light blue', c_yellow: 'Yellow', c_violet: 'Violet',
    err_generic: 'Something went wrong', err_network: 'Can’t reach the server.',
    err_rate: 'Too fast. Wait a minute.',
    err_taken: 'This apartment is already taken.',
    err_empty_msg: 'Write at least a few words.',
    err_no_apt: 'The apartment is empty.',
    err_need_resident: 'Only residents of other apartments can comment. Move into one first.',
    err_empty_comment: 'The comment is empty.',
    err_too_many_words: 'No more than {max} words.',
    err_too_many_comments: 'This letter already has many comments.',
    err_no_comment: 'Comment not found.',
    err_forbidden_comment: 'Only the author or the apartment owner can delete it.',
    err_not_yours: 'This isn’t your apartment.',
    err_already_empty: 'The apartment is already empty.',
    err_already_resident: 'You already live in another apartment. One resident, one apartment.',
    have_apt: 'You already live in apartment {n}. One resident, one apartment.',
    open_mine: 'Open my apartment',
    pencil: 'Stick stickers', stk_title: 'Stickers on the window', stk_hint: 'Tap a sticker below to stick it on. Drag it around the glass.', stk_size: 'Size', stk_rotate: 'Rotation',
    stk_remove: 'Remove', stk_done: 'Done', stk_cancel: 'Cancel', stk_limit: 'At most {max} stickers per window.', err_too_many_stickers: 'At most {max} stickers per window.'
  },
  pl: {
    title: 'Dom, w którym świeci światło',
    sub: 'Zima, noc, blok z wielkiej płyty. Wybierz ciemne okno, wprowadź się i zostaw w nim list oraz piosenkę.',
    count: 'Zajęte mieszkania: {n} z {total}',
    footer: 'Ciepłe okno oznacza, że ktoś tam mieszka. Kliknij, aby przeczytać list.',
    door: 'Wejdź do losowego wolnego mieszkania',
    close: 'Zamknij',
    apt: 'Mieszkanie {n}', floor: 'Piętro {n}', lives: ' · mieszka {name}', yours: ' · to Twoje mieszkanie', free: ' · wolne',
    aria_taken: 'Mieszkanie {n}: zajęte', aria_free: 'Mieszkanie {n}: wolne',
    default_name: 'Lokator',
    form_name: 'Jak masz na imię? (może być zmyślone)',
    form_msg: 'Co masz na duszy?',
    msg_ph: 'Tu możesz powiedzieć wszystko, czego nie powiedziałeś(-aś) na głos.',
    form_color: 'Kolor światła w oknie',
    form_song: 'Piosenka w Twoim oknie',
    silence: '— cisza —',
    clip_from: 'Fragment: od', clip_to: 'do', clip_sec: 's',
    clip_hint: 'Wpisz czas jako mm:ss, np. od 01:35 do 02:45. Gra pełny utwór z YouTube.',
    clip_bad: 'Wpisz czas tak: 01:35',
    preview_only: 'Dla tego utworu jest tylko 30-sekundowy fragment, więc to, co po 0:30, nie zagra.',
    save: 'Zapisz', move_in: 'Wprowadzić się', leave: 'Wyprowadzić się',
    confirm_leave: 'Wyprowadzić się? List i komentarze znikną, a okno zgaśnie.',
    play: '▶ posłuchaj', stop: '■ stop', loading: '… ładowanie',
    song_playing: 'W tym oknie gra',
    pick_song_first: 'Najpierw wybierz piosenkę.',
    comments_n: 'Komentarze sąsiadów ({n})', comments_none: 'Brak komentarzy',
    neighbor: 'sąsiad', delete: 'usuń',
    comment_label: 'Napisz do sąsiada (anonimowo, do {max} słów)',
    words_unit: 'słów', send: 'Wyślij',
    need_move_in: 'Aby zostawić komentarz, najpierw wprowadź się do własnego mieszkania.',
    house_full: 'Dom jest pełny', house_full_text: 'Wszystkie okna się świecą. Odwiedź sąsiadów.',
    no_server: 'Brak połączenia z serwerem',
    c_orange: 'Pomarańczowy', c_navy: 'Granatowy', c_white: 'Biały', c_black: 'Czarny', w_dbrown: 'Ciemnobrązowy', w_lbrown: 'Jasnobrązowy', w_mint: 'Miętowy', room_menu: 'Notatka i muzyka', room_deco: 'Urządź pokój', room_bed: 'Łóżko', room_chair: 'Fotel', room_wall: 'Ściany',
    room_items: 'Przedmioty', err_too_many_items: 'Maksymalnie {max} przedmiotów w pokoju.', room_add_hint: 'Kliknij przedmiot, aby postawić go w pokoju. Przeciągaj myszą lub palcem.',
    room_char: 'Postać', ch_skin: 'Odcień skóry', ch_hair: 'Fryzura', ch_eyes: 'Oczy', ch_nose: 'Nos', ch_lips: 'Usta', ch_none: 'Brak', ch_random: 'Losowo', ch_remove: 'Usuń postać',
    c_red: 'Czerwony', c_pink: 'Różowy', c_green: 'Zielony', c_blue: 'Błękitny', c_yellow: 'Żółty', c_violet: 'Fioletowy',
    err_generic: 'Coś poszło nie tak', err_network: 'Brak połączenia z serwerem.',
    err_rate: 'Za szybko. Poczekaj minutę.',
    err_taken: 'To mieszkanie jest już zajęte.',
    err_empty_msg: 'Napisz przynajmniej kilka słów.',
    err_no_apt: 'Mieszkanie jest puste.',
    err_need_resident: 'Komentować mogą tylko mieszkańcy innych mieszkań. Najpierw się wprowadź.',
    err_empty_comment: 'Komentarz jest pusty.',
    err_too_many_words: 'Maksymalnie {max} słów.',
    err_too_many_comments: 'Pod tym listem jest już dużo komentarzy.',
    err_no_comment: 'Nie znaleziono komentarza.',
    err_forbidden_comment: 'Usunąć może tylko autor lub właściciel mieszkania.',
    err_not_yours: 'To nie jest Twoje mieszkanie.',
    err_already_empty: 'Mieszkanie i tak jest puste.',
    err_already_resident: 'Już mieszkasz w innym mieszkaniu. Jeden lokator — jedno mieszkanie.',
    have_apt: 'Już mieszkasz w mieszkaniu {n}. Jeden lokator — jedno mieszkanie.',
    open_mine: 'Otwórz moje mieszkanie',
    pencil: 'Przyklej naklejki', stk_title: 'Naklejki na oknie', stk_hint: 'Kliknij naklejkę poniżej, aby ją przykleić. Przeciągaj ją po szybie.', stk_size: 'Rozmiar', stk_rotate: 'Obrót',
    stk_remove: 'Usuń', stk_done: 'Gotowe', stk_cancel: 'Anuluj', stk_limit: 'Maksymalnie {max} naklejek na oknie.', err_too_many_stickers: 'Maksymalnie {max} naklejek na oknie.'
  }
};

const LANGS = [['uk', 'UA'], ['ru', 'RU'], ['pl', 'PL'], ['es', 'ES'], ['en', 'EN']];
const LOCALES = { ru: 'ru-RU', uk: 'uk-UA', pl: 'pl-PL', es: 'es-ES', en: 'en-GB' };
let lang = 'en';

function pickLang() {
  try {
    const q = new URLSearchParams(location.search).get('lang');   // ссылка вида ?lang=es
    if (q && I18N[q]) { localStorage.setItem('lang', q); return q; }
  } catch {}
  try { const s = localStorage.getItem('lang'); if (s && I18N[s]) return s; } catch {}
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const code = String(l).slice(0, 2).toLowerCase();
    if (I18N[code]) return code;
  }
  return 'en';
}

function t(key, vars) {
  let s = (I18N[lang] && I18N[lang][key]) ?? I18N.ru[key] ?? key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
const fmtDate = ms => new Date(ms).toLocaleDateString(LOCALES[lang]);

function applyStatic() {
  document.documentElement.lang = lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('sel', b.dataset.lang === lang));
}

function setLang(l) {
  lang = l;
  try { localStorage.setItem('lang', l); } catch {}
  applyStatic();
  document.dispatchEvent(new Event('langchange'));
}

function initLang() {
  lang = pickLang();
  const nav = document.querySelector('.lang');
  LANGS.forEach(([code, label]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.lang = code; b.textContent = label;
    b.addEventListener('click', () => setLang(code));
    nav.appendChild(b);
  });
  applyStatic();
}
