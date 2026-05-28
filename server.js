import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = new Database('/app/data/app.db');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    author TEXT NOT NULL,
    image_url TEXT,
    views INTEGER DEFAULT 0,
    is_breaking INTEGER DEFAULT 0,
    is_featured INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL
  );
`);

// Seed categories
const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get();
if (catCount.c === 0) {
  const insertCat = db.prepare('INSERT INTO categories (name, slug, color) VALUES (?, ?, ?)');
  insertCat.run('Барлығы', 'all', '#0ea5e9');
  insertCat.run('Саясат', 'politics', '#ef4444');
  insertCat.run('Экономика', 'economics', '#f59e0b');
  insertCat.run('Қоғам', 'society', '#10b981');
  insertCat.run('Спорт', 'sports', '#8b5cf6');
  insertCat.run('Технология', 'tech', '#06b6d4');
  insertCat.run('Мәдениет', 'culture', '#ec4899');
  insertCat.run('Дүниежүзі', 'world', '#6366f1');
}

// Seed news
const newsCount = db.prepare('SELECT COUNT(*) as c FROM news').get();
if (newsCount.c === 0) {
  const insertNews = db.prepare(`
    INSERT INTO news (title, excerpt, content, category, author, image_url, views, is_breaking, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const newsData = [
    {
      title: 'Қазақстан мен Қытай арасындағы сауда айналымы жаңа рекордқа жетті',
      excerpt: 'Екі ел арасындағы сауда-экономикалық қатынастар жаңа белеске шықты. Биыл сауда айналымы 30 миллиард долларды асып түсті.',
      content: 'Қазақстан мен Қытай арасындағы сауда-экономикалық ынтымақтастық жаңа рекордтық деңгейге жетті. Екі ел арасындағы жылдық сауда айналымы 30 миллиард доллардан асып, өткен жылмен салыстырғанда 18%-ға өсті. Бұл туралы Сауда және интеграция министрлігі хабарлады. Негізгі экспорт тауарлары: мұнай, газ, металдар және астық. Импорт тауарлары: электроника, машина жасау өнімдері және тұтыну тауарлары.',
      category: 'Экономика',
      author: 'Асель Нұрланова',
      image_url: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&q=80',
      views: 15420,
      is_breaking: 1,
      is_featured: 1
    },
    {
      title: 'Президент Тоқаев жаңа инфрақұрылым жобаларын жариялады',
      excerpt: 'Мемлекет басшысы елдің инфрақұрылымын дамытуға арналған бірқатар ірі жобаларды іске қосу туралы жарлыққа қол қойды.',
      content: 'Қазақстан Республикасының Президенті Қасым-Жомарт Тоқаев елдің инфрақұрылымын дамытуға арналған жаңа ірі жобалардың іске қосылатынын жариялады. Жобалар шеңберінде республиканың барлық өңірлерінде жаңа жолдар, көпірлер және тоннельдер салынады. Жалпы инвестиция көлемі 5 триллион теңгеден асады деп жоспарлануда.',
      category: 'Саясат',
      author: 'Бекзат Сейітов',
      image_url: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80',
      views: 12800,
      is_breaking: 1,
      is_featured: 1
    },
    {
      title: 'Алматы метросы желісін кеңейту жоспарлануда',
      excerpt: 'Алматы қаласы метро желісін 2027 жылға дейін үш жаңа станциямен толықтыру жоспарын жариялады.',
      content: 'Алматы қаласы әкімдігі метрополитен желісін кеңейту жоспарын ресми түрде жариялады. Жаңа желі бойынша үш жаңа станция салынады: Сайран, Алатау және Достық. Жоба 2025 жылы басталып, 2027 жылы аяқталады деп күтілуде. Жаңа станциялар қаланың батыс және шығыс бөліктерін байланыстырады.',
      category: 'Қоғам',
      author: 'Динара Қасымова',
      image_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
      views: 9650,
      is_breaking: 0,
      is_featured: 1
    },
    {
      title: 'Қазақстан футбол командасы UEFA лигасында жеңіске жетті',
      excerpt: 'Ұлттық командамыз UEFA Ұлттар лигасының маңызды матчында қарсыластарын 3:1 есебімен жеңді.',
      content: 'Қазақстан ұлттық футбол командасы UEFA Ұлттар лигасының кезекті туріндегі маңызды матчта қарсыласын 3:1 есебімен жеңді. Голдарды Зайнутдинов, Тұрысбеков және Бесаев соқты. Бұл жеңіс командамызды топ кестесінде екінші орынға шығарды.',
      category: 'Спорт',
      author: 'Руслан Омаров',
      image_url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
      views: 22100,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Қазақстанда жасанды интеллект орталығы ашылды',
      excerpt: 'Астана қаласында Орталық Азиядағы ең ірі жасанды интеллект зерттеу орталығы өз жұмысын бастады.',
      content: 'Астана қаласында Орталық Азиядағы ең ірі жасанды интеллект зерттеу орталығы ресми түрде ашылды. Орталықта 500-ден астам ғалым мен инженер жұмыс істейді. Негізгі зерттеу бағыттары: машиналық оқыту, компьютерлік көру және табиғи тіл өңдеу. Орталық халықаралық компаниялармен ынтымақтастықта жұмыс істейді.',
      category: 'Технология',
      author: 'Айдар Жақсыбеков',
      image_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
      views: 18500,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Халықаралық мәдени фестиваль Алматыда өтеді',
      excerpt: '20-дан астам елдің өкілдері қатысатын халықаралық мәдени фестиваль Алматыда өтеді.',
      content: 'Алматы қаласы биыл халықаралық мәдени фестивальге ие болады. Іс-шараға 20-дан астам елдің өнерпаздары, музыканттары және танцшылары қатысады. Фестиваль үш күн бойы өтіп, қаланың орталық алаңдарында ашық аспан астында концерттер мен көрмелер ұйымдастырылады.',
      category: 'Мәдениет',
      author: 'Гүлмира Сатыбалдиева',
      image_url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
      views: 7320,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'БҰҰ Қазақстанның бастамасын мақұлдады',
      excerpt: 'Қазақстанның ядролық қарусыздану саласындағы бастамасы БҰҰ Бас Ассамблеясында мақұлданды.',
      content: 'Қазақстанның ядролық қарусыздану және ядролық таралмау саласындағы жаңа бастамасы БҰҰ Бас Ассамблеясының мәжілісінде кең қолдауға ие болды. Резолюцияны 150-ден астам мемлекет қолдады. Қазақстан ядролық қаруды тастаған бірінші ел ретінде осы мәселеде белсенді позиция ұстануда.',
      category: 'Дүниежүзі',
      author: 'Нұрсұлтан Әбенов',
      image_url: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=800&q=80',
      views: 11200,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Қазақстанда жаңа жұмыс орындары ашылды',
      excerpt: 'Биылғы жылдың бірінші тоқсанында 120 мың жаңа жұмыс орны ашылды деп хабарланды.',
      content: 'Еңбек және халықты әлеуметтік қорғау министрлігінің мәліметіне сәйкес, биылғы жылдың бірінші тоқсанында елімізде 120 мыңнан астам жаңа жұмыс орны ашылды. Жұмыс орындарының басым бөлігі өнеркәсіп, ауыл шаруашылығы және қызмет көрсету секторларында ашылды. Жұмыссыздық деңгейі 4,7%-ға дейін төмендеді.',
      category: 'Экономика',
      author: 'Зарина Бекова',
      image_url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&q=80',
      views: 8900,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Қазақстан боксшысы әлем чемпионы атанды',
      excerpt: 'Жас боксшымыз Алибек Мұратов Стамбулда өткен Дүниежүзілік бокс чемпионатында алтын медаль жеңіп алды.',
      content: 'Қазақстандық боксшы Алибек Мұратов Стамбул қаласында өткен Дүниежүзілік бокс чемпионатының финалдық кезеңінде жеңіске жетіп, алтын медаль иеленді. 75 кг салмақ санатында өткен финалда ол Украина өкілін нокаутпен жеңді. Бұл жас боксшының кәсіби мансабындағы алғашқы дүниежүзілік атағы.',
      category: 'Спорт',
      author: 'Ерлан Досов',
      image_url: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=800&q=80',
      views: 31400,
      is_breaking: 1,
      is_featured: 0
    },
    {
      title: 'Астанада жаңа технопарк ашылды',
      excerpt: 'Astana Tech Hub — стартаптарды және IT-кәсіпкерлерді қолдауға арналған жаңа инновациялық кеңістік.',
      content: 'Астана қаласының орталығында Astana Tech Hub атты жаңа технопарк ашылды. 10 000 шаршы метрлік кеңістік стартаптарға, IT-компанияларға және инновациялық жобаларға арналған. Технопарк резиденттеріне салықтық жеңілдіктер, менторлық қолдау және халықаралық инвесторлармен кездесу мүмкіндіктері ұсынылады.',
      category: 'Технология',
      author: 'Тімур Сейтқали',
      image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
      views: 14700,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Алматыда жаңа мектептер салынады',
      excerpt: 'Алматы қаласы 2025 жылы 15 жаңа мектеп салуды жоспарлап отыр, бұл 12 000 оқушыға орын береді.',
      content: 'Алматы қаласының білім беру департаменті 2025 жылы 15 жаңа мектеп ғимаратын іске қосу жоспарын жариялады. Барлық мектептер заманауи жабдықтармен, спорт залдарымен және зертханалармен жарақталады. Жаңа мектептер қаланың тығыз тұрғылықты аудандарындағы оқушылар санының өсуін қамтамасыз ету мақсатында салынады.',
      category: 'Қоғам',
      author: 'Малика Жүнісова',
      image_url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80',
      views: 6500,
      is_breaking: 0,
      is_featured: 0
    },
    {
      title: 'Қазақстан туризм саласында жаңа рекорд орнатты',
      excerpt: 'Биылғы жылы елге келген туристер саны 10 миллионнан асты — бұл тарихтағы ең жоғары көрсеткіш.',
      content: 'Қазақстанның туризм және спорт министрлігі биылғы жылы елге келген шетелдік туристер санының 10 миллионнан асқанын жариялады. Бұл өткен жылмен салыстырғанда 25%-ға артуды білдіреді. Ең белсенді туристер Ресей, Қытай, Германия және Түркиядан келді. Туризмнен түскен кіріс 3 миллиард долларға жетті.',
      category: 'Экономика',
      author: 'Санжар Нұрмағамбетов',
      image_url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
      views: 9800,
      is_breaking: 0,
      is_featured: 0
    }
  ];

  newsData.forEach(n => {
    insertNews.run(n.title, n.excerpt, n.content, n.category, n.author, n.image_url, n.views, n.is_breaking, n.is_featured);
  });
}

