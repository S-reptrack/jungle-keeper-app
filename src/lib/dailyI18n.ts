// Translations for the "Aujourd'hui" panel, multi-meal entry and terrarium tracking (the 9 app languages).
const fr = {
  today: "Aujourd'hui", allGood: "Tout est à jour. Rien à faire pour le moment.", mealsDue: "Repas à donner", health: "Soins à suivre", hatch: "Éclosions à surveiller", terrAlerts: "Terrariums à vérifier", logMeals: "Enregistrer plusieurs repas", more: "+{n} autres", loadError: "Les tâches du jour n'ont pas pu être chargées.",
  bulkDesc: "Cochez les animaux nourris, choisissez le repas, puis enregistrez en une seule fois.", selDue: "À nourrir", selAll: "Tous", selNone: "Aucun", selected: "{n} sélectionné(s)", search: "Rechercher un animal", pickAnimal: "Sélectionnez au moins un animal.", pickFood: "Choisissez le type d'aliment.", bulkSaved: "{n} repas enregistrés", bulkSave: "Enregistrer {n} repas", noAnimals: "Aucun animal actif.",
  terrariums: "Terrariums", terrDesc: "Suivez la température, l'humidité et l'UVB de chaque terrarium.", addTerr: "Ajouter un terrarium", editTerr: "Modifier le terrarium", name: "Nom", targets: "Plages souhaitées (facultatif)", tempMin: "Température min (°C)", tempMax: "Température max (°C)", humMin: "Humidité min (%)", humMax: "Humidité max (%)", notes: "Notes", noTerr: "Aucun terrarium pour le moment.",
  addReading: "Ajouter un relevé", hot: "Point chaud (°C)", cold: "Point froid (°C)", humidity: "Humidité (%)", uvb: "Indice UVB", when: "Date et heure", needValue: "Saisissez au moins une mesure.", badNumber: "Saisissez uniquement des nombres.", needName: "Donnez un nom au terrarium.", history: "Historique des relevés", noReading: "Aucun relevé", lastReading: "Dernier relevé",
  animals: "Animaux dans ce terrarium", manage: "Choisir les animaux", noAnimalIn: "Aucun animal dans ce terrarium.", del: "Supprimer", confirmDel: "Supprimer ce terrarium et tous ses relevés ?", confirmDelReading: "Supprimer ce relevé ?", saved: "Enregistré", error: "Une erreur est survenue. Réessayez.",
  tooHot: "Trop chaud", tooCold: "Trop froid", tooDry: "Trop sec", tooHumid: "Trop humide",
};
type T = typeof fr;

