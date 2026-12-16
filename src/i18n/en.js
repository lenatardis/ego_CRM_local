// English texts of the CRM, keyed by the original Ukrainian text (see ./index.js).
// Grouped by where they appear; a text used in several places is listed once (under its first place).
// `npm run check:i18n` lists t('…') keys that are missing here. Some keys are built at run time or passed as
// values and translated where they are shown – the check can't see those, they are marked "(runtime)".
// Catalog names (fabrics, products, kit templates …) are translated by the mock: src/mocks/shared/catalog/en.js.

const en = {
    // ---- language switcher
    'Мова': 'Language',
    'Українська': 'Ukrainian',
    'Англійська': 'English',

    // ---- start page, login (ClientPage/Auth, api/authApi.js)
    'Вхід у CRM': 'Sign in to CRM',
    'Демо-доступ: оберіть менеджера у списку – логін і пароль заповняться самі.':
        'Demo access: pick a manager from the list – the login and password are filled in for you.',
    'Усі дані вигадані.': 'All data is fictional.',
    'CRM і ERP пов’язані між собою.': 'The CRM and the ERP are linked.',
    'Демо-користувач:': 'Demo user:',
    'Оберіть менеджера': 'Choose a manager',
    'Логін:': 'Login:',
    'Пароль:': 'Password:',
    'Увійти': 'Sign in',
    'Логін чи пароль невірні': 'Wrong login or password',
    'Не вдалося авторизуватися': 'Could not sign in',
    'Сервер недоступний': 'Server unavailable',

    // ---- menus and page titles (Navigations/*; MobileBar titles are runtime)
    'Замовлення +': 'Order +',
    'Усі замовлення': 'All orders',
    'Деталі': 'Details',
    'Головне замовлення': 'Main order',
    'Замовлення': 'Order',
    'Товари': 'Products',
    'Доставка': 'Delivery',
    'Статус': 'Status',
    'Склад': 'Warehouse',
    'Тканини': 'Fabrics',
    'Продукція': 'Stock items',
    'Калькулятор комплекту': 'Bedding set calculator',
    'Профіль': 'Profile',
    'Перейти в ERP': 'Go to ERP',
    'Вийти': 'Log out',
    'Вхід': 'Sign in',
    'Контакти': 'Contacts',
    'Дзвінок': 'Callback',
    'Реквізити': 'Bank details',
    'Оплата': 'Payment',
    'Відкрити меню': 'Open menu',
    'Зміна доставки': 'Change delivery',
    'Перехід на сторінку Замовлення +': 'Go to the Order + page',
    'Ви бажаєте змінити службу доставки?': 'Do you want to change the delivery service?',
    'Ви бажаєте перейти на сторінку створення нового замовлення?': 'Do you want to go to the new order page?',
    'Зміна мови': 'Change language',
    'Зміни, які ще не збережено, буде втрачено. Змінити мову?': 'Changes not saved yet will be lost. Change the language?',
    'Підтвердити': 'Confirm',
    'Скасувати': 'Cancel',

    // ---- common: buttons, popups, units, statuses
    'Назад': 'Back',
    'Закрити': 'Close',
    'На головну': 'To the main page',
    'Пошук': 'Search',
    'Зберегти': 'Save',
    'Додати': 'Add',
    'Видалити': 'Delete',
    'Змінити': 'Change',
    'Далі': 'Next',
    'Коментар': 'Comment',
    'Інформація': 'Information',
    'грн': 'UAH',
    'см': 'cm',
    'м': 'm',
    'шт.': 'pcs',
    'м.': 'c.',
    'Оплачено': 'Paid',
    'Очікує оплати': 'Awaiting payment',
    'Не оплачено': 'Not paid',
    'В обробці': 'Processing',
    'Очікує повної оплати': 'Awaiting full payment',
    'Ви впевнені, що бажаєте': 'Are you sure you want to',
    'Ви бажаєте': 'Do you want to',
    'Зміни застосовано': 'Changes applied',
    'Замовлення №{{id}} не знайдено': 'Order #{{id}} not found',
    'Замовлення №{{id}}': 'Order #{{id}}',
    'Замовлення № {{id}}': 'Order #{{id}}',
    'Підзамовлення № {{id}}': 'Suborder #{{id}}',
    'Підзамовлення': 'Suborder',
    'Помилка авторизації': 'Authorization error',
    'Помилка сервера ({{status}})': 'Server error ({{status}})',
    'Сталася помилка сервера': 'A server error occurred',
    'Не вдалося виконати запит. Перевір підключення або спробуй ще раз.':
        'The request failed. Check your connection or try again.',
    'Не вдалося виконати запит. Спробуй ще раз.': 'The request failed. Please try again.',
    'Не вдалося зберегти дані': 'Could not save the data',
    'Нова пошта': 'Nova Poshta',
    'інстаграм посилання': 'Instagram link',

    // ---- date / time fields (DateTimeField: `Дата ${placeholder}`, runtime)
    'Дата оплати': 'Payment date',
    'Час оплати': 'Payment time',
    'Дата відправки': 'Shipping date',
    'Час відправки': 'Shipping time',
    'відправки': 'shipping',

    // ---- discount, totals (Common/DiscountField, TotalPrice)
    'Знижка:': 'Discount:',
    'Знижка': 'Discount',
    'Знижка не може бути більшою або дорівнювати сумі замовлення':
        'The discount can\'t be equal to or greater than the order total',
    'Щоб додати знижку, спочатку додайте товари': 'Add items first to give a discount',
    'Ціна замовлення:': 'Order price:',

    // ---- parser (Common/Parser; labels are runtime, hints below)
    'Парсер': 'Parser',
    'Підказка по парсеру': 'Parser hint',
    'Ім\'я': 'First name',
    'Прізвище': 'Last name',
    'По батькові': 'Patronymic',
    'Телефон': 'Phone',
    'Місто': 'City',
    'Область': 'Region',
    'Район': 'District',
    'Індекс': 'Postal code',
    // the two long parser hints are added in ./index.js (their English text is in Parser/parserHints.js)

    // ---- cart items (Common/ProductItem, StorageItem, PopupCheckboxes)
    'Невідомий продукт': 'Unknown product',
    'Не доступно': 'Not available',
    'Ціну цього товару було взято зі списку "{{original}}", хоча в самому замовленні джерело було змінено на "{{source}}"':
        'The price of this item was taken from the "{{original}}" list, although the order\'s source was later changed to "{{source}}"',
    'Ціну було взято зі списку "{{source}}"': 'The price was taken from the "{{source}}" list',
    'Ціну було взято зі стандартного списку цін': 'The price was taken from the standard price list',
    'Код тканини': 'Fabric code',
    'Тип комплекту': 'Set type',
    'Склад комплекту': 'Set contents',
    'Додаткові опції:': 'Extra options:',
    'Назва': 'Name',
    'Тип': 'Type',
    'Товар зі складу': 'Stock item',
    'Тканини немає в наявності': 'The fabric is out of stock',
    'Розмір': 'Size',
    'Колір': 'Colour',
    'Ціна': 'Price',
    'ID на виробництві': 'Production ID',
    'Статус виробництва': 'Production status',
    'Видалити комплект': 'Delete set',
    'Змінити комплект': 'Edit set',
    'Видалити товар': 'Delete item',
    'Видалення комплекту': 'Delete set',
    'Видалення товару': 'Delete item',
    'видалити комплект?': 'delete the set?',
    'видалити товар?': 'delete the item?',
    'Залишок': 'In stock',
    'Не вдалося визначити розмір або колір товару. Спробуй ще раз.':
        'Could not determine the item\'s size or colour. Please try again.',
    'Додайте, будь ласка, ціну для даного товару, щоб мати можливість його додати':
        'Please add a price for this item to be able to add it',
    'Помилка при додаванні товару:': 'Error adding the item:',
    'Цей товар не можна додати в замовлення, адже йому не задана ціна':
        'This item can\'t be added to an order because it has no price',
    'Вказати розмір:': 'Choose size:',
    'Вказати колір:': 'Choose colour:',
    'Ви не можете вибрати опцію без ціни, бо вона не вказана в списку цін':
        'You can\'t choose an option without a price – it isn\'t in the price list',

    // ---- production stages (mock data/production.js, runtime; the ERP's labels)
    'Очікує крійки': 'Awaiting cutting',
    'На крійці': 'Cutting',
    'Очікує пошиття': 'Awaiting sewing',
    'На пошитті': 'Sewing',
    'Очікує пакування': 'Awaiting packaging',
    'На пакуванні': 'Packaging',
    'Готово до відправки': 'Ready to ship',
    'Доставлено': 'Delivered',

    // ---- order list (Main/*)
    'Мої замовлення': 'My orders',
    'Всі замовлення': 'All orders',
    'Замовник': 'Customer',
    'Менеджер': 'Manager',
    'Виробництво': 'Production',
    'Всього товарів': 'Total items',
    '(термінове)': '(urgent)',
    'Додати підзамовлення': 'Add suborder',
    'Видалення замовлення': 'Delete order',
    'Створення підзамовлення': 'Create suborder',
    'створити підзамовлення?': 'create a suborder?',
    'Підзамовлення відсутні': 'No suborders',
    'Видалити з обраних': 'Remove from favourites',
    'Добавити в обране': 'Add to favourites',
    'Закріпити за мною': 'Assign to me',
    'Редагувати замовлення': 'Edit order',
    'Дублювати замовлення': 'Duplicate order',
    'Видалити замовлення': 'Delete order',
    'Видалення підзамовлення': 'Delete suborder',
    'видалити замовлення?': 'delete the order?',
    'видалити підзамовлення?': 'delete the suborder?',
    'Ви дійсно бажаєте роздрукувати ТТН?': 'Do you really want to print the waybill?',
    'Після цього її не можна буде редагувати': 'After that it can\'t be edited',
    'Замовлення не можна видалити: по ньому вже є оплата або воно у виробництві.':
        'The order can\'t be deleted: it already has a payment or is in production.',
    'Вибачте, на жаль, Ви не можете створити підзамовлення, так як було видалено джерело цін головного замовлення.':
        'Sorry, you can\'t create a suborder because the price source of the main order has been deleted.',
    'Не вдалося створити підзамовлення.': 'Could not create the suborder.',

    // ---- order form (OrderCreate)
    'Для того щоб відредагувати значення змініть статус замовлення на "В обробці" на сторінці "Статус"':
        'To edit the values, change the order status to "Processing" on the "Status" page',
    'Не вдалося оновити дані доставки': 'Could not update the delivery data',
    'Посилання на профіль замовника': 'Link to the customer\'s profile',
    'Нік замовника': 'Customer\'s nickname',
    'Нік': 'Nickname',
    'Джерело замовлення': 'Order source',
    'Оберіть джерело замовлення': 'Choose the order source',
    'замовника': '(customer)',
    'Ім`я': 'First name',
    'Ім’я': 'Name',
    'Терміновість замовлення': 'Order urgency',
    'Коментар до замовлення': 'Order comment',
    'Терміново': 'Urgent',

    // ---- products page (Products/*)
    'Додати товар зі складу': 'Add a stock item',
    'Додати комплект': 'Add a bedding set',
    'Скопіювати посилання': 'Copy link',
    'Товар зі складу:': 'Stock item:',
    'Підзамовлення не можна видалити: по ньому вже є оплата або воно у виробництві.':
        'The suborder can\'t be deleted: it already has a payment or is in production.',
    'На даний момент немає товарів у замовленні': 'There are no items in the order yet',
    'Товари не знайдені': 'No items found',

    // ---- calculator (Calculator/*)
    'За вибраними даними комплекту не існує': 'No set exists for the chosen options',
    'Неможливо додати комплект, адже залишки обраної тканини дорівнюють 0.':
        'The set can\'t be added because the chosen fabric is out of stock.',
    'Вибачте, виникла помилка. Неможливо додати комплект': 'Sorry, an error occurred. The set can\'t be added',
    'Тип тканини': 'Fabric type',
    'Оберіть тип тканини': 'Choose the fabric type',
    'Розмір комплекту': 'Set size',
    'Оберіть розмір комплекту': 'Choose the set size',
    'Оберіть розмір': 'Choose a size',
    'Варіації комплектів по вибраним параметрам': 'Set variants for the chosen options',
    'Оберіть варіацію комплекту': 'Choose a set variant',
    'Оберіть варіацію комплекту, щоб розрахувати його ціну': 'Choose a set variant to calculate its price',
    'Для цього розміру немає комплекту з ціною – оберіть інший розмір або тип тканини':
        'There is no priced set for this size – choose another size or fabric type',
    'Комплект': 'Bedding set',
    'Розформувати комплект': 'Split the set',
    'Опції': 'Options',
    'Опції:': 'Options:',
    'Оберіть опції': 'Choose options',
    'Обрахувати і Зберегти': 'Calculate and save',
    'Комплект уже у виробництві (статус: {{status}}), змінити його не можна':
        'The set is already in production (status: {{status}}) and can\'t be changed',
    'Не можна обрахувати і зберегти комплект з нульовою ціною': 'A set with a zero price can\'t be calculated and saved',
    'Розформування комплекту': 'Split the set',
    'Розформувати комплект?': 'Split the set?',
    'Після розформування кожен компонент рахується окремо, за власною ціною. У ціні готового комплекту частина витрат (пошиття, пакування, тканина) розподілена на весь набір, тому сума окремих компонентів зазвичай більша – ціна комплекту може зрости. Якщо по замовленню вже виставлено рахунки, їхню суму потім треба буде оновити на сторінці "Статус".':
        'After splitting, each component is priced on its own. A ready set spreads part of the costs (sewing, packaging, fabric) over the whole set, so the components together usually cost more – the set\'s price may go up. If the order already has bills, update their amounts on the "Status" page afterwards.',
    'Комплектуючі:': 'Components:',
    'Витрата тканини:': 'Fabric consumption:',
    'Додати коментар до комплекту': 'Add a comment to the set',
    'Додати нові компоненти до комплекту': 'Add new components to the set',
    'Ціна комплекту:': 'Set price:',
    'Очікуємо доступні комплекти': 'Loading available sets',
    'Невідома назва': 'Unknown name',
    'Проведіть картку вправо або вліво: розмір / видалення': 'Swipe the card right or left: size / delete',
    'Видалити компонент': 'Delete component',
    'Компонент можна видалити після розформування комплекту': 'The component can be deleted after the set is split',
    'Видалення компонента': 'Delete component',
    'видалити компонент "{{name}}"?': 'delete the component "{{name}}"?',
    'Компонент буде видалено з комплекту одразу, навіть якщо ви не збережете інші зміни. Після цього натисніть "Обрахувати і Зберегти", щоб оновити ціну комплекту.':
        'The component is removed from the set at once, even if you don\'t save your other changes. Then press "Calculate and save" to update the set price.',
    'Це компонент комплекту за шаблоном. Щоб видалити його, спершу розформуйте комплект –':
        'This component belongs to a template set. To delete it, split the set first –',
    'кнопка "Розформувати комплект" над компонентами.': 'the "Split the set" button above the components.',
    'Пара тканин': 'Fabric pair',
    'Вибір тканини': 'Choose fabric',
    'Теги тканин:': 'Fabric tags:',
    'Сортування тканини:': 'Sort fabrics:',
    'Типи комплектуючих:': 'Component types:',
    'Типи тканин:': 'Fabric types:',

    // ---- fabrics / stock pages (Fabrics/*, Storage/*; sort options come from the mock)
    'Відображаються тільки наявні тканини': 'Showing only fabrics in stock',
    'Відображаються всі тканини': 'Showing all fabrics',
    'Невідомий тип тканини': 'Unknown fabric type',
    'Відображаються тільки товари в наявності': 'Showing only items in stock',
    'Відображаються всі товари': 'Showing all items',
    'За назвою (А–Я)': 'By name (A–Z)',
    'За назвою (Я–А)': 'By name (Z–A)',
    'Спочатку з більшим залишком': 'Largest stock first',
    'Спочатку з меншим залишком': 'Smallest stock first',
    'Спочатку нові': 'Newest first',

    // ---- delivery (DeliveryNP/*, DeliveryUKR)
    'Зворотня доставка': 'Cash on delivery',
    'Хто оплачує Доставку': 'Who pays for delivery',
    'Наша доставка': 'Our delivery',
    'Для створення ТТН необхідно заповнити всі обов\'язкові поля (з зірочкою)':
        'To create a waybill, fill in all required fields (marked with an asterisk)',
    'Для оновлення ТТН необхідно заповнити всі обов\'язкові поля': 'To update the waybill, fill in all required fields',
    'Якщо бажаєте оновити ТТН, внесіть зміни хоча б в одному з полів':
        'To update the waybill, change at least one of the fields',
    'Зміни збережено. Щоб вони потрапили в ТТН, натисніть "Оновити ТТН"':
        'Changes saved. To put them on the waybill, click "Update waybill"',
    'Сума оголошеної вартості повинна бути більше 0. Додайте, будь ласка, товари':
        'The declared value must be greater than 0. Please add items',
    'Оголошена вартість складається із суми основного замовлення ({{general}}) та суми підзамовлення ({{suborder}}).':
        'The declared value is the main order total ({{general}}) plus the suborder total ({{suborder}}).',
    'Оголошена вартість складається із суми основного замовлення ({{general}}).':
        'The declared value is the main order total ({{general}}).',
    'Не вдалося зберегти дані доставки': 'Could not save the delivery data',
    'Не вдалося зберегти вагу доставки': 'Could not save the parcel weight',
    'Не вдалося оновити ТТН': 'Could not update the waybill',
    'Не вдалося створити ТТН': 'Could not create the waybill',
    'Отримувача': '(recipient)',
    'Місто доставки': 'Delivery city',
    'Відділення': 'Branch',
    'Об\'ємна вага, кг': 'Volumetric weight, kg',
    'Оголошена вартість': 'Declared value',
    'Сума до сплати': 'Amount due',
    'Сума зворотньої доставки': 'Cash on delivery amount',
    'Орієнтовна вартість доставки': 'Estimated delivery cost',
    'Орієнтовна Вартість Доставки': 'Estimated delivery cost',
    'Номер ТТН': 'Waybill number',
    'ТТН': 'Waybill',
    'Коментар до доставки': 'Delivery comment',
    'ТТН створено': 'Waybill created',
    'ТТН оновлено': 'Waybill updated',
    'Оновити ТТН': 'Update waybill',
    'Створити ТТН': 'Create waybill',
    'Номер відділення': 'Branch number',
    'Вкажіть вагу': 'Enter the weight',
    'Для збереження і перевірки ваги спочатку введіть номер відділення!':
        'To save and check the weight, enter the branch number first!',
    'Вкажіть вагу, яка не перевищує максимальну вагу відділення':
        'Enter a weight that doesn\'t exceed the branch\'s maximum',
    'Тип оплати': 'Payment type',
    'Готівковий - фізична особа. Безготівковий - оплата на юридичну особу':
        'Cash – private person. Cashless – payment by a company',
    'Готівковий': 'Cash',
    'Безготівковий': 'Cashless',
    'Місто або населений пункт': 'City or locality',
    'Область або регіон': 'Region',
    'Район (опціонально)': 'District (optional)',
    'Район - опціонально': 'District – optional',
    'Поштовий індекс': 'Postal code',
    'Поштовий індекс *': 'Postal code *',
    'Вулиця': 'Street',
    'Будинок': 'House',
    'Квартира': 'Apartment',

    // ---- order status page (OrderStatus/*)
    'Рахунок №{{number}}': 'Bill #{{number}}',
    'Рахунок підтверджено': 'Bill confirmed',
    'Посилання на чек': 'Receipt link',
    'Сума': 'Amount',
    'Сума:': 'Amount:',
    'Квитанція про оплату': 'Payment receipt',
    'Підтвердити оплату': 'Confirm payment',
    'Видалити рахунок': 'Delete bill',
    'Максимально можлива сума:': 'Maximum possible amount:',
    'Підтвердження оплати:': 'Payment confirmation:',
    'Ви дійсно підтверджуєте оплату рахунку?': 'Do you really confirm the payment of this bill?',
    'Відхилити': 'Decline',
    'Метод оплати': 'Payment method',
    'Вся сума': 'Full amount',
    'Передоплата': 'Prepayment',
    'Дооплата': 'Remaining payment',
    'Онлайн': 'Online',
    'Р/Р': 'Bank transfer',
    'Р/р': 'Bank transfer',
    'Наложний платіж': 'Cash on delivery',
    'Наложений платіж': 'Cash on delivery',
    'Для цього замовлення ще не створено ТТН. Створіть її на сторінці "Доставка" – після цього її можна буде роздрукувати.':
        'No waybill has been created for this order yet. Create it on the "Delivery" page – then it can be printed.',
    'Вибачте, виникла проблема з підключенням до сервісів Нової Пошти. Спробуйте, будь ласка, пізніше.':
        'Sorry, there was a problem connecting to Nova Poshta. Please try again later.',
    'Скопіювати все': 'Copy all',
    'На виробництво': 'To production',
    'Посилання на замовлення': 'Order link',
    'Роздрукувати ТТН': 'Print waybill',
    'Друк ТТН': 'Print waybill',
    'Завантажуємо ТТН...': 'Loading the waybill…',
    'Для того щоб додати або відредагувати рахунок змініть статус замовлення на "В обробці"':
        'To add or edit a bill, change the order status to "Processing"',
    'Для того щоб додати новий або відредагувати рахунок змініть статус замовлення на "В обробці"':
        'To add a new bill or edit one, change the order status to "Processing"',
    'Уся сума замовлення вже розподілена між рахунками – новий рахунок не потрібен':
        'The whole order total is already split between bills – no new bill is needed',
    'Неможливо додати новий рахунок при повному методі оплати': 'A new bill can\'t be added with the full-amount method',
    'Для того щоб додати новий рахунок додайте товар(и)': 'To add a new bill, add item(s)',
    'Максимально можливо створити 2 рахунки': 'At most 2 bills can be created',
    'Замовлення в процесі виготовлення не підлягає редагуванню': 'An order in production can\'t be edited',
    'Замовлення готове до відправки і не підлягає редагуванню': 'The order is ready to ship and can\'t be edited',
    'Замовлення доставлено і не підлягає редагуванню': 'The order has been delivered and can\'t be edited',
    'Замовлення оплачено і не підлягає редагуванню': 'The order is paid and can no longer be edited',
    'Для внесення змін змініть статус замовлення на "В обробці" на сторінці "Статус"':
        'To make changes, change the order status to "Processing" on the "Status" page',
    'Замовлення оплачено – рахунки не підлягають редагуванню': 'The order is paid – its bills can\'t be edited',
    'Оплачено {{paid}} – більше, ніж сума замовлення ({{total}}). Ймовірно, змінилась знижка або товари.':
        'Paid {{paid}} – more than the order total ({{total}}). The discount or the items have probably changed.',
    'Ймовірно, змінилась знижка або товари.': 'The discount or the items have probably changed.',
    'Оплачено {{paid}} із {{total}} – решту не покриває жоден рахунок.':
        'Paid {{paid}} of {{total}} – no bill covers the rest.',
    'Неоплачені рахунки ({{unpaid}}) не відповідають сумі до сплати ({{remaining}}).':
        'The unpaid bills ({{unpaid}}) don\'t match the amount due ({{remaining}}).',
    'Оплачені рахунки вже покривають суму замовлення – рахунок №{{number}} більше не потрібен, видаліть його.':
        'The paid bills already cover the order total – bill #{{number}} is no longer needed, delete it.',
    'Передоплата більша за суму до сплати – змініть суму рахунку №{{number}}.':
        'The prepayment is greater than the amount due – change the amount of bill #{{number}}.',
    'Передоплата не менша за суму до сплати – змініть суму рахунку №1.':
        'The prepayment is not less than the amount due – change the amount of bill #1.',
    'Щоб оновити суму рахунку, змініть статус замовлення на "В обробці".':
        'To update the bill amount, change the order status to "Processing".',
    'Оновити рахунок №{{number}}': 'Update bill #{{number}}',
    'Замовлення створено': 'Order created',
    'Товари із цього замовлення вже в процесі виготовлення': 'The items of this order are already in production',
    'Це замовлення готове до відправки': 'This order is ready to ship',
    'Це замовлення доставлено': 'This order has been delivered',
    'Поточний статус оплати цього замовлення': 'Current payment status of this order',
    'Список рахунків': 'Bills',
    'Рахунки відсутні': 'No bills',
    'Новий рахунок': 'New bill',
    'Розраховуємо суму доставки...': 'Calculating the delivery cost…',
    'До сплати замовнику:': 'Due from the customer:',
    'Оплачено замовником:': 'Paid by the customer:',
    '* Заповніть інформацію про клієнта та/або додайте товар(и)': '* Fill in the customer details and/or add item(s)',
    'Статус оплати': 'Payment status',

    // ---- profile (Profile/*)
    'Пароль має містити щонайменше 10 символів та хоча б одну велику літеру':
        'The password must have at least 10 characters and at least one capital letter',
    'Персональна сторінка': 'Personal page',
    'Зміна паролю': 'Change password',
    'Новий пароль': 'New password',
    'Пароль успішно змінено': 'Password changed',
    'Зміна пароля': 'Change password',
    'Ви впевнені що ви хочете змінити пароль ?': 'Are you sure you want to change the password?',

    // ---- customer pages (ClientPage/*)
    'Замовити дзвінок': 'Request a call',
    'Години роботи менеджерів': 'Managers\' working hours',
    'Звернення у зв\'язку з': 'Regarding',
    'Номер телефону': 'Phone number',
    'Причина звернення': 'Reason',
    'Вихідний': 'Day off',
    'Пн - Пт': 'Mon – Fri',
    'Сб - Нд': 'Sat – Sun',
    'Нове замовлення': 'New order',
    'Статус замовлення': 'Order status',
    'Обмін або повернення': 'Exchange or return',
    'Інше': 'Other',
    'Сайт': 'Website',
    'Банк отримувача:': 'Recipient\'s bank:',
    'Призначення платежу:': 'Payment reference:',
    'Обов\'язково скопіюйте призначення платежу': 'Be sure to copy the payment reference',
    'Оплата за товар': 'Payment for goods',
    'Оплата за текстильні вироби': 'Payment for textile goods',
    'Назва отримувача:': 'Recipient:',
    'ФОП Демо Ego Textile': 'Demo Ego Textile (sole proprietor)',
    'Код ЄДРПОУ:': 'Company code (EDRPOU):',
    'Рахунок отримувача:': 'Recipient\'s account:',
    'Реквізити для оплати': 'Payment details',
    'або карта ФОП': 'or the business card',
    'Оплата успішно проведена!': 'Payment successful!',
    'Дякуємо за замовлення!': 'Thank you for your order!',
    'Сталася якась помилка.': 'Something went wrong.',
    'Оплату здійснити не вдалося!': 'The payment failed!',
    'Повернутись до замовлення': 'Back to the order',
    'Відправлено на виробництво': 'Sent to production',
    'Замовлення № 091273': 'Order #091273',
    'Повернутись': 'Back',
    'Ім\'я:': 'First name:',
    'Прізвище:': 'Last name:',
    'По батькові:': 'Patronymic:',
    'Телефон замовника:': 'Customer\'s phone:',
    'Місто:': 'City:',
    'Детальна інформація': 'Details',
    'Введіть 4 останніх цифри телефону отримувача': 'Enter the last 4 digits of the recipient\'s phone',
    'Інформація клієнта': 'Customer information',
    'Товари в замовленні': 'Items in the order',
    'Способи оплати': 'Payment methods',
    'Увага!': 'Attention!',
    'Після успішної оплати в банківській системі': 'After a successful payment in the bank\'s system',
    'обов’язково поверніться назад на сайт, натиснувши кнопку "Повернутися на сайт"':
        'be sure to come back to the site with the "Return to the site" button',
    'Це необхідно для коректного підтвердження платежу та завершення оформлення замовлення.':
        'This is needed to confirm the payment and complete the order.',
    'Повідомити про оплату': 'Report a payment',
    'Я вже оплатив': 'I have already paid',
    'Відправити': 'Send',
    'Чек надіслано, очікуйте зарахування': 'Receipt sent, please wait for the payment to be credited',
    'Чек було відхилено менеджером, надішліть повторно або звяжіться з менеджером':
        'The manager declined the receipt – send it again or contact the manager',
    'Залишилося оплатити:': 'Left to pay:',
    'Вже оплачено:': 'Already paid:',
    ', платіж #': ', payment #',
    'Замовлення не знайдено, зверніться до вашого менеджера Ego-textile для уточнення інформації.':
        'Order not found – please contact your Ego Textile manager for details.',

    // ---- public product card (UserPage/Fabric)
    'Невідомий тип': 'Unknown type',
    'Вартість': 'Price',
    'Доступно': 'Available',
    'Доступно в компанії': 'Available from the company',

    // ---- "Copy all" order summary (utils/getOrderMessageText.js)
    'Дата замовлення:': 'Order date:',
    'Адреса доставки:': 'Delivery address:',
    'Список товарів:': 'Items:',
    'Кастомний комплект': 'Custom bedding set',
    'Коментар до замовлення:': 'Order comment:',
    'Ціна зі знижкою {{discount}} складає:': 'Price with a {{discount}} discount:',
    'Посилання на замовлення:': 'Order link:',

    // ---- messages of the mock backend (src/mocks)
    'Оголошена вартість повинна бути більше 0.': 'The declared value must be greater than 0.',
    'Спочатку оберіть відділення.': 'Choose a branch first.',
    'Вага перевищує допустиму для відділення ({{limit}} кг).': 'The weight exceeds the branch\'s limit ({{limit}} kg).',
    'Не вказана ціна в списку цін:': 'No price in the price list for:',
    'По замовленню вже є оплата.': 'The order already has a payment.',
    'Замовлення у виробництві.': 'The order is in production.',
    'Комплект у виробництві: змінити його не можна.': 'The set is in production and can\'t be changed.',
    'Комплект не знайдено.': 'Set not found.',
    'Залишок тканини дорівнює 0.': 'The fabric is out of stock.',
    'Комплект порожній.': 'The set is empty.',
    'Невірні цифри номера телефону.': 'Wrong phone digits.',
    'Завантажте PDF, JPG, PNG або GIF до 5 МБ.': 'Upload a PDF, JPG, PNG or GIF up to 5 MB.',
    'Для цього рахунку чек уже надіслано або він не потрібен.':
        'A receipt has already been sent for this bill, or it doesn\'t need one.',
    'Рахунок не можна оплатити онлайн.': 'This bill can\'t be paid online.',
    'Рахунок не знайдено.': 'Bill not found.',
    'Рахунок ще не оплачено.': 'The bill hasn\'t been paid yet.',
    'Введіть коректний номер телефону.': 'Enter a valid phone number.',
    'ТТН ще не створено.': 'The waybill hasn\'t been created yet.',
    'Це поле обов\'язкове.': 'This field is required.',
    'Введіть номер у форматі +380XXXXXXXXX.': 'Enter the number as +380XXXXXXXXX.',
    'Оберіть причину звернення.': 'Choose a reason.',
    'Оплачений рахунок не можна видалити.': 'A paid bill can\'t be deleted.',
    'Товар не знайдено.': 'Item not found.',
    'Ціну для цього товару не знайдено.': 'No price found for this item.',
    'Товар у виробництві.': 'The item is in production.',

    // ---- printable waybill (mock data/novaPoshta.js, row labels are runtime)
    'Експрес-накладна': 'Express waybill',
    'Демо-накладна: сформована в браузері, сервіс Нової Пошти не викликався.':
        'Demo waybill: made in the browser, the Nova Poshta service was not called.',
    'Відправник': 'Sender',
    'Отримувач': 'Recipient',
    'Телефон отримувача': 'Recipient\'s phone',
    'Вага, кг': 'Weight, kg',
    'Оголошена вартість, грн': 'Declared value, UAH',
    'Платник доставки': 'Delivery paid by',
    'Форма оплати': 'Payment form',
    'Готівкова': 'Cash',
    'Безготівкова': 'Cashless',
    'Зворотна доставка (наложений платіж), грн': 'Cash on delivery, UAH',
    'Орієнтовна вартість доставки, грн': 'Estimated delivery cost, UAH',

    // ---- visitor guide: login hint and ideas (ClientPage/Auth), page guides (Common/PageGuide); demo build
    'Що можна спробувати':
        'What to try',
    'Якщо комплект уже у виробництві в ERP, розгорніть його рядок – там номер виробничого замовлення та етап (крій, пошиття, пакування), наприклад у замовленні 4240.':
        'If a set is already in production in the ERP, open its row: it shows the production order number and stage (cutting, sewing, packing), e.g. in order 4240.',
    'Менеджер веде замовлення клієнта: товари, доставку й оплату.':
        "A manager handles a customer's order: products, delivery and payment.",
    'Спробуйте: створіть замовлення кнопкою "Замовлення +" і додайте в нього комплект – калькулятор порахує ціну.':
        'Try: create an order with "Order +" and add a bedding set to it – the calculator works out the price.',
    'Замовлення клієнтів: ваші, усі, нещодавно переглянуті й обрані.':
        'Customer orders: yours, all, recently viewed and favourites.',
    '"Замовлення +" – нове замовлення; далі його товари, доставка й оплата – на сторінках "Товари", "Доставка" і "Статус".':
        '"Order +" – a new order; its products, delivery and payment are then on the "Products", "Delivery" and "Status" pages.',
    'Пошук знаходить замовлення за клієнтом, телефоном, тканиною чи товаром.':
        'Search finds orders by customer, phone, fabric or product.',
    'Оплату й виробництво цих замовлень ведуть в ERP – їхній статус оновлюється тут.':
        'Payment and production of these orders are handled in the ERP – their status updates here.',
    'Замовлення: клієнт, джерело, терміновість і коментар.':
        'Order: customer, source, urgency and comment.',
    '"Парсер" заповнює дані клієнта з вставленого тексту повідомлення.':
        "\"Parser\" fills in the customer's details from a pasted message.",
    'Джерело визначає, за яким прайслистом рахуються товари замовлення.':
        "The source decides which price list the order's products are priced from.",
    'Товари замовлення: комплекти постільної білизни й товари зі складу.':
        "The order's products: bedding sets and stock items.",
    '"Додати комплект" відкриває калькулятор, "Додати товар зі складу" – готову продукцію.':
        '"Add a bedding set" opens the calculator, "Add a stock item" – finished goods.',
    'Калькулятор комплекту: тканина, розмір, варіація й опції – ціна рахується одразу.':
        'Bedding set calculator: fabric, size, variant and options – the price is worked out at once.',
    'Ціни беруться з прайслиста джерела замовлення, який задають в ERP.':
        "Prices come from the order source's price list, set in the ERP.",
    'Комплект можна розбити на компоненти й додати до нього нові.':
        'A set can be split into components, and new ones added to it.',
    'Збережений комплект з’являється на сторінці "Товари".':
        'A saved set appears on the "Products" page.',
    'Доставка Новою поштою: отримувач, місто, відділення й посилка.':
        'Nova Poshta delivery: recipient, city, branch and parcel.',
    '"Парсер" заповнює дані отримувача з вставленого тексту.':
        "\"Parser\" fills in the recipient's details from pasted text.",
    '"Створити ТТН" – накладна для замовлення; роздрукувати її можна на сторінці "Статус".':
        '"Create waybill" – a waybill for the order; it can be printed on the "Status" page.',
    'Статус замовлення й оплата: рахунки, квитанції клієнта, ТТН.':
        'Order status and payment: bills, customer receipts, waybill.',
    '"Новий рахунок" можна додати, коли замовлення "В обробці".':
        'A "New bill" can be added while the order is "Processing".',
    '"Посилання на замовлення" – сторінка для клієнта: там він бачить замовлення, оплачує його й надсилає квитанцію.':
        '"Order link" – a page for the customer: there they see the order, pay for it and send a receipt.',
    'Рахунки одразу видно в ERP: бухгалтер підтверджує оплату в "CRM платежі".':
        'Bills show up in the ERP at once: the accountant approves the payment on "CRM payments".',
    'Тканини: фото, склад і залишки.':
        'Fabrics: photos, composition and stock.',
    'Кнопка з оком – лише тканини в наявності.':
        'The eye button – only fabrics in stock.',
    'Посилання на картку тканини з комплектами можна скопіювати й надіслати клієнту.':
        "A link to a fabric's card with its bedding sets can be copied and sent to a customer.",
    'Продукція: готові товари зі складу, їх кольори, розміри й залишки.':
        'Stock items: finished goods, their colours, sizes and quantities.',
    'Категорії вгорі фільтрують товари, кнопка з оком – лише товари в наявності.':
        'The categories at the top filter the items, the eye button – only items in stock.',
    'Посилання на картку товару можна скопіювати й надіслати клієнту.':
        "A link to an item's card can be copied and sent to a customer.",

    // ---- AI assistant (src/assistant/): lookups the chat runs for the model
    '…і ще {{count}}': '…and {{count}} more',
    '№{{id}}': '#{{id}}',
    'У виробництві': 'In production',
    'Оплату ще не налаштовано': 'Payment not set up yet',
    'тип не вибрано': 'type not chosen',
    'квитанція клієнта чекає на перевірку': 'the customer\'s receipt awaits checking',
    'оплату підтверджено': 'payment confirmed',
    'квитанцію відхилено': 'receipt declined',
    '№{{id}} – Статус': '#{{id}} – Status',
    '№{{id}} – Товари': '#{{id}} – Products',
    '№{{id}} – Доставка': '#{{id}} – Delivery',
    '(підзамовлення до №{{id}})': '(suborder of #{{id}})',
    'Замовлень не знайдено': 'No orders found',
    'Знайдено {{count}}, показано {{shown}} найновіших': '{{count}} found, the {{shown}} newest shown',
    'Комплект {{name}}, тканина {{fabric}}': 'Bedding set {{name}}, fabric {{fabric}}',
    ', виробництво: {{stage}} (№{{id}})': ', production: {{stage}} (#{{id}})',
    'Замовлення №{{id}} від {{date}}, статус: {{status}}.': 'Order #{{id}} of {{date}}, status: {{status}}.',
    'Підзамовлення №{{id}} до замовлення №{{general}}, від {{date}}.': 'Suborder #{{id}} of order #{{general}}, of {{date}}.',
    'Клієнт: {{name}}, {{phone}}. Джерело: {{source}}. Менеджер: {{manager}}.':
        'Customer: {{name}}, {{phone}}. Source: {{source}}. Manager: {{manager}}.',
    'Оплата: {{status}}. Сума {{amount}}, знижка {{discount}}, до сплати {{final}}, оплачено {{paid}}.':
        'Payment: {{status}}. Total {{amount}}, discount {{discount}}, to pay {{final}}, paid {{paid}}.',
    'Оплата: {{status}}.': 'Payment: {{status}}.',
    'Термінове замовлення.': 'Urgent order.',
    'Рахунок №{{n}}: {{type}}, {{method}}, {{amount}} – {{status}}{{receipt}}.':
        'Bill #{{n}}: {{type}}, {{method}}, {{amount}} – {{status}}{{receipt}}.',
    'сума не вказана': 'no amount yet',
    'Рахунків ще немає.': 'No bills yet.',
    'Товар: {{line}}': 'Item: {{line}}',
    'У кошику немає товарів.': 'The cart is empty.',
    'Доставка Новою Поштою: ТТН {{ttn}}.': 'Nova Poshta delivery: waybill (TTN) {{ttn}}.',
    'Підзамовлення: {{line}}': 'Suborder: {{line}}',
    'Замовлення оплачено: товари, дані клієнта і рахунки не редагуються.':
        'The order is paid: its products, customer details and bills can\'t be edited.',
    'Поки статус оплати "Очікує оплати", товари, дані клієнта і рахунки не редагуються – щоб змінити, переведіть його в "В обробці" на сторінці "Статус".':
        'While the payment status is "Awaiting payment", the products, customer details and bills can\'t be edited – to change them, switch it to "Processing" on the Status page.',
    'Ціни для джерела {{source}}, тканина {{type}}:': 'Prices for the source {{source}}, fabric {{type}}:',
    'Стандартні ціни (без джерела), тканина {{type}}:': 'Standard prices (no source), fabric {{type}}:',
    'Тканин цього типу немає.': 'There are no fabrics of this type.',
    '{{size}}: комплектів немає': '{{size}}: no kits',
    'без ціни': 'no price',
    '5x7 і 7x7 у назві комплекту – розмір наволочок у ньому (Наволочка 5x7 або 7x7).':
        '5x7 and 7x7 in a kit name are its pillowcase size (Pillowcase 5x7 or 7x7).',
    'Опції та додаткові компоненти рахуються окремо; знижка – на сторінці "Статус".':
        'Options and extra components are priced separately; a discount is set on the Status page.',
    '{{size}}: {{quantity}} шт, {{price}}': '{{size}}: {{quantity}} pcs, {{price}}',
    'немає в наявності': 'out of stock',
    'Тканина {{name}} ({{type}}): {{length}} м': 'Fabric {{name}} ({{type}}): {{length}} m',
    'Тканини {{type}}: {{length}} м разом': '{{type}} fabrics: {{length}} m in all',
    'Нічого не знайдено': 'Nothing found',
    'є оплачений рахунок': 'it has a paid bill',
    'товар у виробництві': 'an item is in production',
    ' і ': ' and ',
    'Видалити замовлення не можна, бо {{reasons}}.': 'The order can\'t be deleted because {{reasons}}.',

    // ---- AI assistant: chat panel (src/assistant/shared/, same keys in the ERP) and the CRM wrapper
    'Помічник': 'Assistant',
    'Очистити розмову': 'Clear the conversation',
    'Привіт! Я відповідаю за даними цього демо і довідкою. Спробуйте:': 'Hi! I answer from this demo\'s data and its help. Try:',
    'Шукаю відповідь…': 'Looking for the answer…',
    'Ваше питання': 'Your question',
    'Ваше питання…': 'Your question…',
    'Надіслати': 'Send',
    'Відповідає безкоштовна модель Google Gemini. Усі дані в демо вигадані.': 'Answered by a free Google Gemini model. All data in the demo is fictional.',
    'Закрити помічника': 'Close the assistant',
    'Запитати помічника': 'Ask the assistant',
    'Забагато питань за годину – спробуйте трохи згодом.': 'Too many questions this hour – please try again a bit later.',
    'На сьогодні питання до помічника закінчились – спробуйте завтра.': 'The assistant has no questions left for today – please try again tomorrow.',
    'Помічник зараз перевантажений – спробуйте ще раз за хвилину.': 'The assistant is busy right now – please try again in a minute.',
    'Відповідь забрала забагато часу – спробуйте ще раз.': 'The answer took too long – please try again.',
    'Немає зв’язку з помічником – перевірте інтернет.': 'Can\'t reach the assistant – check your internet connection.',
    'Помічник зараз недоступний – спробуйте пізніше.': 'The assistant is unavailable right now – please try again later.',
    'Замовлення, ціни, склад і як працює CRM': 'Orders, prices, stock and how the CRM works',
    'Що із замовленням 4240?': 'What\'s going on with order 4240?',
    'Скільки коштує полуторний сатин для Інстаграму?': 'How much is a single satin kit for Instagram?',
    'Як додати рахунок?': 'How do I add a bill?',
};

export default en;