// GET all news
app.get('/api/news', (req, res) => {
  const { category, featured, breaking } = req.query;
  let query = 'SELECT * FROM news WHERE 1=1';
  const params = [];

  if (category && category !== 'all' && category !== 'Барлығы') {
    query += ' AND category = ?';
    params.push(category);
  }
  if (featured === 'true') {
    query += ' AND is_featured = 1';
  }
  if (breaking === 'true') {
    query += ' AND is_breaking = 1';
  }
  query += ' ORDER BY created_at DESC';

  const news = db.prepare(query).all(...params);
  res.json(news);
});

// GET single news
app.get('/api/news/:id', (req, res) => {
  const news = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id);
  if (!news) return res.status(404).json({ error: 'Not found' });

  // Increment views
  db.prepare('UPDATE news SET views = views + 1 WHERE id = ?').run(req.params.id);
  res.json({ ...news, views: news.views + 1 });
});

// GET categories
app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories').all();
  res.json(categories);
});

// GET stats
app.get('/api/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as c FROM news').get().c;
  const breaking = db.prepare('SELECT COUNT(*) as c FROM news WHERE is_breaking = 1').get().c;
  const totalViews = db.prepare('SELECT SUM(views) as s FROM news').get().s || 0;
  res.json({ total, breaking, totalViews });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
