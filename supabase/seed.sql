-- ============================================================================
-- Bilingual Newspaper Web App — Seed Data (Categories + 16 Sample Articles)
-- Run this after supabase/schema.sql in your Supabase SQL Editor.
-- ============================================================================

-- 1. CORE BILINGUAL CATEGORIES
insert into public.categories (slug, name_bn, name_en, display_order, show_in_nav)
values
  ('national', 'জাতীয়', 'National', 1, true),
  ('politics', 'রাজনীতি', 'Politics', 2, true),
  ('international', 'আন্তর্জাতিক', 'International', 3, true),
  ('economy', 'অর্থনীতি', 'Economy', 4, true),
  ('country', 'সারাদেশ', 'Country', 5, true),
  ('sports', 'খেলা', 'Sports', 6, true),
  ('entertainment', 'বিনোদন', 'Entertainment', 7, true),
  ('tech', 'তথ্যপ্রযুক্তি', 'Tech', 8, true),
  ('education', 'শিক্ষা', 'Education', 9, true),
  ('opinion', 'মতামত', 'Opinion', 10, true)
on conflict (slug) do update
set name_bn = excluded.name_bn,
    name_en = excluded.name_en,
    display_order = excluded.display_order,
    show_in_nav = excluded.show_in_nav;

-- 2. SAMPLE ARTICLES (9 Bangla + 7 English across all categories)
insert into public.articles (
  slug, language, shoulder, title, excerpt, content,
  cover_image_url, cover_image_caption, category_id,
  author_name, tags, status, is_lead, is_featured, is_breaking,
  video_url, view_count, published_at
)
values
  -- 1. LEAD STORY (Bangla — National)
  (
    'dhaka-metro-rail-new-corridor-approval',
    'bn',
    'রাজধানীর গণপরিবহন',
    'ঢাকা মেট্রোরেলের নতুন করিডোর সম্প্রসারণে বড় বিনিয়োগ অনুমোদন, কমবে যানজট',
    'রাজধানীর পূর্ব-পশ্চিম সংযোগ জোরদারে নতুন মেট্রোরেল করিডোরের চূড়ান্ত নকশা অনুমোদন করেছে সরকার। প্রকল্পটি সম্পন্ন হলে প্রতিদিন আরও ৬ লাখ যাত্রী দ্রুত ও নিরাপদ যাতায়াতের সুবিধা পাবেন।',
    '<p>রাজধানী ঢাকার দীর্ঘদিনের যানজট নিরসনে গণপরিবহন ব্যবস্থাকে আরও আধুনিক করতে মেট্রোরেলের নতুন করিডোর সম্প্রসারণ প্রকল্পে বড় অঙ্কের বিনিয়োগ অনুমোদন দেওয়া হয়েছে। আজ সচিবালয়ে অনুষ্ঠিত এক উচ্চপর্যায়ের বৈঠকে প্রকল্পের কারিগরি ও আর্থিক কাঠামো চূড়ান্ত করা হয়।</p><h2>কোন কোন এলাকা যুক্ত হচ্ছে</h2><p>নতুন এই রুটে গাবতলী থেকে শুরু হয়ে মিরপুর, কচুক্ষেত, বনানী ও গুলশান হয়ে দাশেরকান্দি পর্যন্ত পাতাল ও উড়ালপথের সমন্বয়ে ১৪টি স্টেশন নির্মাণ করা হবে। এর ফলে রাজধানীর ব্যস্ততম বাণিজ্যিক ও আবাসিক এলাকাগুলোর মধ্যে সরাসরি দ্রুতগতির যোগাযোগ স্থাপিত হবে।</p><blockquote>“এই করিডোর চালু হলে রাজধানীর সড়কে ব্যক্তিগত গাড়ির চাপ উল্লেখযোগ্যভাবে কমবে এবং কর্মঘণ্টা সাশ্রয় হবে।” — প্রকল্প পরিচালক, ডিএমটিসিএল</blockquote><p>পরিকল্পনা অনুযায়ী, আগামী বছরের প্রথম প্রান্তিকে ভূমি অধিগ্রহণ ও প্রাথমিক নির্মাণকাজ শুরু হবে। পরিবেশবান্ধব ও সাশ্রয়ী নকশা নিশ্চিত করতে আন্তর্জাতিক পরামর্শক প্রতিষ্ঠানের সঙ্গে সমন্বয় করা হচ্ছে।</p>',
    'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=80',
    'ঢাকার ব্যস্ত নগর পরিবহন ও আধুনিক অবকাঠামোর প্রতীকী দৃশ্য। ছবি: সংগৃহীত',
    (select id from public.categories where slug = 'national'),
    'নিজস্ব প্রতিবেদক, ঢাকা',
    array['মেট্রোরেল', 'ঢাকা', 'গণপরিবহন', 'উন্নয়ন'],
    'published',
    true,
    true,
    true,
    null,
    4820,
    now() - interval '25 minutes'
  ),

  -- 2. FEATURED / BREAKING (English — Economy)
  (
    'bangladesh-exports-rebound-strong-q4-growth',
    'en',
    'Trade & Industry',
    'Bangladesh exports rebound with 11.4% growth as apparel and IT orders surge',
    'Export earnings crossed $4.8 billion last month, driven by European retail restocking, diversified leather goods, and steady software service shipments.',
    '<p>Bangladesh''s export sector posted an encouraging 11.4 percent year-on-year expansion last month, signaling renewed resilience across readymade garments, footwear, and digital services.</p><h2>Key Drivers Behind the Rebound</h2><p>Industry leaders credit improved port turnaround times at Chattogram, stable energy allocation for industrial zones, and stronger compliance certifications for green factories.</p><ul><li>Apparel shipments rose 10.8% across EU and North American markets.</li><li>IT and software exports grew 16.2% quarter-on-quarter.</li><li>Agro-processing and light engineering posted double-digit gains.</li></ul><blockquote>"Buyers are consolidating orders with compliant, sustainable suppliers—and our LEED-certified mills are capturing that demand," said a senior trade analyst in Dhaka.</blockquote><p>Economists noted that sustaining this momentum will depend on streamlining customs automation and maintaining competitive exchange rates through the fiscal year.</p>',
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
    'Dhaka commercial district skyline during morning trading hours. Photo: Unsplash',
    (select id from public.categories where slug = 'economy'),
    'Business Desk',
    array['Economy', 'Exports', 'RMG', 'Bangladesh'],
    'published',
    false,
    true,
    true,
    null,
    3640,
    now() - interval '1 hour'
  ),

  -- 3. FEATURED (Bangla — Politics)
  (
    'parliamentary-committee-reform-dialogue-consensus',
    'bn',
    'জাতীয় সংলাপ',
    'নির্বাচনী ব্যবস্থা ও প্রাতিষ্ঠানিক সংস্কারে সর্বদলীয় বৈঠকে নতুন প্রস্তাবনা',
    'সুশাসন ও স্বচ্ছতা নিশ্চিত করতে সংসদীয় স্থায়ী কমিটিগুলোর ক্ষমতা বৃদ্ধি এবং স্থানীয় সরকার শক্তিশালী করার বিষয়ে একাধিক গুরুত্বপূর্ণ প্রস্তাব উঠে এসেছে।',
    '<p>রাষ্ট্রীয় প্রতিষ্ঠানগুলোর জবাবদিহি বাড়াতে এবং গণতান্ত্রিক চর্চা আরও সুসংহত করতে রাজধানীর একটি সম্মেলন কেন্দ্রে অনুষ্ঠিত সংলাপে রাজনৈতিক দল ও নাগরিক সমাজের প্রতিনিধিরা অংশ নেন।</p><p>বৈঠকে অংশগ্রহণকারীরা সংসদীয় কমিটিগুলোতে বিরোধী দলের কার্যকর ভূমিকা, স্বাধীন নির্বাচন কমিশন সচিবালয় এবং তথ্য অধিকার আইনের সহজ প্রয়োগের ওপর জোর দেন।</p><blockquote>“দীর্ঘমেয়াদি স্থিতিশীলতার জন্য প্রাতিষ্ঠানিক সংস্কারের কোনো বিকল্প নেই।”</blockquote><p>আগামী সপ্তাহে খসড়া সুপারিশমালা চূড়ান্ত করে সংশ্লিষ্ট কমিশনের কাছে জমা দেওয়া হবে বলে আয়োজকেরা জানিয়েছেন।</p>',
    'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
    'রাজনৈতিক সংলাপ ও নীতিনির্ধারণী বৈঠকের প্রতীকী ছবি।',
    (select id from public.categories where slug = 'politics'),
    'জ্যেষ্ঠ প্রতিবেদক',
    array['রাজনীতি', 'সংস্কার', 'সংলাপ'],
    'published',
    false,
    true,
    true,
    null,
    2950,
    now() - interval '2 hours'
  ),

  -- 4. FEATURED (Bangla — Sports + Video)
  (
    'tigers-clinch-thrilling-odi-series-mirpur',
    'bn',
    'ক্রিকেট',
    'মিরপুরে রোমাঞ্চকর লড়াইয়ে সিরিজ নিশ্চিত করল বাংলাদেশ, ম্যাচসেরা তাসকিন',
    'শেষ ওভারের নাটকীয়তায় স্নায়ুচাপ ধরে রেখে সফরকারীদের ১২ রানে হারিয়ে এক ম্যাচ হাতে রেখেই ওয়ানডে সিরিজ জিতে নিয়েছে টাইগাররা।',
    '<p>শেরেবাংলা জাতীয় ক্রিকেট স্টেডিয়ামে দর্শকঠাসা গ্যালারির সামনে দুর্দান্ত বোলিং প্রদর্শনীতে সিরিজ নিজেদের করে নিল বাংলাদেশ। প্রথমে ব্যাট করে নির্ধারিত ৫০ ওভারে ২৮৪ রানের চ্যালেঞ্জিং সংগ্রহ গড়ে স্বাগতিকেরা।</p><h2>ডেথ ওভারে দুর্দান্ত বোলিং</h2><p>জবাবে ব্যাট করতে নেমে সফরকারীরা ভালো শুরু করলেও মিডল ওভারে স্পিনারদের নিয়ন্ত্রিত বোলিংয়ে চাপে পড়ে। শেষ পাঁচ ওভারে তাসকিন আহমেদ ও মুস্তাফিজুর রহমানের নিখুঁত ইয়র্কারে ম্যাচ ঘুরে যায় বাংলাদেশের অনুকূলে।</p><p>ম্যাচ শেষে অধিনায়ক বলেন, “দলের সবাই দায়িত্ব নিয়ে খেলেছে। এই জয় আসন্ন আন্তর্জাতিক টুর্নামেন্টের আগে বড় আত্মবিশ্বাস দেবে।”</p>',
    'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
    'মিরপুর স্টেডিয়ামে জয়ের পর উল্লাসিত ক্রিকেট দর্শকেরা।',
    (select id from public.categories where slug = 'sports'),
    'ক্রীড়া প্রতিবেদক',
    array['ক্রিকেট', 'বাংলাদেশ', 'মিরপুর', 'সিরিজ জয়'],
    'published',
    false,
    true,
    true,
    'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    5410,
    now() - interval '3 hours'
  ),

  -- 5. FEATURED (English — International)
  (
    'global-climate-summit-green-financing-pledge',
    'en',
    'Global Affairs',
    'Climate summit nations commit $15B adaptation fund for deltaic coastal regions',
    'Developing coastal economies including Bangladesh welcome the new concessional financing framework aimed at flood resilience and renewable microgrids.',
    '<p>Negotiators at the annual climate finance ministerial have finalized a $15 billion adaptation facility tailored specifically for low-lying deltaic nations facing rising sea levels and extreme monsoon variability.</p><p>Under the accord, at least 60 percent of disbursements will be delivered as direct grants rather than debt-heavy loans, prioritizing embankment reinforcement, salinity-tolerant agriculture, and solar-powered community water plants.</p><p>South Asian delegates hailed the agreement as an important milestone while calling for faster disbursement timelines before the next cyclone season.</p>',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    'Global climate resilience initiatives focus on vulnerable coastal belts.',
    (select id from public.categories where slug = 'international'),
    'International Desk',
    array['Climate', 'Diplomacy', 'Global', 'Adaptation'],
    'published',
    false,
    true,
    false,
    null,
    2180,
    now() - interval '4 hours'
  ),

  -- 6. FEATURED (Bangla — Tech + Video)
  (
    'local-ai-startups-bangla-voice-assistant-breakthrough',
    'bn',
    'প্রযুক্তি ও উদ্ভাবন',
    'বাংলা ভাষায় নির্ভুল ভয়েস এআই তৈরি করে আন্তর্জাতিক পুরস্কার জিতল ঢাকার তরুণ দল',
    'আঞ্চলিক উচ্চারণ বুঝতে সক্ষম বাংলা স্পিচ-টু-টেক্সট ও ভয়েস অ্যাসিস্ট্যান্ট মডেল উদ্ভাবন করে এশিয়া-প্যাসিফিক ইনোভেশন অ্যাওয়ার্ড অর্জন করেছে দেশের একটি স্টার্টআপ।',
    '<p>কৃত্রিম বুদ্ধিমত্তা গবেষণায় নতুন মাইলফলক স্পর্শ করেছে ঢাকার একদল তরুণ প্রকৌশলী। তাঁদের তৈরি ওপেন-সোর্স বাংলা ভয়েস মডেলটি প্রমিত বাংলার পাশাপাশি চট্টগ্রাম, সিলেট ও রাজশাহী অঞ্চলের কথ্য উচ্চারণও নির্ভুলভাবে শনাক্ত করতে পারে।</p><p>উদ্যোক্তারা জানান, কৃষি পরামর্শ, টেলিমেডিসিন এবং প্রান্তিক জনগোষ্ঠীর জন্য ডিজিটাল নাগরিক সেবায় এই প্রযুক্তি ব্যাপক ভূমিকা রাখবে।</p>',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    'তরুণ প্রযুক্তিবিদদের কৃত্রিম বুদ্ধিমত্তা গবেষণাগার।',
    (select id from public.categories where slug = 'tech'),
    'প্রযুক্তি ডেস্ক',
    array['কৃত্রিম বুদ্ধিমত্তা', 'স্টার্টআপ', 'বাংলা এআই'],
    'published',
    false,
    true,
    false,
    'https://www.youtube.com/watch?v=ysz5S6PUM-U',
    3190,
    now() - interval '5 hours'
  ),

  -- 7. (Bangla — Country / Districts)
  (
    'sylhet-haor-bumper-boro-harvest-farmers-joy',
    'bn',
    'কৃষি ও জনপদ',
    'হাওরাঞ্চলে বোরো ধানের বাম্পার ফলন, আগাম ফসল ঘরে তুলতে ব্যস্ত কৃষকেরা',
    'অনুকূল আবহাওয়া ও সময়মতো সেচ সুবিধার কারণে সুনামগঞ্জ ও কিশোরগঞ্জের বিস্তীর্ণ হাওরে এবার লক্ষ্যমাত্রার চেয়ে বেশি ধান উৎপাদন হয়েছে।',
    '<p>সুনামগঞ্জ, হবিগঞ্জ ও নেত্রকোনার বিস্তীর্ণ হাওরজুড়ে এখন সোনালি ধানের সমারোহ। ভোর থেকে সন্ধ্যা পর্যন্ত কম্বাইন হারভেস্টার ও শ্রমিকদের সহায়তায় ফসল কাটা ও মাড়াইয়ে ব্যস্ত সময় পার করছেন কৃষকেরা।</p><p>জেলা কৃষি সম্প্রসারণ অধিদপ্তর জানিয়েছে, পাহাড়ি ঢলের আগেই প্রায় ৭৫ শতাংশ ধান কাটা সম্পন্ন হয়েছে। ন্যায্যমূল্য নিশ্চিত করতে সরকারি খাদ্যগুদামে সরাসরি কৃষকদের কাছ থেকে ধান সংগ্রহ কার্যক্রম শুরু হয়েছে।</p>',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    'হাওরাঞ্চলের সবুজ ও সোনালি ফসলের মাঠ।',
    (select id from public.categories where slug = 'country'),
    'সিলেট প্রতিনিধি',
    array['হাওর', 'কৃষি', 'বোরো ধান', 'সারাদেশ'],
    'published',
    false,
    false,
    false,
    null,
    1870,
    now() - interval '6 hours'
  ),

  -- 8. (English — Tech)
  (
    'submarine-cable-third-link-boosts-bandwidth-capacity',
    'en',
    'Digital Infrastructure',
    'Third submarine cable landing station nears completion to triple national bandwidth',
    'Once operational in Cox''s Bazar, the high-capacity fiber link will lower latency for fintech platforms, cloud data centers, and remote engineering teams.',
    '<p>Bangladesh''s digital backbone is set for a major upgrade as civil works and marine cable laying for the country''s third international submarine cable consortium enter their final testing phase.</p><p>Telecom engineers report that the new landing station will add over 13 terabits per second of redundant capacity, significantly reducing outages and improving routing speeds to Singapore and European internet exchanges.</p>',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    'High-capacity fiber optic data center infrastructure.',
    (select id from public.categories where slug = 'tech'),
    'Tech Correspondent',
    array['Telecom', 'Internet', 'Submarine Cable', 'Tech'],
    'published',
    false,
    false,
    true,
    null,
    2410,
    now() - interval '7 hours'
  ),

  -- 9. (Bangla — Entertainment + Video)
  (
    'dhaka-international-film-festival-local-cinema-acclaim',
    'bn',
    'চলচ্চিত্র ও সংস্কৃতি',
    'আন্তর্জাতিক চলচ্চিত্র উৎসবে প্রশংসিত বাংলাদেশের নতুন প্রজন্মের নির্মাতারা',
    'নান্দনিক গল্প ও আধুনিক সিনেমাটোগ্রাফির জন্য দক্ষিণ এশীয় প্রতিযোগিতা বিভাগে সেরা দর্শক পুরস্কার অর্জন করেছে ঢাকার স্বাধীন চলচ্চিত্র।',
    '<p>তরুণ নির্মাতাদের সৃজনশীল গল্প বলার ধরন আন্তর্জাতিক অঙ্গনে বাংলাদেশের চলচ্চিত্রকে নতুন উচ্চতায় নিয়ে যাচ্ছে। উৎসবের সমাপনী সন্ধ্যায় বিচারকমণ্ডলী বাংলাদেশের ছবিটির শব্দ পরিকল্পনা ও অভিনয়ের ভূয়সী প্রশংসা করেন।</p><p>নির্মাতা বলেন, “আমাদের মাটির গল্প সততার সঙ্গে তুলে ধরতে পারলে তা বিশ্বের যেকোনো প্রান্তের দর্শকের হৃদয় ছুঁয়ে যায়।”</p>',
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
    'আন্তর্জাতিক চলচ্চিত্র উৎসবের প্রদর্শনী।',
    (select id from public.categories where slug = 'entertainment'),
    'বিনোদন প্রতিবেদক',
    array['চলচ্চিত্র', 'বিনোদন', 'সংস্কৃতি'],
    'published',
    false,
    false,
    false,
    'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    2760,
    now() - interval '8 hours'
  ),

  -- 10. (Bangla — Economy)
  (
    'remittance-inflow-crosses-record-mark-digital-channels',
    'bn',
    'ব্যাংক ও অর্থনীতি',
    'বৈধ পথে প্রবাসী আয় বৃদ্ধিতে রিজার্ভে স্বস্তি, জনপ্রিয় হচ্ছে ডিজিটাল রেমিট্যান্স',
    'মোবাইল ফিন্যান্সিয়াল সার্ভিস ও তাৎক্ষণিক ব্যাংকিং সুবিধার কারণে চলতি মাসে প্রবাসী আয় উল্লেখযোগ্য হারে বেড়েছে।',
    '<p>ব্যাংকিং চ্যানেলে বাজারভিত্তিক বিনিময় হার এবং সহজ ডিজিটাল লেনদেনের সুযোগ তৈরি হওয়ায় প্রবাসী বাংলাদেশিরা বৈধ পথে অর্থ পাঠাতে আরও আগ্রহী হয়েছেন। কেন্দ্রীয় ব্যাংকের সর্বশেষ পরিসংখ্যানে দেখা গেছে, প্রথম তিন সপ্তাহেই রেমিট্যান্স প্রবাহ আগের বছরের একই সময়ের তুলনায় ১৮ শতাংশ বেশি।</p><p>অর্থনীতিবিদেরা মনে করেন, এই ধারাবাহিকতা বজায় থাকলে আমদানি ব্যয় মেটানো ও বৈদেশিক মুদ্রার রিজার্ভ স্থিতিশীল রাখা সহজ হবে।</p>',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
    'আর্থিক ও ব্যাংকিং খাতের প্রতীকী চিত্র।',
    (select id from public.categories where slug = 'economy'),
    'অর্থনীতি ডেস্ক',
    array['রেমিট্যান্স', 'অর্থনীতি', 'ব্যাংকিং'],
    'published',
    false,
    false,
    false,
    null,
    3110,
    now() - interval '10 hours'
  ),

  -- 11. (English — Education)
  (
    'public-universities-launch-interdisciplinary-research-hubs',
    'en',
    'Higher Education',
    'Public universities launch joint climate, robotics, and public health research hubs',
    'Six leading universities signed a consortium charter to share laboratory equipment, open-access journals, and postgraduate fellowships.',
    '<p>In a landmark move to elevate academic output, six major public universities across Dhaka, Rajshahi, Chattogram, and Khulna have inaugurated a shared interdisciplinary research consortium.</p><p>The initiative eliminates redundant equipment costs by allowing graduate researchers to book high-performance computing clusters and biotechnology labs across partner campuses through a unified digital portal.</p>',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
    'University scholars collaborating on applied science research.',
    (select id from public.categories where slug = 'education'),
    'Education Desk',
    array['Education', 'Universities', 'Research'],
    'published',
    false,
    false,
    false,
    null,
    1520,
    now() - interval '12 hours'
  ),

  -- 12. (Bangla — Education)
  (
    'secondary-schools-coding-science-lab-expansion',
    'bn',
    'শিক্ষা ও ভবিষ্যৎ',
    'উপজেলা পর্যায়ের আরও ৫০০ মাধ্যমিক বিদ্যালয়ে আধুনিক বিজ্ঞান ও কোডিং ল্যাব',
    'শিক্ষার্থীদের হাতে-কলমে বিজ্ঞান ও প্রোগ্রামিং শেখাতে নতুন শিক্ষাবর্ষ থেকেই আধুনিক কম্পিউটার ও রোবোটিকস ল্যাব চালু হচ্ছে।',
    '<p>শহর ও গ্রামের শিক্ষার বৈষম্য কমিয়ে আনতে উপজেলা পর্যায়ের ৫০০টি মাধ্যমিক বিদ্যালয়ে আধুনিক বিজ্ঞান ও প্রোগ্রামিং ল্যাব স্থাপনের কাজ শেষ পর্যায়ে রয়েছে। প্রতিটি ল্যাবে উচ্চগতির ইন্টারনেট, কম্পিউটার এবং মৌলিক ইলেকট্রনিকস কিট সরবরাহ করা হয়েছে।</p><p>শিক্ষা মন্ত্রণালয় জানিয়েছে, সংশ্লিষ্ট বিদ্যালয়গুলোর শিক্ষকদের জন্য ইতিমধ্যে বিশেষ প্রশিক্ষণ কর্মশালা সম্পন্ন হয়েছে।</p>',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
    'বিদ্যালয়ের বিজ্ঞান ও প্রযুক্তি শিক্ষাক্রম।',
    (select id from public.categories where slug = 'education'),
    'শিক্ষা প্রতিবেদক',
    array['শিক্ষা', 'কোডিং', 'বিজ্ঞান ল্যাব'],
    'published',
    false,
    false,
    false,
    null,
    1940,
    now() - interval '14 hours'
  ),

  -- 13. (English — Opinion)
  (
    'editorial-reimagining-walkable-green-dhaka',
    'en',
    'Editorial & Analysis',
    'Reimagining Dhaka: Why walkable neighborhoods and canals must lead urban planning',
    'Concrete flyovers alone cannot solve congestion; reclaiming shaded footpaths, neighborhood parks, and interconnected waterways offers a humane blueprint.',
    '<p>Every monsoon and every peak summer afternoon reminds Dhaka''s twenty million residents of a fundamental urban truth: a megacity cannot thrive on asphalt alone.</p><p>Reclaiming encroached khals (canals) does more than prevent waterlogging—it restores natural cooling corridors and creates green pedestrian spines connecting residential wards to transit hubs.</p><blockquote>"Great cities are measured not by how fast cars move through them, but by how safely a child or senior citizen can walk to a park, school, or bus stop."</blockquote><p>As Dhaka invests in mass rapid transit, pairing every station with safe sidewalks, cycling lanes, and tree canopy will multiply the return on public investment for decades to come.</p>',
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80',
    'Urban planning and green public spaces are essential for livable cities.',
    (select id from public.categories where slug = 'opinion'),
    'Editorial Board',
    array['Opinion', 'Urban Planning', 'Dhaka', 'Environment'],
    'published',
    false,
    false,
    false,
    null,
    2290,
    now() - interval '18 hours'
  ),

  -- 14. (Bangla — Opinion)
  (
    'opinion-river-conservation-and-blue-economy',
    'bn',
    'উপসম্পাদকীয়',
    'নদী বাঁচলে বাঁচবে দেশ: টেকসই জলসম্পদ ব্যবস্থাপনায় আমাদের করণীয়',
    'নদীমাতৃক বাংলাদেশের কৃষি, জীববৈচিত্র্য ও অর্থনীতির প্রাণশক্তি টিকিয়ে রাখতে নদী দখলমুক্ত করা এবং দূষণ রোধে সমন্বিত মহাপরিকল্পনা জরুরি।',
    '<p>বাংলাদেশের ইতিহাস, সংস্কৃতি ও অর্থনীতি অঙ্গাঙ্গিভাবে নদীর সঙ্গে জড়িত। অথচ অপরিকল্পিত শিল্পায়ন ও দখলের ফলে অনেক শাখানদী আজ অস্তিত্ব সংকটে।</p><p>বিশেষজ্ঞরা বহুদিন ধরেই বলছেন, শিল্পকারখানায় কার্যকর ইটিপি (বর্জ্য পরিশোধনাগার) বাধ্যতামূলক করা, নিয়মিত বিজ্ঞানসম্মত খনন এবং স্থানীয় জনগণকে সম্পৃক্ত করে নদী সুরক্ষা কমিটি গঠন করলে সুফল পাওয়া সম্ভব।</p>',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    'বাংলাদেশের প্রকৃতি ও নদী অববাহিকার প্রতীকী ছবি।',
    (select id from public.categories where slug = 'opinion'),
    'ড. মাহবুবুর রহমান',
    array['মতামত', 'নদী', 'পরিবেশ'],
    'published',
    false,
    false,
    false,
    null,
    1680,
    now() - interval '22 hours'
  ),

  -- 15. (English — Sports)
  (
    'womens-football-team-prepares-asian-qualifiers',
    'en',
    'Football',
    'Bangladesh women''s football squad intensifies camp ahead of Asian qualifiers',
    'With a blend of SAFF championship veterans and emerging U-19 talent, the coaching staff is emphasizing high-press fitness and tactical transitions.',
    '<p>Buoyed by back-to-back regional triumphs, the Bangladesh women''s national football team has entered an intensive six-week conditioning camp in Dhaka ahead of the Asian Cup qualifiers.</p><p>Head coach and technical analysts highlighted improved passing tempo and set-piece discipline during recent friendly matches, noting that stronger domestic league competition has widened the talent pool.</p>',
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    'Football training session under stadium floodlights.',
    (select id from public.categories where slug = 'sports'),
    'Sports Desk',
    array['Football', 'Sports', 'Women in Sports'],
    'published',
    false,
    false,
    false,
    null,
    2640,
    now() - interval '1 day'
  ),

  -- 16. (English — Entertainment)
  (
    'bengal-classical-music-evening-draws-packed-auditorium',
    'en',
    'Arts & Culture',
    'Winter classical music soirée in Dhaka celebrates timeless ragas and young maestros',
    'Over three thousand music lovers gathered at Shilpakala Academy for an all-evening showcase of sitar, tabla, and classical vocal recitals.',
    '<p>As winter mist settled over Segunbagicha, the courtyard and main auditorium of Bangladesh Shilpakala Academy resonated with classical ragas performed by veteran ustads alongside promising young instrumentalists.</p><p>Organizers noted a remarkable surge in university students attending classical recitals, reflecting a renewed appreciation for South Asian musical heritage.</p>',
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    'Live classical music performance evening.',
    (select id from public.categories where slug = 'entertainment'),
    'Culture Desk',
    array['Culture', 'Music', 'Dhaka', 'Arts'],
    'published',
    false,
    false,
    false,
    null,
    1430,
    now() - interval '1 day 4 hours'
  )
on conflict (slug) do nothing;