const D: Record<string, T> = {
  fr,
  en: {
    today: "Today", allGood: "All caught up. Nothing to do for now.", mealsDue: "Meals to give", health: "Care to follow", hatch: "Hatchings to watch", terrAlerts: "Terrariums to check", logMeals: "Record several meals", more: "+{n} more", loadError: "Today's tasks could not be loaded.",
    bulkDesc: "Tick the animals you fed, choose the meal, then save everything at once.", selDue: "Due", selAll: "All", selNone: "None", selected: "{n} selected", search: "Search an animal", pickAnimal: "Select at least one animal.", pickFood: "Choose the food type.", bulkSaved: "{n} meals saved", bulkSave: "Save {n} meals", noAnimals: "No active animal.",
    terrariums: "Terrariums", terrDesc: "Track the temperature, humidity and UVB of each terrarium.", addTerr: "Add a terrarium", editTerr: "Edit terrarium", name: "Name", targets: "Desired ranges (optional)", tempMin: "Min temperature (°C)", tempMax: "Max temperature (°C)", humMin: "Min humidity (%)", humMax: "Max humidity (%)", notes: "Notes", noTerr: "No terrarium yet.",
    addReading: "Add a reading", hot: "Hot spot (°C)", cold: "Cool spot (°C)", humidity: "Humidity (%)", uvb: "UVB index", when: "Date and time", needValue: "Enter at least one measurement.", badNumber: "Enter numbers only.", needName: "Give the terrarium a name.", history: "Reading history", noReading: "No reading", lastReading: "Last reading",
    animals: "Animals in this terrarium", manage: "Choose animals", noAnimalIn: "No animal in this terrarium.", del: "Delete", confirmDel: "Delete this terrarium and all its readings?", confirmDelReading: "Delete this reading?", saved: "Saved", error: "Something went wrong. Please try again.",
    tooHot: "Too hot", tooCold: "Too cold", tooDry: "Too dry", tooHumid: "Too humid",
  },
  es: {
    today: "Hoy", allGood: "Todo al día. Nada que hacer por ahora.", mealsDue: "Comidas por dar", health: "Cuidados a seguir", hatch: "Eclosiones a vigilar", terrAlerts: "Terrarios a revisar", logMeals: "Registrar varias comidas", more: "+{n} más", loadError: "No se pudieron cargar las tareas de hoy.",
    bulkDesc: "Marque los animales alimentados, elija la comida y guarde todo de una vez.", selDue: "Por alimentar", selAll: "Todos", selNone: "Ninguno", selected: "{n} seleccionado(s)", search: "Buscar un animal", pickAnimal: "Seleccione al menos un animal.", pickFood: "Elija el tipo de alimento.", bulkSaved: "{n} comidas registradas", bulkSave: "Registrar {n} comidas", noAnimals: "Ningún animal activo.",
    terrariums: "Terrarios", terrDesc: "Controle la temperatura, la humedad y el UVB de cada terrario.", addTerr: "Añadir un terrario", editTerr: "Modificar el terrario", name: "Nombre", targets: "Rangos deseados (opcional)", tempMin: "Temperatura mín. (°C)", tempMax: "Temperatura máx. (°C)", humMin: "Humedad mín. (%)", humMax: "Humedad máx. (%)", notes: "Notas", noTerr: "Ningún terrario por el momento.",
    addReading: "Añadir una medición", hot: "Punto caliente (°C)", cold: "Punto frío (°C)", humidity: "Humedad (%)", uvb: "Índice UVB", when: "Fecha y hora", needValue: "Introduzca al menos una medida.", badNumber: "Introduzca solo números.", needName: "Dé un nombre al terrario.", history: "Historial de mediciones", noReading: "Sin mediciones", lastReading: "Última medición",
    animals: "Animales en este terrario", manage: "Elegir los animales", noAnimalIn: "Ningún animal en este terrario.", del: "Eliminar", confirmDel: "¿Eliminar este terrario y todas sus mediciones?", confirmDelReading: "¿Eliminar esta medición?", saved: "Guardado", error: "Se produjo un error. Inténtelo de nuevo.",
    tooHot: "Demasiado calor", tooCold: "Demasiado frío", tooDry: "Demasiado seco", tooHumid: "Demasiado húmedo",
  },
  de: {
    today: "Heute", allGood: "Alles erledigt. Im Moment gibt es nichts zu tun.", mealsDue: "Fällige Fütterungen", health: "Pflege im Blick", hatch: "Schlupf im Blick", terrAlerts: "Terrarien prüfen", logMeals: "Mehrere Fütterungen eintragen", more: "+{n} weitere", loadError: "Die heutigen Aufgaben konnten nicht geladen werden.",
    bulkDesc: "Gefütterte Tiere ankreuzen, Futter wählen und alles auf einmal speichern.", selDue: "Fällig", selAll: "Alle", selNone: "Keine", selected: "{n} ausgewählt", search: "Tier suchen", pickAnimal: "Wählen Sie mindestens ein Tier aus.", pickFood: "Wählen Sie die Futterart.", bulkSaved: "{n} Fütterungen gespeichert", bulkSave: "{n} Fütterungen speichern", noAnimals: "Kein aktives Tier.",
    terrariums: "Terrarien", terrDesc: "Temperatur, Luftfeuchtigkeit und UVB jedes Terrariums verfolgen.", addTerr: "Terrarium hinzufügen", editTerr: "Terrarium bearbeiten", name: "Name", targets: "Gewünschte Bereiche (optional)", tempMin: "Temperatur min. (°C)", tempMax: "Temperatur max. (°C)", humMin: "Luftfeuchtigkeit min. (%)", humMax: "Luftfeuchtigkeit max. (%)", notes: "Notizen", noTerr: "Noch kein Terrarium.",
    addReading: "Messung hinzufügen", hot: "Warmer Bereich (°C)", cold: "Kühler Bereich (°C)", humidity: "Luftfeuchtigkeit (%)", uvb: "UVB-Index", when: "Datum und Uhrzeit", needValue: "Geben Sie mindestens einen Messwert ein.", badNumber: "Geben Sie nur Zahlen ein.", needName: "Geben Sie dem Terrarium einen Namen.", history: "Messverlauf", noReading: "Keine Messung", lastReading: "Letzte Messung",
    animals: "Tiere in diesem Terrarium", manage: "Tiere auswählen", noAnimalIn: "Kein Tier in diesem Terrarium.", del: "Löschen", confirmDel: "Dieses Terrarium und alle Messungen löschen?", confirmDelReading: "Diese Messung löschen?", saved: "Gespeichert", error: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.",
    tooHot: "Zu warm", tooCold: "Zu kalt", tooDry: "Zu trocken", tooHumid: "Zu feucht",
  },
  pt: {
    today: "Hoje", allGood: "Tudo em dia. Nada a fazer por agora.", mealsDue: "Refeições a dar", health: "Cuidados a acompanhar", hatch: "Eclosões a vigiar", terrAlerts: "Terrários a verificar", logMeals: "Registar várias refeições", more: "+{n} outros", loadError: "Não foi possível carregar as tarefas de hoje.",
    bulkDesc: "Assinale os animais alimentados, escolha a refeição e guarde tudo de uma vez.", selDue: "Por alimentar", selAll: "Todos", selNone: "Nenhum", selected: "{n} selecionado(s)", search: "Procurar um animal", pickAnimal: "Selecione pelo menos um animal.", pickFood: "Escolha o tipo de alimento.", bulkSaved: "{n} refeições registadas", bulkSave: "Registar {n} refeições", noAnimals: "Nenhum animal ativo.",
    terrariums: "Terrários", terrDesc: "Acompanhe a temperatura, a humidade e o UVB de cada terrário.", addTerr: "Adicionar um terrário", editTerr: "Editar o terrário", name: "Nome", targets: "Intervalos desejados (opcional)", tempMin: "Temperatura mín. (°C)", tempMax: "Temperatura máx. (°C)", humMin: "Humidade mín. (%)", humMax: "Humidade máx. (%)", notes: "Notas", noTerr: "Ainda sem terrários.",
    addReading: "Adicionar uma leitura", hot: "Ponto quente (°C)", cold: "Ponto frio (°C)", humidity: "Humidade (%)", uvb: "Índice UVB", when: "Data e hora", needValue: "Introduza pelo menos uma medida.", badNumber: "Introduza apenas números.", needName: "Dê um nome ao terrário.", history: "Histórico de leituras", noReading: "Sem leituras", lastReading: "Última leitura",
    animals: "Animais neste terrário", manage: "Escolher os animais", noAnimalIn: "Nenhum animal neste terrário.", del: "Eliminar", confirmDel: "Eliminar este terrário e todas as suas leituras?", confirmDelReading: "Eliminar esta leitura?", saved: "Guardado", error: "Ocorreu um erro. Tente novamente.",
    tooHot: "Demasiado quente", tooCold: "Demasiado frio", tooDry: "Demasiado seco", tooHumid: "Demasiado húmido",
  },
  nl: {
    today: "Vandaag", allGood: "Alles is bijgewerkt. Voorlopig niets te doen.", mealsDue: "Te geven maaltijden", health: "Zorg om op te volgen", hatch: "Uitkomsten om te volgen", terrAlerts: "Terraria om te controleren", logMeals: "Meerdere maaltijden registreren", more: "+{n} andere", loadError: "De taken van vandaag konden niet worden geladen.",
    bulkDesc: "Vink de gevoerde dieren aan, kies de maaltijd en sla alles in één keer op.", selDue: "Te voeren", selAll: "Alle", selNone: "Geen", selected: "{n} geselecteerd", search: "Zoek een dier", pickAnimal: "Selecteer minstens één dier.", pickFood: "Kies het soort voer.", bulkSaved: "{n} maaltijden opgeslagen", bulkSave: "{n} maaltijden opslaan", noAnimals: "Geen actief dier.",
    terrariums: "Terraria", terrDesc: "Volg de temperatuur, luchtvochtigheid en UVB van elk terrarium.", addTerr: "Terrarium toevoegen", editTerr: "Terrarium bewerken", name: "Naam", targets: "Gewenste bereiken (optioneel)", tempMin: "Min. temperatuur (°C)", tempMax: "Max. temperatuur (°C)", humMin: "Min. luchtvochtigheid (%)", humMax: "Max. luchtvochtigheid (%)", notes: "Notities", noTerr: "Nog geen terrarium.",
    addReading: "Meting toevoegen", hot: "Warme plek (°C)", cold: "Koele plek (°C)", humidity: "Luchtvochtigheid (%)", uvb: "UVB-index", when: "Datum en tijd", needValue: "Vul minstens één meting in.", badNumber: "Vul alleen getallen in.", needName: "Geef het terrarium een naam.", history: "Meetgeschiedenis", noReading: "Geen meting", lastReading: "Laatste meting",
    animals: "Dieren in dit terrarium", manage: "Dieren kiezen", noAnimalIn: "Geen dier in dit terrarium.", del: "Verwijderen", confirmDel: "Dit terrarium en alle metingen verwijderen?", confirmDelReading: "Deze meting verwijderen?", saved: "Opgeslagen", error: "Er is een fout opgetreden. Probeer het opnieuw.",
    tooHot: "Te warm", tooCold: "Te koud", tooDry: "Te droog", tooHumid: "Te vochtig",
  },
  pl: {
    today: "Dzisiaj", allGood: "Wszystko aktualne. Na razie nic do zrobienia.", mealsDue: "Posiłki do podania", health: "Opieka do kontroli", hatch: "Wylęgi do obserwacji", terrAlerts: "Terraria do sprawdzenia", logMeals: "Zapisz kilka posiłków", more: "+{n} więcej", loadError: "Nie udało się wczytać dzisiejszych zadań.",
    bulkDesc: "Zaznacz nakarmione zwierzęta, wybierz posiłek i zapisz wszystko naraz.", selDue: "Do karmienia", selAll: "Wszystkie", selNone: "Żadne", selected: "Wybrano: {n}", search: "Szukaj zwierzęcia", pickAnimal: "Wybierz co najmniej jedno zwierzę.", pickFood: "Wybierz rodzaj pokarmu.", bulkSaved: "Zapisano posiłki: {n}", bulkSave: "Zapisz posiłki: {n}", noAnimals: "Brak aktywnych zwierząt.",
    terrariums: "Terraria", terrDesc: "Śledź temperaturę, wilgotność i UVB każdego terrarium.", addTerr: "Dodaj terrarium", editTerr: "Edytuj terrarium", name: "Nazwa", targets: "Pożądane zakresy (opcjonalnie)", tempMin: "Temperatura min. (°C)", tempMax: "Temperatura maks. (°C)", humMin: "Wilgotność min. (%)", humMax: "Wilgotność maks. (%)", notes: "Notatki", noTerr: "Brak terrariów.",
    addReading: "Dodaj pomiar", hot: "Ciepły punkt (°C)", cold: "Chłodny punkt (°C)", humidity: "Wilgotność (%)", uvb: "Indeks UVB", when: "Data i godzina", needValue: "Podaj co najmniej jeden pomiar.", badNumber: "Wpisz tylko liczby.", needName: "Nadaj terrarium nazwę.", history: "Historia pomiarów", noReading: "Brak pomiarów", lastReading: "Ostatni pomiar",
    animals: "Zwierzęta w tym terrarium", manage: "Wybierz zwierzęta", noAnimalIn: "Brak zwierząt w tym terrarium.", del: "Usuń", confirmDel: "Usunąć to terrarium i wszystkie jego pomiary?", confirmDelReading: "Usunąć ten pomiar?", saved: "Zapisano", error: "Wystąpił błąd. Spróbuj ponownie.",
    tooHot: "Za gorąco", tooCold: "Za zimno", tooDry: "Za sucho", tooHumid: "Za wilgotno",
  },
  ja: {
    today: "今日", allGood: "すべて完了しています。今のところ作業はありません。", mealsDue: "給餌が必要", health: "経過観察中のケア", hatch: "注意が必要な孵化", terrAlerts: "確認が必要なテラリウム", logMeals: "複数の給餌を記録", more: "他 {n} 件", loadError: "今日のタスクを読み込めませんでした。",
    bulkDesc: "給餌した個体にチェックを入れ、餌を選んで、まとめて保存します。", selDue: "給餌予定", selAll: "すべて", selNone: "なし", selected: "{n} 件選択中", search: "個体を検索", pickAnimal: "個体を1匹以上選択してください。", pickFood: "餌の種類を選択してください。", bulkSaved: "{n} 件の給餌を保存しました", bulkSave: "{n} 件の給餌を保存", noAnimals: "飼育中の個体がありません。",
    terrariums: "テラリウム", terrDesc: "各テラリウムの温度・湿度・UVBを記録します。", addTerr: "テラリウムを追加", editTerr: "テラリウムを編集", name: "名前", targets: "目標範囲（任意）", tempMin: "最低温度 (°C)", tempMax: "最高温度 (°C)", humMin: "最低湿度 (%)", humMax: "最高湿度 (%)", notes: "メモ", noTerr: "テラリウムはまだありません。",
    addReading: "測定値を追加", hot: "ホットスポット (°C)", cold: "クールスポット (°C)", humidity: "湿度 (%)", uvb: "UVBインデックス", when: "日時", needValue: "測定値を1つ以上入力してください。", badNumber: "数字のみ入力してください。", needName: "テラリウムの名前を入力してください。", history: "測定履歴", noReading: "測定なし", lastReading: "最新の測定",
    animals: "このテラリウムの個体", manage: "個体を選択", noAnimalIn: "このテラリウムに個体はいません。", del: "削除", confirmDel: "このテラリウムとすべての測定値を削除しますか？", confirmDelReading: "この測定値を削除しますか？", saved: "保存しました", error: "エラーが発生しました。もう一度お試しください。",
    tooHot: "高温", tooCold: "低温", tooDry: "乾燥しすぎ", tooHumid: "湿度が高すぎ",
  },
  zh: {
    today: "今天", allGood: "一切就绪，暂时没有待办事项。", mealsDue: "待喂食", health: "需跟进的护理", hatch: "需关注的孵化", terrAlerts: "需检查的饲养箱", logMeals: "批量记录喂食", more: "另有 {n} 项", loadError: "无法加载今天的任务。",
    bulkDesc: "勾选已喂食的动物，选择食物，然后一次保存。", selDue: "待喂食", selAll: "全选", selNone: "全不选", selected: "已选 {n} 只", search: "搜索动物", pickAnimal: "请至少选择一只动物。", pickFood: "请选择食物类型。", bulkSaved: "已保存 {n} 条喂食记录", bulkSave: "保存 {n} 条喂食记录", noAnimals: "没有在养的动物。",
    terrariums: "饲养箱", terrDesc: "记录每个饲养箱的温度、湿度和 UVB。", addTerr: "添加饲养箱", editTerr: "编辑饲养箱", name: "名称", targets: "理想范围（可选）", tempMin: "最低温度 (°C)", tempMax: "最高温度 (°C)", humMin: "最低湿度 (%)", humMax: "最高湿度 (%)", notes: "备注", noTerr: "暂无饲养箱。",
    addReading: "添加读数", hot: "热点 (°C)", cold: "冷点 (°C)", humidity: "湿度 (%)", uvb: "UVB 指数", when: "日期和时间", needValue: "请至少输入一项读数。", badNumber: "请只输入数字。", needName: "请为饲养箱命名。", history: "读数历史", noReading: "暂无读数", lastReading: "最近读数",
    animals: "此饲养箱中的动物", manage: "选择动物", noAnimalIn: "此饲养箱中没有动物。", del: "删除", confirmDel: "删除此饲养箱及其所有读数？", confirmDelReading: "删除此读数？", saved: "已保存", error: "发生错误，请重试。",
    tooHot: "过热", tooCold: "过冷", tooDry: "过于干燥", tooHumid: "过于潮湿",
  },
};

export type DailyT = T;
export const dailyT = (lang?: string): T => D[(lang || "fr").slice(0, 2)] || D.en;
export const fill = (text: string, n: number | string) => text.replace("{n}", String(n));
